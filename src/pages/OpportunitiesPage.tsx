import { useState } from 'react';
import {
  Bell,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import type { ApplicationStatus, OpportunityCategory } from '../types/career';

const CATEGORIES: ('All' | OpportunityCategory)[] = [
  'All',
  'Hackathon',
  'Buildathon',
  'Ideathon',
  'Coding Competition',
  'Internship',
  'Scholarship',
  'Fellowship',
  'Workshop',
  'Developer Event',
];

export function OpportunitiesPage() {
  const { workspace, opportunities, trackOpportunity, matchOpportunities, busyAction } =
    useCareer();

  const [category, setCategory] = useState<'All' | OpportunityCategory>('All');
  const [query, setQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [aiMatches, setAiMatches] = useState<
    Record<string, { fitScore: number; reason: string }>
  >({});
  const [reminderDrafts, setReminderDrafts] = useState<Record<string, string>>({});

  if (!workspace) return null;

  const { bookmarkedIds, statuses, reminders } = workspace.opportunityTracking;

  const filtered = opportunities.filter((opp) => {
    if (category !== 'All' && opp.category !== category) return false;
    if (bookmarkedOnly && !bookmarkedIds.includes(opp.id)) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.organization.toLowerCase().includes(q) ||
        opp.skillsRequired.some((s) => s.toLowerCase().includes(q)) ||
        opp.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleMatchAI = async () => {
    const matches = await matchOpportunities();
    const map: Record<string, { fitScore: number; reason: string }> = {};
    for (const m of matches) {
      map[m.opportunityId] = { fitScore: m.fitScore, reason: m.reason };
    }
    setAiMatches(map);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-violet-700">Opportunities Centre</p>
            <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Hackathons, Internships, Fellowships & Developer Events
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-3xl">
              Discover verified programs, bookmark targets, track application statuses, and set
              deadline check-in reminders. Entries without verified fixed deadlines link straight to
              official portals—never fabricated dates.
            </p>
          </div>

          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={handleMatchAI}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
          >
            {busyAction?.includes('Matching') ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>AI Match for My Profile</span>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="mt-6 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hackathons, internships, skills, or organizations..."
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <button
              type="button"
              onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                bookmarkedOnly
                  ? 'bg-violet-50 border-violet-600 text-violet-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Bookmarked ({bookmarkedIds.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Opportunity Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((opp) => {
          const isBookmarked = bookmarkedIds.includes(opp.id);
          const status = statuses[opp.id] ?? 'None';
          const reminder = reminders[opp.id] ?? '';
          const match = aiMatches[opp.id];

          return (
            <article
              key={opp.id}
              className={`bg-white rounded-2xl p-6 border flex flex-col justify-between gap-4 ${
                match ? 'border-violet-600' : 'border-slate-200/90'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-violet-700">{opp.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.organization}</span>
                    {opp.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-amber-700">Sample Entry</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => trackOpportunity(opp.id, { toggleBookmark: true })}
                    aria-label={isBookmarked ? `Remove bookmark for ${opp.title}` : `Bookmark ${opp.title}`}
                    className={`p-2 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                      isBookmarked
                        ? 'bg-violet-50 border-violet-300 text-violet-700'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {isBookmarked ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900 mt-1.5">
                  {opp.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{opp.summary}</p>

                {match && (
                  <div className="mt-3 p-3 rounded-xl bg-[#F5F2FF] border border-violet-200/80 text-xs text-violet-950">
                    <span className="font-semibold tabular-nums">
                      AI Profile Match ({match.fitScore}%):{' '}
                    </span>
                    <span>{match.reason}</span>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">Eligibility:</span>{' '}
                    {opp.eligibility}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Skills:</span>{' '}
                    {opp.skillsRequired.join(' · ')}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Format:</span>{' '}
                    {opp.locationOrRemote}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Deadline:</span>{' '}
                    {opp.deadlineVerified && opp.deadline
                      ? opp.deadline
                      : 'Check official portal for active cycle dates'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`status-${opp.id}`}
                      className="text-xs font-medium text-slate-600"
                    >
                      Status:
                    </label>
                    <select
                      id={`status-${opp.id}`}
                      value={status}
                      onChange={(e) =>
                        trackOpportunity(opp.id, {
                          status: e.target.value as ApplicationStatus,
                        })
                      }
                      className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer"
                    >
                      <option value="None">Not Started</option>
                      <option value="Interested">Interested</option>
                      <option value="Applied">Applied</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Accepted">Accepted</option>
                    </select>
                  </div>

                  <a
                    href={opp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Deadline / Action Reminder */}
                <div className="flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={reminderDrafts[opp.id] ?? reminder}
                    onChange={(e) =>
                      setReminderDrafts((prev) => ({ ...prev, [opp.id]: e.target.value }))
                    }
                    placeholder="Add deadline check or team reminder note..."
                    className="flex-1 px-2.5 py-1 text-xs bg-[#F8F7FC] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      trackOpportunity(opp.id, {
                        reminder: reminderDrafts[opp.id] ?? reminder,
                      })
                    }
                    className="px-2.5 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-50 rounded-lg cursor-pointer"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-12 text-center">
          <p className="text-sm text-slate-600">
            No opportunities match your search or category filters.
          </p>
        </div>
      )}
    </div>
  );
}
