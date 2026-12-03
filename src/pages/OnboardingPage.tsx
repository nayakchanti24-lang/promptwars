import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, LogOut } from 'lucide-react';
import { BrandMark } from '../components/Logo';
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

function parseCommaList(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function OnboardingPage() {
  const { workspace, saveProfile, logout, busyAction } = useCareer();
  const initial = workspace?.profile;

  const [step, setStep] = useState(1);
  const [name, setName] = useState(initial?.name ?? '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    initial?.educationLevel ?? 'B.Tech'
  );
  const [streamOrDegree, setStreamOrDegree] = useState(initial?.streamOrDegree ?? '');
  const [collegeAndYear, setCollegeAndYear] = useState(initial?.collegeAndYear ?? '');
  const [favoriteSubjects, setFavoriteSubjects] = useState(
    initial?.favoriteSubjects.join(', ') ?? ''
  );
  const [interests, setInterests] = useState(initial?.interests.join(', ') ?? '');
  const [technicalSkills, setTechnicalSkills] = useState(
    initial?.technicalSkills.join(', ') ?? ''
  );
  const [nonTechnicalSkills, setNonTechnicalSkills] = useState(
    initial?.nonTechnicalSkills.join(', ') ?? ''
  );
  const [careerAmbitions, setCareerAmbitions] = useState(initial?.careerAmbitions ?? '');
  const [currentGoal, setCurrentGoal] = useState(initial?.currentGoal ?? '');
  const [learningStyle, setLearningStyle] = useState<LearningStyle>(
    initial?.learningStyle ?? 'Hands-on projects'
  );
  const [dailyLearningTime, setDailyLearningTime] = useState<DailyLearningTime>(
    initial?.dailyLearningTime ?? '1 hour'
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleNext = () => {
    setValidationError(null);
    if (step === 1) {
      if (!name.trim()) {
        setValidationError('Please enter your name to continue.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!interests.trim() && !favoriteSubjects.trim()) {
        setValidationError('Add at least one subject or interest so AI can personalize your path.');
        return;
      }
      setStep(3);
    }
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    await saveProfile({
      name: name.trim(),
      educationLevel,
      streamOrDegree: streamOrDegree.trim(),
      collegeAndYear: collegeAndYear.trim(),
      favoriteSubjects: parseCommaList(favoriteSubjects),
      interests: parseCommaList(interests),
      technicalSkills: parseCommaList(technicalSkills),
      nonTechnicalSkills: parseCommaList(nonTechnicalSkills),
      careerAmbitions: careerAmbitions.trim(),
      currentGoal: currentGoal.trim() || careerAmbitions.trim(),
      learningStyle,
      dailyLearningTime,
      completeOnboarding: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] py-8 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <BrandMark />
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <p className="text-xs font-semibold text-violet-700 tabular-nums">
                Step {step} of 3 · Student Profile Setup
              </p>
              <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
                {step === 1
                  ? 'Tell us about your academic stage'
                  : step === 2
                  ? 'Your subjects, interests & current skills'
                  : 'Ambitions & daily learning rhythm'}
              </h1>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`h-2 rounded-full transition-all ${
                    n <= step ? 'w-8 bg-violet-700' : 'w-4 bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {validationError && (
            <div className="mt-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {validationError}
            </div>
          )}

          <form onSubmit={handleFinish} className="mt-6 space-y-5">
            {step === 1 && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    1. Student Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    2. Current Education Level
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {EDUCATION_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setEducationLevel(lvl)}
                        className={`px-3 py-2.5 text-xs font-medium rounded-xl border text-left transition-colors cursor-pointer ${
                          educationLevel === lvl
                            ? 'bg-violet-50 border-violet-600 text-violet-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      3. Stream or Degree
                    </label>
                    <input
                      type="text"
                      value={streamOrDegree}
                      onChange={(e) => setStreamOrDegree(e.target.value)}
                      placeholder="e.g., Computer Science, MPC, B.Com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      4. College / School & Year (if applicable)
                    </label>
                    <input
                      type="text"
                      value={collegeAndYear}
                      onChange={(e) => setCollegeAndYear(e.target.value)}
                      placeholder="e.g., 2nd Year, XYZ Institute"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                    />
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    5. Favourite Subjects (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={favoriteSubjects}
                    onChange={(e) => setFavoriteSubjects(e.target.value)}
                    placeholder="e.g., Mathematics, Computer Science, Economics"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    6. Personal Interests (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="e.g., Coding, AI, Design, Finance, Robotics"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    7a. Existing Technical Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={technicalSkills}
                    onChange={(e) => setTechnicalSkills(e.target.value)}
                    placeholder="e.g., HTML, CSS, Python, Excel (or leave blank if starting fresh)"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    7b. Non-Technical / Soft Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={nonTechnicalSkills}
                    onChange={(e) => setNonTechnicalSkills(e.target.value)}
                    placeholder="e.g., Public speaking, Teamwork, Writing, Problem-solving"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    8. Career Ambitions (What excites you or feels confusing right now?)
                  </label>
                  <textarea
                    rows={3}
                    value={careerAmbitions}
                    onChange={(e) => setCareerAmbitions(e.target.value)}
                    placeholder="e.g., I want to build software products and prepare for internships, or I'm unsure between AI and Full Stack."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Target Goal (Optional — leave blank to let AI Career Discovery recommend)
                  </label>
                  <input
                    type="text"
                    value={currentGoal}
                    onChange={(e) => setCurrentGoal(e.target.value)}
                    placeholder="e.g., Full Stack Developer, Data Analyst, Product Designer"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    9. Preferred Learning Style
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {LEARNING_STYLES.map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setLearningStyle(style)}
                        className={`px-3.5 py-2.5 text-xs font-medium rounded-xl border text-left transition-colors cursor-pointer ${
                          learningStyle === style
                            ? 'bg-violet-50 border-violet-600 text-violet-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    10. Available Daily Learning Time
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {DAILY_TIMES.map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setDailyLearningTime(time)}
                        className={`px-3 py-2.5 text-xs font-medium rounded-xl border text-center transition-colors cursor-pointer ${
                          dailyLearningTime === time
                            ? 'bg-violet-50 border-violet-600 text-violet-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={Boolean(busyAction)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  {busyAction ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>Save & Enter Dashboard</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
