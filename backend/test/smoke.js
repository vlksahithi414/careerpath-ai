'use strict';
// Smoke test: runs the real CareerPath AI server twice.
//  1) DEMO mode (no key)           -> checks every endpoint returns source:"demo"
//  2) LIVE mode against a LOCAL MOCK of the Gemini REST API
//     -> checks that the server really issues Gemini API calls (path, API-key header, system prompt,
//        JSON mode) and parses/normalises the model output.
// NOTE: the mock only proves the integration plumbing. It does not call Google.
// Run:  npm test

const http = require('http');
const assert = require('assert');

const profile = { name: 'Asha', degree: 'B.Tech', branch: 'CSE', year: '3rd', skills: ['Python', 'HTML'], interests: ['AI'], experience: 'Beginner', desiredCareer: 'Data Scientist', weeklyHours: 10 };

// ---------- mock Gemini ----------
const seen = [];
const task = (title, skill) => ({ title, description: 'd', skill, hours: 2, type: 'learn', resource: { title: 'R', searchQuery: 'q', kind: 'video' } });
const week = (n, skill) => ({ week: n, theme: 'T' + n, goal: 'g', tasks: [task('A' + n, skill), task('B' + n, skill)], milestone: { title: 'M' + n, description: 'd' } });
const canned = {
  recommendations: { careers: [{ title: 'ML Engineer', matchScore: 88, demand: 'High', summary: 's', whySuitable: 'w', requiredSkills: ['Python'], nextSteps: ['n'] }, { title: 'Data Analyst', matchScore: 92, summary: 's', whySuitable: 'w', requiredSkills: [], nextSteps: [] }] },
  skillGap: { career: 'ML Engineer', skills: [{ name: 'Python', category: 'Fund', requiredLevel: 80, currentLevel: 40, priority: 'High', note: 'n' }, { name: 'Statistics', requiredLevel: 70, currentLevel: 0, priority: 'bogus' }], strengths: ['a'], weaknesses: ['b'], learnNext: [{ skill: 'Statistics', reason: 'r' }] },
  roadmap: { summary: 'plan', weeks: [week(1, 'Python'), week(2, 'Statistics'), week(3, 'Python')] },
  projects: { projects: [{ title: 'P1', description: 'd', technologies: ['x'], difficulty: 'Beginner', estimatedHours: 10, skillsPracticed: [], outcomes: [] }] },
  assessment: { questions: [{ question: 'Q?', options: ['a', 'b', 'c', 'd'], answerIndex: 2, explanation: 'e', skill: 'Python' }] },
  adapt: { assessment: 'good', readinessInsight: 'insight', nextBestActivity: { title: 'Next', why: 'w', skill: 'Statistics', hours: 2 }, weeks: [week(1, 'Statistics'), week(2, 'Python')] },
};

function pick(prompt) {
  if (prompt.includes('REWRITE the remaining plan')) return 'adapt';
  if (prompt.includes('Recommend 4 technology careers')) return 'recommendations';
  if (prompt.includes('Analyse the student')) return 'skillGap';
  if (prompt.includes('learning roadmap')) return 'roadmap';
  if (prompt.includes('portfolio projects')) return 'projects';
  if (prompt.includes('multiple-choice assessment')) return 'assessment';
  return null;
}

const mock = http.createServer((req, res) => {
  let b = ''; req.on('data', (c) => (b += c));
  req.on('end', () => {
    const body = JSON.parse(b);
    const prompt = body.contents[body.contents.length - 1].parts[0].text;
    const json = body.generationConfig.responseMimeType === 'application/json';
    seen.push({ url: req.url, key: req.headers['x-goog-api-key'], hasSystem: !!body.systemInstruction, json, turns: body.contents.length, systemText: body.systemInstruction.parts[0].text });
    const kind = pick(prompt);
    const text = json ? '```json\n' + JSON.stringify(canned[kind]) + '\n```' : 'MOCK-MENTOR-REPLY';
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }));
  });
});

async function call(base, method, path, body) {
  const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, json: await r.json() };
}

async function suite(label, base, expectSource) {
  const ok = (name) => console.log(`  ok  [${label}] ${name}`);
  let r = await call(base, 'GET', '/api/status');
  assert.strictEqual(r.json.mode, expectSource === 'gemini' ? 'live' : 'demo'); ok('status');
  assert.ok(!JSON.stringify(r.json).includes('test-key'), 'API key leaked'); ok('status does not leak key');

  r = await call(base, 'POST', '/api/recommendations', { profile });
  assert.strictEqual(r.json.source, expectSource); assert.ok(r.json.data.careers.length >= 2);
  const sorted = r.json.data.careers.map((c) => c.matchScore); assert.deepStrictEqual(sorted, [...sorted].sort((a, b) => b - a)); ok('recommendations');

  r = await call(base, 'POST', '/api/skill-gap', { profile, career: 'Data Scientist' });
  assert.strictEqual(r.json.source, expectSource);
  const gap = r.json.data; assert.ok(gap.skills.length >= 2 && gap.skills.every((s) => ['High', 'Medium', 'Low'].includes(s.priority))); ok('skill-gap');

  r = await call(base, 'POST', '/api/roadmap', { profile, career: 'Data Scientist', gap });
  assert.strictEqual(r.json.source, expectSource);
  const rm = r.json.data; assert.ok(rm.weeks.length >= 3 && rm.weeks[0].tasks[0].id === '1-1' && rm.weeks.every((w) => w.milestone.title)); ok('roadmap');

  r = await call(base, 'POST', '/api/projects', { profile, career: 'Data Scientist', gap });
  assert.strictEqual(r.json.source, expectSource); assert.ok(r.json.data.projects.length >= 1); ok('projects');

  r = await call(base, 'POST', '/api/assessment', { profile, career: 'Data Scientist', gap });
  assert.strictEqual(r.json.source, expectSource); assert.ok(r.json.data.questions[0].options.length >= 2); ok('assessment');

  const done = { [rm.weeks[0].tasks[0].id]: true, [rm.weeks[0].tasks[1].id]: true };
  r = await call(base, 'POST', '/api/adapt', { profile, career: 'Data Scientist', gap, roadmap: rm, doneTasks: done, quizScore: 50, readiness: 33 });
  assert.strictEqual(r.json.source, expectSource);
  const ad = r.json.data;
  assert.strictEqual(ad.weeks.length, rm.weeks.length, 'week count preserved');
  assert.strictEqual(ad.weeks[0].tasks[0].id, '1-1', 'completed week kept with same ids');
  assert.ok(ad.weeks.slice(1).every((w) => w.tasks.every((t) => t.id.startsWith('r'))), 'new weeks get fresh ids');
  assert.deepStrictEqual(ad.weeks.map((w) => w.week), ad.weeks.map((_, i) => i + 1)); ok('adapt');

  r = await call(base, 'POST', '/api/chat', { profile, career: 'Data Scientist', message: 'What should I learn next?', history: [{ role: 'assistant', text: 'hi' }, { role: 'user', text: 'yo' }] });
  assert.strictEqual(r.json.source, expectSource); assert.ok(r.json.data.reply.length > 0); ok('chat');

  r = await call(base, 'POST', '/api/chat', { profile, message: '' });
  assert.strictEqual(r.status, 400); ok('validation: empty message -> 400');
  r = await call(base, 'POST', '/api/skill-gap', { career: 'x' });
  assert.strictEqual(r.status, 400); ok('validation: missing profile -> 400');
  r = await fetch(base + '/'); assert.strictEqual(r.status, 200); assert.ok((await r.text()).includes('CareerPath')); ok('serves frontend');
  r = await fetch(base + '/..%2fbackend%2fserver.js'); assert.ok(r.status === 403 || r.status === 404); ok('path traversal blocked');
}

async function main() {
  await new Promise((r) => mock.listen(0, r));
  const mockPort = mock.address().port;

  // 1) demo mode
  delete process.env.GEMINI_API_KEY;
  process.env.FORCE_DEMO = 'true'; // ignore any real key in the developer's .env during this phase
  const { server } = require('../server');
  await new Promise((r) => server.listen(0, r));
  await suite('demo', `http://localhost:${server.address().port}`, 'demo');

  // 2) live mode against mock Gemini (same process; env is read at request time)
  process.env.FORCE_DEMO = 'false';
  process.env.GEMINI_API_KEY = 'test-key';
  process.env.GEMINI_API_BASE = `http://localhost:${mockPort}/v1beta`;
  process.env.GEMINI_MODEL = 'gemini-test';
  seen.length = 0;
  await suite('live', `http://localhost:${server.address().port}`, 'gemini');

  assert.ok(seen.length >= 7, 'server made real Gemini calls');
  assert.ok(seen.every((s) => s.url === '/v1beta/models/gemini-test:generateContent' && s.key === 'test-key' && s.hasSystem));
  assert.ok(seen.filter((s) => s.json).length >= 6 && seen.some((s) => !s.json), 'JSON mode for structured calls, plain for chat');
  const chatCall = seen.find((s) => !s.json);
  assert.ok(chatCall.systemText.includes('Asha') && chatCall.systemText.includes('Data Scientist'), 'chat system prompt carries profile + career');
  // history was [assistant "hi", user "yo"]; the leading assistant turn is dropped (Gemini needs a user-first
  // conversation), then the new message is appended -> 2 turns
  assert.strictEqual(chatCall.turns, 2, 'chat history is forwarded and normalised to start with a user turn');
  console.log(`  ok  [live] ${seen.length} Gemini API calls observed (URL, x-goog-api-key, systemInstruction, JSON mode verified)`);

  server.close(); mock.close();
  console.log('\nAll smoke tests passed.');
}

main().catch((e) => { console.error('\nTEST FAILED:', e); process.exit(1); });
