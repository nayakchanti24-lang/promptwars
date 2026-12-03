export type EducationLevel =
  | 'Class 10'
  | 'Intermediate MPC'
  | 'Intermediate BiPC'
  | 'Commerce'
  | 'Arts and Humanities'
  | 'Diploma'
  | 'B.Tech'
  | 'Degree'
  | 'Postgraduate';

export type LearningStyle =
  | 'Hands-on projects'
  | 'Structured video courses'
  | 'Reading & documentation'
  | 'Peer & hackathon sprints';

export type DailyLearningTime = '30 mins' | '1 hour' | '2 hours' | '3+ hours';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  isDemo?: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface StudentProfile {
  name: string;
  educationLevel: EducationLevel;
  streamOrDegree: string;
  collegeAndYear: string;
  favoriteSubjects: string[];
  interests: string[];
  technicalSkills: string[];
  nonTechnicalSkills: string[];
  careerAmbitions: string;
  learningStyle: LearningStyle;
  dailyLearningTime: DailyLearningTime;
  githubUsername?: string;
  currentGoal: string;
}

export interface AssessmentAnswers {
  interests: string;
  aptitudePreference: string;
  problemSolvingStyle: string;
  creativityLevel: string;
  technicalComfort: string;
  communicationPreference: string;
  workEnvironment: string;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  matchPercentage: number;
  whyItMatches: string;
  requiredEducation: string;
  importantSkills: string[];
  careerGrowth: string;
  learningDifficulty: 'Beginner-Friendly' | 'Moderate' | 'Challenging';
  alternativeOptions: string[];
}

export interface RoadmapTask {
  id: string;
  title: string;
  done: boolean;
}

export interface RoadmapMilestone {
  id: string;
  phase: 'Short-Term' | 'Long-Term';
  timeframe: string;
  title: string;
  description: string;
  category:
    | 'Skills'
    | 'Course'
    | 'Certification'
    | 'Project'
    | 'Portfolio'
    | 'Internship Prep'
    | 'Job Prep';
  completed: boolean;
  tasks: RoadmapTask[];
}

export interface CareerRoadmap {
  goal: string;
  totalWeeks: number;
  overview: string;
  generatedAt: string;
  milestones: RoadmapMilestone[];
}

export interface SkillItem {
  id: string;
  name: string;
  category: 'Technical' | 'Core CS' | 'Tooling' | 'Soft Skill';
  currentLevel: 'None' | 'Beginner' | 'Intermediate' | 'Advanced';
  targetLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  status: 'Missing' | 'In Progress' | 'Learned';
  progressPct: number;
}

export interface LearningResource {
  id: string;
  title: string;
  platform:
    | 'freeCodeCamp'
    | 'Coursera'
    | 'edX'
    | 'NPTEL'
    | 'SWAYAM'
    | 'The Odin Project'
    | 'W3Schools'
    | 'GitHub Skills';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  skillTag: string;
  url: string;
  isFree: boolean;
  estimatedHours: number;
  completed: boolean;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface ProjectPlan {
  id: string;
  name: string;
  problemStatement: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  technologies: string[];
  features: string[];
  milestones: ProjectMilestone[];
  estimatedTime: string;
  githubGuidance: string;
  status: 'Planned' | 'In Progress' | 'Completed';
  repoUrl?: string;
}

export type OpportunityCategory =
  | 'Hackathon'
  | 'Buildathon'
  | 'Ideathon'
  | 'Coding Competition'
  | 'Internship'
  | 'Scholarship'
  | 'Fellowship'
  | 'Workshop'
  | 'Developer Event';

export type ApplicationStatus = 'None' | 'Interested' | 'Applied' | 'Shortlisted' | 'Accepted';

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  eligibility: string;
  skillsRequired: string[];
  locationOrRemote: string;
  deadline: string | null;
  deadlineVerified: boolean;
  isSample: boolean;
  officialUrl: string;
  summary: string;
}

export interface OpportunityTracking {
  bookmarkedIds: string[];
  statuses: Record<string, ApplicationStatus>;
  reminders: Record<string, string>;
}

export interface WeeklyTask {
  id: string;
  day: string;
  title: string;
  module: 'Learn' | 'Project' | 'Opportunity' | 'Roadmap';
  durationMinutes: number;
  whyRecommended: string;
  done: boolean;
}

export interface WeeklyPlan {
  weekTitle: string;
  summary: string;
  reportHighlights: string[];
  generatedAt: string;
  tasks: WeeklyTask[];
}

export interface AgentActionLink {
  label: string;
  tab:
    | 'dashboard'
    | 'discovery'
    | 'roadmap'
    | 'learn'
    | 'projects'
    | 'opportunities'
    | 'agent'
    | 'profile';
  reason: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  recommendedActions?: AgentActionLink[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  earnedAt?: string;
}

export interface GitHubSummary {
  username: string;
  name: string;
  bio: string;
  publicRepos: number;
  followers: number;
  avatarUrl: string;
  profileUrl: string;
  repos: {
    name: string;
    description: string;
    language: string;
    stars: number;
    url: string;
  }[];
}

export interface DailyChallenge {
  date: string;
  title: string;
  prompt: string;
  completed: boolean;
}

export interface StudentWorkspace {
  userId: string;
  profile: StudentProfile;
  assessmentAnswers: AssessmentAnswers | null;
  recommendations: CareerRecommendation[];
  roadmap: CareerRoadmap | null;
  skills: SkillItem[];
  resources: LearningResource[];
  projects: ProjectPlan[];
  opportunityTracking: OpportunityTracking;
  weeklyPlan: WeeklyPlan | null;
  chatHistory: AgentMessage[];
  badges: AchievementBadge[];
  dailyChallenge: DailyChallenge;
  streakDays: number;
  githubSummary: GitHubSummary | null;
  updatedAt: string;
}
