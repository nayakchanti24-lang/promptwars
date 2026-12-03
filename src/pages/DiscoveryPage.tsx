import React, { useState } from 'react';
import { ArrowRight, Compass, Loader2, Sparkles } from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import type { AssessmentAnswers, CareerRecommendation } from '../types/career';

export function DiscoveryPage() {
  const { workspace, runDiscovery, generateRoadmap, setActiveTab, busyAction } = useCareer();
  const prev = workspace?.assessmentAnswers;

  const [answers, setAnswers] = useState<AssessmentAnswers>({
    interests: prev?.interests ?? workspace?.profile.interests.join(', ') ?? '',
    aptitudePreference: prev?.aptitudePreference ?? '',
    problemSolvingStyle: prev?.problemSolvingStyle ?? '',
    creativityLevel: prev?.creativityLevel ?? '',
    technicalComfort: prev?.technicalComfort ?? '',
    communicationPreference: prev?.communicationPreference ?? '',
    workEnvironment: prev?.workEnvironment ?? '',
  });

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  if (!workspace) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!answers.interests.trim() || !answers.aptitudePreference.trim()) {
      setFormError('Please fill in at least your interests and aptitude preferences.');
      return;
    }
    await runDiscovery(answers);
  };

  const handleAdoptCareer = async (rec: CareerRecommendation) => {
    await generateRoadmap(rec.title);
    setActiveTab('roadmap');
  };

  const toggleCompare = (id: string) => {
    setCompareIds((curr) =>
      curr.includes(id)
        ? curr.filter((x) => x !== id)
        : curr.length >= 3
        ? [...curr.slice(1), id]
        : [...curr, id]
    );
  };

  const comparedCareers = workspace.recommendations.filter((r) => compareIds.includes(r.id));

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-violet-700">
              AI Career Discovery Assessment
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Discover careers matched to your aptitude and education
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 max-w-3xl">
              Answer these 7 focused questions. Gemini analyzes your {workspace.profile.educationLevel}{' '}
              background alongside your responses to recommend your top 5 career paths.
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500 bg-[#F8F7FC] border border-slate-200/80 rounded-xl px-4 py-2.5">
          Guidance notice: CareerOS AI recommendations are exploratory decision-support insights and
          never guarantee a specific career or employment outcome.
        </p>

        {formError && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              1. Core Interests & Curiosity Areas
            </label>
            <textarea
              rows={2}
              required
              value={answers.interests}
              onChange={(e) => setAnswers({ ...answers, interests: e.target.value })}
              placeholder="e.g., Building interactive apps, analyzing data, designing interfaces, biology..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              2. Aptitude & Natural Strengths
            </label>
            <textarea
              rows={2}
              required
              value={answers.aptitudePreference}
              onChange={(e) => setAnswers({ ...answers, aptitudePreference: e.target.value })}
              placeholder="e.g., Logical puzzles, quantitative math, organizing people, visual design..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              3. Problem-Solving Preference
            </label>
            <input
              type="text"
              value={answers.problemSolvingStyle}
              onChange={(e) => setAnswers({ ...answers, problemSolvingStyle: e.target.value })}
              placeholder="e.g., Hands-on prototyping, deep research, collaborative brainstorming"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              4. Creativity vs. Structured Systems
            </label>
            <input
              type="text"
              value={answers.creativityLevel}
              onChange={(e) => setAnswers({ ...answers, creativityLevel: e.target.value })}
              placeholder="e.g., Balanced — enjoy clean UI design alongside structured backend logic"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              5. Technical Comfort Level
            </label>
            <input
              type="text"
              value={answers.technicalComfort}
              onChange={(e) => setAnswers({ ...answers, technicalComfort: e.target.value })}
              placeholder="e.g., Comfortable learning code and tools; currently know HTML/CSS"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              6. Communication & Teamwork Style
            </label>
            <input
              type="text"
              value={answers.communicationPreference}
              onChange={(e) => setAnswers({ ...answers, communicationPreference: e.target.value })}
              placeholder="e.g., Small collaborative product teams, clear written specs"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              7. Preferred Working Environment
            </label>
            <input
              type="text"
              value={answers.workEnvironment}
              onChange={(e) => setAnswers({ ...answers, workEnvironment: e.target.value })}
              placeholder="e.g., Startup product team, research lab, remote engineering, public sector"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div className="md:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              disabled={Boolean(busyAction)}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              {busyAction?.includes('career fit') ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Analyze & Discover Top 5 Careers</span>
            </button>
          </div>
        </form>
      </div>

      {/* Recommendations List */}
      {workspace.recommendations.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Your Top 5 Recommended Career Paths
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select up to 3 careers to compare side-by-side, or adopt one to generate your roadmap.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {workspace.recommendations.map((rec, index) => {
              const isSelected = compareIds.includes(rec.id);
              const isGoal = workspace.profile.currentGoal === rec.title;
              return (
                <article
                  key={rec.id}
                  className={`bg-white rounded-2xl p-6 border transition-colors ${
                    isGoal ? 'border-violet-600' : 'border-slate-200/90'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        Rank #{index + 1} · {rec.learningDifficulty}
                      </p>
                      <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                        {rec.title}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-display text-xl font-bold text-violet-700 tabular-nums">
                        {rec.matchPercentage}%
                      </span>
                      <p className="text-[11px] text-slate-500">Profile Fit</p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">{rec.whyItMatches}</p>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-900">Required Education:</span>{' '}
                      {rec.requiredEducation}
                    </p>
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-900">Important Skills:</span>{' '}
                      {rec.importantSkills.join(' · ')}
                    </p>
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-900">Career Growth:</span>{' '}
                      {rec.careerGrowth}
                    </p>
                    <p className="text-slate-500">
                      <span className="font-semibold text-slate-700">Alternative Pathways:</span>{' '}
                      {rec.alternativeOptions.join(' · ')}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => toggleCompare(rec.id)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-violet-50 border-violet-600 text-violet-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isSelected ? 'Selected for Comparison' : 'Compare'}
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(busyAction)}
                      onClick={() => handleAdoptCareer(rec)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>{isGoal ? 'Rebuild Roadmap' : 'Set Goal & Build Roadmap'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Career Comparison Matrix */}
          {comparedCareers.length >= 2 && (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 overflow-x-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Side-by-Side Career Comparison
                </h3>
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Clear selection
                </button>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">Criteria</th>
                    {comparedCareers.map((c) => (
                      <th key={c.id} className="py-2.5 px-4 font-bold text-slate-900">
                        {c.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-600">Fit Score</td>
                    {comparedCareers.map((c) => (
                      <td key={c.id} className="py-3 px-4 font-semibold text-violet-700 tabular-nums">
                        {c.matchPercentage}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-600">Difficulty</td>
                    {comparedCareers.map((c) => (
                      <td key={c.id} className="py-3 px-4 text-slate-800">
                        {c.learningDifficulty}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-600">Education</td>
                    {comparedCareers.map((c) => (
                      <td key={c.id} className="py-3 px-4 text-slate-700">
                        {c.requiredEducation}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-600">Core Skills</td>
                    {comparedCareers.map((c) => (
                      <td key={c.id} className="py-3 px-4 text-slate-700">
                        {c.importantSkills.join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-600">Growth Path</td>
                    {comparedCareers.map((c) => (
                      <td key={c.id} className="py-3 px-4 text-slate-700">
                        {c.careerGrowth}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
