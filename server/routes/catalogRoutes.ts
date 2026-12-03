import express from 'express';
import { CURATED_OPPORTUNITIES, TRUSTED_RESOURCES } from '../services/catalogData.js';
import type { GitHubSummary } from '../../src/types/career.js';

const router = express.Router();

router.get('/opportunities', (_req, res) => {
  res.json({ opportunities: CURATED_OPPORTUNITIES });
});

router.get('/resources', (_req, res) => {
  res.json({ resources: TRUSTED_RESOURCES });
});

router.get('/github/:username', async (req, res) => {
  const username = req.params.username.trim();
  // Strict GitHub username validation to prevent SSRF or path traversal
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(username)) {
    res.status(400).json({ error: 'Invalid GitHub username format.' });
    return;
  }

  try {
    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'CareerOS-AI-Student-Companion',
    };

    const [profileRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=4`,
        { headers }
      ),
    ]);

    if (profileRes.status === 404) {
      res.status(404).json({ error: `GitHub user "${username}" was not found.` });
      return;
    }
    if (!profileRes.ok) {
      res.status(502).json({ error: 'GitHub API is temporarily unavailable. Please try again later.' });
      return;
    }

    const userData = (await profileRes.json()) as {
      login: string;
      name?: string;
      bio?: string;
      public_repos: number;
      followers: number;
      avatar_url: string;
      html_url: string;
    };

    const reposData = reposRes.ok
      ? ((await reposRes.json()) as {
          name: string;
          description?: string;
          language?: string;
          stargazers_count: number;
          html_url: string;
        }[])
      : [];

    const summary: GitHubSummary = {
      username: userData.login,
      name: userData.name || userData.login,
      bio: userData.bio || 'No GitHub bio set yet.',
      publicRepos: userData.public_repos ?? 0,
      followers: userData.followers ?? 0,
      avatarUrl: userData.avatar_url,
      profileUrl: userData.html_url,
      repos: Array.isArray(reposData)
        ? reposData.slice(0, 4).map((r) => ({
            name: r.name,
            description: r.description || 'No description provided.',
            language: r.language || 'Code',
            stars: r.stargazers_count ?? 0,
            url: r.html_url,
          }))
        : [],
    };

    res.json({ github: summary });
  } catch {
    res.status(502).json({ error: 'Unable to reach GitHub API right now.' });
  }
});

export default router;
