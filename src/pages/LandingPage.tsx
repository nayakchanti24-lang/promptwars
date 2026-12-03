import { ArrowRight, CheckCircle2, Compass, Layers, Sparkles, Terminal } from 'lucide-react';
import { BrandMark } from '../components/Logo';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onTryDemo: () => void;
}

export function LandingPage({ onGetStarted, onLogin, onTryDemo }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#F8F7FC] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F8F7FC]/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a href="#top" className="whitespace-nowrap shrink-0">
            <BrandMark />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#how-it-works"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#features"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#journey"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Student Journey
            </a>
            <a
              href="#testimonials"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Stories
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onLogin}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="px-4 py-2 text-sm font-medium text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div>
                <p className="text-sm font-medium text-violet-700 mb-3">
                  Discover. Learn. Build. Achieve.
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-slate-900 text-balance leading-[1.1]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
                >
                  Your Future. Your Roadmap. Your AI Career Companion.
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Stop guessing which stream, skill, project, or hackathon comes next. CareerOS AI
                  understands your education, identifies missing skills, builds a tailored roadmap,
                  and tells you exactly what to do each week.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onTryDemo}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-violet-700" />
                    <span>Explore Careers (Rahul Demo)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200/80">
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">9</p>
                  <p className="text-xs text-slate-500 mt-1">Education tracks from Class 10 to PG</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">7</p>
                  <p className="text-xs text-slate-500 mt-1">Connected Gemini AI career engines</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">8+</p>
                  <p className="text-xs text-slate-500 mt-1">Verified free learning platforms</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white flex-1 min-h-[300px]">
                <img
                  src="/src/assets/images/hero_student_workspace_1796291395388.jpg"
                  alt="Student engineering workspace with CareerOS architecture diagrams"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover min-h-[300px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                  <p className="text-xs font-medium text-violet-200">
                    Live Workspace Preview · Full Stack Developer Track
                  </p>
                  <p className="font-display text-lg font-semibold mt-1">
                    16-Week Milestone Timeline, Skill-Gap Analysis & Weekly AI Agent
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Dashboard Preview Card */}
          <div className="mt-12 rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-3 bg-[#11162B] text-white p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-violet-300">Sample Workspace</p>
                  <p className="font-display text-lg font-semibold mt-1">Rahul Sharma</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    B.Tech CSE · 2nd Year
                  </p>
                  <div className="mt-6 space-y-2 text-sm text-slate-300">
                    <div className="px-3 py-2 rounded-lg bg-white/10 text-white font-medium">
                      Student Dashboard
                    </div>
                    <div className="px-3 py-2">AI Career Discovery</div>
                    <div className="px-3 py-2">16-Week Roadmap</div>
                    <div className="px-3 py-2">Learn & Upskill</div>
                    <div className="px-3 py-2">Project Builder</div>
                    <div className="px-3 py-2">Opportunities Centre</div>
                    <div className="px-3 py-2">Personal AI Agent</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTryDemo}
                  className="mt-6 w-full py-2.5 px-4 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Open Live Demo Workspace
                </button>
              </div>

              <div className="lg:col-span-9 p-6 lg:p-8 bg-[#FCFBFF]">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
                  <div>
                    <p className="text-xs text-slate-500">Current Career Goal</p>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Become a Full Stack Developer
                    </h2>
                  </div>
                  <div className="flex items-center gap-6 text-sm tabular-nums">
                    <div>
                      <span className="text-slate-500">Readiness</span>
                      <p className="font-display font-bold text-violet-700 text-lg">64%</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Roadmap</span>
                      <p className="font-display font-bold text-slate-900 text-lg">1 / 5 Milestones</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Streak</span>
                      <p className="font-display font-bold text-slate-900 text-lg">6 Days</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80">
                    <p className="text-xs font-medium text-slate-500">Top Career Match</p>
                    <p className="font-display font-semibold text-slate-900 mt-1">
                      Full Stack Developer · 94%
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      Builds directly on HTML, CSS, and JavaScript while bridging to React, Node.js, and AI APIs.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80">
                    <p className="text-xs font-medium text-slate-500">Priority Skill Gap</p>
                    <p className="font-display font-semibold text-slate-900 mt-1">
                      TypeScript & Express APIs
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      Matched with freeCodeCamp React & Back End courses and W3Schools TypeScript tutorials.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80">
                    <p className="text-xs font-medium text-slate-500">Active AI Project</p>
                    <p className="font-display font-semibold text-slate-900 mt-1">
                      Campus StudyCopilot AI
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      4-milestone build aligned with MLH & Smart India Hackathon team submissions.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="bg-white border-y border-slate-200/80 py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-violet-700">How CareerOS AI Works</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-2 text-balance">
                Don’t just browse career lists. Follow a connected system built around your next step.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="pt-4 border-t border-slate-200">
                <p className="font-display text-sm font-semibold text-violet-700 tabular-nums">
                  01. Profile & AI Career Discovery
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 mt-2">
                  Map your education, aptitude, and interests
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Whether you are in Class 10 choosing a stream or a 2nd-year B.Tech student
                  targeting internships, Gemini evaluates your strengths and explains your top 5
                  realistic career matches.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <p className="font-display text-sm font-semibold text-violet-700 tabular-nums">
                  02. Personalised Roadmap & Skill Gaps
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 mt-2">
                  Convert confusion into weekly milestones
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Generate a step-by-step roadmap with short-term and long-term milestones, see
                  missing skills, and study directly from verified freeCodeCamp, NPTEL, edX, and
                  Odin Project courses.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <p className="font-display text-sm font-semibold text-violet-700 tabular-nums">
                  03. Build Projects, Join Hackathons & Adapt
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 mt-2">
                  Guided continuously by your AI Career Agent
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Generate project plans with GitHub repository guidance, bookmark verified
                  hackathons and internships, and ask your Personal AI Agent what to tackle every
                  morning.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Key Features */}
        <section id="features" className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-violet-700">Core Capabilities</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-2 text-balance">
              Every module shares one live student profile and progress graph
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                Context-Aware Personal AI Career Agent
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Unlike generic chatbots, your CareerOS Agent reads your saved profile, roadmap
                completion, skill gaps, active projects, and bookmarked hackathons—explaining why
                it recommends each action and linking directly to the right tool.
              </p>
            </div>

            <div className="md:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                Interactive Career Roadmap & Skill Radar
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Track short-term and long-term milestones, check off tasks, recalculate career
                readiness, and regenerate your path whenever your goals evolve.
              </p>
            </div>

            <div className="md:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                AI Project Builder & GitHub Connection
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Get practical project blueprints matched to your skill level with architecture
                milestones, README checklists, and live GitHub profile syncing.
              </p>
            </div>

            <div className="md:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                Honest Opportunities Centre & Verified Free Learning
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Search hackathons, buildathons, internships, scholarships, and workshops with zero
                fabricated deadlines or fake links. Pair every skill gap with real links to
                freeCodeCamp, NPTEL, SWAYAM, Coursera, edX, and GitHub Skills.
              </p>
            </div>
          </div>
        </section>

        {/* Student Success Journey (Rahul) */}
        <section id="journey" className="bg-[#11162B] text-white py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-violet-300">
                  Live Interactive Walkthrough
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2 text-balance">
                  Follow Rahul’s complete 10-step journey from confusion to internship readiness
                </h2>
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                  Rahul is a 2nd-year B.Tech Computer Science student starting with HTML, CSS, and
                  basic JavaScript. Sign into his preloaded demo workspace to test every module live.
                </p>
              </div>
              <button
                type="button"
                onClick={onTryDemo}
                className="inline-flex items-center gap-2 px-5 py-3 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Launch Rahul’s Demo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                ['01', 'Logs in & completes profile'],
                ['02', 'Takes AI career assessment'],
                ['03', 'Matches Full Stack Developer'],
                ['04', 'Gets 16-week career roadmap'],
                ['05', 'Learns React & TypeScript'],
                ['06', 'Builds StudyCopilot AI project'],
                ['07', 'Finds SIH & MLH hackathons'],
                ['08', 'Tracks milestone completion'],
                ['09', 'Gets weekly AI action plan'],
                ['10', 'Chats with connected AI agent'],
              ].map(([num, label]) => (
                <div
                  key={num}
                  className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-2"
                >
                  <span className="font-mono text-xs text-violet-300 tabular-nums">{num}</span>
                  <span className="text-sm font-medium text-white leading-snug">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sample Student Testimonials */}
        <section id="testimonials" className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-violet-700">
                Sample Student Stories · Illustrative Examples
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
                Built for every stage of the student journey
              </h2>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="p-6 rounded-2xl bg-white border border-slate-200/90 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs text-slate-500">Sample Story · B.Tech 2nd Year</p>
                <p className="text-sm text-slate-700 mt-3 leading-relaxed">
                  “Before CareerOS AI, I had 12 browser tabs open for React tutorials and hackathons.
                  My 16-week roadmap narrowed it to TypeScript, one full-stack AI project, and two
                  realistic hackathons I could actually finish.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <img
                  src="/src/assets/images/avatar_rahul_1796291395060.jpg"
                  alt="Rahul Sharma portrait"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover bg-slate-100"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Rahul Sharma</p>
                  <p className="text-xs text-slate-500">B.Tech CSE · Target: Full Stack Developer</p>
                </div>
              </div>
            </article>

            <article className="p-6 rounded-2xl bg-white border border-slate-200/90 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs text-slate-500">Sample Story · Intermediate MPC</p>
                <p className="text-sm text-slate-700 mt-3 leading-relaxed">
                  “I knew I liked math and design, not pure hardware. The AI assessment compared Data
                  Science, HCI, and CS pathways clearly so I could pick my degree stream with my
                  parents.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <img
                  src="/src/assets/images/avatar_ananya_1796291394898.jpg"
                  alt="Ananya Verma portrait"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover bg-slate-100"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Ananya Verma</p>
                  <p className="text-xs text-slate-500">Intermediate MPC · Target: Data & Product</p>
                </div>
              </div>
            </article>

            <article className="p-6 rounded-2xl bg-white border border-slate-200/90 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs text-slate-500">Sample Story · Final Year Graduate</p>
                <p className="text-sm text-slate-700 mt-3 leading-relaxed">
                  “The skill-gap checklist showed I was missing API testing and SQL indexing.
                  Pairing those gaps with my weekly 6-day action plan helped me prepare steadily for
                  my first backend interviews.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <img
                  src="/src/assets/images/avatar_karthik_1796291394982.jpg"
                  alt="Karthik Nair portrait"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover bg-slate-100"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Karthik Nair</p>
                  <p className="text-xs text-slate-500">B.Sc Computer Science · Backend Track</p>
                </div>
              </div>
            </article>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <BrandMark />
            <p className="text-xs text-slate-500 mt-2">
              Discover. Learn. Build. Achieve. · Career guidance powered by Gemini AI.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
            <a href="#how-it-works" className="hover:text-slate-900">
              How It Works
            </a>
            <a href="#features" className="hover:text-slate-900">
              Capabilities
            </a>
            <button type="button" onClick={onTryDemo} className="hover:text-slate-900 cursor-pointer">
              Demo Journey
            </button>
            <button type="button" onClick={onGetStarted} className="hover:text-slate-900 cursor-pointer">
              Create Account
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
