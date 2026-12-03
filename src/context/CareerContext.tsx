import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { aiApi, authApi, catalogApi, workspaceApi } from '../services/api';
import type {
  AgentActionLink,
  ApplicationStatus,
  AssessmentAnswers,
  GitHubSummary,
  OpportunityItem,
  ProjectPlan,
  SkillItem,
  StudentProfile,
  StudentWorkspace,
  UserAccount,
} from '../types/career';

export type DashboardTab = AgentActionLink['tab'];

interface CareerContextValue {
  user: UserAccount | null;
  workspace: StudentWorkspace | null;
  opportunities: OpportunityItem[];
  loadingSession: boolean;
  busyAction: string | null;
  errorBanner: string | null;
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  clearError: () => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (
    profile: Partial<StudentProfile> & { completeOnboarding?: boolean }
  ) => Promise<void>;
  runDiscovery: (answers: AssessmentAnswers) => Promise<void>;
  generateRoadmap: (goal?: string) => Promise<void>;
  toggleMilestone: (milestoneId: string, taskId?: string) => Promise<void>;
  analyzeSkills: (goal?: string) => Promise<void>;
  updateSkillStatus: (
    skillId: string,
    patch: { status?: SkillItem['status']; progressPct?: number }
  ) => Promise<void>;
  toggleResource: (resourceId: string) => Promise<void>;
  generateProjects: (focusTopic?: string, replaceAll?: boolean) => Promise<void>;
  toggleProjectMilestone: (
    projectId: string,
    payload: { milestoneId?: string; status?: ProjectPlan['status']; repoUrl?: string }
  ) => Promise<void>;
  trackOpportunity: (
    oppId: string,
    payload: { toggleBookmark?: boolean; status?: ApplicationStatus; reminder?: string }
  ) => Promise<void>;
  matchOpportunities: () => Promise<
    { opportunityId: string; fitScore: number; reason: string }[]
  >;
  generateWeeklyPlan: () => Promise<void>;
  toggleWeeklyTask: (taskId: string) => Promise<void>;
  toggleDailyChallenge: () => Promise<void>;
  sendAgentMessage: (message: string) => Promise<void>;
  clearChat: () => Promise<void>;
  connectGitHub: (username: string) => Promise<GitHubSummary>;
  resetDemo: () => Promise<void>;
}

const CareerContext = createContext<CareerContextValue | undefined>(undefined);

export function CareerProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [workspace, setWorkspace] = useState<StudentWorkspace | null>(null);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [loadingSession, setLoadingSession] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>('dashboard');

  const clearError = useCallback(() => setErrorBanner(null), []);

  const loadWorkspace = useCallback(async () => {
    const [wsRes, oppRes] = await Promise.all([
      workspaceApi.get(),
      catalogApi.getOpportunities(),
    ]);
    setUser(wsRes.user);
    setWorkspace(wsRes.workspace);
    setOpportunities(oppRes.opportunities);
  }, []);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const [{ user: me }, oppRes] = await Promise.all([
          authApi.me(),
          catalogApi.getOpportunities(),
        ]);
        if (!active) return;
        setOpportunities(oppRes.opportunities);
        if (me) {
          const ws = await workspaceApi.get();
          if (!active) return;
          setUser(ws.user);
          setWorkspace(ws.workspace);
        }
      } catch {
        // Ignore initial unauthenticated state
      } finally {
        if (active) setLoadingSession(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const withBusy = useCallback(async <T,>(label: string, fn: () => Promise<T>): Promise<T> => {
    setErrorBanner(null);
    setBusyAction(label);
    try {
      return await fn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      setErrorBanner(msg);
      throw err;
    } finally {
      setBusyAction(null);
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      await withBusy('Signing in...', async () => {
        await authApi.login({ email, password });
        await loadWorkspace();
        setActiveTab('dashboard');
      });
    },
    [loadWorkspace, withBusy]
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      await withBusy('Creating account...', async () => {
        await authApi.signup({ name, email, password });
        await loadWorkspace();
        setActiveTab('dashboard');
      });
    },
    [loadWorkspace, withBusy]
  );

  const loginDemo = useCallback(async () => {
    await withBusy('Loading Rahul Demo Journey...', async () => {
      await authApi.loginDemo();
      await loadWorkspace();
      setActiveTab('dashboard');
    });
  }, [loadWorkspace, withBusy]);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    setWorkspace(null);
    setActiveTab('dashboard');
  }, []);

  const saveProfile = useCallback(
    async (profile: Partial<StudentProfile> & { completeOnboarding?: boolean }) => {
      await withBusy('Saving profile...', async () => {
        const res = await workspaceApi.updateProfile(profile);
        setWorkspace(res.workspace);
        if (res.user) setUser(res.user);
      });
    },
    [withBusy]
  );

  const runDiscovery = useCallback(
    async (answers: AssessmentAnswers) => {
      await withBusy('Analyzing your career fit with Gemini AI...', async () => {
        const res = await aiApi.discover(answers);
        setWorkspace(res.workspace);
      });
    },
    [withBusy]
  );

  const generateRoadmap = useCallback(
    async (goal?: string) => {
      await withBusy('Building your personalised career roadmap...', async () => {
        const res = await aiApi.generateRoadmap(goal);
        setWorkspace(res.workspace);
      });
    },
    [withBusy]
  );

  const toggleMilestone = useCallback(
    async (milestoneId: string, taskId?: string) => {
      const res = await workspaceApi.toggleMilestone(milestoneId, taskId);
      setWorkspace(res.workspace);
    },
    []
  );

  const analyzeSkills = useCallback(
    async (goal?: string) => {
      await withBusy('Analyzing skill gaps with Gemini AI...', async () => {
        const res = await aiApi.analyzeSkills(goal);
        setWorkspace(res.workspace);
      });
    },
    [withBusy]
  );

  const updateSkillStatus = useCallback(
    async (skillId: string, patch: { status?: SkillItem['status']; progressPct?: number }) => {
      const res = await workspaceApi.updateSkill(skillId, patch);
      setWorkspace(res.workspace);
    },
    []
  );

  const toggleResource = useCallback(async (resourceId: string) => {
    const res = await workspaceApi.toggleResource(resourceId);
    setWorkspace(res.workspace);
  }, []);

  const generateProjects = useCallback(
    async (focusTopic?: string, replaceAll = false) => {
      await withBusy('Generating tailored project blueprints...', async () => {
        const res = await aiApi.generateProjects(focusTopic, replaceAll);
        setWorkspace(res.workspace);
      });
    },
    [withBusy]
  );

  const toggleProjectMilestone = useCallback(
    async (
      projectId: string,
      payload: { milestoneId?: string; status?: ProjectPlan['status']; repoUrl?: string }
    ) => {
      const res = await workspaceApi.toggleProjectMilestone(projectId, payload);
      setWorkspace(res.workspace);
    },
    []
  );

  const trackOpportunity = useCallback(
    async (
      oppId: string,
      payload: { toggleBookmark?: boolean; status?: ApplicationStatus; reminder?: string }
    ) => {
      const res = await workspaceApi.trackOpportunity(oppId, payload);
      setWorkspace(res.workspace);
    },
    []
  );

  const matchOpportunities = useCallback(async () => {
    return withBusy('Matching opportunities to your profile...', async () => {
      const res = await aiApi.matchOpportunities();
      return res.matches;
    });
  }, [withBusy]);

  const generateWeeklyPlan = useCallback(async () => {
    await withBusy('Generating weekly action plan...', async () => {
      const res = await aiApi.generateWeeklyPlan();
      setWorkspace(res.workspace);
    });
  }, [withBusy]);

  const toggleWeeklyTask = useCallback(async (taskId: string) => {
    const res = await workspaceApi.toggleWeeklyTask(taskId);
    setWorkspace(res.workspace);
  }, []);

  const toggleDailyChallenge = useCallback(async () => {
    const res = await workspaceApi.toggleDailyChallenge();
    setWorkspace(res.workspace);
  }, []);

  const sendAgentMessage = useCallback(
    async (message: string) => {
      setErrorBanner(null);
      const res = await aiApi.sendAgentMessage(message);
      setWorkspace(res.workspace);
    },
    []
  );

  const clearChat = useCallback(async () => {
    const res = await workspaceApi.clearChat();
    setWorkspace(res.workspace);
  }, []);

  const connectGitHub = useCallback(
    async (username: string) => {
      return withBusy('Fetching GitHub profile...', async () => {
        const { github } = await catalogApi.fetchGitHub(username);
        const ws = await workspaceApi.connectGitHub(github.username, github);
        setWorkspace(ws.workspace);
        return github;
      });
    },
    [withBusy]
  );

  const resetDemo = useCallback(async () => {
    await withBusy('Resetting Rahul demo journey...', async () => {
      const res = await workspaceApi.resetDemo();
      setWorkspace(res.workspace);
    });
  }, [withBusy]);

  return (
    <CareerContext.Provider
      value={{
        user,
        workspace,
        opportunities,
        loadingSession,
        busyAction,
        errorBanner,
        activeTab,
        setActiveTab,
        clearError,
        login,
        signup,
        loginDemo,
        logout,
        saveProfile,
        runDiscovery,
        generateRoadmap,
        toggleMilestone,
        analyzeSkills,
        updateSkillStatus,
        toggleResource,
        generateProjects,
        toggleProjectMilestone,
        trackOpportunity,
        matchOpportunities,
        generateWeeklyPlan,
        toggleWeeklyTask,
        toggleDailyChallenge,
        sendAgentMessage,
        clearChat,
        connectGitHub,
        resetDemo,
      }}
    >
      {children}
    </CareerContext.Provider>
  );
}

export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) throw new Error('useCareer must be used inside CareerProvider');
  return ctx;
}
