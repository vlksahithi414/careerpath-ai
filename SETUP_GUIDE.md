# CareerPath AI - Setup, Demo & Submission Guide

## 1. Install & run (about 2 minutes)

Requirement: **Node.js 18+** (`node --version`). Download from https://nodejs.org if needed.

```bash
cd careerpath-ai
cp .env.example .env            # Windows (cmd): copy .env.example .env
```

### Configure the Gemini API key
1. Go to https://aistudio.google.com/apikey and create a key.
2. Open `.env` in any text editor and set:
   ```
   GEMINI_API_KEY=paste_your_key_here
   ```
3. Start the app:
   ```bash
   npm start
   ```
4. Open **http://localhost:3000**.

The terminal must say **`AI mode: LIVE (Gemini model: gemini-2.5-flash)`**. If it says `DEMO`, the key was not found (check the file is named exactly `.env` and sits next to `package.json`, then restart).

**No `npm install` is needed** - the project has zero dependencies.

| Command | What it does |
|---|---|
| `npm start` | Runs backend **and** serves the frontend on http://localhost:3000 (one process) |
| `npm run dev` | Same, auto-restarts on backend file changes |
| `npm test` | Automated API smoke tests (no key needed) |
| `PORT=4000 npm start` | Use another port (Windows PowerShell: `$env:PORT=4000; npm start`) |

### Troubleshooting
| Problem | Fix |
|---|---|
| Banner says **DEMO MODE** | Key missing → fix `.env`, restart `npm start` |
| Error: *Gemini API error: API key not valid* | Re-copy the key, no quotes/spaces, restart |
| Error: *model not found* | Set `GEMINI_MODEL` in `.env` to a model your key supports (see AI Studio), restart |
| *429 / busy* errors | Free-tier rate limit - wait ~30 s and retry (the server already retries twice) |
| Port in use | `PORT=3001 npm start` |
| Want to wipe saved progress | Click **Reset** in the sidebar |

---

## 2. Demo script (2-3 minutes) - for your screen recording

Record with the real key set (the top bar shows a green **Live AI** badge). Have the app open at the landing page with **no saved data** (click Reset first).

| Time | Do | Say |
|---|---|---|
| 0:00 | Landing page | "CareerPath AI turns a student's profile into a personalised career path, using Google Gemini on a secure backend." |
| 0:15 | **Get started** → fill name, branch, tick Python / HTML / Pandas, interests *AI* + *Data Analysis*, Intermediate, "Data Scientist", 10 h/week → **Analyse my profile** | "Eight inputs: skills, interests, level, goal and weekly hours." |
| 0:45 | **Careers** page (loading spinner → cards) | "Gemini recommends careers with a match score, why it suits me, key skills and next steps." |
| 1:00 | **Choose & analyse skill gap** → Skill Gap page | "Each skill: my level vs. the entry-level requirement - the white marker - with priorities, strengths, weaknesses and what to learn next." |
| 1:20 | **Build my roadmap & projects** → Roadmap | "A weekly plan sized to my 10 hours, with tasks, resources and a milestone per week." |
| 1:40 | Tick the tasks of Week 1 → milestone banner → **adaptive reassessment** appears | "When I finish a milestone, Gemini reassesses me and rewrites the remaining weeks - adaptive learning." |
| 2:05 | **Assessment** → Generate → answer → Submit | "AI-written quiz; my score feeds the readiness score." |
| 2:20 | **Progress** | "The AI Career Readiness Score is transparent: skills 30%, coverage 25%, assessment 20%, roadmap 25% - and the chart shows it rising as I progress." |
| 2:40 | **AI Mentor** → ask "What should I learn next?" | "A mentor chatbot that already knows my profile, goal and progress." |
| 2:55 | Show `.env.example` / mention key is server-side | "The API key never reaches the browser. Thank you!" |

Tip: do one full dry-run first so the AI calls are warm; each AI step takes ~5-20 s - keep talking over the loading spinner.

---

## 3. Put it on GitHub (PUBLIC repo)

```bash
cd careerpath-ai
git init
git add .
git status                      # CHECK: .env must NOT be listed (only .env.example)
git commit -m "CareerPath AI - hackathon submission"
git branch -M main
```

1. On https://github.com/new create a repository named `careerpath-ai`, visibility **Public**, **do not** add a README/license (you already have them).
2. Connect and push (replace the URL with yours):
   ```bash
   git remote add origin https://github.com/<your-username>/careerpath-ai.git
   git push -u origin main
   ```
3. Open the repo in a private/incognito window to confirm it is public and that **no API key** appears anywhere.

> ⚠️ If you ever pasted a real key into a committed file, revoke it at https://aistudio.google.com/apikey and create a new one.

## 4. Record & link the demo video
1. Record the screen (2-3 min) following the script above (OBS, Loom, Zoom, or Windows Game Bar `Win+G`).
2. Upload to **Google Drive** → right-click → *Share* → **Anyone with the link → Viewer**.
3. Paste the link into `README.md` at the top (replace `[ADD YOUR GOOGLE DRIVE VIDEO LINK HERE BEFORE SUBMITTING]`), then:
   ```bash
   git add README.md
   git commit -m "Add demo video link"
   git push
   ```

## 5. Submit on Unstop
Submit the **GitHub repository URL** through the UnsaidTalks hackathon page on the Unstop portal.

## ✅ Final submission checklist

- [ ] `npm start` prints **AI mode: LIVE** with my real key
- [ ] Walked through onboarding → careers → skill gap → roadmap → tick a week → assessment → progress → mentor, with **no errors**
- [ ] `git status` shows **no `.env`** file staged; `.env.example` is committed
- [ ] Repository is **Public** (checked in an incognito window)
- [ ] README contains the **Google Drive video link** and the link opens without login (*Anyone with the link*)
- [ ] Demo video is 2-3 minutes and shows live AI results
- [ ] Repo URL submitted on the Unstop portal **before the deadline**
- [ ] Re-read the official problem statement once more and add a line to the README for any requirement not already covered
