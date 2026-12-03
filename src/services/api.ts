import type {
  AgentMessage,
  ApplicationStatus,
  AssessmentAnswers,
  CareerRecommendation,
  CareerRoadmap,
  GitHubSummary,
  OpportunityItem,
  ProjectPlan,
  SkillItem,
  StudentProfile,
  StudentWorkspace,
  UserAccount,
  WeeklyPlan,
} from '../types/career';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'CareerOS',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (inMemoryToken) {
    headers['Authorization'] = `Bearer ${inMemoryToken}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const authApi = {
  me: () => apiRequest<{ user: UserAccount | null }>('/api/auth/me'),
  signup: async (payload: { name: string; email: string; password: string }) => {
    const res = await apiRequest<{ user: UserAccount; token: string }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    return res;
  },
  login: async (payload: { email: string; password: string }) => {
    const res = await apiRequest<{ user: UserAccount; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    return res;
  },
  loginDemo: async () => {
    const res = await apiRequest<{ user: UserAccount; token: string }>('/api/auth/demo', {
      method: 'POST',
    });
    setAuthToken(res.token);
    return res;
  },
  logout: async () => {
    try {
      await apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
    } finally {
      setAuthToken(null);
    }
  },
  forgotPassword: (email: string) =>
    apiRequest<{ ok: boolean; message: string; previewResetCode?: string }>(
      '/api/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    ),
  resetPassword: (payload: { email: string; code: string; newPassword: string }) =>
    apiRequest<{ ok: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const workspaceApi = {
  get: () => apiRequest<{ workspace: StudentWorkspace; user: UserAccount }>('/api/workspace'),
  updateProfile: (profile: Partial<StudentProfile> & { completeOnboarding?: boolean }) =>
    apiRequest<{ workspace: StudentWorkspace; user: UserAccount | null }>(
      '/api/workspace/profile',
      {
        method: 'PATCH',
        body: JSON.stringify(profile),
      }
    ),
  toggleMilestone: (milestoneId: string, taskId?: string) =>
    apiRequest<{ workspace: StudentWorkspace }>('/api/workspace/roadmap/toggle-milestone', {
      method: 'POST',
      body: JSON.stringify({ milestoneId, taskId }),
    }),
  updateSkill: (skillId: string, patch: { status?: SkillItem['status']; progressPct?: number }) =>
    apiRequest<{ workspace: StudentWorkspace }>(`/api/workspace/skills/${skillId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  toggleResource: (resourceId: string) =>
    apiRequest<{ workspace: StudentWorkspace }>(`/api/workspace/resources/${resourceId}/toggle`, {
      method: 'POST',
    }),
  toggleProjectMilestone: (
    projectId: string,
    payload: { milestoneId?: string; status?: ProjectPlan['status']; repoUrl?: string }
  ) =>
    apiRequest<{ workspace: StudentWorkspace }>(
      `/api/workspace/projects/${projectId}/toggle-milestone`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  trackOpportunity: (
    oppId: string,
    payload: { toggleBookmark?: boolean; status?: ApplicationStatus; reminder?: string }
  ) =>
    apiRequest<{ workspace: StudentWorkspace }>(`/api/workspace/opportunities/${oppId}/track`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggleWeeklyTask: (taskId: string) =>
    apiRequest<{ workspace: StudentWorkspace }>('/api/workspace/weekly-plan/toggle-task', {
      method: 'POST',
      body: JSON.stringify({ taskId }),
    }),
  toggleDailyChallenge: () =>
    apiRequest<{ workspace: StudentWorkspace }>('/api/workspace/daily-challenge/toggle', {
      method: 'POST',
    }),
  connectGitHub: (username: string, summary: GitHubSummary | null) =>
    apiRequest<{ workspace: StudentWorkspace }>('/api/workspace/github/connect', {
      method: 'POST',
      body: JSON.stringify({ username, summary }),
    }),
  clearChat: () =>
    apiRequest<{ workspace: StudentWorkspace }>('/api/workspace/chat', {
      method: 'DELETE',
    }),
  resetDemo: () =>
    apiRequest<{ workspace: StudentWorkspace }>('/api/workspace/demo/reset', {
      method: 'POST',
    }),
};

export const aiApi = {
  discover: (answers: AssessmentAnswers) =>
    apiRequest<{ recommendations: CareerRecommendation[]; workspace: StudentWorkspace }>(
      '/api/ai/discover',
      {
        method: 'POST',
        body: JSON.stringify(answers),
      }
    ),
  generateRoadmap: (goal?: string) =>
    apiRequest<{ roadmap: CareerRoadmap; workspace: StudentWorkspace }>('/api/ai/roadmap', {
      method: 'POST',
      body: JSON.stringify({ goal }),
    }),
  analyzeSkills: (goal?: string) =>
    apiRequest<{ skills: SkillItem[]; workspace: StudentWorkspace }>('/api/ai/skill-gaps', {
      method: 'POST',
      body: JSON.stringify({ goal }),
    }),
  generateProjects: (focusTopic?: string, replaceAll = false) =>
    apiRequest<{ projects: ProjectPlan[]; workspace: StudentWorkspace }>('/api/ai/projects', {
      method: 'POST',
      body: JSON.stringify({ focusTopic, replaceAll }),
    }),
  generateWeeklyPlan: () =>
    apiRequest<{ weeklyPlan: WeeklyPlan; workspace: StudentWorkspace }>('/api/ai/weekly-plan', {
      method: 'POST',
    }),
  matchOpportunities: () =>
    apiRequest<{ matches: { opportunityId: string; fitScore: number; reason: string }[] }>(
      '/api/ai/opportunity-match',
      { method: 'POST' }
    ),
  sendAgentMessage: (message: string) =>
    apiRequest<{ message: AgentMessage; workspace: StudentWorkspace }>('/api/ai/agent', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),
};

export const catalogApi = {
  getOpportunities: () =>
    apiRequest<{ opportunities: OpportunityItem[] }>('/api/catalog/opportunities'),
  fetchGitHub: (username: string) =>
    apiRequest<{ github: GitHubSummary }>(`/api/catalog/github/${encodeURIComponent(username)}`),
};
