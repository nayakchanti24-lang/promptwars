import type { StudentWorkspace } from '../types/career';

export function computeProfileCompletion(workspace: StudentWorkspace): number {
  const p = workspace.profile;
  const checks = [
    Boolean(p.name.trim()),
    Boolean(p.educationLevel),
    Boolean(p.streamOrDegree.trim()),
    p.favoriteSubjects.length > 0,
    p.interests.length > 0,
    p.technicalSkills.length > 0 || p.nonTechnicalSkills.length > 0,
    Boolean(p.careerAmbitions.trim()),
    Boolean(p.learningStyle),
    Boolean(p.dailyLearningTime),
    Boolean(p.currentGoal.trim()),
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

export function computeRoadmapProgress(workspace: StudentWorkspace): number {
  const ms = workspace.roadmap?.milestones ?? [];
  if (ms.length === 0) return 0;
  const completed = ms.filter((m) => m.completed).length;
  return Math.round((completed / ms.length) * 100);
}

export function computeCareerReadiness(workspace: StudentWorkspace): number {
  const profileScore = computeProfileCompletion(workspace) * 0.2;
  const discoveryScore = workspace.recommendations.length > 0 ? 15 : 0;
  const roadmapScore = computeRoadmapProgress(workspace) * 0.25;

  const skills = workspace.skills;
  const avgSkill =
    skills.length > 0
      ? skills.reduce((acc, s) => acc + s.progressPct, 0) / skills.length
      : Math.min(workspace.profile.technicalSkills.length * 12, 50);
  const skillScore = avgSkill * 0.2;

  const projectProgress =
    workspace.projects.length > 0
      ? (workspace.projects.filter((p) => p.status !== 'Planned').length /
          workspace.projects.length) *
        10
      : 0;

  const weeklyTasks = workspace.weeklyPlan?.tasks ?? [];
  const weeklyScore =
    weeklyTasks.length > 0
      ? (weeklyTasks.filter((t) => t.done).length / weeklyTasks.length) * 10
      : 0;

  return Math.min(
    100,
    Math.round(profileScore + discoveryScore + roadmapScore + skillScore + projectProgress + weeklyScore)
  );
}

export function computeSkillRadarAxes(workspace: StudentWorkspace): {
  label: string;
  value: number;
}[] {
  const skills = workspace.skills;
  const avgByCat = (cat: string, fallback: number) => {
    const filtered = skills.filter((s) => s.category === cat);
    if (filtered.length === 0) return fallback;
    return Math.round(filtered.reduce((a, b) => a + b.progressPct, 0) / filtered.length);
  };

  const projectScore =
    workspace.projects.length === 0
      ? 15
      : Math.min(
          100,
          Math.round(
            workspace.projects.reduce((acc, p) => {
              const done = p.milestones.filter((m) => m.done).length;
              const pct = p.milestones.length > 0 ? (done / p.milestones.length) * 100 : 20;
              return acc + pct;
            }, 0) / workspace.projects.length
          )
        );

  const oppScore = Math.min(
    100,
    workspace.opportunityTracking.bookmarkedIds.length * 22 +
      Object.values(workspace.opportunityTracking.statuses).filter(
        (s) => s === 'Applied' || s === 'Shortlisted' || s === 'Accepted'
      ).length *
        25
  );

  return [
    { label: 'Technical', value: avgByCat('Technical', 30) },
    { label: 'Core CS', value: avgByCat('Core CS', 25) },
    { label: 'Tooling', value: avgByCat('Tooling', 35) },
    { label: 'Projects', value: projectScore },
    { label: 'Soft Skills', value: avgByCat('Soft Skill', 55) },
    { label: 'Execution', value: Math.max(20, oppScore) },
  ];
}
