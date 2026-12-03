import express from 'express';
import crypto from 'crypto';
import { type AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import type { AgentMessage, AssessmentAnswers } from '../../src/types/career.js';
import { CURATED_OPPORTUNITIES } from '../services/catalogData.js';
import {
  analyzeSkillGaps,
  formatGeminiError,
  generateCareerRoadmap,
  generateProjectRecommendations,
  generateWeeklyActionPlan,
  matchOpportunitiesWithAI,
  runCareerAgentTurn,
  runCareerDiscovery,
} from '../services/geminiService.js';
import { getWorkspace, saveWorkspace } from '../services/store.js';

const router = express.Router();
router.use(requireAuth);

router.post('/discover', async (req: AuthenticatedRequest, res) => {
  try {
    const workspace = getWorkspace(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    const answers = req.body as AssessmentAnswers;
    if (!answers || typeof answers.interests !== 'string' || !answers.interests.trim()) {
      res.status(400).json({ error: 'Please answer the discovery assessment questions.' });
      return;
    }

    const recommendations = await runCareerDiscovery(workspace.profile, answers);

    const updated = await saveWorkspace(req.userId!, (curr) => ({
      ...curr,
      assessmentAnswers: answers,
      recommendations,
      profile: {
        ...curr.profile,
        currentGoal: curr.profile.currentGoal || recommendations[0]?.title || '',
      },
      badges: curr.badges.map((b) =>
        b.id === 'badge-discovery' && !b.earned
          ? { ...b, earned: true, earnedAt: new Date().toISOString() }
          : b
      ),
    }));

    res.json({ recommendations, workspace: updated });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

router.post('/roadmap', async (req: AuthenticatedRequest, res) => {
  try {
    const workspace = getWorkspace(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    const { goal } = req.body as { goal?: string };
    const targetGoal =
      (typeof goal === 'string' && goal.trim()) ||
      workspace.profile.currentGoal ||
      workspace.recommendations[0]?.title ||
      'Software Developer';

    const roadmap = await generateCareerRoadmap(workspace.profile, targetGoal);

    const updated = await saveWorkspace(req.userId!, (curr) => ({
      ...curr,
      profile: { ...curr.profile, currentGoal: targetGoal },
      roadmap,
    }));

    res.json({ roadmap, workspace: updated });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

router.post('/skill-gaps', async (req: AuthenticatedRequest, res) => {
  try {
    const workspace = getWorkspace(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    const { goal } = req.body as { goal?: string };
    const targetGoal =
      (typeof goal === 'string' && goal.trim()) ||
      workspace.profile.currentGoal ||
      'Full Stack Developer';

    const skills = await analyzeSkillGaps(workspace.profile, targetGoal);

    const updated = await saveWorkspace(req.userId!, (curr) => ({
      ...curr,
      skills,
    }));

    res.json({ skills, workspace: updated });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

router.post('/projects', async (req: AuthenticatedRequest, res) => {
  try {
    const workspace = getWorkspace(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    const { focusTopic, replaceAll } = req.body as {
      focusTopic?: string;
      replaceAll?: boolean;
    };

    const targetGoal =
      workspace.profile.currentGoal ||
      workspace.recommendations[0]?.title ||
      'Full Stack Developer';

    const newProjects = await generateProjectRecommendations(
      workspace.profile,
      targetGoal,
      typeof focusTopic === 'string' ? focusTopic.trim() : undefined
    );

    const updated = await saveWorkspace(req.userId!, (curr) => ({
      ...curr,
      projects: replaceAll ? newProjects : [...newProjects, ...curr.projects].slice(0, 8),
      badges: curr.badges.map((b) =>
        b.id === 'badge-builder' && !b.earned
          ? { ...b, earned: true, earnedAt: new Date().toISOString() }
          : b
      ),
    }));

    res.json({ projects: newProjects, workspace: updated });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

router.post('/weekly-plan', async (req: AuthenticatedRequest, res) => {
  try {
    const workspace = getWorkspace(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    const weeklyPlan = await generateWeeklyActionPlan(workspace);

    const updated = await saveWorkspace(req.userId!, (curr) => ({
      ...curr,
      weeklyPlan,
    }));

    res.json({ weeklyPlan, workspace: updated });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

router.post('/opportunity-match', async (req: AuthenticatedRequest, res) => {
  try {
    const workspace = getWorkspace(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    const matches = await matchOpportunitiesWithAI(workspace.profile, CURATED_OPPORTUNITIES);
    res.json({ matches });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

router.post('/agent', async (req: AuthenticatedRequest, res) => {
  try {
    const workspace = getWorkspace(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    const { message } = req.body as { message?: unknown };
    if (typeof message !== 'string' || !message.trim() || message.trim().length > 1500) {
      res.status(400).json({ error: 'Please enter a valid message (1–1500 characters).' });
      return;
    }

    const cleanMessage = message.trim();
    const userMsg: AgentMessage = {
      id: `msg-u-${crypto.randomUUID().slice(0, 8)}`,
      role: 'user',
      content: cleanMessage,
      createdAt: new Date().toISOString(),
    };

    const result = await runCareerAgentTurn(workspace, cleanMessage, CURATED_OPPORTUNITIES);

    const assistantMsg: AgentMessage = {
      id: `msg-a-${crypto.randomUUID().slice(0, 8)}`,
      role: 'assistant',
      content: result.reply,
      createdAt: new Date().toISOString(),
      recommendedActions: result.recommendedActions,
    };

    const updated = await saveWorkspace(req.userId!, (curr) => ({
      ...curr,
      chatHistory: [...curr.chatHistory, userMsg, assistantMsg].slice(-40),
    }));

    res.json({ message: assistantMsg, workspace: updated });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

export default router;
