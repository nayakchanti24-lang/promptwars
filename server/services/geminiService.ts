import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import crypto from 'crypto';
import type {
  AgentActionLink,
  AgentMessage,
  AssessmentAnswers,
  CareerRecommendation,
  CareerRoadmap,
  OpportunityItem,
  ProjectPlan,
  SkillItem,
  StudentProfile,
  StudentWorkspace,
  WeeklyPlan,
} from '../../src/types/career.js';

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in server secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseJsonSafe<T>(raw: string | undefined, context: string): T {
  if (!raw || !raw.trim()) {
    throw new Error(`Empty response received from Gemini for ${context}.`);
  }
  try {
    return JSON.parse(raw.trim()) as T;
  } catch (err) {
    throw new Error(`Invalid structured response from Gemini for ${context}.`);
  }
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 503,
      message: 'AI service key is missing. Please configure GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'AI rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: msg || 'AI request failed. Please try again.',
  };
}

export async function runCareerDiscovery(
  profile: StudentProfile,
  answers: AssessmentAnswers
): Promise<CareerRecommendation[]> {
  const ai = getAiClient();

  const prompt = `
Analyze this student's background and career discovery answers, then recommend the top 5 most suitable, realistic career paths.

Student Profile:
- Name: ${profile.name}
- Education Level: ${profile.educationLevel}
- Stream / Degree: ${profile.streamOrDegree || 'Not specified'}
- College / Year: ${profile.collegeAndYear || 'Not specified'}
- Favorite Subjects: ${profile.favoriteSubjects.join(', ') || 'Not specified'}
- Interests: ${profile.interests.join(', ') || 'Not specified'}
- Technical Skills: ${profile.technicalSkills.join(', ') || 'None yet'}
- Non-Technical Skills: ${profile.nonTechnicalSkills.join(', ') || 'None yet'}
- Stated Career Ambitions: ${profile.careerAmbitions || 'Exploring options'}

Assessment Responses:
- Interests: ${answers.interests}
- Aptitude Preference: ${answers.aptitudePreference}
- Problem-Solving Style: ${answers.problemSolvingStyle}
- Creativity Level: ${answers.creativityLevel}
- Technical Comfort: ${answers.technicalComfort}
- Communication Preference: ${answers.communicationPreference}
- Preferred Work Environment: ${answers.workEnvironment}

Rules:
- Tailor recommendations specifically to the student's current education level (${profile.educationLevel})—e.g. if Class 10 or Intermediate, include stream/degree guidance; if B.Tech/Degree/PG, focus on role readiness and specialization.
- Never claim or guarantee a career outcome; frame everything as guidance and likelihood based on current fit.
- Return exactly 5 distinct career recommendations sorted by matchPercentage descending (between 65 and 97).
`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS AI, an accurate, practical student career advisor. Return valid JSON matching the schema.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            matchPercentage: { type: Type.INTEGER },
            whyItMatches: { type: Type.STRING },
            requiredEducation: { type: Type.STRING },
            importantSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            careerGrowth: { type: Type.STRING },
            learningDifficulty: {
              type: Type.STRING,
              enum: ['Beginner-Friendly', 'Moderate', 'Challenging'],
            },
            alternativeOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'title',
            'matchPercentage',
            'whyItMatches',
            'requiredEducation',
            'importantSkills',
            'careerGrowth',
            'learningDifficulty',
            'alternativeOptions',
          ],
        },
      },
    },
  });

  const parsed = parseJsonSafe<Omit<CareerRecommendation, 'id'>[]>(
    response.text,
    'career discovery'
  );

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Career discovery returned no recommendations.');
  }

  return parsed.slice(0, 5).map((item, idx) => ({
    id: `rec-${idx + 1}-${crypto.randomUUID().slice(0, 6)}`,
    title: String(item.title || 'Career Path'),
    matchPercentage: Math.min(99, Math.max(50, Number(item.matchPercentage) || 75)),
    whyItMatches: String(item.whyItMatches || ''),
    requiredEducation: String(item.requiredEducation || ''),
    importantSkills: Array.isArray(item.importantSkills) ? item.importantSkills.slice(0, 6) : [],
    careerGrowth: String(item.careerGrowth || ''),
    learningDifficulty:
      item.learningDifficulty === 'Beginner-Friendly' ||
      item.learningDifficulty === 'Challenging'
        ? item.learningDifficulty
        : 'Moderate',
    alternativeOptions: Array.isArray(item.alternativeOptions)
      ? item.alternativeOptions.slice(0, 4)
      : [],
  }));
}

export async function generateCareerRoadmap(
  profile: StudentProfile,
  goal: string
): Promise<CareerRoadmap> {
  const ai = getAiClient();

  const prompt = `
Create a personalised, practical career roadmap for this student's goal: "${goal}".

Student Context:
- Education Level: ${profile.educationLevel} (${profile.streamOrDegree || 'General'} ${profile.collegeAndYear || ''})
- Current Technical Skills: ${profile.technicalSkills.join(', ') || 'Beginner'}
- Current Non-Technical Skills: ${profile.nonTechnicalSkills.join(', ') || 'General'}
- Preferred Learning Style: ${profile.learningStyle}
- Available Daily Time: ${profile.dailyLearningTime}

Requirements:
- Create 5 to 6 sequential milestones spanning both "Short-Term" and "Long-Term" phases.
- Include realistic timeframes (e.g., Weeks 1-3, Weeks 4-7, etc., totaling 12 to 20 weeks).
- Cover skills to acquire, courses to complete, certifications to consider (without inventing fake credentials), projects to build, portfolio requirements, internship preparation, and job preparation appropriate for ${profile.educationLevel}.
- Each milestone must have 2 to 3 concrete, actionable tasks.
`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS AI, a structured curriculum and career roadmap architect. Be realistic and specific.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          totalWeeks: { type: Type.INTEGER },
          overview: { type: Type.STRING },
          milestones: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phase: { type: Type.STRING, enum: ['Short-Term', 'Long-Term'] },
                timeframe: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                category: {
                  type: Type.STRING,
                  enum: [
                    'Skills',
                    'Course',
                    'Certification',
                    'Project',
                    'Portfolio',
                    'Internship Prep',
                    'Job Prep',
                  ],
                },
                taskTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'phase',
                'timeframe',
                'title',
                'description',
                'category',
                'taskTitles',
              ],
            },
          },
        },
        required: ['totalWeeks', 'overview', 'milestones'],
      },
    },
  });

  const parsed = parseJsonSafe<{
    totalWeeks: number;
    overview: string;
    milestones: {
      phase: 'Short-Term' | 'Long-Term';
      timeframe: string;
      title: string;
      description: string;
      category: CareerRoadmap['milestones'][number]['category'];
      taskTitles: string[];
    }[];
  }>(response.text, 'career roadmap');

  if (!Array.isArray(parsed.milestones) || parsed.milestones.length === 0) {
    throw new Error('Roadmap generation produced no milestones.');
  }

  return {
    goal,
    totalWeeks: Math.max(4, Math.min(52, Number(parsed.totalWeeks) || 16)),
    overview: String(parsed.overview || ''),
    generatedAt: new Date().toISOString(),
    milestones: parsed.milestones.map((m, idx) => ({
      id: `ms-${idx + 1}-${crypto.randomUUID().slice(0, 5)}`,
      phase: m.phase === 'Long-Term' ? 'Long-Term' : 'Short-Term',
      timeframe: String(m.timeframe || `Phase ${idx + 1}`),
      title: String(m.title),
      description: String(m.description),
      category: m.category || 'Skills',
      completed: false,
      tasks: (Array.isArray(m.taskTitles) ? m.taskTitles : []).slice(0, 4).map((t, tIdx) => ({
        id: `task-${idx + 1}-${tIdx + 1}-${crypto.randomUUID().slice(0, 4)}`,
        title: String(t),
        done: false,
      })),
    })),
  };
}

export async function analyzeSkillGaps(
  profile: StudentProfile,
  goal: string
): Promise<SkillItem[]> {
  const ai = getAiClient();

  const prompt = `
Perform a realistic skill-gap analysis for a student aiming for "${goal}".

Student Profile:
- Education: ${profile.educationLevel} (${profile.streamOrDegree || 'General'})
- Existing Technical Skills: ${profile.technicalSkills.join(', ') || 'None'}
- Existing Non-Technical Skills: ${profile.nonTechnicalSkills.join(', ') || 'None'}

Return 8 essential skills (mix of Technical, Core CS, Tooling, and Soft Skill). Compare what they already have vs. what they need, assigning realistic currentLevel, targetLevel, status ('Learned' | 'In Progress' | 'Missing'), and progressPct (0-100).
`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS AI, performing accurate skill-gap diagnostics for students.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            category: {
              type: Type.STRING,
              enum: ['Technical', 'Core CS', 'Tooling', 'Soft Skill'],
            },
            currentLevel: {
              type: Type.STRING,
              enum: ['None', 'Beginner', 'Intermediate', 'Advanced'],
            },
            targetLevel: {
              type: Type.STRING,
              enum: ['Beginner', 'Intermediate', 'Advanced'],
            },
            status: {
              type: Type.STRING,
              enum: ['Missing', 'In Progress', 'Learned'],
            },
            progressPct: { type: Type.INTEGER },
          },
          required: [
            'name',
            'category',
            'currentLevel',
            'targetLevel',
            'status',
            'progressPct',
          ],
        },
      },
    },
  });

  const parsed = parseJsonSafe<Omit<SkillItem, 'id'>[]>(response.text, 'skill-gap analysis');
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Skill-gap analysis returned no skills.');
  }

  return parsed.slice(0, 10).map((s, idx) => ({
    id: `sk-${idx + 1}-${crypto.randomUUID().slice(0, 5)}`,
    name: String(s.name),
    category: s.category || 'Technical',
    currentLevel: s.currentLevel || 'None',
    targetLevel: s.targetLevel || 'Intermediate',
    status: s.status || 'Missing',
    progressPct: Math.min(100, Math.max(0, Number(s.progressPct) || 0)),
  }));
}

export async function generateProjectRecommendations(
  profile: StudentProfile,
  goal: string,
  focusTopic?: string
): Promise<ProjectPlan[]> {
  const ai = getAiClient();

  const prompt = `
Generate 2 practical, portfolio-worthy software or career project blueprints tailored to this student.

Student Context:
- Goal: ${goal}
- Education: ${profile.educationLevel} (${profile.streamOrDegree || 'General'})
- Existing Skills: ${profile.technicalSkills.join(', ') || 'Beginner'}
- Interests: ${profile.interests.join(', ') || 'Technology'}
- Daily Time: ${profile.dailyLearningTime}
${focusTopic ? `- Requested Focus / Idea Theme: ${focusTopic}` : ''}

Each project must include a clear problem statement, description, realistic difficulty, technologies, 3-4 core features, 4 sequential development milestones, estimated completion time, and actionable GitHub repository guidance.
`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS AI, a senior engineering mentor helping students build real portfolio projects.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            problemStatement: { type: Type.STRING },
            description: { type: Type.STRING },
            difficulty: {
              type: Type.STRING,
              enum: ['Beginner', 'Intermediate', 'Advanced'],
            },
            technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
            features: { type: Type.ARRAY, items: { type: Type.STRING } },
            milestoneTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimatedTime: { type: Type.STRING },
            githubGuidance: { type: Type.STRING },
          },
          required: [
            'name',
            'problemStatement',
            'description',
            'difficulty',
            'technologies',
            'features',
            'milestoneTitles',
            'estimatedTime',
            'githubGuidance',
          ],
        },
      },
    },
  });

  const parsed = parseJsonSafe<
    {
      name: string;
      problemStatement: string;
      description: string;
      difficulty: ProjectPlan['difficulty'];
      technologies: string[];
      features: string[];
      milestoneTitles: string[];
      estimatedTime: string;
      githubGuidance: string;
    }[]
  >(response.text, 'project builder');

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Project generation returned empty results.');
  }

  return parsed.slice(0, 3).map((p, idx) => ({
    id: `proj-${idx + 1}-${crypto.randomUUID().slice(0, 6)}`,
    name: String(p.name),
    problemStatement: String(p.problemStatement),
    description: String(p.description),
    difficulty: p.difficulty || 'Intermediate',
    technologies: Array.isArray(p.technologies) ? p.technologies.slice(0, 8) : [],
    features: Array.isArray(p.features) ? p.features.slice(0, 6) : [],
    milestones: (Array.isArray(p.milestoneTitles) ? p.milestoneTitles : [])
      .slice(0, 6)
      .map((title, mIdx) => ({
        id: `pm-${idx + 1}-${mIdx + 1}-${crypto.randomUUID().slice(0, 4)}`,
        title: String(title),
        done: false,
      })),
    estimatedTime: String(p.estimatedTime || '2 weeks'),
    githubGuidance: String(p.githubGuidance || ''),
    status: 'Planned',
  }));
}

export async function generateWeeklyActionPlan(
  workspace: StudentWorkspace
): Promise<WeeklyPlan> {
  const ai = getAiClient();
  const pendingMilestones =
    workspace.roadmap?.milestones
      .filter((m) => !m.completed)
      .slice(0, 2)
      .map((m) => `${m.timeframe}: ${m.title}`)
      .join('; ') || 'No roadmap milestones yet';

  const missingSkills = workspace.skills
    .filter((s) => s.status !== 'Learned')
    .slice(0, 4)
    .map((s) => `${s.name} (${s.status})`)
    .join(', ');

  const activeProjects = workspace.projects
    .filter((p) => p.status !== 'Completed')
    .slice(0, 2)
    .map((p) => `${p.name} [${p.status}]`)
    .join(', ');

  const prompt = `
Generate a personalised 6-day (Mon–Sat) weekly career action plan and weekly progress report for this student.

Student Context:
- Name: ${workspace.profile.name}
- Education: ${workspace.profile.educationLevel} (${workspace.profile.streamOrDegree})
- Goal: ${workspace.profile.currentGoal || workspace.profile.careerAmbitions || 'Explore tech career'}
- Daily Learning Time Budget: ${workspace.profile.dailyLearningTime}
- Learning Style: ${workspace.profile.learningStyle}
- Next Roadmap Milestones: ${pendingMilestones}
- Skills Needed: ${missingSkills || 'Assess skills first'}
- Active Projects: ${activeProjects || 'None started yet'}
- Bookmarked Opportunities Count: ${workspace.opportunityTracking.bookmarkedIds.length}

Rules:
- Respect the student's ${workspace.profile.dailyLearningTime} daily budget.
- Explain clearly why each task is recommended based on their profile and roadmap.
- Include 3 concise weekly career report highlights summarizing strengths, current bottlenecks, and next focus.
`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS AI, an action-oriented personal career coach. Tell the student exactly what to do next.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          weekTitle: { type: Type.STRING },
          summary: { type: Type.STRING },
          reportHighlights: { type: Type.ARRAY, items: { type: Type.STRING } },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                title: { type: Type.STRING },
                module: {
                  type: Type.STRING,
                  enum: ['Learn', 'Project', 'Opportunity', 'Roadmap'],
                },
                durationMinutes: { type: Type.INTEGER },
                whyRecommended: { type: Type.STRING },
              },
              required: ['day', 'title', 'module', 'durationMinutes', 'whyRecommended'],
            },
          },
        },
        required: ['weekTitle', 'summary', 'reportHighlights', 'tasks'],
      },
    },
  });

  const parsed = parseJsonSafe<{
    weekTitle: string;
    summary: string;
    reportHighlights: string[];
    tasks: {
      day: string;
      title: string;
      module: 'Learn' | 'Project' | 'Opportunity' | 'Roadmap';
      durationMinutes: number;
      whyRecommended: string;
    }[];
  }>(response.text, 'weekly action plan');

  if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
    throw new Error('Weekly plan returned no tasks.');
  }

  return {
    weekTitle: String(parsed.weekTitle || 'Personalised Weekly Action Plan'),
    summary: String(parsed.summary || ''),
    reportHighlights: Array.isArray(parsed.reportHighlights)
      ? parsed.reportHighlights.slice(0, 4)
      : [],
    generatedAt: new Date().toISOString(),
    tasks: parsed.tasks.slice(0, 7).map((t, idx) => ({
      id: `wt-${idx + 1}-${crypto.randomUUID().slice(0, 5)}`,
      day: String(t.day || `Day ${idx + 1}`),
      title: String(t.title),
      module: t.module || 'Learn',
      durationMinutes: Math.max(15, Math.min(240, Number(t.durationMinutes) || 60)),
      whyRecommended: String(t.whyRecommended || ''),
      done: false,
    })),
  };
}

export async function matchOpportunitiesWithAI(
  profile: StudentProfile,
  opportunities: OpportunityItem[]
): Promise<{ opportunityId: string; fitScore: number; reason: string }[]> {
  const ai = getAiClient();

  const compactOpps = opportunities.map((o) => ({
    id: o.id,
    title: o.title,
    category: o.category,
    eligibility: o.eligibility,
    skillsRequired: o.skillsRequired,
  }));

  const prompt = `
Rank the top 4 most relevant opportunities for this student and explain why each fits.

Student:
- Education: ${profile.educationLevel} (${profile.streamOrDegree})
- Goal: ${profile.currentGoal || profile.careerAmbitions}
- Skills: ${profile.technicalSkills.join(', ') || 'Beginner'}

Available Opportunities (only reference IDs from this exact list):
${JSON.stringify(compactOpps)}
`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS AI. Only recommend opportunity IDs present in the provided list. Never invent URLs or deadlines.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            opportunityId: { type: Type.STRING },
            fitScore: { type: Type.INTEGER },
            reason: { type: Type.STRING },
          },
          required: ['opportunityId', 'fitScore', 'reason'],
        },
      },
    },
  });

  const parsed = parseJsonSafe<
    { opportunityId: string; fitScore: number; reason: string }[]
  >(response.text, 'opportunity matching');

  const validIds = new Set(opportunities.map((o) => o.id));
  return (Array.isArray(parsed) ? parsed : [])
    .filter((item) => validIds.has(item.opportunityId))
    .slice(0, 4);
}

export async function runCareerAgentTurn(
  workspace: StudentWorkspace,
  userMessage: string,
  opportunities: OpportunityItem[]
): Promise<{ reply: string; recommendedActions: AgentActionLink[] }> {
  const ai = getAiClient();

  const roadmapProgress = workspace.roadmap
    ? `${workspace.roadmap.milestones.filter((m) => m.completed).length}/${workspace.roadmap.milestones.length} milestones completed for goal "${workspace.roadmap.goal}"`
    : 'No roadmap generated yet';

  const recentHistory = workspace.chatHistory
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'CareerOS Agent'}: ${m.content}`)
    .join('\n');

  const bookmarkedTitles = opportunities
    .filter((o) => workspace.opportunityTracking.bookmarkedIds.includes(o.id))
    .map((o) => o.title);

  const prompt = `
Student Full Context:
- Name: ${workspace.profile.name}
- Education: ${workspace.profile.educationLevel}, ${workspace.profile.streamOrDegree}, ${workspace.profile.collegeAndYear}
- Goal: ${workspace.profile.currentGoal || workspace.profile.careerAmbitions || 'Undecided'}
- Daily Learning Time: ${workspace.profile.dailyLearningTime}, Style: ${workspace.profile.learningStyle}
- Technical Skills: ${workspace.profile.technicalSkills.join(', ') || 'None listed'}
- Career Recommendations: ${workspace.recommendations.map((r) => `${r.title} (${r.matchPercentage}%)`).join(', ') || 'Assessment not completed yet'}
- Roadmap Status: ${roadmapProgress}
- Skill Gaps: ${workspace.skills.filter((s) => s.status !== 'Learned').map((s) => `${s.name} [${s.status}]`).join(', ') || 'None analyzed'}
- Active Projects: ${workspace.projects.map((p) => `${p.name} (${p.status})`).join(', ') || 'No projects yet'}
- Bookmarked Opportunities: ${bookmarkedTitles.join(', ') || 'None yet'}
- Weekly Plan Tasks Pending: ${workspace.weeklyPlan?.tasks.filter((t) => !t.done).map((t) => t.title).join('; ') || 'No weekly plan generated'}
- Learning Streak: ${workspace.streakDays} days

Recent Conversation:
${recentHistory}

Student Question / Request:
"${userMessage}"

Instructions:
- Be concrete, personal, and deeply connected to the student's actual data above.
- Always explain WHY you recommend an action (referencing their education, skills, roadmap, or projects).
- Never invent active deadlines or fake job openings.
- Suggest 1 to 3 relevant CareerOS module links in recommendedActions using only valid tab names: 'dashboard', 'discovery', 'roadmap', 'learn', 'projects', 'opportunities', 'agent', 'profile'.
`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are the CareerOS Personal AI Career Agent. You know the student profile, roadmap, skills, projects, and opportunities. Give clear, actionable guidance formatted cleanly with markdown bullets when helpful.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          recommendedActions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                tab: {
                  type: Type.STRING,
                  enum: [
                    'dashboard',
                    'discovery',
                    'roadmap',
                    'learn',
                    'projects',
                    'opportunities',
                    'agent',
                    'profile',
                  ],
                },
                reason: { type: Type.STRING },
              },
              required: ['label', 'tab', 'reason'],
            },
          },
        },
        required: ['reply', 'recommendedActions'],
      },
    },
  });

  const parsed = parseJsonSafe<{
    reply: string;
    recommendedActions: AgentActionLink[];
  }>(response.text, 'career agent chat');

  return {
    reply: String(parsed.reply || 'Let me know what career step you want to focus on next.'),
    recommendedActions: Array.isArray(parsed.recommendedActions)
      ? parsed.recommendedActions.slice(0, 3)
      : [],
  };
}
