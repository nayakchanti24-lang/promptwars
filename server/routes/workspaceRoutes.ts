import express from 'express';
import { type AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import type {
  ApplicationStatus,
  GitHubSummary,
  SkillItem,
  StudentProfile,
} from '../../src/types/career.js';
import {
  DEMO_USER_ID,
  findUserById,
  getWorkspace,
  resetDemoWorkspace,
  sanitizeUser,
  saveWorkspace,
  updateUserAccount,
} from '../services/store.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;
  const workspace = getWorkspace(userId);
  const user = findUserById(userId);
  if (!workspace || !user) {
    res.status(404).json({ error: 'Workspace not found.' });
    return;
  }
  res.json({ workspace, user: sanitizeUser(user) });
});

router.patch('/profile', async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;
  const body = req.body as Partial<StudentProfile> & { completeOnboarding?: boolean };

  const sanitizeArray = (val: unknown): string[] | undefined => {
    if (!Array.isArray(val)) return undefined;
    return val
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
      .slice(0, 20);
  };

  const updated = await saveWorkspace(userId, (curr) => {
    const nextProfile: StudentProfile = {
      ...curr.profile,
      name:
        typeof body.name === 'string' && body.name.trim()
          ? body.name.trim().slice(0, 80)
          : curr.profile.name,
      educationLevel: body.educationLevel ?? curr.profile.educationLevel,
      streamOrDegree:
        typeof body.streamOrDegree === 'string'
          ? body.streamOrDegree.trim().slice(0, 100)
          : curr.profile.streamOrDegree,
      collegeAndYear:
        typeof body.collegeAndYear === 'string'
          ? body.collegeAndYear.trim().slice(0, 100)
          : curr.profile.collegeAndYear,
      favoriteSubjects: sanitizeArray(body.favoriteSubjects) ?? curr.profile.favoriteSubjects,
      interests: sanitizeArray(body.interests) ?? curr.profile.interests,
      technicalSkills: sanitizeArray(body.technicalSkills) ?? curr.profile.technicalSkills,
      nonTechnicalSkills:
        sanitizeArray(body.nonTechnicalSkills) ?? curr.profile.nonTechnicalSkills,
      careerAmbitions:
        typeof body.careerAmbitions === 'string'
          ? body.careerAmbitions.trim().slice(0, 500)
          : curr.profile.careerAmbitions,
      learningStyle: body.learningStyle ?? curr.profile.learningStyle,
      dailyLearningTime: body.dailyLearningTime ?? curr.profile.dailyLearningTime,
      githubUsername:
        typeof body.githubUsername === 'string'
          ? body.githubUsername.trim().slice(0, 39)
          : curr.profile.githubUsername,
      currentGoal:
        typeof body.currentGoal === 'string'
          ? body.currentGoal.trim().slice(0, 120)
          : curr.profile.currentGoal,
    };

    const nextBadges = curr.badges.map((b) =>
      b.id === 'badge-profile' && !b.earned
        ? { ...b, earned: true, earnedAt: new Date().toISOString() }
        : b
    );

    return {
      ...curr,
      profile: nextProfile,
      badges: nextBadges,
    };
  });

  if (updated) {
    await updateUserAccount(userId, {
      name: updated.profile.name,
      ...(body.completeOnboarding ? { onboardingCompleted: true } : {}),
    });
  }

  const user = findUserById(userId);
  res.json({ workspace: updated, user: user ? sanitizeUser(user) : null });
});

router.post('/roadmap/toggle-milestone', async (req: AuthenticatedRequest, res) => {
  const { milestoneId, taskId } = req.body as { milestoneId?: string; taskId?: string };
  if (!milestoneId) {
    res.status(400).json({ error: 'milestoneId is required.' });
    return;
  }

  const updated = await saveWorkspace(req.userId!, (curr) => {
    if (!curr.roadmap) return curr;
    const milestones = curr.roadmap.milestones.map((m) => {
      if (m.id !== milestoneId) return m;
      if (taskId) {
        const tasks = m.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
        const allDone = tasks.length > 0 && tasks.every((t) => t.done);
        return { ...m, tasks, completed: allDone };
      }
      const nextCompleted = !m.completed;
      return {
        ...m,
        completed: nextCompleted,
        tasks: m.tasks.map((t) => ({ ...t, done: nextCompleted })),
      };
    });

    const anyCompleted = milestones.some((m) => m.completed);
    const badges = curr.badges.map((b) =>
      b.id === 'badge-roadmap' && anyCompleted && !b.earned
        ? { ...b, earned: true, earnedAt: new Date().toISOString() }
        : b
    );

    return {
      ...curr,
      roadmap: { ...curr.roadmap, milestones },
      badges,
    };
  });

  res.json({ workspace: updated });
});

router.patch('/skills/:skillId', async (req: AuthenticatedRequest, res) => {
  const { skillId } = req.params;
  const { status, progressPct } = req.body as {
    status?: SkillItem['status'];
    progressPct?: number;
  };

  const updated = await saveWorkspace(req.userId!, (curr) => {
    const skills = curr.skills.map((s) => {
      if (s.id !== skillId) return s;
      const nextStatus = status ?? s.status;
      const nextPct =
        typeof progressPct === 'number'
          ? Math.max(0, Math.min(100, progressPct))
          : nextStatus === 'Learned'
          ? 100
          : nextStatus === 'In Progress'
          ? Math.max(40, s.progressPct)
          : 0;
      return {
        ...s,
        status: nextStatus,
        progressPct: nextPct,
      };
    });
    return { ...curr, skills };
  });

  res.json({ workspace: updated });
});

router.post('/resources/:resourceId/toggle', async (req: AuthenticatedRequest, res) => {
  const { resourceId } = req.params;
  const updated = await saveWorkspace(req.userId!, (curr) => ({
    ...curr,
    resources: curr.resources.map((r) =>
      r.id === resourceId ? { ...r, completed: !r.completed } : r
    ),
  }));
  res.json({ workspace: updated });
});

router.post('/projects/:projectId/toggle-milestone', async (req: AuthenticatedRequest, res) => {
  const { projectId } = req.params;
  const { milestoneId, status, repoUrl } = req.body as {
    milestoneId?: string;
    status?: 'Planned' | 'In Progress' | 'Completed';
    repoUrl?: string;
  };

  const updated = await saveWorkspace(req.userId!, (curr) => {
    const projects = curr.projects.map((p) => {
      if (p.id !== projectId) return p;
      let nextMilestones = p.milestones;
      if (milestoneId) {
        nextMilestones = p.milestones.map((m) =>
          m.id === milestoneId ? { ...m, done: !m.done } : m
        );
      }
      const allDone = nextMilestones.length > 0 && nextMilestones.every((m) => m.done);
      const anyDone = nextMilestones.some((m) => m.done);
      const inferredStatus = status ?? (allDone ? 'Completed' : anyDone ? 'In Progress' : p.status);
      const safeRepoUrl =
        typeof repoUrl === 'string' && repoUrl.trim().startsWith('https://')
          ? repoUrl.trim().slice(0, 200)
          : p.repoUrl;

      return {
        ...p,
        milestones: nextMilestones,
        status: inferredStatus,
        repoUrl: safeRepoUrl,
      };
    });
    return { ...curr, projects };
  });

  res.json({ workspace: updated });
});

router.post('/opportunities/:oppId/track', async (req: AuthenticatedRequest, res) => {
  const { oppId } = req.params;
  const { toggleBookmark, status, reminder } = req.body as {
    toggleBookmark?: boolean;
    status?: ApplicationStatus;
    reminder?: string;
  };

  const updated = await saveWorkspace(req.userId!, (curr) => {
    let bookmarkedIds = [...curr.opportunityTracking.bookmarkedIds];
    if (toggleBookmark) {
      if (bookmarkedIds.includes(oppId)) {
        bookmarkedIds = bookmarkedIds.filter((id) => id !== oppId);
      } else {
        bookmarkedIds.push(oppId);
      }
    }

    const statuses = { ...curr.opportunityTracking.statuses };
    if (status) {
      statuses[oppId] = status;
    }

    const reminders = { ...curr.opportunityTracking.reminders };
    if (typeof reminder === 'string') {
      if (reminder.trim()) {
        reminders[oppId] = reminder.trim().slice(0, 140);
      } else {
        delete reminders[oppId];
      }
    }

    const badges = curr.badges.map((b) =>
      b.id === 'badge-explorer' && bookmarkedIds.length > 0 && !b.earned
        ? { ...b, earned: true, earnedAt: new Date().toISOString() }
        : b
    );

    return {
      ...curr,
      opportunityTracking: { bookmarkedIds, statuses, reminders },
      badges,
    };
  });

  res.json({ workspace: updated });
});

router.post('/weekly-plan/toggle-task', async (req: AuthenticatedRequest, res) => {
  const { taskId } = req.body as { taskId?: string };
  if (!taskId) {
    res.status(400).json({ error: 'taskId is required.' });
    return;
  }

  const updated = await saveWorkspace(req.userId!, (curr) => {
    if (!curr.weeklyPlan) return curr;
    let deltaStreak = 0;
    const tasks = curr.weeklyPlan.tasks.map((t) => {
      if (t.id !== taskId) return t;
      const nextDone = !t.done;
      deltaStreak = nextDone ? 1 : 0;
      return { ...t, done: nextDone };
    });

    const completedCount = tasks.filter((t) => t.done).length;
    const badges = curr.badges.map((b) =>
      b.id === 'badge-streak' && completedCount >= 2 && !b.earned
        ? { ...b, earned: true, earnedAt: new Date().toISOString() }
        : b
    );

    return {
      ...curr,
      weeklyPlan: { ...curr.weeklyPlan, tasks },
      streakDays: curr.streakDays + deltaStreak,
      badges,
    };
  });

  res.json({ workspace: updated });
});

router.post('/daily-challenge/toggle', async (req: AuthenticatedRequest, res) => {
  const updated = await saveWorkspace(req.userId!, (curr) => {
    const nextCompleted = !curr.dailyChallenge.completed;
    return {
      ...curr,
      dailyChallenge: { ...curr.dailyChallenge, completed: nextCompleted },
      streakDays: nextCompleted ? curr.streakDays + 1 : Math.max(1, curr.streakDays - 1),
    };
  });
  res.json({ workspace: updated });
});

router.post('/github/connect', async (req: AuthenticatedRequest, res) => {
  const { username, summary } = req.body as {
    username?: string;
    summary?: GitHubSummary | null;
  };
  const updated = await saveWorkspace(req.userId!, (curr) => ({
    ...curr,
    profile: {
      ...curr.profile,
      githubUsername: typeof username === 'string' ? username.trim().slice(0, 39) : '',
    },
    githubSummary: summary ?? null,
  }));
  res.json({ workspace: updated });
});

router.delete('/chat', async (req: AuthenticatedRequest, res) => {
  const updated = await saveWorkspace(req.userId!, (curr) => ({
    ...curr,
    chatHistory: [
      {
        id: `msg-reset-${Date.now()}`,
        role: 'assistant',
        content: `Conversation cleared. I still remember your ${curr.profile.educationLevel} profile and goal (${curr.profile.currentGoal || 'Career Discovery'}). What would you like to plan next?`,
        createdAt: new Date().toISOString(),
        recommendedActions: [
          {
            label: 'Generate Weekly Action Plan',
            tab: 'dashboard',
            reason: 'Refresh your daily priority queue.',
          },
          {
            label: 'Review Roadmap Milestones',
            tab: 'roadmap',
            reason: 'Check your upcoming tasks.',
          },
        ],
      },
    ],
  }));
  res.json({ workspace: updated });
});

router.post('/demo/reset', async (req: AuthenticatedRequest, res) => {
  if (req.userId !== DEMO_USER_ID) {
    res.status(403).json({ error: 'Only the Demo Student workspace can be reset to seed state.' });
    return;
  }
  const workspace = await resetDemoWorkspace();
  res.json({ workspace });
});

export default router;
