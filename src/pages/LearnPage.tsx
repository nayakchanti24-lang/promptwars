import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import type { SkillItem } from '../types/career';

export function LearnPage() {
  const {
    workspace,
    analyzeSkills,
    updateSkillStatus,
    toggleResource,
    busyAction,
  } = useCareer();

  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [platformFilter, setPlatformFilter] = useState<string>('All');
  const [freeOnly, setFreeOnly] = useState(false);
  const [query, setQuery] = useState('');

  const platforms = useMemo(() => {
    const set = new Set((workspace?.resources ?? []).map((r) => r.platform));
    return ['All', ...Array.from(set)];
  }, [workspace?.resources]);

  if (!workspace) return null;

  const filteredResources = workspace.resources.filter((res) => {
    if (levelFilter !== 'All' && res.level !== levelFilter) return false;
    if (platformFilter !== 'All' && res.platform !== platformFilter) return false;
    if (freeOnly && !res.isFree) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        res.title.toLowerCase().includes(q) ||
        res.skillTag.toLowerCase().includes(q) ||
        res.platform.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleStatusChange = (skill: SkillItem, status: SkillItem['status']) => {
    const pct = status === 'Learned' ? 100 : status === 'In Progress' ? 50 : 10;
    updateSkillStatus(skill.id, { status, progressPct: pct });
  };

  return (
    <div className="space-y-6">
      {/* Skill-Gap Analysis */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <p className="text-xs font-semibold text-violet-700">Skill-Gap Analysis</p>
            <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Skills needed for {workspace.profile.currentGoal || 'your career goal'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Track what you already know, update learning progress, and run Gemini AI to refresh
              skill gaps whenever your goal shifts.
            </p>
          </div>
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={() => analyzeSkills(workspace.profile.currentGoal)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            {busyAction?.includes('skill gaps') ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>Run AI Skill-Gap Analysis</span>
          </button>
        </div>

        {workspace.skills.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">Skill</th>
                  <th className="py-2.5 px-3 font-semibold">Category</th>
                  <th className="py-2.5 px-3 font-semibold">Current → Target</th>
                  <th className="py-2.5 px-3 font-semibold">Progress</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workspace.skills.map((skill) => (
                  <tr key={skill.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-medium text-slate-900">{skill.name}</td>
                    <td className="py-3 px-3 text-xs text-slate-600">{skill.category}</td>
                    <td className="py-3 px-3 text-xs text-slate-600">
                      {skill.currentLevel} → {skill.targetLevel}
                    </td>
                    <td className="py-3 px-3 w-36">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              skill.status === 'Learned'
                                ? 'bg-emerald-600'
                                : skill.status === 'In Progress'
                                ? 'bg-violet-600'
                                : 'bg-amber-500'
                            }`}
                            style={{ width: `${skill.progressPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-slate-600 tabular-nums w-9 text-right">
                          {skill.progressPct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <select
                        aria-label={`Status for ${skill.name}`}
                        value={skill.status}
                        onChange={(e) =>
                          handleStatusChange(skill, e.target.value as SkillItem['status'])
                        }
                        className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer"
                      >
                        <option value="Missing">Missing</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Learned">Learned</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-600">
              Click “Run AI Skill-Gap Analysis” to generate a personalised skills checklist for your
              goal.
            </p>
          </div>
        )}
      </section>

      {/* Curated Learning Centre */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Verified Learning Resources & Free Courses
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Curated courses from freeCodeCamp, Coursera, edX, NPTEL, SWAYAM, The Odin Project,
              W3Schools, and GitHub Skills.
            </p>
          </div>
          <div className="text-xs text-slate-600 tabular-nums">
            {workspace.resources.filter((r) => r.completed).length} / {workspace.resources.length}{' '}
            completed
          </div>
        </div>

        {/* Filters */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    levelFilter === lvl
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by platform"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer"
            >
              {platforms.map((p) => (
                <option key={p} value={p}>
                  {p === 'All' ? 'All Platforms' : p}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFreeOnly(!freeOnly)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                freeOnly
                  ? 'bg-violet-50 border-violet-600 text-violet-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Free Courses Only
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic or platform..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>
        </div>

        {/* Resource Cards */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map((res) => (
            <article
              key={res.id}
              className="p-4 rounded-xl border border-slate-200/90 bg-[#FCFBFF] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-violet-700">{res.platform}</span>
                  <span className="tabular-nums">
                    {res.level} · {res.estimatedHours}h · {res.isFree ? 'Free' : 'Audit / Paid'}
                  </span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900 mt-1.5">
                  {res.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">Focus skill: {res.skillTag}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/70">
                <button
                  type="button"
                  onClick={() => toggleResource(res.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  {res.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400" />
                  )}
                  <span>{res.completed ? 'Completed' : 'Mark Done'}</span>
                </button>

                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
                >
                  <span>Open Course</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>

        {filteredResources.length === 0 && (
          <p className="text-center text-sm text-slate-500 py-8">
            No learning resources match your current filters.
          </p>
        )}
      </section>
    </div>
  );
}
