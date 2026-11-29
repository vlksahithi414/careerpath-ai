'use strict';
// CareerPath AI - backend. Zero dependencies (Node 18+).
// Serves the frontend from ../frontend and exposes the JSON API under /api/*.

const http = require('http');
const fs = require('fs');
const path = require('path');

// ---- minimal .env loader (so no dotenv package is needed) ----
function loadEnv(file) {
  try {
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!m || line.trim().startsWith('#')) continue;
      const v = m[2].replace(/^(['"])(.*)\1$/, '$2');
      if (process.env[m[1]] === undefined) process.env[m[1]] = v;
    }
  } catch (_) { /* no .env file - fine */ }
}
loadEnv(path.join(__dirname, '..', '.env'));
loadEnv(path.join(__dirname, '.env'));

const gemini = require('./gemini');
const prompts = require('./prompts');
const demo = require('./demo');

const PORT = Number(process.env.PORT) || 3000;
const FRONTEND = path.join(__dirname, '..', 'frontend');

// ---------- helpers ----------
const arr = (x) => (Array.isArray(x) ? x : []);
const str = (x, d = '') => (typeof x === 'string' ? x : d);
const num = (x, d = 0) => (Number.isFinite(Number(x)) ? Number(x) : d);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function needProfile(b) {
  const p = b && b.profile;
  if (!p || typeof p !== 'object' || !str(p.name).trim()) throw new HttpError(400, 'A student profile is required.');
  p.weeklyHours = clamp(num(p.weeklyHours, 8), 1, 60);
  p.skills = arr(p.skills).map(String).slice(0, 40);
  p.interests = arr(p.interests).map(String).slice(0, 20);
  return p;
}
function needCareer(b) {
  const c = str(b && b.career).trim();
  if (!c) throw new HttpError(400, 'A career is required.');
  return c;
}
function weeksFor(hours) { return hours >= 15 ? 6 : hours >= 8 ? 8 : 10; }

// ---------- normalisers: make sure model output has the shape the UI expects ----------
function normSkills(skills) {
  return arr(skills).filter((s) => s && s.name).map((s) => ({
    name: str(s.name), category: str(s.category, 'General'),
    requiredLevel: clamp(Math.round(num(s.requiredLevel, 70)), 1, 100),
    currentLevel: clamp(Math.round(num(s.currentLevel, 0)), 0, 100),
    priority: ['High', 'Medium', 'Low'].includes(s.priority) ? s.priority : 'Medium',
    note: str(s.note),
  }));
}

function normWeeks(weeks, idPrefix = '') {
  const out = arr(weeks).filter((w) => w && arr(w.tasks).length).map((w, wi) => ({
    week: wi + 1,
    theme: str(w.theme, `Week ${wi + 1}`),
    goal: str(w.goal),
    tasks: arr(w.tasks).filter((t) => t && t.title).map((t, ti) => ({
      id: `${idPrefix}${wi + 1}-${ti + 1}`,
      title: str(t.title), description: str(t.description), skill: str(t.skill),
      hours: clamp(num(t.hours, 2), 0.5, 20),
      type: ['learn', 'practice', 'build', 'review'].includes(t.type) ? t.type : 'learn',
      resource: {
        title: str(t.resource && t.resource.title, 'Search for a tutorial'),
        searchQuery: str(t.resource && t.resource.searchQuery, str(t.title)),
        kind: ['video', 'docs', 'course', 'article'].includes(t.resource && t.resource.kind) ? t.resource.kind : 'article',
      },
    })),
    milestone: { title: str(w.milestone && w.milestone.title, `Week ${wi + 1} milestone`), description: str(w.milestone && w.milestone.description) },
  }));
  if (!out.length) throw new HttpError(502, 'The AI returned an empty roadmap. Please try again.');
  return out;
}

const post = {
  recommendations(d) {
    const careers = arr(d.careers).filter((c) => c && c.title).map((c) => ({
      id: str(c.id, str(c.title).toLowerCase().replace(/[^a-z0-9]+/g, '-')),
      title: str(c.title), matchScore: clamp(Math.round(num(c.matchScore, 60)), 0, 100),
      demand: str(c.demand, 'Medium'), summary: str(c.summary), whySuitable: str(c.whySuitable),
      requiredSkills: arr(c.requiredSkills).map(String), nextSteps: arr(c.nextSteps).map(String),
    })).sort((a, b) => b.matchScore - a.matchScore);
    if (!careers.length) throw new HttpError(502, 'The AI returned no careers. Please try again.');
    return { careers };
  },
  skillGap(d, b) {
    const skills = normSkills(d.skills);
    if (!skills.length) throw new HttpError(502, 'The AI returned no skills. Please try again.');
    return {
      career: str(d.career, b.career), skills,
      strengths: arr(d.strengths).map(String), weaknesses: arr(d.weaknesses).map(String),
      learnNext: arr(d.learnNext).map((x) => ({ skill: str(x.skill), reason: str(x.reason) })),
    };
  },
  roadmap(d) { return { summary: str(d.summary), weeks: normWeeks(d.weeks) }; },
  projects(d) {
    const projects = arr(d.projects).filter((p) => p && p.title).map((p) => ({
      title: str(p.title), description: str(p.description), technologies: arr(p.technologies).map(String),
      difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(p.difficulty) ? p.difficulty : 'Intermediate',
      estimatedHours: num(p.estimatedHours, 20), skillsPracticed: arr(p.skillsPracticed).map(String),
      outcomes: arr(p.outcomes).map(String), matchNote: str(p.matchNote),
    }));
    if (!projects.length) throw new HttpError(502, 'The AI returned no projects. Please try again.');
    return { projects };
  },
  assessment(d) {
    const questions = arr(d.questions).filter((q) => q && q.question && arr(q.options).length >= 2).map((q) => ({
      question: str(q.question), options: arr(q.options).map(String).slice(0, 4),
      answerIndex: clamp(Math.round(num(q.answerIndex, 0)), 0, Math.min(3, arr(q.options).length - 1)),
      explanation: str(q.explanation), skill: str(q.skill),
    }));
    if (!questions.length) throw new HttpError(502, 'The AI returned no questions. Please try again.');
    return { questions };
  },
};

// ---------- feature runners ----------
async function runSimple(kind, b, build, promptFn, extra = {}) {
  if (!gemini.isLive()) return { source: 'demo', data: demo[kind](build) };
  const raw = await gemini.generateJson({
    system: prompts.SYSTEM,
    contents: [{ role: 'user', parts: [{ text: promptFn(build) }] }],
    ...extra,
  });
  return { source: 'gemini', model: gemini.MODEL(), data: post[kind](raw, build) };
}

const routes = {
  'GET /api/status': async () => ({
    mode: gemini.isLive() ? 'live' : 'demo',
    model: gemini.isLive() ? gemini.MODEL() : null,
  }),

  'POST /api/recommendations': async (b) => {
    const profile = needProfile(b);
    return runSimple('recommendations', b, { profile }, prompts.recommendations);
  },

  'POST /api/skill-gap': async (b) => {
    const profile = needProfile(b);
    const career = needCareer(b);
    return runSimple('skillGap', b, { profile, career }, prompts.skillGap);
  },

  'POST /api/roadmap': async (b) => {
    const profile = needProfile(b);
    const career = needCareer(b);
    const gap = b.gap || null;
    const weeks = weeksFor(profile.weeklyHours);
    if (!gemini.isLive()) {
      const d = demo.roadmap({ profile, career, gap, weeks });
      return { source: 'demo', data: { summary: d.summary, weeks: normWeeks(d.weeks) } };
    }
    return runSimple('roadmap', b, { profile, career, gap, weeks }, prompts.roadmap);
  },

  'POST /api/projects': async (b) => {
    const profile = needProfile(b);
    const career = needCareer(b);
    return runSimple('projects', b, { profile, career, gap: b.gap || null }, prompts.projects);
  },

  'POST /api/assessment': async (b) => {
    const profile = needProfile(b);
    const career = needCareer(b);
    return runSimple('assessment', b, { profile, career, gap: b.gap || null }, prompts.assessment);
  },

  // Adaptive learning: reassess progress and rewrite the not-yet-started part of the roadmap.
  'POST /api/adapt': async (b) => {
    const profile = needProfile(b);
    const career = needCareer(b);
    const roadmap = b.roadmap;
    if (!roadmap || !arr(roadmap.weeks).length) throw new HttpError(400, 'A roadmap is required.');
    const done = b.doneTasks && typeof b.doneTasks === 'object' ? b.doneTasks : {};
    const kept = roadmap.weeks.filter((w) => arr(w.tasks).some((t) => done[t.id]));
    const pending = roadmap.weeks.filter((w) => !arr(w.tasks).some((t) => done[t.id]));
    const completed = roadmap.weeks.flatMap((w) => arr(w.tasks)).filter((t) => done[t.id]).map((t) => ({ title: t.title, skill: t.skill }));
    if (!pending.length) {
      return { source: gemini.isLive() ? 'gemini' : 'demo', data: { assessment: 'Every week already has progress, so there is nothing left to re-plan. Keep going!', readinessInsight: '', nextBestActivity: null, weeks: roadmap.weeks, changed: false } };
    }
    const quizScore = b.quizScore == null ? null : num(b.quizScore, null);
    const readiness = num(b.readiness, 0);
    const ctx = { profile, career, gap: b.gap || null, completed, pendingWeeks: pending, quizScore, readiness, newWeekCount: pending.length };
    let res;
    if (!gemini.isLive()) {
      res = { source: 'demo', raw: demo.adapt(ctx) };
    } else {
      const raw = await gemini.generateJson({
        system: prompts.SYSTEM,
        contents: [{ role: 'user', parts: [{ text: prompts.adapt(ctx) }] }],
      });
      res = { source: 'gemini', model: gemini.MODEL(), raw };
    }
    const rev = Date.now().toString(36).slice(-4);
    const fresh = normWeeks(res.source === 'demo' ? res.raw.weeks.map((w) => ({ ...w })) : res.raw.weeks, `r${rev}-`);
    const merged = [...kept, ...fresh].map((w, i) => ({ ...w, week: i + 1 }));
    const nba = res.raw.nextBestActivity;
    return {
      source: res.source, model: res.model,
      data: {
        assessment: str(res.raw.assessment), readinessInsight: str(res.raw.readinessInsight),
        nextBestActivity: nba && nba.title ? { title: str(nba.title), why: str(nba.why), skill: str(nba.skill), hours: num(nba.hours, 2) } : null,
        weeks: merged, changed: true,
      },
    };
  },

  'POST /api/chat': async (b) => {
    const profile = needProfile(b);
    const message = str(b.message).trim().slice(0, 2000);
    if (!message) throw new HttpError(400, 'Message is empty.');
    const career = str(b.career);
    if (!gemini.isLive()) return { source: 'demo', data: demo.chat({ profile, career, message }) };
    const history = arr(b.history).slice(-12).filter((m) => m && str(m.text)).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: str(m.text).slice(0, 4000) }],
    }));
    while (history.length && history[0].role !== 'user') history.shift();
    const contents = [...history, { role: 'user', parts: [{ text: message }] }];
    const reply = await gemini.generate({
      system: prompts.chatSystem({ profile, career, gap: b.gap || null, progress: str(b.progress) }),
      contents, json: false, maxOutputTokens: 2048, temperature: 0.8,
    });
    return { source: 'gemini', model: gemini.MODEL(), data: { reply: reply.trim() } };
  },
};

// ---------- HTTP plumbing ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };

function send(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > 1_000_000) { reject(new HttpError(413, 'Request too large.')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch (_) { reject(new HttpError(400, 'Invalid JSON body.')); }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.normalize(path.join(FRONTEND, rel));
  if (!file.startsWith(FRONTEND + path.sep) && file !== FRONTEND) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    const handler = routes[`${req.method} ${url.pathname}`];
    if (!handler) return send(res, 404, { error: 'Unknown API route.' });
    try {
      const body = req.method === 'POST' ? await readBody(req) : {};
      send(res, 200, await handler(body));
    } catch (e) {
      const status = e.status || 500;
      if (status >= 500) console.error(`[${req.method} ${url.pathname}]`, e.message);
      send(res, status, { error: e.message || 'Server error' });
    }
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res, url.pathname);
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`\n  CareerPath AI running at http://localhost:${PORT}`);
    console.log(gemini.isLive()
      ? `  AI mode: LIVE (Gemini model: ${gemini.MODEL()})\n`
      : '  AI mode: DEMO (no GEMINI_API_KEY found - responses are sample data, not AI)\n');
  });
}

module.exports = { server, routes };
