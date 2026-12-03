import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { ReadinessRing, SkillRadarChart } from '../components/Charts';
import { useCareer } from '../context/CareerContext';
import {
  computeCareerReadiness,
  computeProfileCompletion,
  computeRoadmapProgress,
  computeSkillRadarAxes,
} from '../utils/careerMetrics';

export function DashboardPage() {
  const {
    workspace,
    user,
    setActiveTab,
    generateWeeklyPlan,
    toggleWeeklyTask,
    toggleDailyChallenge,
    busyAction,
  } = useCareer();

  if (!workspace) return null;

  const profilePct = computeProfileCompletion(workspace);
  const roadmapPct = computeRoadmapProgress(workspace);
  const readinessScore = computeCareerReadiness(workspace);
  const radarAxes = computeSkillRadarAxes(workspace);

  const skillsLearnedCount = workspace.skills.filter((s) => s.status === 'Learned').length;
  const projectsCompletedCount = workspace.projects.filter((p) => p.status === 'Completed').length;
  const savedOppCount = workspace.opportunityTracking.bookmarkedIds.length;
  const topRecommendation = workspace.recommendations[0];
  const upcomingMilestones =
    workspace.roadmap?.milestones.filter((m) => !m.completed).slice(0, 3) ?? [];

  const weeklyTasks = workspace.weeklyPlan?.tasks ?? [];
  const weeklyDoneCount = weeklyTasks.filter((t) => t.done).length;

  return (
    <div className="space-y-6">
      {/* Welcome & Goal Header */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-violet-700">
            {workspace.profile.educationLevel}
            {workspace.profile.streamOrDegree ? ` · ${workspace.profile.streamOrDegree}` : ''}
            {user?.isDemo ? ' · Demo Student Journey' : ''}
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
            Welcome back, {workspace.profile.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Current goal:{' '}
            <span className="font-semibold text-slate-900">
              {workspace.profile.currentGoal || 'Take AI Career Discovery to pick your target role'}
            </span>
            {topRecommendation ? (
              <span className="text-slate-500">
                {' '}
                · Top match: {topRecommendation.title} ({topRecommendation.matchPercentage}%)
              </span>
            ) : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-[#F8F7FC] border border-slate-200/80">
            <p className="text-[11px] text-slate-500">Profile Completion</p>
            <p className="font-display font-bold text-slate-900 text-base tabular-nums">
              {profilePct}%
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#F8F7FC] border border-slate-200/80">
            <p className="text-[11px] text-slate-500">Learning Streak</p>
            <p className="font-display font-bold text-violet-700 text-base tabular-nums">
              {workspace.streakDays} Days
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
          >
            Edit Profile
          </button>
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Roadmap Progress</p>
          <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {roadmapPct}%
          </p>
          <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-violet-700 rounded-full" style={{ width: `${roadmapPct}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Skills Learned</p>
          <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {skillsLearnedCount} / {workspace.skills.length || 0}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className="mt-3 text-xs font-medium text-violet-700 hover:underline cursor-pointer"
          >
            View skill gaps
          </button>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Projects Built</p>
          <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {projectsCompletedCount} / {workspace.projects.length}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className="mt-3 text-xs font-medium text-violet-700 hover:underline cursor-pointer"
          >
            Open project builder
          </button>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Saved Opportunities</p>
          <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {savedOppCount}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('opportunities')}
            className="mt-3 text-xs font-medium text-violet-700 hover:underline cursor-pointer"
          >
            Explore events
          </button>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white border border-slate-200/90 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Weekly Tasks Done</p>
          <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {weeklyDoneCount} / {weeklyTasks.length}
          </p>
          <p className="mt-3 text-xs text-slate-500">
            {workspace.profile.dailyLearningTime}/day budget
          </p>
        </div>
      </section>

      {/* Main Split: Weekly Action Plan & Readiness Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly AI Action Plan & Today's Tasks */}
        <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <p className="text-xs font-semibold text-violet-700">Personalised Weekly Action Plan</p>
              <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                {workspace.weeklyPlan?.weekTitle || 'Generate Your Weekly Plan'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => generateWeeklyPlan()}
              disabled={Boolean(busyAction)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-violet-700 bg-violet-50 hover:bg-violet-100 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {busyAction?.includes('weekly') ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>{workspace.weeklyPlan ? 'Regenerate Plan' : 'Generate Weekly Plan'}</span>
            </button>
          </div>

          {workspace.weeklyPlan ? (
            <>
              <p className="text-sm text-slate-600 mt-4 leading-relaxed">
                {workspace.weeklyPlan.summary}
              </p>

              <div className="mt-5 divide-y divide-slate-100">
                {workspace.weeklyPlan.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="py-3.5 flex items-start gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => toggleWeeklyTask(task.id)}
                      aria-label={`Mark ${task.title} complete`}
                      className="mt-0.5 text-violet-700 hover:text-violet-900 shrink-0 cursor-pointer"
                    >
                      {task.done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">{task.day}</span>
                        <span aria-hidden="true">·</span>
                        <span>{task.module}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{task.durationMinutes} mins</span>
                      </div>
                      <p
                        className={`text-sm font-medium mt-0.5 ${
                          task.done ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{task.whyRecommended}</p>
                    </div>
                  </div>
                ))}
              </div>

              {workspace.weeklyPlan.reportHighlights.length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    AI Weekly Career Report
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                    {workspace.weeklyPlan.reportHighlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="py-12 text-center">
              <p className="text-sm text-slate-600">
                No weekly plan generated yet. Click “Generate Weekly Plan” to get a tailored 6-day
                schedule based on your {workspace.profile.dailyLearningTime} daily budget.
              </p>
            </div>
          )}
        </section>

        {/* Readiness Ring, Skill Radar & Daily Challenge */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-6">
            <ReadinessRing value={readinessScore} label="Career Readiness Score" />
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-700 mb-2">Skill Radar Profile</p>
              <SkillRadarChart axes={radarAxes} />
            </div>
          </section>

          <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-violet-700">Daily Career Challenge</p>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                {workspace.dailyChallenge.date}
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 mt-1.5">
              {workspace.dailyChallenge.title}
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              {workspace.dailyChallenge.prompt}
            </p>
            <button
              type="button"
              onClick={() => toggleDailyChallenge()}
              className={`mt-4 w-full py-2 px-4 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                workspace.dailyChallenge.completed
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {workspace.dailyChallenge.completed
                ? 'Completed Today (+1 Streak)'
                : 'Mark Challenge Completed'}
            </button>
          </section>
        </div>
      </div>

      {/* Bottom Row: Upcoming Milestones & Achievement Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="font-display text-base font-bold text-slate-900">
              Upcoming Roadmap Milestones
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('roadmap')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline cursor-pointer"
            >
              <span>Open Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingMilestones.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {upcomingMilestones.map((m) => (
                <div key={m.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-mono text-violet-700">{m.timeframe}</span>
                      <span aria-hidden="true">·</span>
                      <span>{m.phase}</span>
                      <span aria-hidden="true">·</span>
                      <span>{m.category}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">{m.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{m.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-600">
                {workspace.roadmap
                  ? 'All current roadmap milestones are complete!'
                  : 'Generate your personalised career roadmap to view upcoming milestones.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('roadmap')}
                className="mt-3 px-4 py-2 bg-violet-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Go to Career Roadmap
              </button>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="font-display text-base font-bold text-slate-900">
              Student Achievement Badges
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {workspace.badges.filter((b) => b.earned).length} / {workspace.badges.length} Earned
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {workspace.badges.map((badge) => (
              <div
                key={badge.id}
                className={`p-3.5 rounded-xl border ${
                  badge.earned
                    ? 'bg-[#F8F6FF] border-violet-200'
                    : 'bg-slate-50/70 border-slate-200/70 opacity-65'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Award
                    className={`w-4 h-4 shrink-0 ${
                      badge.earned ? 'text-violet-700' : 'text-slate-400'
                    }`}
                  />
                  <p className="text-xs font-semibold text-slate-900">{badge.title}</p>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-snug">{badge.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
