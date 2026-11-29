# CareerPath AI

**An AI-powered career development platform that helps students discover technology careers, measure their skill gaps, follow a personalised weekly roadmap, and watch their job-readiness grow.**

> Built for the **UnsaidTalks Hackathon** · AI engine: **Google Gemini** (server-side)

| | |
|---|---|
| 🎥 **Demo video** | **[https://drive.google.com/file/d/1TxKzYph8r15wTnfgcr1kmg5vVjfgkvWJ/view?usp=sharing]** |
| 💻 **Run it** | `cp .env.example .env` → add `GEMINI_API_KEY` → `npm start` → open http://localhost:3000 |

---

## ✨ Features

| # | Feature | How the AI is used |
|---|---|---|
| 1 | **Student onboarding** - name, degree & branch, year, skills, interests, experience level, desired career, weekly hours | Profile is the context for every AI call |
| 2 | **AI career recommendations** - 4 matched careers with match %, why it suits you, key skills, next steps | Gemini reasons over the profile |
| 3 | **AI skill-gap analysis** - required vs. current level per skill, priorities, strengths, weaknesses, "learn next" | Gemini scores each skill honestly for the student's level |
| 4 | **AI personalised roadmap** - weekly plan sized to your hours, with tasks, resources and a milestone per week | Gemini plans around gaps, level, goal and hours |
| 5 | **Project recommendations** - description, technologies, difficulty, hours, outcomes | Gemini matches projects to the student's level |
| 6 | **Progress tracking** - tick tasks, milestone completion, saved in the browser (localStorage) | - |
| 7 | **AI career mentor chatbot** - multi-turn chat that knows your profile, goal, skill levels and progress | Gemini with a personalised system prompt |
| 8 | **Adaptive learning** - when a weekly milestone completes, Gemini reassesses progress and **rewrites the remaining weeks**, and suggests the next best activity | Gemini re-plans using completed work, current levels and quiz score |
| ★ | **AI Career Readiness Score** (0-100), fully transparent and shown rising as you progress | Inputs come from AI analysis + your actions; the score itself is a plain formula |
| + | **AI skill assessment** - a short quiz generated for your career, scored in the browser | Gemini writes the questions |

### The Career Readiness Score (transparent by design)

The score is a **weighted sum you can inspect** (Progress page shows every component):

| Component | Weight | How it is computed |
|---|---|---|
| Skill proficiency | 30% | Priority-weighted average of *(your level ÷ required level)* over all required skills |
| Required-skill coverage | 25% | % of required skills where your level ≥ 70% of the requirement |
| Assessment performance | 20% | Your latest quiz score (0 until you take it) |
| Roadmap progress | 25% | Completed tasks ÷ total tasks |

Your level in a skill grows as you complete tasks for it: each task carries a fixed share (85%) of the remaining gap, so finishing all of a skill's tasks closes most of the gap. Credits are fixed when a task is created, so the adaptive re-planning can never make your skill levels go *down*.

---

## 🧱 Tech stack

- **Backend:** Node.js (≥18) with the built-in `http` module and built-in `fetch`, calling the **Gemini REST API** (`generateContent`). **Zero npm dependencies.**
- **Frontend:** Vanilla JavaScript single-page app, hand-written CSS, inline SVG charts. No build step.
- **AI:** Google Gemini (`gemini-2.5-flash` by default; change with `GEMINI_MODEL`).
- **Persistence:** browser `localStorage` (MVP).

**Why zero dependencies?** The brief asked for the fastest reliable setup. With no `npm install`, there is nothing to break: clone → add key → run. The architecture (REST API + static SPA) maps directly onto React/Express if you want to port it.

```
Browser (SPA)  ──fetch──▶  Node backend  ──HTTPS + API key──▶  Google Gemini
 localStorage               /api/*  (key lives only here)
```

## 🧠 How the AI is implemented

All AI logic lives in `backend/`:

- `gemini.js` - minimal Gemini client: sends `systemInstruction` + `contents`, requests `responseMimeType: application/json` for structured features, retries on 429/5xx, tolerates fenced JSON. The key is read from `process.env.GEMINI_API_KEY`.
- `prompts.js` - one prompt builder per feature (recommendations, skill gap, roadmap, projects, assessment, adaptive re-plan, mentor system prompt). Each prompt embeds the student profile and specifies the exact JSON schema expected. Prompts instruct the model **never to invent URLs**, so learning resources are shown as search links to named, well-known resources.
- `server.js` - REST routes. Model output is **validated and normalised** (types, ranges, enums, non-empty arrays) before it reaches the UI; malformed output returns a clear error rather than garbage.
- **Adaptive learning** (`POST /api/adapt`): weeks that already have progress are kept; the not-started weeks plus completed-task history, current skill levels, assessment score and readiness are sent to Gemini, which returns a reassessment, a "next best activity" and rewritten remaining weeks.
- **Mentor chat** (`POST /api/chat`): the last 12 turns are forwarded; the system prompt contains the profile, chosen career, current skill levels and progress summary.

### Demo mode (no API key)

If `GEMINI_API_KEY` is missing (or `FORCE_DEMO=true`), the backend serves **rule-based sample data** from `backend/demo.js`. It is **never presented as AI output**: a banner is shown on every screen, each card is badged *"Demo data - not AI"*, and chat replies are prefixed *"DEMO MODE - scripted reply, not generated by AI"*. API responses carry `"source": "demo"` vs `"source": "gemini"`.

---

## 🚀 Quick start

**Requirements:** Node.js 18 or newer (`node --version`).

```bash
# 1. get the code
git clone <YOUR_REPO_URL> careerpath-ai
cd careerpath-ai

# 2. configure the Gemini key (get one free: https://aistudio.google.com/apikey)
cp .env.example .env          # Windows: copy .env.example .env
# open .env and set GEMINI_API_KEY=...

# 3. run (no npm install needed - zero dependencies)
npm start
```

Open **http://localhost:3000**. The terminal prints `AI mode: LIVE (Gemini model: …)` when your key is detected, or `AI mode: DEMO` otherwise.

See [`SETUP_GUIDE.md`](SETUP_GUIDE.md) for troubleshooting, the 3-minute demo script, GitHub upload steps and the submission checklist.

## 🧪 Testing

```bash
npm test
```

Runs `backend/test/smoke.js`, which starts the real server and checks every API route in **demo mode** and in **live mode against a local mock of the Gemini REST API** (verifies URL, `x-goog-api-key` header, system prompt, JSON mode, output normalisation, adaptive re-planning, chat history handling, input validation, path-traversal protection, and that the key is never exposed via `/api/status`). The mock proves the integration plumbing; set a real key to see real Gemini output.

## 📁 Project structure

```
careerpath-ai/
├── backend/
│   ├── server.js        # HTTP server, API routes, validation/normalisation, static hosting
│   ├── gemini.js        # Gemini REST client (key from env)
│   ├── prompts.js       # All AI prompts + JSON schemas
│   ├── demo.js          # Clearly-labelled demo-mode sample data
│   └── test/smoke.js    # Automated API tests (mock Gemini)
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js           # SPA: landing, onboarding, dashboard, all views, readiness score
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── SETUP_GUIDE.md
```

## 🔐 Security notes

- The API key lives only in `.env` on the server and is never sent to the browser; `.env` is git-ignored.
- All user text is HTML-escaped before rendering; request bodies are size-limited; static file serving blocks path traversal.
- Student data stays in the user's own browser (`localStorage`); only the profile/progress needed for an AI request is sent to the backend, which forwards it to the Gemini API.

## 🛣️ Production roadmap

- Replace `localStorage` with a database (e.g. Supabase/Firebase/Postgres) + authentication so progress follows the student across devices. The frontend keeps all state in one object (`S` in `app.js`), so this is a thin swap.
- Rate-limit `/api/*` and add request logging before a public deployment.
- Port the SPA to React + Tailwind if your team prefers that stack; the REST API is framework-agnostic.
- Integrate real course catalogues / job-market data for resources and demand signals.

## 📄 License

MIT
