/**
 * The portfolio assistant's answer engine.
 *
 * It runs entirely in the browser and answers only from src/data/portfolio.ts,
 * so it never needs an API key and can never state anything the site does not.
 * Questions are matched to topics by keyword; anything it cannot match gets an
 * honest "I don't have that" with a pointer to email.
 */
import {
  asset,
  capabilities,
  education,
  experience,
  featuredProjects,
  profile,
  projects,
  recognition,
  skillCategories,
  type SectionId,
} from "../data/portfolio";

export type ReplyLink = { label: string; href: string; download?: string };

export type Reply = {
  text: string;
  bullets?: string[];
  links?: ReplyLink[];
  section?: { id: SectionId; label: string };
  suggestions: string[];
};

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */

/** Lowercase, drop accents and punctuation, pad with spaces for word matching. */
function normalize(input: string) {
  const plain = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9.+#& ]+/g, " ")
    .replace(/\.(?=\s|$)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ` ${plain} `;
}

/** Whole-word match; a trailing * matches any word starting with the stem. */
function has(q: string, key: string) {
  if (key.endsWith("*")) return q.includes(` ${key.slice(0, -1)}`);
  return q.includes(` ${key} `);
}

const hasAny = (q: string, keys: string[]) => keys.some((key) => has(q, key));
const countHits = (q: string, keys: string[]) => keys.filter((key) => has(q, key)).length;

const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

const [current] = experience;
const [degree] = education;

const SUGGEST = {
  about: "Who is Meghan?",
  skills: "What are Meghan's skills?",
  projects: "Show me the projects",
  experience: "Where has Meghan worked?",
  education: "What did Meghan study?",
  contact: "How can I contact Meghan?",
  build: "What does Meghan build?",
  certs: "Any certifications?",
  vidyarthi: "Tell me about Vidyarthi Bus",
  ai: "What AI work has Meghan done?",
  resume: "Can I see the CV?",
};

export const starterSuggestions = [SUGGEST.about, SUGGEST.skills, SUGGEST.projects, SUGGEST.contact];

function suggest(...exclude: string[]) {
  const pool = [SUGGEST.projects, SUGGEST.skills, SUGGEST.experience, SUGGEST.contact, SUGGEST.education, SUGGEST.build];
  return pool.filter((s) => !exclude.includes(s)).slice(0, 3);
}

const emailLink: ReplyLink = { label: "Email Meghan", href: `mailto:${profile.email}` };
const githubLink: ReplyLink = { label: "GitHub", href: profile.links.github };
const linkedinLink: ReplyLink = { label: "LinkedIn", href: profile.links.linkedin };

/* ------------------------------------------------------------------ */
/* Where each technology shows up                                      */
/* ------------------------------------------------------------------ */

type WorkItem = { name: string; terms: string[] };

const workItems: WorkItem[] = [
  ...featuredProjects.map((p) => ({ name: p.title, terms: [...p.stack, p.title, p.category] })),
  ...projects.map((p) => ({ name: p.title, terms: [...p.stack] })),
  ...experience.map((e) => ({ name: `${e.company} (${e.role})`, terms: [...e.tags, e.role] })),
];

function usedIn(terms: string[]) {
  const wanted = terms.map((t) => t.toLowerCase());
  return workItems
    .filter((item) => item.terms.some((term) => wanted.some((w) => term.toLowerCase().includes(w))))
    .map((item) => item.name);
}

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

/** Every technology named anywhere on the site, with spoken-style aliases. */
const SKILL_ALIASES: Record<string, string[]> = {
  JavaScript: ["javascript", "js"],
  "Node.js": ["node.js", "nodejs", "node"],
  "VS Code": ["vs code", "vscode", "visual studio code"],
  "Generative AI": ["generative ai", "genai", "gen ai"],
  "AI API Integration": ["ai api", "ai apis", "ai api integration"],
  "API Integration": ["api integration", "api integrations"],
  "REST APIs": ["rest", "rest api", "rest apis", "restful"],
  JSON: ["json"],
  Webhooks: ["webhook", "webhooks"],
  "MCP (Model Context Protocol)": ["mcp", "model context protocol"],
  "LLM Integration": ["llm integration", "llm", "llms", "large language model*"],
  "Prompt Engineering": ["prompt engineering", "prompting", "prompts"],
  "AI Agents": ["ai agent", "ai agents", "agents", "agentic"],
  "Gemini API": ["gemini api", "gemini"],
  "OpenAI API": ["openai", "open ai", "chatgpt", "gpt"],
  Embeddings: ["embedding", "embeddings", "vector*"],
  Pinecone: ["pinecone"],
  Linux: ["linux"],
  "CI/CD": ["ci cd", "cicd", "continuous integration", "continuous deployment"],
  "Cloud Deployment": ["cloud", "cloud deployment", "deployment", "deploy*"],
  Postman: ["postman"],
  "Android Studio": ["android studio"],
  npm: ["npm"],
  "Voice AI": ["voice ai", "voice"],
  "Power BI": ["power bi", "powerbi"],
  "Jetpack Compose": ["jetpack compose", "compose", "jetpack"],
  "Scikit-learn": ["scikit-learn", "scikit learn", "sklearn", "scikit"],
  PostgreSQL: ["postgresql", "postgres"],
  "Gemini AI": ["gemini"],
  HTML: ["html", "html5"],
  CSS: ["css", "css3"],
};

type SkillInfo = { name: string; categories: string[] };

const skillIndex: SkillInfo[] = (() => {
  const map = new Map<string, SkillInfo>();
  for (const category of skillCategories) {
    for (const skill of category.skills) {
      const entry = map.get(skill.name) ?? { name: skill.name, categories: [] };
      entry.categories.push(category.title);
      map.set(skill.name, entry);
    }
  }
  // Technologies used in projects or jobs but not in the main skills list.
  const extra = [...featuredProjects.flatMap((p) => p.stack), ...projects.flatMap((p) => p.stack), ...experience.flatMap((e) => e.tags)];
  for (const name of extra) {
    if (!map.has(name) && !/development|workflows|automation/i.test(name)) map.set(name, { name, categories: [] });
  }
  return [...map.values()];
})();

function aliasesFor(name: string) {
  return SKILL_ALIASES[name] ?? [name.toLowerCase()];
}

function findSkills(q: string) {
  return skillIndex.filter((skill) => aliasesFor(skill.name).some((alias) => has(q, alias)));
}

function skillReply(found: SkillInfo[]): Reply {
  const bullets = found.map((skill) => {
    const where = usedIn(aliasesFor(skill.name).concat(skill.name));
    const whereText = where.length ? ` Used in: ${list(where.slice(0, 4))}.` : "";
    if (skill.categories.length) {
      return `${skill.name}: yes, listed under ${list(skill.categories)}.${whereText}`;
    }
    return `${skill.name}: not in the main skills list, but Meghan has used it.${whereText}`;
  });
  return {
    text: found.length === 1 ? "Here’s what the portfolio says:" : "Here’s what the portfolio says about each:",
    bullets,
    section: { id: "skills", label: "See all skills" },
    suggestions: [SUGGEST.projects, SUGGEST.skills, SUGGEST.contact],
  };
}

const CATEGORY_KEYS: Record<string, string[]> = {
  programming: ["programming", "language", "languages", "coding"],
  frontend: ["frontend", "front end", "front-end", "ui"],
  backend: ["backend", "back end", "back-end", "server side"],
  mobile: ["mobile", "app development", "apps"],
  database: ["database", "databases", "db"],
  ml: ["machine learning", "ml"],
  api: ["api", "apis", "integration", "integrations"],
  devops: ["devops", "dev ops"],
  devtools: ["tools", "dev tools", "development tools", "version control"],
  ai: ["ai", "automation", "automate", "artificial intelligence"],
};

function categoryReply(id: string): Reply {
  const category = skillCategories.find((c) => c.id === id)!;
  const names = category.skills.map((s) => s.name);
  const extraTerms = id === "ai" ? ["Gemini", "AI"] : [];
  const where = usedIn([...names, ...extraTerms]);
  return {
    text: `Meghan’s ${category.title} skills: ${list(names)}.`,
    bullets: where.length ? [`Related work: ${list(where.slice(0, 5))}.`] : undefined,
    section: { id: "skills", label: "See all skills" },
    suggestions: [SUGGEST.projects, SUGGEST.skills, SUGGEST.contact],
  };
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

const PROJECT_ALIASES: Record<string, string[]> = {
  "attendance-app": ["attendance", "attendance app", "hr", "hr portal"],
  "tele-crm-voice-ai": ["tele crm", "telecrm", "crm", "tele calling", "telecalling", "tele-calling", "calling"],
  "ai-creative-studio": ["creative studio", "creative"],
  "vidyarthi-bus": ["vidyarthi", "bus", "transport", "apk"],
  "customer-shopping-behavior": ["shopping", "retail", "shopping behavior", "shopping behaviour"],
  commerceiq: ["commerceiq", "commerce", "ecommerce", "e-commerce"],
  aml: ["aml", "fraud", "money laundering", "anti money laundering"],
  churn: ["churn", "retention"],
  kyc: ["kyc"],
  fuel: ["fuel", "epa", "mpg", "fuel economy"],
};

function findProject(q: string) {
  const id = Object.keys(PROJECT_ALIASES).find((key) => hasAny(q, PROJECT_ALIASES[key]));
  if (!id) return null;
  return featuredProjects.find((p) => p.id === id) ?? projects.find((p) => p.id === id) ?? null;
}

function projectReply(project: (typeof featuredProjects)[number] | (typeof projects)[number]): Reply {
  const section = { id: "projects" as SectionId, label: "Open the projects" };
  if ("visual" in project && "description" in project) {
    // Featured project
    const bullets: string[] = [];
    if (project.client) bullets.push(`Built for ${project.client}.`);
    if (project.stack.length) bullets.push(`Stack: ${list(project.stack)}.`);
    project.facts?.forEach((fact) => bullets.push(`${fact.value} ${fact.label}.`));
    if (!project.github) bullets.push("The code isn’t public, and further details haven’t been published yet.");
    const links: ReplyLink[] = [];
    if (project.github) links.push({ label: "Source on GitHub", href: project.github });
    if (project.download) links.push({ label: project.download.label, href: project.download.href });
    if (!project.github) links.push(emailLink);
    return {
      text: `${project.title}: ${project.description}`,
      bullets,
      links,
      section,
      suggestions: [SUGGEST.projects, SUGGEST.skills, SUGGEST.contact],
    };
  }
  const earlier = project as (typeof projects)[number];
  return {
    text: `${earlier.title}: ${earlier.summary}`,
    bullets: [...earlier.features.slice(0, 3), `Stack: ${list(earlier.stack)}.`],
    links: [{ label: "Source on GitHub", href: earlier.github }],
    section,
    suggestions: [SUGGEST.projects, SUGGEST.vidyarthi, SUGGEST.contact],
  };
}

function projectsReply(): Reply {
  return {
    text: `Meghan has ${featuredProjects.length} featured projects:`,
    bullets: [
      ...featuredProjects.map((p) => `${p.title} (${p.category})`),
      `Earlier data analysis work: ${list(projects.map((p) => p.title))}.`,
    ],
    links: [githubLink],
    section: { id: "projects", label: "Open the projects" },
    suggestions: [SUGGEST.vidyarthi, "Tell me about the Attendance App", SUGGEST.ai],
  };
}

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */

const COMPANY_ALIASES: Record<string, string[]> = {
  "BNK Realtors": ["bnk", "bnk realtors", "realtors", "realtor"],
  MindMatrix: ["mindmatrix", "mind matrix"],
};

function findCompany(q: string) {
  const company = Object.keys(COMPANY_ALIASES).find((key) => hasAny(q, COMPANY_ALIASES[key]));
  return company ? experience.find((e) => e.company === company) ?? null : null;
}

function companyReply(job: (typeof experience)[number]): Reply {
  const bullets = [...job.points];
  return {
    text: `${job.role} at ${job.company}${job.period ? ` (${job.period})` : ""}. ${job.summary}`,
    bullets,
    section: { id: "experience", label: "See experience" },
    suggestions: [SUGGEST.experience, SUGGEST.projects, SUGGEST.contact],
  };
}

function experienceReply(): Reply {
  return {
    text: `Meghan currently works as ${current.role} at ${current.company}. Experience so far:`,
    bullets: experience.map((e) => `${e.role}, ${e.company}${e.period ? ` · ${e.period}` : " · current"}`),
    section: { id: "experience", label: "See experience" },
    suggestions: ["What does Meghan do at BNK Realtors?", SUGGEST.projects, SUGGEST.skills],
  };
}

/* ------------------------------------------------------------------ */
/* Topics                                                              */
/* ------------------------------------------------------------------ */

const replies = {
  greeting: (): Reply => ({
    text: "Hi! I’m Meghan’s portfolio assistant. Ask me about Meghan’s skills, projects, experience, education or how to get in touch.",
    suggestions: starterSuggestions,
  }),
  thanks: (): Reply => ({
    text: "You’re welcome! Anything else you’d like to know?",
    suggestions: suggest(),
  }),
  help: (): Reply => ({
    text: "I’m a small assistant built into this site. I answer only from what’s on this portfolio, so I won’t guess. You can ask things like:",
    bullets: ["What does Meghan build?", "Does Meghan know React?", "Tell me about Vidyarthi Bus", "How can I contact Meghan?"],
    suggestions: starterSuggestions,
  }),
  about: (): Reply => ({
    text: `${profile.name} is a software developer and AI & full-stack developer based in ${profile.location}. Meghan designs and builds software end to end: web platforms, mobile apps and the AI and automation behind them.`,
    bullets: [
      `Currently: ${current.role} at ${current.company}.`,
      `Focus: ${profile.focus}.`,
      `Education: ${degree.title}, ${degree.place}.`,
    ],
    section: { id: "about", label: "Read the About section" },
    suggestions: [SUGGEST.build, SUGGEST.projects, SUGGEST.contact],
  }),
  build: (): Reply => ({
    text: "Meghan builds across four areas:",
    bullets: capabilities.map((c) => `${c.title}: ${c.text}`),
    section: { id: "about", label: "Read the About section" },
    suggestions: [SUGGEST.projects, SUGGEST.skills, SUGGEST.contact],
  }),
  skills: (): Reply => ({
    text: "Meghan’s skills, by area:",
    bullets: skillCategories.map((c) => `${c.title}: ${list(c.skills.map((s) => s.name))}`),
    section: { id: "skills", label: "See all skills" },
    suggestions: ["Does Meghan know React?", SUGGEST.ai, SUGGEST.projects],
  }),
  education: (): Reply => ({
    text: `Meghan studied ${degree.title} at ${degree.place} (${degree.period}).`,
    bullets: [`Also: an IEEE publication and ${recognition.filter((r) => r.kind === "Certification").length} Oracle certifications.`],
    section: { id: "education", label: "See education" },
    suggestions: [SUGGEST.certs, SUGGEST.experience, SUGGEST.projects],
  }),
  certs: (): Reply => ({
    text: "Publication and certifications:",
    bullets: recognition.map((r) => `${r.title} (${r.detail})`),
    links: recognition.filter((r) => r.href).map((r) => ({ label: "Read the IEEE paper", href: r.href! })),
    section: { id: "education", label: "See education" },
    suggestions: [SUGGEST.education, SUGGEST.skills, SUGGEST.projects],
  }),
  contact: (q: string): Reply => ({
    text: `${
      hasAny(q, ["hire", "hiring", "available", "availability", "freelance", "collaborat*", "opportunit*"])
        ? "For work or collaboration enquiries, the best route is to email Meghan directly. "
        : ""
    }The quickest way to reach Meghan is email: ${profile.email}. You can also connect on LinkedIn.`,
    links: [emailLink, linkedinLink, githubLink],
    section: { id: "contact", label: "Go to Contact" },
    suggestions: [SUGGEST.resume, SUGGEST.projects, SUGGEST.about],
  }),
  phone: (): Reply => ({
    text: `Meghan prefers to be contacted by email: ${profile.email}. You can also message on LinkedIn.`,
    links: [emailLink, linkedinLink],
    section: { id: "contact", label: "Go to Contact" },
    suggestions: [SUGGEST.projects, SUGGEST.about],
  }),
  links: (): Reply => ({
    text: "Here are Meghan’s profiles:",
    links: [githubLink, linkedinLink],
    suggestions: [SUGGEST.projects, SUGGEST.contact],
  }),
  resume: (): Reply => ({
    text: "You can download Meghan’s CV as a PDF:",
    links: [{ label: "Download CV (PDF)", href: asset(profile.resumeFile), download: "Meghan_Gowda_B_Y_Resume.pdf" }],
    suggestions: [SUGGEST.experience, SUGGEST.contact],
  }),
  location: (): Reply => ({
    text: `Meghan is based in ${profile.location} (India Standard Time).`,
    suggestions: [SUGGEST.contact, SUGGEST.about],
  }),
  projects: projectsReply,
  experience: experienceReply,
  fallback: (): Reply => ({
    text: `I don’t have that information. I only answer from what’s on this portfolio. For anything else, you can email Meghan at ${profile.email}.`,
    links: [emailLink],
    suggestions: starterSuggestions,
  }),
};

type Topic = { key: keyof typeof replies; keys: string[] };

/** Scored topics; the one with the most keyword hits wins, earlier wins ties. */
const TOPICS: Topic[] = [
  { key: "resume", keys: ["resume", "cv", "curriculum vitae"] },
  { key: "phone", keys: ["phone", "number", "call", "whatsapp", "mobile number"] },
  { key: "contact", keys: ["contact", "email", "mail", "reach", "hire", "hiring", "connect", "message", "available", "availability", "freelance", "collaborat*", "get in touch", "opportunit*"] },
  { key: "links", keys: ["github", "linkedin", "social*", "profiles", "links"] },
  { key: "certs", keys: ["certif*", "oracle", "oci", "ieee", "paper", "publication*", "published", "research", "award*", "achievement*"] },
  { key: "education", keys: ["educat*", "college", "degree", "universit*", "study", "studied", "studying", "graduat*", "cambridge", "qualification*", "ece", "electronics", "school"] },
  { key: "experience", keys: ["experience", "intern*", "job*", "career", "companies", "company", "employ*", "worked", "working", "role", "roles", "work history"] },
  { key: "projects", keys: ["project*", "portfolio", "built", "case stud*", "showcase"] },
  { key: "build", keys: ["build", "builds", "services", "offer", "specializ*", "speciali*", "focus", "what does meghan do", "what do you do"] },
  { key: "skills", keys: ["skill*", "tech", "technolog*", "stack", "expertise", "strength*", "know", "knows"] },
  { key: "location", keys: ["where", "location", "based", "city", "live", "lives", "located", "bengaluru", "bangalore", "india", "timezone", "time zone"] },
  { key: "about", keys: ["who", "about", "introduce", "introduction", "summary", "background", "meghan", "yourself", "bio"] },
];

const STOP_SKILL_WORDS = new Set([
  "about", "meghan", "meghans", "him", "her", "them", "you", "your", "anything", "everything", "what", "this", "that",
  "the", "a", "an", "more", "it", "is", "of", "how", "where", "who", "any",
]);

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export function answer(input: string): Reply {
  const q = normalize(input);
  const words = q.trim().split(" ").filter(Boolean);
  if (!words.length) return replies.help();

  if (words.length <= 4 && hasAny(q, ["hi", "hii", "hello", "hey", "hola", "namaste", "good morning", "good afternoon", "good evening", "yo"])) {
    return replies.greeting();
  }
  if (hasAny(q, ["thanks", "thank", "thx", "ty"]) && words.length <= 6) return replies.thanks();
  if (
    hasAny(q, ["what can you do", "who are you", "what are you", "are you ai", "are you a bot", "how do you work"]) ||
    (words.length <= 3 && has(q, "help"))
  ) {
    return replies.help();
  }

  const project = findProject(q);
  if (project) return projectReply(project);

  const company = findCompany(q);
  if (company) return companyReply(company);

  // "What's Meghan's GitHub?" is a request for the link, not a skill question.
  if (hasAny(q, ["github", "linkedin"]) && !hasAny(q, ["know", "knows", "use", "uses", "using", "skill*"])) return replies.links();

  const skills = findSkills(q);
  if (skills.length) return skillReply(skills.slice(0, 4));

  const categoryId = Object.keys(CATEGORY_KEYS).find((id) => hasAny(q, CATEGORY_KEYS[id]));
  if (categoryId) return categoryReply(categoryId);

  // "Does Meghan know Java?" for a technology the site never mentions.
  const asked = q.match(/ (?:know|knows|use|uses|using|familiar with|experience with|experience in|work with|works with|worked with|skilled in|good at|proficient in) ([a-z0-9.+#]+(?: [a-z0-9.+#]+)?) /);
  if (asked) {
    const term = asked[1].split(" ").filter((w) => !STOP_SKILL_WORDS.has(w))[0];
    if (term && !TOPICS.some((topic) => hasAny(` ${term} `, topic.keys))) {
      const pretty = term.length <= 3 ? term.toUpperCase() : term[0].toUpperCase() + term.slice(1);
      return {
        text: `${pretty} isn’t listed among Meghan’s skills on this portfolio, so I can’t say. Here’s what is listed:`,
        bullets: skillCategories.map((c) => `${c.title}: ${list(c.skills.map((s) => s.name))}`),
        links: [emailLink],
        suggestions: [SUGGEST.projects, SUGGEST.contact],
      };
    }
  }

  let best: Topic | null = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    const score = countHits(q, topic.keys);
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  if (best) return replies[best.key](q);

  return replies.fallback();
}
