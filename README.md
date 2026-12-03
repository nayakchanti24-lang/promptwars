# CareerOS AI — Your Personal AI Career Companion

**Discover. Learn. Build. Achieve.**

CareerOS AI is a full-stack student career operating system powered by **Google Gemini API (`@google/genai`)**, React, TypeScript, Tailwind CSS, and Node.js/Express. It solves student career confusion by unifying profile discovery, career recommendations, step-by-step roadmaps, skill-gap analysis, project planning, opportunities tracking, and a context-aware Personal AI Career Agent in one connected workspace.

---

## Key Features

- **Landing Page & Authentication**: Student signup, login, password reset, secure logout, and 1-click **Rahul Demo Student** walkthrough.
- **10-Point Student Onboarding**: Supports Class 10, Intermediate (MPC/BiPC), Commerce, Arts & Humanities, Diploma, B.Tech, Degree, and Postgraduate tracks.
- **AI Career Discovery**: Interactive 7-question assessment analyzed by Gemini (`gemini-4-hydrogen`) returning Top 5 career matches, educational requirements, growth outlook, difficulty, and side-by-side career comparison.
- **Personalised Career Roadmap**: AI-generated short-term & long-term milestones with interactive task completion, editable career goals, and regeneration.
- **Learn & Upskill**: Skill-gap analysis paired with verified links from freeCodeCamp, Coursera, edX, NPTEL, SWAYAM, The Odin Project, W3Schools, and GitHub Skills.
- **AI Project Builder**: Generates custom project blueprints with problem statements, features, milestones, and GitHub guidance.
- **Opportunities Centre**: Searchable catalog of hackathons, buildathons, ideathons, coding competitions, internships, scholarships, fellowships, and workshops with bookmarking, application status tracking, reminder notes, and AI profile matching.
- **Personal AI Career Agent**: Context-aware career mentor connected to the student's live profile, roadmap, skills, projects, and opportunities—supporting optional Web Speech API voice input and direct module action links.
- **Student Dashboard & Analytics**: Career Readiness Score ring, 6-axis Skill Radar chart, Weekly Action Plan & Report, Daily Career Challenge, Achievement Badges, and live GitHub public profile sync.

---

## Project Structure

```text
├── server.ts                      # Express + Vite full-stack entry point (port 3000)
├── server/
│   ├── middleware/auth.ts         # HMAC session tokens, HttpOnly cookies, CSRF guard
│   ├── routes/
│   │   ├── authRoutes.ts          # /api/auth/*
│   │   ├── workspaceRoutes.ts     # /api/workspace/*
│   │   ├── aiRoutes.ts            # /api/ai/*
│   │   └── catalogRoutes.ts       # /api/catalog/* & GitHub lookup
│   └── services/
│       ├── store.ts               # Persistent JSON store + scrypt password hashing
│       ├── catalogData.ts         # Verified courses, opportunities, Rahul demo seed
│       └── geminiService.ts       # Modular @google/genai structured JSON services
└── src/
    ├── components/                # BrandMark logo, SkillRadarChart, ReadinessRing
    ├── context/CareerContext.tsx  # Global workspace & auth state
    ├── layouts/DashboardLayout.tsx
    ├── pages/                     # Landing, Auth, Onboarding, Dashboard, Discovery,
    │                              # Roadmap, Learn, Projects, Opportunities, Agent, Profile
    ├── services/api.ts            # Typed frontend API client
    ├── types/career.ts            # Shared TypeScript domain interfaces
    └── utils/careerMetrics.ts     # Readiness score & radar calculations
```

---

## Local Setup & Environment Variables

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment secrets (never commit `.env` files):
   - `GEMINI_API_KEY`: Your Google Gemini API key (configured via Secrets in AI Studio or `.env`).
   - `PORT`: Defaults to `3000`.
3. Run development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

---

## API Endpoints

- `GET /api/health` — Server health check
- `POST /api/auth/signup | /login | /demo | /logout | /forgot-password | /reset-password`
- `GET /api/workspace` & `PATCH /api/workspace/profile`
- `POST /api/ai/discover | /roadmap | /skill-gaps | /projects | /weekly-plan | /opportunity-match | /agent`
- `GET /api/catalog/opportunities | /resources | /github/:username`

---

## Demo Student Journey (Rahul)

Click **"Explore Careers (Rahul Demo)"** on the landing page or **"Continue as Demo Student (Rahul)"** on the login screen to explore Rahul's preloaded B.Tech CSE 2nd-Year journey from HTML/CSS/JS foundations to his 16-week Full Stack Developer roadmap, `Campus StudyCopilot AI` project, bookmarked hackathons, and weekly AI action plan.
