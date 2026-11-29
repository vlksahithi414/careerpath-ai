'use strict';
// DEMO MODE ONLY. Used when no GEMINI_API_KEY is configured.
// Everything returned from here is rule-based sample data and is labelled "demo" in the API response
// and in the UI. It is NOT produced by an AI model.

const CATALOG = [
  {
    id: 'full-stack-developer', title: 'Full-Stack Developer', demand: 'High',
    kw: ['full', 'web', 'frontend', 'front-end', 'backend', 'software', 'developer', 'react'],
    interests: ['web development', 'startups', 'product building', 'design'],
    summary: 'Builds complete web products from the user interface to the database.',
    skills: [['HTML & CSS', 70, 'Frontend'], ['JavaScript', 80, 'Frontend'], ['React', 70, 'Frontend'], ['Node.js', 65, 'Backend'], ['SQL & Databases', 60, 'Backend'], ['REST APIs', 65, 'Backend'], ['Git & GitHub', 60, 'Tooling'], ['Testing', 45, 'Tooling']],
    projects: [
      ['Personal Portfolio Site', 'A responsive portfolio with a blog and contact form.', ['HTML', 'CSS', 'JavaScript'], 'Beginner', 12],
      ['Task Manager with Auth', 'A CRUD to-do app with login, built on a REST API and a SQL database.', ['React', 'Node.js', 'SQL'], 'Intermediate', 30],
      ['Real-time Collaboration Board', 'A Kanban board where several users edit together via WebSockets.', ['React', 'Node.js', 'WebSockets', 'PostgreSQL'], 'Advanced', 50],
    ],
    quiz: [
      ['Which HTTP method is normally used to create a new resource in a REST API?', ['GET', 'POST', 'DELETE', 'HEAD'], 1, 'POST submits data to create a new resource.', 'REST APIs'],
      ['In React, which hook is used to hold local component state?', ['useEffect', 'useRef', 'useState', 'useMemo'], 2, 'useState returns a state value and a setter.', 'React'],
      ['Which SQL clause filters rows after grouping?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'HAVING filters groups; WHERE filters rows before grouping.', 'SQL & Databases'],
      ['What does "git commit" do?', ['Uploads to remote', 'Records staged changes in local history', 'Creates a branch', 'Deletes files'], 1, 'Commit snapshots staged changes into the local repository.', 'Git & GitHub'],
    ],
  },
  {
    id: 'data-scientist', title: 'Data Scientist / ML Engineer', demand: 'High',
    kw: ['data', 'machine', 'ml', 'ai', 'scientist', 'analytics', 'deep'],
    interests: ['artificial intelligence', 'machine learning', 'data analysis', 'research', 'mathematics'],
    summary: 'Turns data into insight and builds machine-learning models that power products.',
    skills: [['Python', 80, 'Fundamentals'], ['Statistics', 70, 'Fundamentals'], ['Pandas & NumPy', 70, 'Data'], ['SQL & Databases', 60, 'Data'], ['Machine Learning', 70, 'ML'], ['Data Visualization', 55, 'Data'], ['Deep Learning', 50, 'ML'], ['Git & GitHub', 50, 'Tooling']],
    projects: [
      ['Exploratory Data Analysis Report', 'Clean and visualise a public dataset and present findings.', ['Python', 'Pandas', 'Matplotlib'], 'Beginner', 15],
      ['House Price Predictor', 'Train and compare regression models with proper validation.', ['scikit-learn', 'Pandas'], 'Intermediate', 25],
      ['Image Classifier Web App', 'Train a CNN and deploy it behind a small API.', ['PyTorch', 'FastAPI'], 'Advanced', 45],
    ],
    quiz: [
      ['Which metric is best for a heavily imbalanced classification problem?', ['Accuracy', 'F1-score', 'R-squared', 'MSE'], 1, 'F1 balances precision and recall, unlike raw accuracy.', 'Machine Learning'],
      ['What does overfitting mean?', ['Model too simple', 'Model memorises training data and generalises poorly', 'Too little data', 'Slow training'], 1, 'Overfit models perform well on training data but poorly on new data.', 'Machine Learning'],
      ['Which pandas method gives summary statistics of numeric columns?', ['head()', 'describe()', 'info()', 'shape'], 1, 'describe() reports count, mean, std, quartiles.', 'Pandas & NumPy'],
      ['A p-value below 0.05 usually suggests…', ['The null hypothesis is certainly false', 'Evidence against the null hypothesis', 'The effect is large', 'The sample is biased'], 1, 'It indicates the data are unlikely under the null; it is not proof or effect size.', 'Statistics'],
    ],
  },
  {
    id: 'cloud-devops-engineer', title: 'Cloud & DevOps Engineer', demand: 'High',
    kw: ['cloud', 'devops', 'sre', 'infrastructure', 'aws', 'kubernetes'],
    interests: ['cloud computing', 'automation', 'infrastructure', 'linux', 'systems'],
    summary: 'Automates how software is built, deployed and run reliably in the cloud.',
    skills: [['Linux & Shell', 70, 'Fundamentals'], ['Networking Basics', 55, 'Fundamentals'], ['Git & GitHub', 60, 'Tooling'], ['Docker', 70, 'Containers'], ['Kubernetes', 55, 'Containers'], ['CI/CD', 65, 'Automation'], ['AWS', 65, 'Cloud'], ['Terraform', 50, 'Automation']],
    projects: [
      ['Dockerise a Web App', 'Containerise a small app and run it with Docker Compose.', ['Docker', 'Linux'], 'Beginner', 10],
      ['CI/CD Pipeline', 'Automated test, build and deploy pipeline using GitHub Actions.', ['GitHub Actions', 'Docker', 'AWS'], 'Intermediate', 25],
      ['Infrastructure as Code Stack', 'Provision a full cloud environment with Terraform and monitor it.', ['Terraform', 'AWS', 'Kubernetes'], 'Advanced', 45],
    ],
    quiz: [
      ['Which command lists running Docker containers?', ['docker images', 'docker ps', 'docker run', 'docker build'], 1, '"docker ps" lists running containers.', 'Docker'],
      ['What is the main purpose of a CI pipeline?', ['Design UI', 'Automatically build and test code on every change', 'Host databases', 'Write docs'], 1, 'CI catches integration problems early by building and testing automatically.', 'CI/CD'],
      ['Which Linux command shows disk usage of directories?', ['du', 'ps', 'top', 'chmod'], 0, 'du reports disk usage per file/directory.', 'Linux & Shell'],
      ['Terraform is best described as…', ['A container runtime', 'An infrastructure-as-code tool', 'A CI server', 'A monitoring tool'], 1, 'Terraform declares infrastructure in code and applies it.', 'Terraform'],
    ],
  },
  {
    id: 'cybersecurity-analyst', title: 'Cybersecurity Analyst', demand: 'High',
    kw: ['security', 'cyber', 'hacking', 'pentest', 'soc', 'infosec'],
    interests: ['cybersecurity', 'ethical hacking', 'networks', 'linux', 'systems'],
    summary: 'Protects systems by detecting threats, assessing vulnerabilities and responding to incidents.',
    skills: [['Networking Basics', 70, 'Fundamentals'], ['Linux & Shell', 65, 'Fundamentals'], ['Security Fundamentals', 70, 'Security'], ['Web Application Security', 60, 'Security'], ['Python', 55, 'Scripting'], ['Cryptography Basics', 50, 'Security'], ['Incident Response', 55, 'Operations'], ['SIEM & Logging', 50, 'Operations']],
    projects: [
      ['Home Lab Network Scan Report', 'Scan a lab network and document findings and mitigations.', ['Nmap', 'Linux'], 'Beginner', 12],
      ['OWASP Top 10 Practice Write-ups', 'Exploit and fix intentionally vulnerable apps, publishing write-ups.', ['Burp Suite', 'DVWA'], 'Intermediate', 30],
      ['Mini SIEM Dashboard', 'Collect logs and build alert rules and a dashboard.', ['Elastic Stack', 'Python'], 'Advanced', 40],
    ],
    quiz: [
      ['What does the CIA triad stand for?', ['Control, Integrity, Access', 'Confidentiality, Integrity, Availability', 'Cryptography, Identity, Authentication', 'Check, Inspect, Alert'], 1, 'The core security goals are confidentiality, integrity and availability.', 'Security Fundamentals'],
      ['Which attack injects malicious SQL via user input?', ['XSS', 'CSRF', 'SQL injection', 'DDoS'], 2, 'SQL injection abuses unsanitised input in database queries.', 'Web Application Security'],
      ['Which port does HTTPS use by default?', ['80', '21', '443', '22'], 2, 'HTTPS defaults to TCP 443.', 'Networking Basics'],
      ['Hashing differs from encryption because hashing is…', ['Reversible', 'One-way', 'Always symmetric', 'Slower'], 1, 'Hashes are one-way; encryption can be decrypted with a key.', 'Cryptography Basics'],
    ],
  },
  {
    id: 'mobile-app-developer', title: 'Mobile App Developer', demand: 'Medium',
    kw: ['mobile', 'android', 'ios', 'app', 'flutter', 'react native'],
    interests: ['mobile apps', 'design', 'product building', 'startups'],
    summary: 'Designs and builds apps for phones and tablets.',
    skills: [['Programming Fundamentals', 70, 'Fundamentals'], ['Dart & Flutter', 70, 'Mobile'], ['UI/UX Design Basics', 55, 'Design'], ['State Management', 60, 'Mobile'], ['REST APIs', 60, 'Backend'], ['Local Storage & SQLite', 50, 'Mobile'], ['Git & GitHub', 55, 'Tooling'], ['App Publishing', 40, 'Operations']],
    projects: [
      ['Habit Tracker App', 'A local-first habit tracker with notifications.', ['Flutter', 'SQLite'], 'Beginner', 18],
      ['Weather & Maps App', 'Consume REST APIs and show location-based data.', ['Flutter', 'REST APIs'], 'Intermediate', 28],
      ['Social Feed App with Auth', 'Auth, image upload, offline caching and push notifications.', ['Flutter', 'Firebase'], 'Advanced', 50],
    ],
    quiz: [
      ['In Flutter, everything on screen is built from…', ['Activities', 'Widgets', 'Fragments', 'Controllers'], 1, 'Flutter UIs are compositions of widgets.', 'Dart & Flutter'],
      ['Which is a lightweight embedded relational database common on mobile?', ['MongoDB', 'SQLite', 'Redis', 'Oracle'], 1, 'SQLite ships embedded in Android and iOS.', 'Local Storage & SQLite'],
      ['Why use state management in an app?', ['Faster compile', 'Keep UI in sync with changing data predictably', 'Reduce APK size', 'Enable dark mode'], 1, 'State management keeps data and UI consistent.', 'State Management'],
      ['Which HTTP status code means "Not Found"?', ['200', '301', '404', '500'], 2, '404 is Not Found.', 'REST APIs'],
    ],
  },
];

const ALIASES = { js: 'javascript', py: 'python', ml: 'machine learning', dl: 'deep learning', ts: 'typescript', sql: 'sql', css: 'css', html: 'html', k8s: 'kubernetes', tf: 'terraform' };
const norm = (s) => String(s || '').toLowerCase().trim();
const expand = (s) => ALIASES[norm(s)] || norm(s);

function userHas(skills, skillName) {
  const target = norm(skillName);
  return (skills || []).some((s) => {
    const u = expand(s);
    return u.length >= 2 && (target === u || target.includes(u) || (u.length > 4 && u.includes(target)));
  });
}

function findCareer(title) {
  const t = norm(title);
  let best = CATALOG.find((c) => norm(c.title) === t || c.id === t);
  if (best) return best;
  best = CATALOG.map((c) => ({ c, s: c.kw.filter((k) => t.includes(k)).length })).sort((a, b) => b.s - a.s)[0];
  return best.s > 0 ? best.c : CATALOG[0];
}

const BASE_LEVEL = { beginner: 35, intermediate: 55, advanced: 75 };
const baseLevel = (p) => BASE_LEVEL[norm(p?.experience)] || 35;

function recommendations({ profile = {} }) {
  const desired = norm(profile.desiredCareer);
  const interests = (profile.interests || []).map(norm);
  const scored = CATALOG.map((c) => {
    const have = c.skills.filter(([n]) => userHas(profile.skills, n)).length;
    const skillPart = have / c.skills.length;
    const interestPart = c.interests.filter((i) => interests.some((u) => u.includes(i) || i.includes(u))).length / Math.max(1, c.interests.length);
    const desiredBonus = desired && c.kw.some((k) => desired.includes(k)) ? 0.25 : 0;
    const score = Math.min(96, Math.round(45 + 30 * skillPart + 20 * interestPart + 100 * desiredBonus * 0.4 + (c.demand === 'High' ? 3 : 0)));
    return { c, score, have };
  }).sort((a, b) => b.score - a.score).slice(0, 4);
  return {
    careers: scored.map(({ c, score, have }) => ({
      id: c.id, title: c.title, matchScore: score, demand: c.demand, summary: c.summary,
      whySuitable: `[Demo rule-based match] You already list ${have} of ${c.skills.length} core skills for this path` +
        `${(profile.interests || []).length ? ' and your interests overlap with it' : ''}. Add a Gemini API key for a personalised AI explanation.`,
      requiredSkills: c.skills.map(([n]) => n),
      nextSteps: [`Learn ${c.skills.find(([n]) => !userHas(profile.skills, n))?.[0] || c.skills[0][0]} first`, 'Build one small portfolio project', 'Publish your work on GitHub', 'Join a community or hackathon in this area'],
    })),
  };
}

function skillGap({ profile = {}, career }) {
  const c = findCareer(career);
  const base = baseLevel(profile);
  const skills = c.skills.map(([name, req, category]) => {
    const has = userHas(profile.skills, name);
    const cur = has ? Math.min(req, base + 5) : (base > 35 ? 10 : 0);
    const gap = req - cur;
    const priority = gap >= 50 ? 'High' : gap >= 25 ? 'Medium' : 'Low';
    return { name, category, requiredLevel: req, currentLevel: cur, priority, note: has ? 'You list this skill; keep deepening it with projects.' : 'Not in your listed skills yet.' };
  });
  const strong = skills.filter((s) => s.currentLevel >= s.requiredLevel * 0.7);
  const weak = skills.filter((s) => s.currentLevel < s.requiredLevel * 0.5).sort((a, b) => (b.requiredLevel - b.currentLevel) - (a.requiredLevel - a.currentLevel));
  return {
    career: c.title,
    skills,
    strengths: strong.length ? strong.slice(0, 4).map((s) => `${s.name} - solid starting point`) : ['Motivation to start - you have a clear target', 'Time commitment each week'],
    weaknesses: weak.slice(0, 4).map((s) => `${s.name} - large gap to entry-level requirement`),
    learnNext: weak.slice(0, 3).map((s) => ({ skill: s.name, reason: `Biggest gap (${s.currentLevel}/${s.requiredLevel}) for ${c.title} roles.` })),
  };
}

function resourceFor(skill) {
  return { title: `${skill} - beginner-friendly tutorial`, searchQuery: `${skill} tutorial for beginners`, kind: 'video' };
}

function buildWeeks(profile, gap, weekCount, orderedSkills) {
  const hours = Math.max(2, Number(profile?.weeklyHours) || 8);
  const perWeek = Math.min(5, Math.max(2, Math.round(hours / 2.5)));
  const taskH = Math.round((hours / perWeek) * 2) / 2;
  const types = ['learn', 'practice', 'build', 'review'];
  const weeks = [];
  let idx = 0;
  for (let w = 1; w <= weekCount; w++) {
    const focus = orderedSkills[Math.floor(((w - 1) / weekCount) * orderedSkills.length)] || orderedSkills[0];
    const tasks = [];
    for (let i = 0; i < perWeek; i++) {
      const sk = i === 0 ? focus : orderedSkills[(idx++) % orderedSkills.length];
      const type = types[i % types.length];
      tasks.push({
        title: `${type === 'learn' ? 'Study' : type === 'practice' ? 'Practise' : type === 'build' ? 'Build a mini-exercise with' : 'Review & recap'} ${sk.name}`,
        description: `Demo plan: ${type} session on ${sk.name} (target level ${sk.requiredLevel}).`,
        skill: sk.name, hours: taskH, type, resource: resourceFor(sk.name),
      });
    }
    weeks.push({ week: w, theme: `${focus.name} focus`, goal: `Make measurable progress on ${focus.name}.`, tasks, milestone: { title: `${focus.name} checkpoint`, description: `Complete a small demo that uses ${focus.name}.` } });
  }
  return weeks;
}

function roadmap({ profile = {}, career, gap, weeks }) {
  const g = gap?.skills?.length ? gap : skillGap({ profile, career });
  const ordered = [...g.skills].sort((a, b) => (b.requiredLevel - b.currentLevel) - (a.requiredLevel - a.currentLevel)).filter((s) => s.requiredLevel - s.currentLevel > 5);
  return {
    summary: `Demo plan: ${weeks} weeks at about ${profile.weeklyHours || 8} hours per week, ordered by your biggest skill gaps first. (Rule-based sample - add a Gemini key for a real AI-generated plan.)`,
    weeks: buildWeeks(profile, g, weeks, ordered.length ? ordered : g.skills),
  };
}

function projects({ profile = {}, career }) {
  const c = findCareer(career);
  const order = { beginner: 0, intermediate: 1, advanced: 2 };
  const lvl = order[norm(profile.experience)] ?? 0;
  return {
    projects: c.projects.map(([title, description, technologies, difficulty, estimatedHours]) => ({
      title, description, technologies, difficulty, estimatedHours,
      skillsPracticed: technologies,
      outcomes: ['A public GitHub repository', 'A README with screenshots', difficulty === 'Advanced' ? 'A deployed live demo' : 'A short write-up of what you learned'],
      matchNote: order[norm(difficulty)] === lvl ? 'Best match for your current level' : order[norm(difficulty)] < lvl ? 'Good warm-up' : 'Stretch goal',
    })),
  };
}

function assessment({ career }) {
  const c = findCareer(career);
  return { questions: c.quiz.map(([question, options, answerIndex, explanation, skill]) => ({ question, options, answerIndex, explanation, skill })) };
}

function adapt({ profile = {}, career, gap, pendingWeeks = [], completed = [], quizScore, readiness }) {
  const eff = (n) => { const s = (gap?.skills || []).find((x) => norm(x.name) === norm(n)); return s ? (s.effectiveLevel ?? s.currentLevel) / s.requiredLevel : 1; };
  const weeks = [...pendingWeeks].map((w) => ({ ...w, _k: Math.min(...w.tasks.map((t) => eff(t.skill))) })).sort((a, b) => a._k - b._k).map(({ _k, ...w }) => w);
  const first = weeks[0]?.tasks?.[0];
  return {
    assessment: `Demo reassessment: you have completed ${completed.length} task(s)${quizScore == null ? '' : ` and scored ${quizScore}% on the assessment`}. Remaining weeks were re-ordered so your weakest skills come first. (Rule-based - add a Gemini key for AI reassessment.)`,
    readinessInsight: `Your readiness is ${readiness}/100. Completing the next tasks and taking the assessment will raise it fastest.`,
    nextBestActivity: first ? { title: first.title, why: 'It targets your weakest remaining skill.', skill: first.skill, hours: first.hours } : null,
    weeks,
  };
}

function chat({ profile = {}, career, message = '' }) {
  const m = norm(message);
  const name = profile.name || 'there';
  let body;
  if (/resume|cv/.test(m)) body = 'Keep your resume to one page, lead with projects (what you built, tech used, measurable result) and link your GitHub.';
  else if (/interview/.test(m)) body = 'Practise explaining your projects out loud, revise core fundamentals, and solve a few easy-medium problems each week.';
  else if (/salary|pay/.test(m)) body = 'Pay varies a lot by company and city. Check recent listings for entry-level roles to calibrate expectations.';
  else if (/roadmap|learn|study|next/.test(m)) body = 'Check the Roadmap tab: start with your highest-priority skill gap and finish this week\'s tasks to unlock the milestone.';
  else if (/project/.test(m)) body = 'Pick the project that matches your level on the Projects tab and ship a small version within a week.';
  else body = `Focus on one skill at a time and build small projects${career ? ` that are relevant to ${career}` : ''}.`;
  return { reply: `**[DEMO MODE - scripted reply, not generated by AI]**\n\nHi ${name}! ${body}\n\nAdd a Gemini API key on the server to chat with the real AI mentor.` };
}

module.exports = { recommendations, skillGap, roadmap, projects, assessment, adapt, chat, CATALOG };
