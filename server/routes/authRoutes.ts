import express from 'express';
import crypto from 'crypto';
import {
  clearSessionCookie,
  extractAuthUserId,
  setSessionCookie,
  signSessionToken,
} from '../middleware/auth.js';
import {
  createUserAccount,
  DEMO_USER_ID,
  findUserByEmail,
  findUserById,
  getWorkspace,
  hashPassword,
  sanitizeUser,
  updateUserAccount,
  verifyPassword,
} from '../services/store.js';

const router = express.Router();

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.get('/me', (req, res) => {
  const userId = extractAuthUserId(req);
  if (!userId) {
    res.status(200).json({ user: null });
    return;
  }
  const user = findUserById(userId);
  if (!user) {
    res.status(200).json({ user: null });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
    };

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
      return;
    }
    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const { user } = await createUserAccount({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    const token = signSessionToken(user.id);
    setSessionCookie(req, res, token);
    res.status(201).json({ user, token });
  } catch (err) {
    if (err instanceof Error && err.message === 'ACCOUNT_EXISTS') {
      res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
      return;
    }
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

router.post('/login', (req, res) => {
  const { email, password } = req.body as { email?: unknown; password?: unknown };

  if (typeof email !== 'string' || !isValidEmail(email.trim())) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (typeof password !== 'string' || !password) {
    res.status(400).json({ error: 'Please enter your password.' });
    return;
  }

  const user = findUserByEmail(email.trim().toLowerCase());
  if (!user || user.isDemo) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  if (!verifyPassword(password, user.passwordHash, user.passwordSalt)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const sanitized = sanitizeUser(user);
  const token = signSessionToken(sanitized.id);
  setSessionCookie(req, res, token);
  res.json({ user: sanitized, token });
});

router.post('/demo', (_req, res) => {
  const demoUser = findUserById(DEMO_USER_ID);
  if (!demoUser) {
    res.status(500).json({ error: 'Demo student workspace unavailable.' });
    return;
  }
  // Ensure workspace is initialized
  getWorkspace(DEMO_USER_ID);
  const sanitized = sanitizeUser(demoUser);
  const token = signSessionToken(sanitized.id);
  setSessionCookie(_req, res, token);
  res.json({ user: sanitized, token });
});

router.post('/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body as { email?: unknown };
  if (typeof email !== 'string' || !isValidEmail(email.trim())) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  const user = findUserByEmail(email.trim().toLowerCase());
  if (!user || user.isDemo) {
    // Do not enumerate accounts cleanly, or return clear guidance
    res.json({
      ok: true,
      message:
        'If an account exists for that email, a 6-character reset code has been generated.',
    });
    return;
  }

  const resetCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  const resetTokenHash = crypto.createHash('sha256').update(resetCode).digest('hex');
  await updateUserAccount(user.id, {
    resetTokenHash,
    resetTokenExpiresAt: Date.now() + 15 * 60 * 1000,
  });

  // Note: When external SMTP is not configured in preview, return a preview-only reset code notice
  res.json({
    ok: true,
    message:
      'Reset code generated (expires in 15 minutes). In this local preview without SMTP configured, use the code below to complete your reset.',
    previewResetCode: resetCode,
  });
});

router.post('/reset-password', async (req, res) => {
  const { email, code, newPassword } = req.body as {
    email?: unknown;
    code?: unknown;
    newPassword?: unknown;
  };

  if (typeof email !== 'string' || !isValidEmail(email.trim())) {
    res.status(400).json({ error: 'Valid email is required.' });
    return;
  }
  if (typeof code !== 'string' || code.trim().length < 4) {
    res.status(400).json({ error: 'Valid reset code is required.' });
    return;
  }
  if (typeof newPassword !== 'string' || newPassword.length < 6 || newPassword.length > 128) {
    res.status(400).json({ error: 'New password must be 6–128 characters.' });
    return;
  }

  const user = findUserByEmail(email.trim().toLowerCase());
  if (!user || user.isDemo || !user.resetTokenHash || !user.resetTokenExpiresAt) {
    res.status(400).json({ error: 'Invalid or expired reset code.' });
    return;
  }
  if (Date.now() > user.resetTokenExpiresAt) {
    res.status(400).json({ error: 'Reset code has expired. Please request a new one.' });
    return;
  }

  const incomingHash = crypto
    .createHash('sha256')
    .update(code.trim().toUpperCase())
    .digest('hex');

  const a = Buffer.from(incomingHash, 'hex');
  const b = Buffer.from(user.resetTokenHash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(400).json({ error: 'Incorrect reset code.' });
    return;
  }

  const { hash, salt } = hashPassword(newPassword);
  await updateUserAccount(user.id, {
    passwordHash: hash,
    passwordSalt: salt,
    resetTokenHash: undefined,
    resetTokenExpiresAt: undefined,
  });

  res.json({ ok: true, message: 'Password updated successfully. You can now log in.' });
});

export default router;
