'use strict';
// Prompt builders. Every AI feature in the app is driven from here.

const SYSTEM = `You are CareerPath AI, an expert career counsellor and technical mentor for students pursuing technology careers.
Be specific, realistic and encouraging. Tailor everything to the student's actual profile.
When asked for JSON, return ONLY valid JSON that follows the requested schema exactly - no markdown, no commentary.
Never invent URLs. For learning resources give a real, well-known resource title and a short web search query instead of a link.`;

function profileBlock(p = {}) {
  const list = (a) => (Array.isArray(a) && a.length ? a.join(', ') : 'none listed');
  return `STUDENT PROFILE
- Name: ${p.name || 'Student'}
- Degree / branch: ${p.degree || 'n/a'} / ${p.branch || 'n/a'}
- Year of study: ${p.year || 'n/a'}
- Technical skills: ${list(p.skills)}
- Interests: ${list(p.interests)}
- Experience level: ${p.experience || 'Beginner'}
- Desired career: ${p.desiredCareer || 'undecided'}
- Weekly learning hours available: ${p.weeklyHours || 8}`;
}

function recommendations({ profile }) {
  return `${profileBlock(profile)}

Recommend 4 technology careers that suit this student (include their desired career if it is realistic).
Return JSON:
{"careers":[{"id":"kebab-case-id","title":"Career title","matchScore":0-100 integer,"demand":"High|Medium|Low","summary":"one sentence","whySuitable":"2-3 sentences referencing the student's skills/interests","requiredSkills":["6-8 skill names"],"nextSteps":["3-4 concrete next steps"]}]}
Order by matchScore descending.`;
}

function skillGap({ profile, career }) {
  return `${profileBlock(profile)}

TARGET CAREER: ${career}

Analyse the student's current skills against what a junior/entry-level ${career} needs.
Return JSON:
{"career":"${career}",
 "skills":[{"name":"skill name","category":"e.g. Frontend, Data, Cloud, Fundamentals","requiredLevel":0-100,"currentLevel":0-100,"priority":"High|Medium|Low","note":"short explanation"}],
 "strengths":["3-4 strengths"],
 "weaknesses":["3-4 weaknesses"],
 "learnNext":[{"skill":"skill name","reason":"why it is next"}]}
Rules: include 8-10 skills (both ones the student already has and missing ones). currentLevel must be honest given the student's experience level (0 if they have never used it). Priority reflects importance to getting hired AND size of the gap. learnNext has 3 items ordered by priority.`;
}

function roadmap({ profile, career, gap, weeks }) {
  const skillNames = (gap?.skills || []).map((s) => `${s.name} (now ${s.currentLevel}/${s.requiredLevel}, ${s.priority})`).join('; ');
  const hours = Number(profile?.weeklyHours) || 8;
  return `${profileBlock(profile)}

TARGET CAREER: ${career}
SKILL GAP: ${skillNames || 'not available'}

Create a personalised ${weeks}-week learning roadmap. The student can study about ${hours} hours per week, so the task hours in each week must add up to roughly ${hours}.
Start with the highest-priority gaps and respect the student's current level (skip basics they already have).
Return JSON:
{"summary":"2 sentences describing the plan",
 "weeks":[{"week":1,"theme":"short theme","goal":"what they will be able to do","tasks":[{"title":"action-oriented task","description":"1-2 sentences","skill":"EXACT skill name from the skill gap list","hours":number,"type":"learn|practice|build|review","resource":{"title":"well-known resource name","searchQuery":"web search query","kind":"video|docs|course|article"}}],"milestone":{"title":"milestone name","description":"how they know it is achieved"}}]}
Each week has 2-5 tasks and exactly one milestone. The "skill" field MUST exactly match a name in the skill gap list.`;
}

function projects({ profile, career, gap }) {
  const skillNames = (gap?.skills || []).map((s) => `${s.name} (${s.currentLevel}/${s.requiredLevel})`).join('; ');
  return `${profileBlock(profile)}

TARGET CAREER: ${career}
SKILLS: ${skillNames || 'n/a'}

Recommend 5 practical portfolio projects matched to the student's current level (${profile?.experience || 'Beginner'}), ordered from easiest to hardest, that would impress recruiters for ${career} roles.
Return JSON:
{"projects":[{"title":"","description":"2-3 sentences","technologies":["..."],"difficulty":"Beginner|Intermediate|Advanced","estimatedHours":number,"skillsPracticed":["skill names"],"outcomes":["2-3 portfolio outcomes"]}]}`;
}

function assessment({ profile, career, gap }) {
  const skillNames = (gap?.skills || []).map((s) => s.name).join(', ');
  return `${profileBlock(profile)}

TARGET CAREER: ${career}
SKILLS TO TEST: ${skillNames || 'core skills for the role'}

Write a 6-question multiple-choice assessment that tests practical knowledge for an entry-level ${career}, pitched at a ${profile?.experience || 'Beginner'} student with a mix of difficulty. Cover different skills.
Return JSON:
{"questions":[{"question":"","options":["A","B","C","D"],"answerIndex":0-3,"explanation":"why the answer is correct","skill":"skill name"}]}
Exactly 4 options each; exactly one correct answer; vary the position of the correct answer.`;
}

function adapt({ profile, career, gap, completed, pendingWeeks, quizScore, readiness, newWeekCount }) {
  const done = completed.map((t) => `${t.title} [${t.skill}]`).join('; ') || 'nothing yet';
  const levels = (gap?.skills || []).map((s) => `${s.name}: ${s.effectiveLevel ?? s.currentLevel}/${s.requiredLevel}`).join('; ');
  return `${profileBlock(profile)}

TARGET CAREER: ${career}
COMPLETED SO FAR: ${done}
ESTIMATED CURRENT SKILL LEVELS: ${levels}
LATEST ASSESSMENT SCORE: ${quizScore == null ? 'not taken' : quizScore + '%'}
CURRENT CAREER READINESS SCORE: ${readiness}/100

REMAINING (NOT STARTED) WEEKS OF THE CURRENT PLAN:
${JSON.stringify(pendingWeeks)}

The student has made progress. Reassess them and REWRITE the remaining plan as ${newWeekCount} weeks: skip or shorten what they have already mastered, put extra time on skills that are still weakest, and keep about ${profile?.weeklyHours || 8} hours per week.
Return JSON:
{"assessment":"3-4 sentence honest reassessment of their progress",
 "readinessInsight":"1-2 sentences on what will raise their readiness score fastest",
 "nextBestActivity":{"title":"single best next task","why":"reason","skill":"EXACT skill name","hours":number},
 "weeks":[{"week":1,"theme":"","goal":"","tasks":[{"title":"","description":"","skill":"EXACT skill name from the list above","hours":number,"type":"learn|practice|build|review","resource":{"title":"","searchQuery":"","kind":"video|docs|course|article"}}],"milestone":{"title":"","description":""}}]}`;
}

function chatSystem({ profile, career, gap, progress }) {
  const skills = (gap?.skills || []).map((s) => `${s.name} ${s.effectiveLevel ?? s.currentLevel}/${s.requiredLevel}`).join(', ');
  return `${SYSTEM}

You are now the student's personal AI Career Mentor in a chat. Answer conversationally in plain text (light markdown such as short bullet lists and **bold** is fine). Keep answers focused and under about 200 words unless asked for more. Use the student's context to personalise advice; ask a short follow-up question when it helps.

${profileBlock(profile)}
- Selected career goal: ${career || 'not chosen yet'}
- Skill levels: ${skills || 'not analysed yet'}
- Progress: ${progress || 'no roadmap yet'}`;
}

module.exports = { SYSTEM, recommendations, skillGap, roadmap, projects, assessment, adapt, chatSystem };
