import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderGit2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import type { ProjectPlan } from '../types/career';

export function ProjectsPage() {
  const { workspace, generateProjects, toggleProjectMilestone, busyAction } = useCareer();
  const [focusTopic, setFocusTopic] = useState('');
  const [repoDrafts, setRepoDrafts] = useState<Record<string, string>>({});

  if (!workspace) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await generateProjects(focusTopic.trim() || undefined, false);
    setFocusTopic('');
  };

  const handleSaveRepo = async (project: ProjectPlan) => {
    const url = (repoDrafts[project.id] ?? project.repoUrl ?? '').trim();
    if (!url.startsWith('https://')) return;
    await toggleProjectMilestone(project.id, { repoUrl: url });
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
        <p className="text-xs font-semibold text-violet-700">AI Project Builder</p>
        <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
          Build portfolio projects matched to your goal
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Gemini generates practical project blueprints based on your current skills (
          {workspace.profile.technicalSkills.join(', ') || 'Beginner'}) and target role (
          {workspace.profile.currentGoal || 'Career Discovery'}).
        </p>

        <form onSubmit={handleGenerate} className="mt-5 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={focusTopic}
            onChange={(e) => setFocusTopic(e.target.value)}
            placeholder="Optional theme (e.g., AI Study Helper, Healthcare, FinTech, Climate)"
            className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
          <button
            type="submit"
            disabled={Boolean(busyAction)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {busyAction?.includes('project') ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>Generate AI Project Plan</span>
          </button>
        </form>
      </section>

      {workspace.projects.length > 0 ? (
        <div className="space-y-5">
          {workspace.projects.map((project) => {
            const doneCount = project.milestones.filter((m) => m.done).length;
            const totalCount = project.milestones.length;
            return (
              <article
                key={project.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-violet-700">{project.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.estimatedTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>Status: {project.status}</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900 mt-1">
                      {project.name}
                    </h2>
                  </div>

                  <select
                    aria-label={`Project status for ${project.name}`}
                    value={project.status}
                    onChange={(e) =>
                      toggleProjectMilestone(project.id, {
                        status: e.target.value as ProjectPlan['status'],
                      })
                    }
                    className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer self-start"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Problem Statement</p>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                        {project.problemStatement}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Solution Architecture</p>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                        {project.description}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Technologies</p>
                      <p className="text-xs text-slate-700 mt-1 font-mono">
                        {project.technologies.join(' · ')}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Core Features</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 list-disc pl-4">
                        {project.features.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-700">Development Milestones</p>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {doneCount} / {totalCount}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {project.milestones.map((ms) => (
                        <button
                          key={ms.id}
                          type="button"
                          onClick={() =>
                            toggleProjectMilestone(project.id, { milestoneId: ms.id })
                          }
                          className="w-full flex items-start gap-2.5 text-left p-3 rounded-xl bg-[#F8F7FC] hover:bg-violet-50/70 transition-colors cursor-pointer"
                        >
                          {ms.done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <span
                            className={`text-xs leading-snug ${
                              ms.done ? 'line-through text-slate-400' : 'text-slate-800'
                            }`}
                          >
                            {ms.title}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <FolderGit2 className="w-3.5 h-3.5 text-violet-700" />
                        <span>GitHub Repository Guidance</span>
                      </p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {project.githubGuidance}
                      </p>

                      <div className="mt-3 flex gap-2">
                        <input
                          type="url"
                          value={repoDrafts[project.id] ?? project.repoUrl ?? ''}
                          onChange={(e) =>
                            setRepoDrafts((prev) => ({
                              ...prev,
                              [project.id]: e.target.value,
                            }))
                          }
                          placeholder="https://github.com/username/project"
                          className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveRepo(project)}
                          className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                        >
                          Save Link
                        </button>
                      </div>
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-violet-700 hover:underline"
                        >
                          <span>View saved repository</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-12 text-center">
          <p className="text-sm text-slate-600">
            No projects generated yet. Click “Generate AI Project Plan” above to create tailored
            project blueprints with milestones and GitHub steps.
          </p>
        </div>
      )}
    </div>
  );
}
