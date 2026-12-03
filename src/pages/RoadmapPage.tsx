import React, { useState } from 'react';
import { CheckCircle2, Circle, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import { computeRoadmapProgress } from '../utils/careerMetrics';

export function RoadmapPage() {
  const { workspace, generateRoadmap, toggleMilestone, busyAction } = useCareer();
  const [goalInput, setGoalInput] = useState(workspace?.profile.currentGoal ?? '');
  const [phaseFilter, setPhaseFilter] = useState<'All' | 'Short-Term' | 'Long-Term' | 'Upcoming'>('All');

  if (!workspace) return null;

  const roadmap = workspace.roadmap;
  const completionPct = computeRoadmapProgress(workspace);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = goalInput.trim() || workspace.profile.currentGoal || 'Full Stack Developer';
    await generateRoadmap(target);
  };

  const filteredMilestones = (roadmap?.milestones ?? []).filter((m) => {
    if (phaseFilter === 'Upcoming') return !m.completed;
    if (phaseFilter === 'Short-Term') return m.phase === 'Short-Term';
    if (phaseFilter === 'Long-Term') return m.phase === 'Long-Term';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Goal Editor & Generator */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-violet-700">Personalised Career Roadmap</p>
            <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
              {roadmap ? roadmap.goal : 'Generate Your Step-by-Step Roadmap'}
            </h1>
            {roadmap && (
              <p className="text-sm text-slate-600 mt-1 max-w-3xl">{roadmap.overview}</p>
            )}
          </div>

          {roadmap && (
            <div className="px-4 py-3 rounded-xl bg-[#F8F7FC] border border-slate-200/80 shrink-0 text-right">
              <p className="text-xs text-slate-500">Overall Completion</p>
              <p className="font-display text-2xl font-bold text-violet-700 tabular-nums">
                {completionPct}%
              </p>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {roadmap.totalWeeks}-week plan
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleGenerate} className="mt-6 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            placeholder="Enter or edit your career goal (e.g., Full Stack Developer, Data Scientist)"
            className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
          <button
            type="submit"
            disabled={Boolean(busyAction)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {busyAction?.includes('roadmap') ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : roadmap ? (
              <RefreshCw className="w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{roadmap ? 'Regenerate Roadmap' : 'Generate AI Roadmap'}</span>
          </button>
        </form>
      </section>

      {/* Timeline */}
      {roadmap ? (
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {(['All', 'Short-Term', 'Long-Term', 'Upcoming'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPhaseFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    phaseFilter === tab
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              {roadmap.milestones.filter((m) => m.completed).length} of{' '}
              {roadmap.milestones.length} milestones completed
            </p>
          </div>

          <div className="mt-6 space-y-6">
            {filteredMilestones.map((ms, idx) => (
              <div
                key={ms.id}
                className="relative pl-8 pb-6 border-b border-slate-100 last:border-b-0 last:pb-0"
              >
                {/* Timeline vertical line */}
                {idx < filteredMilestones.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-3 top-7 bottom-0 w-px bg-slate-200"
                  />
                )}

                <button
                  type="button"
                  onClick={() => toggleMilestone(ms.id)}
                  aria-label={`Toggle milestone ${ms.title}`}
                  className="absolute left-0 top-0.5 text-violet-700 hover:text-violet-900 cursor-pointer"
                >
                  {ms.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 bg-white" />
                  ) : (
                    <Circle className="w-6 h-6 text-slate-300 bg-white" />
                  )}
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-violet-700">{ms.timeframe}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ms.phase}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ms.category}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleMilestone(ms.id)}
                    className={`text-xs font-semibold px-3 py-1 rounded-lg border transition-colors cursor-pointer ${
                      ms.completed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {ms.completed ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>

                <h3
                  className={`font-display text-base font-bold mt-1.5 ${
                    ms.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                  }`}
                >
                  {ms.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1">{ms.description}</p>

                {ms.tasks.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {ms.tasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleMilestone(ms.id, task.id)}
                        className="w-full flex items-center gap-2.5 text-left py-1.5 px-3 rounded-lg bg-[#F8F7FC] hover:bg-violet-50/70 transition-colors cursor-pointer"
                      >
                        {task.done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span
                          className={`text-xs ${
                            task.done ? 'line-through text-slate-400' : 'text-slate-700'
                          }`}
                        >
                          {task.title}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-12 text-center">
          <p className="text-sm text-slate-600">
            Enter a career goal above and click “Generate AI Roadmap” to build your milestone
            timeline.
          </p>
        </div>
      )}
    </div>
  );
}
