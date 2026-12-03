import React, { useState } from 'react';
import { Check, ExternalLink, Github, Loader2, Star } from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import type {
  DailyLearningTime,
  EducationLevel,
  LearningStyle,
} from '../types/career';

const EDUCATION_LEVELS: EducationLevel[] = [
  'Class 10',
  'Intermediate MPC',
  'Intermediate BiPC',
  'Commerce',
  'Arts and Humanities',
  'Diploma',
  'B.Tech',
  'Degree',
  'Postgraduate',
];

const LEARNING_STYLES: LearningStyle[] = [
  'Hands-on projects',
  'Structured video courses',
  'Reading & documentation',
  'Peer & hackathon sprints',
];

const DAILY_TIMES: DailyLearningTime[] = ['30 mins', '1 hour', '2 hours', '3+ hours'];

export function ProfilePage() {
  const { workspace, saveProfile, connectGitHub, busyAction } = useCareer();
  const p = workspace?.profile;

  const [name, setName] = useState(p?.name ?? '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    p?.educationLevel ?? 'B.Tech'
  );
  const [streamOrDegree, setStreamOrDegree] = useState(p?.streamOrDegree ?? '');
  const [collegeAndYear, setCollegeAndYear] = useState(p?.collegeAndYear ?? '');
  const [favoriteSubjects, setFavoriteSubjects] = useState(p?.favoriteSubjects.join(', ') ?? '');
  const [interests, setInterests] = useState(p?.interests.join(', ') ?? '');
  const [technicalSkills, setTechnicalSkills] = useState(p?.technicalSkills.join(', ') ?? '');
  const [nonTechnicalSkills, setNonTechnicalSkills] = useState(
    p?.nonTechnicalSkills.join(', ') ?? ''
  );
  const [careerAmbitions, setCareerAmbitions] = useState(p?.careerAmbitions ?? '');
  const [currentGoal, setCurrentGoal] = useState(p?.currentGoal ?? '');
  const [learningStyle, setLearningStyle] = useState<LearningStyle>(
    p?.learningStyle ?? 'Hands-on projects'
  );
  const [dailyLearningTime, setDailyLearningTime] = useState<DailyLearningTime>(
    p?.dailyLearningTime ?? '1 hour'
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const [ghUsername, setGhUsername] = useState(p?.githubUsername ?? '');
  const [ghError, setGhError] = useState<string | null>(null);

  if (!workspace) return null;

  const splitList = (val: string) =>
    val
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    await saveProfile({
      name,
      educationLevel,
      streamOrDegree,
      collegeAndYear,
      favoriteSubjects: splitList(favoriteSubjects),
      interests: splitList(interests),
      technicalSkills: splitList(technicalSkills),
      nonTechnicalSkills: splitList(nonTechnicalSkills),
      careerAmbitions,
      currentGoal,
      learningStyle,
      dailyLearningTime,
    });
    setSavedNotice(true);
  };

  const handleConnectGitHub = async (e: React.FormEvent) => {
    e.preventDefault();
    setGhError(null);
    if (!ghUsername.trim()) return;
    try {
      await connectGitHub(ghUsername.trim());
    } catch (err) {
      setGhError(err instanceof Error ? err.message : 'Unable to fetch GitHub profile.');
    }
  };

  const gh = workspace.githubSummary;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Student Profile Form */}
      <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6">
        <div className="pb-4 border-b border-slate-100">
          <p className="text-xs font-semibold text-violet-700">Student Profile</p>
          <h1 className="font-display text-xl font-bold text-slate-900 mt-1">
            Academic Background & Career Preferences
          </h1>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Education Level
              </label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Stream or Degree
              </label>
              <input
                type="text"
                value={streamOrDegree}
                onChange={(e) => setStreamOrDegree(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                College / Year
              </label>
              <input
                type="text"
                value={collegeAndYear}
                onChange={(e) => setCollegeAndYear(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Current Career Goal
            </label>
            <input
              type="text"
              value={currentGoal}
              onChange={(e) => setCurrentGoal(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Favourite Subjects (comma-separated)
            </label>
            <input
              type="text"
              value={favoriteSubjects}
              onChange={(e) => setFavoriteSubjects(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Personal Interests (comma-separated)
            </label>
            <input
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Technical Skills (comma-separated)
            </label>
            <input
              type="text"
              value={technicalSkills}
              onChange={(e) => setTechnicalSkills(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Non-Technical Skills (comma-separated)
            </label>
            <input
              type="text"
              value={nonTechnicalSkills}
              onChange={(e) => setNonTechnicalSkills(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Career Ambitions
            </label>
            <textarea
              rows={2}
              value={careerAmbitions}
              onChange={(e) => setCareerAmbitions(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Learning Style
              </label>
              <select
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value as LearningStyle)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
              >
                {LEARNING_STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Daily Learning Time
              </label>
              <select
                value={dailyLearningTime}
                onChange={(e) => setDailyLearningTime(e.target.value as DailyLearningTime)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
              >
                {DAILY_TIMES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between gap-4">
            {savedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Check className="w-4 h-4" />
                <span>Profile saved</span>
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={Boolean(busyAction)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              {busyAction?.includes('Saving') && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </section>

      {/* GitHub Profile Connection */}
      <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5 self-start">
        <div className="pb-4 border-b border-slate-100">
          <p className="text-xs font-semibold text-violet-700">GitHub Integration</p>
          <h2 className="font-display text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Github className="w-5 h-5" />
            <span>Connect Public GitHub Profile</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Sync your public repositories so recruiters and your CareerOS portfolio stay aligned.
          </p>
        </div>

        <form onSubmit={handleConnectGitHub} className="flex gap-2">
          <input
            type="text"
            value={ghUsername}
            onChange={(e) => setGhUsername(e.target.value)}
            placeholder="GitHub username (e.g., octocat)"
            className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
          <button
            type="submit"
            disabled={Boolean(busyAction)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Sync
          </button>
        </form>

        {ghError && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            {ghError}
          </p>
        )}

        {gh ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={gh.avatarUrl}
                alt={gh.name}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover bg-slate-100"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-slate-900 truncate">{gh.name}</p>
                <a
                  href={gh.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-violet-700 hover:underline"
                >
                  <span>@{gh.username}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="text-right text-xs text-slate-600 tabular-nums">
                <p className="font-semibold text-slate-900">{gh.publicRepos} repos</p>
                <p>{gh.followers} followers</p>
              </div>
            </div>

            <p className="text-xs text-slate-600">{gh.bio}</p>

            {gh.repos.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700">Recent Repositories</p>
                {gh.repos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3 rounded-xl bg-[#F8F7FC] hover:bg-violet-50/70 border border-slate-200/70 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {repo.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 tabular-nums shrink-0">
                        <Star className="w-3 h-3" />
                        {repo.stars}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                      {repo.description}
                    </p>
                    <p className="text-[10px] font-mono text-violet-700 mt-1">{repo.language}</p>
                  </a>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            No GitHub profile synced yet. Enter a username above and click Sync to inspect live
            repositories.
          </p>
        )}
      </section>
    </div>
  );
}
