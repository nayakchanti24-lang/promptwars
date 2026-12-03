import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { StudentWorkspace, UserAccount } from '../../src/types/career.js';
import { createEmptyWorkspace, createRahulDemoWorkspace } from './catalogData.js';

export interface StoredUser extends UserAccount {
  passwordHash: string;
  passwordSalt: string;
  resetTokenHash?: string;
  resetTokenExpiresAt?: number;
}

interface DatabaseSchema {
  users: Record<string, StoredUser>;
  workspaces: Record<string, StudentWorkspace>;
}

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DATA_DIR, 'careeros_db.json');

export const DEMO_USER_ID = 'demo-rahul';
export const DEMO_USER_EMAIL = 'rahul@careeros.demo';

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const { hash } = hashPassword(password, salt);
  const hashBuf = Buffer.from(hash, 'hex');
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (hashBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(hashBuf, storedBuf);
}

function createInitialDb(): DatabaseSchema {
  const { hash, salt } = hashPassword(crypto.randomBytes(24).toString('hex'));
  const now = new Date().toISOString();

  const rahulUser: StoredUser = {
    id: DEMO_USER_ID,
    email: DEMO_USER_EMAIL,
    name: 'Rahul Sharma',
    avatarUrl: '/src/assets/images/avatar_rahul_1796291395060.jpg',
    isDemo: true,
    onboardingCompleted: true,
    createdAt: now,
    passwordHash: hash,
    passwordSalt: salt,
  };

  return {
    users: {
      [DEMO_USER_ID]: rahulUser,
    },
    workspaces: {
      [DEMO_USER_ID]: createRahulDemoWorkspace(DEMO_USER_ID),
    },
  };
}

let memoryDb: DatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function loadDb(): DatabaseSchema {
  if (memoryDb) return memoryDb;
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && parsed.users && parsed.workspaces) {
        if (!parsed.users[DEMO_USER_ID] || !parsed.workspaces[DEMO_USER_ID]) {
          const initial = createInitialDb();
          parsed.users[DEMO_USER_ID] = initial.users[DEMO_USER_ID];
          parsed.workspaces[DEMO_USER_ID] = initial.workspaces[DEMO_USER_ID];
        }
        memoryDb = parsed;
        return memoryDb;
      }
    } catch (err) {
      console.error('Failed to parse database file, reinitializing:', err);
    }
  }
  memoryDb = createInitialDb();
  persistDbSync(memoryDb);
  return memoryDb;
}

function persistDbSync(db: DatabaseSchema) {
  ensureDataDir();
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

async function saveDb(db: DatabaseSchema): Promise<void> {
  memoryDb = db;
  writeQueue = writeQueue.then(async () => {
    persistDbSync(db);
  });
  return writeQueue;
}

export function sanitizeUser(user: StoredUser): UserAccount {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    isDemo: user.isDemo,
    onboardingCompleted: user.onboardingCompleted,
    createdAt: user.createdAt,
  };
}

export function findUserByEmail(email: string): StoredUser | undefined {
  const db = loadDb();
  const normalized = email.trim().toLowerCase();
  return Object.values(db.users).find((u) => u.email.toLowerCase() === normalized);
}

export function findUserById(id: string): StoredUser | undefined {
  const db = loadDb();
  return db.users[id];
}

export async function createUserAccount(params: {
  email: string;
  name: string;
  password: string;
}): Promise<{ user: UserAccount; workspace: StudentWorkspace }> {
  const db = loadDb();
  const normalizedEmail = params.email.trim().toLowerCase();
  const existing = findUserByEmail(normalizedEmail);
  if (existing) {
    throw new Error('ACCOUNT_EXISTS');
  }
  const id = `usr_${crypto.randomUUID()}`;
  const { hash, salt } = hashPassword(params.password);
  const newUser: StoredUser = {
    id,
    email: normalizedEmail,
    name: params.name.trim(),
    isDemo: false,
    onboardingCompleted: false,
    createdAt: new Date().toISOString(),
    passwordHash: hash,
    passwordSalt: salt,
  };
  const workspace = createEmptyWorkspace(id, newUser.name);
  db.users[id] = newUser;
  db.workspaces[id] = workspace;
  await saveDb(db);
  return { user: sanitizeUser(newUser), workspace };
}

export async function updateUserAccount(
  userId: string,
  patch: Partial<Pick<StoredUser, 'name' | 'onboardingCompleted' | 'passwordHash' | 'passwordSalt' | 'resetTokenHash' | 'resetTokenExpiresAt'>>
): Promise<UserAccount | null> {
  const db = loadDb();
  const user = db.users[userId];
  if (!user) return null;
  db.users[userId] = { ...user, ...patch };
  await saveDb(db);
  return sanitizeUser(db.users[userId]);
}

export function getWorkspace(userId: string): StudentWorkspace | null {
  const db = loadDb();
  const user = db.users[userId];
  if (!user) return null;
  if (!db.workspaces[userId]) {
    db.workspaces[userId] =
      userId === DEMO_USER_ID
        ? createRahulDemoWorkspace(userId)
        : createEmptyWorkspace(userId, user.name);
  }
  return db.workspaces[userId];
}

export async function saveWorkspace(
  userId: string,
  updater: (current: StudentWorkspace) => StudentWorkspace
): Promise<StudentWorkspace | null> {
  const db = loadDb();
  const current = getWorkspace(userId);
  if (!current) return null;
  const updated = {
    ...updater(current),
    userId,
    updatedAt: new Date().toISOString(),
  };
  db.workspaces[userId] = updated;
  await saveDb(db);
  return updated;
}

export async function resetDemoWorkspace(): Promise<StudentWorkspace> {
  const db = loadDb();
  const fresh = createRahulDemoWorkspace(DEMO_USER_ID);
  db.workspaces[DEMO_USER_ID] = fresh;
  if (db.users[DEMO_USER_ID]) {
    db.users[DEMO_USER_ID].onboardingCompleted = true;
  }
  await saveDb(db);
  return fresh;
}
