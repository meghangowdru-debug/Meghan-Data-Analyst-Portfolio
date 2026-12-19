/**
 * Single source of truth for portfolio content.
 *
 * Every fact below comes from the original portfolio, the resume in
 * public/resume, or the linked GitHub repositories. Keep it that way:
 * do not add numbers, dates or links that cannot be verified.
 */

export const profile = {
  name: "Meghan Gowda B Y",
  shortName: "Meghan Gowda",
  initials: "MG",
  title: "App Developer | Software Developer | AI Developer",
  roles: ["App Developer", "Software Developer", "AI Developer"],
  intro:
    "I build modern digital experiences, intelligent applications and AI-powered solutions that solve real-world problems.",
  status: "Building at BNK Realtors",
  focus: "Full-stack · Mobile · AI automation",
  location: "Bengaluru, India",
  timeZone: "Asia/Kolkata",
  email: "meghangowdru@gmail.com",
  phone: { display: "+91 7975295551", href: "tel:+917975295551" },
  links: {
    github: "https://github.com/meghangowdru-debug",
    linkedin: "https://www.linkedin.com/in/meghan-22ec095/",
    leetcode: "https://leetcode.com/u/4dVSNovab5/",
  },
  resumeFile: "resume/Meghan_Gowda_B_Y_Resume.pdf",
  portrait: "images/meghan-portrait-office.jpg",
  /** Hero artwork (portrait, glass frame, ribbon). Editable source: design/hero-art.svg */
  heroArt: { wide: "images/hero-art.webp", small: "images/hero-art-small.webp" },
} as const;

export const navSections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof navSections)[number]["id"];

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export const aboutStatement =
  "I design and build software end to end: web platforms, mobile apps and the AI and automation that run behind them.";

export const aboutParagraphs = [
  "My background is in Electronics & Communication Engineering, which taught me to think in systems before screens. Today that means internal tools for a real-estate business, Generative AI features in Android apps, and data work that turns raw records into clear reports.",
  "I care about software that earns its place: a clean interface, reliable data underneath, and automation that takes repetitive work off people’s hands.",
];

/** What I build, drawn directly from the skills and projects listed on this site. */
export const capabilities = [
  {
    title: "Web platforms",
    text: "Full-stack applications with React, Node.js and Django, backed by MySQL, MariaDB or Supabase.",
  },
  {
    title: "Mobile apps",
    text: "Native Android apps in Kotlin, and cross-platform builds with Capacitor.",
  },
  {
    title: "AI & voice",
    text: "Generative AI features, AI API integrations and voice AI built into real business workflows.",
  },
  {
    title: "Automation",
    text: "n8n workflows that connect tools, move data and remove repetitive manual work.",
  },
] as const;

export const education = [
  {
    title: "B.E. Electronics & Communication Engineering",
    place: "Cambridge Institute of Technology",
    period: "2022 – 2026",
  },
] as const;

export type Recognition = {
  kind: "Certification" | "Publication";
  title: string;
  detail: string;
  href?: string;
};

export const recognition: Recognition[] = [
  {
    kind: "Publication",
    title: "Embedded Based Auto-SOS Network Using IoT",
    detail: "IEEE Xplore · 2026",
    href: "https://ieeexplore.ieee.org/document/11492805",
  },
  {
    kind: "Certification",
    title: "OCI 2025 Certified Generative AI Professional",
    detail: "Oracle · Oct 2025",
  },
  {
    kind: "Certification",
    title: "OCI 2025 Certified AI Foundations Associate",
    detail: "Oracle · Oct 2025",
  },
];

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

export type BrandIconName =
  | "python"
  | "javascript"
  | "html"
  | "css"
  | "react"
  | "kotlin"
  | "android"
  | "capacitor"
  | "nodejs"
  | "django"
  | "mariadb"
  | "mysql"
  | "supabase"
  | "n8n"
  | "git"
  | "github"
  | "docker"
  | "postman"
  | "androidstudio"
  | "linux"
  | "npm"
  | "gemini"
  | "mcp";

export type GlyphIconName =
  | "database"
  | "sparkles"
  | "plug"
  | "mic"
  | "code"
  | "braces"
  | "webhook"
  | "network"
  | "workflow"
  | "cloud"
  | "brain"
  | "prompt"
  | "bot"
  | "layers"
  | "sparkle";

export type SkillIcon = { type: "brand"; name: BrandIconName } | { type: "glyph"; name: GlyphIconName };

export type Skill = { name: string; icon: SkillIcon };

export type SkillCategory = { id: string; title: string; skills: Skill[] };

const brand = (name: BrandIconName): SkillIcon => ({ type: "brand", name });
const glyph = (name: GlyphIconName): SkillIcon => ({ type: "glyph", name });

/** The categories and skills Meghan listed for this portfolio. */
export const skillCategories: SkillCategory[] = [
  {
    id: "programming",
    title: "Programming",
    skills: [
      { name: "Python", icon: brand("python") },
      { name: "JavaScript", icon: brand("javascript") },
      { name: "SQL", icon: glyph("database") },
      { name: "Kotlin", icon: brand("kotlin") },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    skills: [
      { name: "HTML", icon: brand("html") },
      { name: "CSS", icon: brand("css") },
      { name: "JavaScript", icon: brand("javascript") },
      { name: "React", icon: brand("react") },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    skills: [
      { name: "Python", icon: brand("python") },
      { name: "Node.js", icon: brand("nodejs") },
      { name: "Django", icon: brand("django") },
    ],
  },
  {
    id: "mobile",
    title: "Mobile",
    skills: [
      { name: "Android", icon: brand("android") },
      { name: "Kotlin", icon: brand("kotlin") },
      { name: "Capacitor", icon: brand("capacitor") },
    ],
  },
  {
    id: "database",
    title: "Database",
    skills: [
      { name: "MariaDB", icon: brand("mariadb") },
      { name: "MySQL", icon: brand("mysql") },
      { name: "Supabase", icon: brand("supabase") },
    ],
  },
  {
    id: "ai",
    title: "AI & Automation",
    skills: [
      { name: "Generative AI", icon: glyph("sparkles") },
      { name: "n8n", icon: brand("n8n") },
      { name: "AI API Integration", icon: glyph("plug") },
      { name: "Voice AI", icon: glyph("mic") },
    ],
  },
  {
    id: "api",
    title: "API & Integrations",
    skills: [
      { name: "REST APIs", icon: glyph("network") },
      { name: "JSON", icon: glyph("braces") },
      { name: "Webhooks", icon: glyph("webhook") },
      { name: "API Integration", icon: glyph("plug") },
      { name: "MCP (Model Context Protocol)", icon: brand("mcp") },
    ],
  },
  {
    id: "ml",
    title: "AI & Machine Learning",
    skills: [
      { name: "LLM Integration", icon: glyph("brain") },
      { name: "Prompt Engineering", icon: glyph("prompt") },
      { name: "AI Agents", icon: glyph("bot") },
      { name: "Gemini API", icon: brand("gemini") },
      { name: "OpenAI API", icon: glyph("sparkle") },
      { name: "Embeddings", icon: glyph("layers") },
      { name: "Pinecone", icon: glyph("database") },
    ],
  },
  {
    id: "devops",
    title: "DevOps & Deployment",
    skills: [
      { name: "Docker", icon: brand("docker") },
      { name: "Git", icon: brand("git") },
      { name: "GitHub", icon: brand("github") },
      { name: "Linux", icon: brand("linux") },
      { name: "CI/CD", icon: glyph("workflow") },
      { name: "Cloud Deployment", icon: glyph("cloud") },
    ],
  },
  {
    id: "devtools",
    title: "Development Tools",
    skills: [
      { name: "VS Code", icon: glyph("code") },
      { name: "Postman", icon: brand("postman") },
      { name: "Android Studio", icon: brand("androidstudio") },
      { name: "Git", icon: brand("git") },
      { name: "npm", icon: brand("npm") },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */

export type Experience = {
  role: string;
  company: string;
  location?: string;
  /** Left undefined where no verified dates exist. */
  period?: string;
  summary: string;
  points: string[];
  tags: string[];
};

export const experience: Experience[] = [
  {
    role: "App Developer Intern",
    company: "BNK Realtors",
    summary: "Application development using AI-powered development workflows.",
    points: [
      "Building applications for BNK Realtors.",
      "Working with AI-powered development workflows across the build process.",
    ],
    tags: ["App development", "AI-assisted workflows", "Automation"],
  },
  {
    role: "Android App Development Using Generative AI Intern",
    company: "MindMatrix",
    period: "Feb 2026 – May 2026",
    summary: "Native Android development with Generative AI features.",
    points: ["Delivered 2 Android apps with 3 Generative AI use cases in Kotlin and Jetpack Compose."],
    tags: ["Kotlin", "Jetpack Compose", "Android", "Generative AI"],
  },
];

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export type ProjectVisual = "screenshot" | "churn" | "kyc" | "fuel";

export type ProjectImage = { src: string; alt: string; width: number; height: number };

export type Project = {
  id: string;
  index: string;
  category: string;
  title: string;
  tagline: string;
  summary: string;
  stack: string[];
  features: string[];
  /** scale (0–1) is shown as a bar only when values share a real denominator. */
  metrics: { label: string; value: string; scale?: number }[];
  highlight: { value: string; label: string };
  visual: ProjectVisual;
  images: ProjectImage[];
  github: string;
  accent: string;
};

const img = (name: string, alt: string, width: number, height: number): ProjectImage => ({
  src: `images/projects/${name}.webp`,
  alt,
  width,
  height,
});

export const projects: Project[] = [
  {
    id: "commerceiq",
    index: "01",
    category: "AI-powered analytics platform",
    title: "CommerceIQ",
    tagline: "Sales & revenue intelligence with AI-written executive summaries.",
    summary:
      "E-commerce intelligence across sales, customer behaviour, delivery experience and executive reporting — with a SQL analytics layer, Power BI dashboards and Gemini-generated summaries.",
    stack: ["MySQL", "Python", "Power BI", "DAX", "Gemini AI"],
    features: [
      "Analysed 96,461 orders and 99,441 customers; the top 10% of customers drive ~37% of revenue.",
      "Found a ~3% repeat purchase rate; late deliveries (~8%) cut review scores from 4.29 to 2.57.",
      "SQL layer with CTEs, window functions, 2 analytical views and 5 indexes.",
      "2-page Power BI dashboard built with DAX measures.",
      "Automated executive summaries with Python and Gemini 2.5 Flash-Lite.",
    ],
    metrics: [
      { label: "Orders analysed", value: "96,461" },
      { label: "Revenue from top 10% of customers", value: "~37%", scale: 0.37 },
      { label: "Repeat purchase rate", value: "~3%", scale: 0.03 },
    ],
    highlight: { value: "96K+", label: "orders analysed" },
    visual: "screenshot",
    images: [
      img("commerce-revenue", "CommerceIQ Power BI dashboard showing revenue KPIs and total revenue by month", 1400, 776),
      img("commerce-customers", "CommerceIQ dashboard with customer type split, lifetime value and revenue by state", 1400, 784),
    ],
    github: "https://github.com/meghangowdru-debug/CommerceIQ-AI-Powered-E-Commerce-Intelligence-Platform",
    accent: "#FF6A3D",
  },
  {
    id: "aml",
    index: "02",
    category: "Risk investigation",
    title: "AML Fraud Detection",
    tagline: "Transaction screening and an investigation dashboard for compliance review.",
    summary:
      "Transaction screening and risk investigation that surfaces suspicious activity and customer segments for review, backed by anomaly detection and a three-page dashboard.",
    stack: ["Python", "MySQL", "Scikit-learn", "Excel", "Power BI"],
    features: [
      "Monitored 10K transactions across customer risk, KYC status and country exposure in SQL and Python.",
      "Surfaced 472 SAR cases and 858 high-risk customers.",
      "Flagged the top 5% (500) most anomalous transactions with anomaly detection.",
      "Three-page dashboard: executive overview, ML & anomaly analytics, and risk investigation with case filters for country, branch, risk and KYC status.",
    ],
    metrics: [
      { label: "Transactions reviewed", value: "10K", scale: 1 },
      { label: "High-risk customers", value: "858", scale: 858 / 10000 },
      { label: "SAR cases surfaced", value: "472", scale: 472 / 10000 },
    ],
    highlight: { value: "472", label: "SAR cases surfaced" },
    visual: "screenshot",
    images: [
      img("aml-executive", "AML executive overview dashboard with transaction KPIs, monthly trend and risk distributions", 784, 440),
      img("aml-ml", "AML machine-learning and anomaly analytics dashboard with confusion matrix and feature importance", 759, 427),
    ],
    github: "https://github.com/meghangowdru-debug/AML-Fraud-Detection-and-Investigation-Dashboard",
    accent: "#7C9CFF",
  },
  {
    id: "churn",
    index: "03",
    category: "Customer retention",
    title: "Customer Churn Analysis",
    tagline: "Which customers leave, and what keeps the rest.",
    summary:
      "Churn analysis built on validated records, contract comparisons, risk segments, predictive models and an interactive dashboard.",
    stack: ["Python", "Pandas", "Scikit-learn", "Power BI"],
    features: [
      "Cleaned and validated 7,043 customer records.",
      "Month-to-month contracts churn at 42.71% versus 2.83% on two-year contracts.",
      "Segmented 1,039 high-risk and 49 critical accounts.",
      "Compared logistic regression and random forest models.",
      "Six-page Power BI dashboard.",
    ],
    metrics: [
      { label: "Month-to-month churn", value: "42.71%", scale: 0.4271 },
      { label: "One-year contract churn", value: "11.27%", scale: 0.1127 },
      { label: "Two-year contract churn", value: "2.83%", scale: 0.0283 },
    ],
    highlight: { value: "42.71%", label: "month-to-month churn" },
    visual: "churn",
    images: [
      img("churn-contract", "Bar chart of customer churn rate by contract type", 1400, 875),
      img("churn-roc", "ROC curve comparison of the churn prediction models", 1400, 1050),
      img("churn-features", "Top 15 feature importances from the random forest churn model", 1400, 980),
    ],
    github: "https://github.com/meghangowdru-debug/customer-churn-prediction-retention-analytics",
    accent: "#E8C872",
  },
  {
    id: "kyc",
    index: "04",
    category: "Data quality pipeline",
    title: "KYC Data Quality & Risk",
    tagline: "Validation, scoring and risk tiers for customer records.",
    summary:
      "A data quality and risk scoring pipeline for 5,000 customer KYC records, with automated validation checks and a Power BI dashboard for compliance teams.",
    stack: ["Python", "Pandas", "PostgreSQL", "SQL", "Power BI", "Excel"],
    features: [
      "Validation checks for PAN, Aadhaar and email on 5,000 KYC records.",
      "Scoring framework that quantifies record completeness.",
      "Classified customers into High (1,661), Medium (1,677) and Low (1,662) risk tiers.",
      "Tracked KYC status — 1,662 verified, 1,677 pending, 1,661 rejected — in a Power BI dashboard with DAX measures.",
    ],
    metrics: [
      { label: "High risk", value: "1,661", scale: 1661 / 5000 },
      { label: "Medium risk", value: "1,677", scale: 1677 / 5000 },
      { label: "Low risk", value: "1,662", scale: 1662 / 5000 },
    ],
    highlight: { value: "5,000", label: "KYC records validated" },
    visual: "kyc",
    images: [],
    github: "https://github.com/meghangowdru-debug/KYC-Data-Quality-Risk-Analytics",
    accent: "#5ED3B0",
  },
  {
    id: "fuel",
    index: "05",
    category: "Environmental data",
    title: "Fuel Economy Analysis",
    tagline: "A decade of EPA vehicle data, 2008 against 2018.",
    summary: "A comparison of EPA vehicle records from 2008 and 2018 to examine how fuel economy changed.",
    stack: ["Python", "Pandas", "Matplotlib"],
    features: [
      "Cleaned 4,015 EPA vehicle records.",
      "Compared vehicle records from 2008 and 2018.",
      "Midsize vehicles improved by 6.28 MPG.",
    ],
    metrics: [
      { label: "EPA records cleaned", value: "4,015" },
      { label: "Midsize vehicle improvement", value: "+6.28 MPG" },
    ],
    highlight: { value: "+6.28", label: "MPG, midsize vehicles" },
    visual: "fuel",
    images: [],
    github: "https://github.com/meghangowdru-debug/Fuel-Economy-Data-Analysis",
    accent: "#B49CFF",
  },
];

/* ------------------------------------------------------------------ */
/* Featured projects                                                   */
/* ------------------------------------------------------------------ */

export type FeaturedProject = {
  id: string;
  title: string;
  category: string;
  /** Organisation the project was built for, when there is one. */
  client?: string;
  description: string;
  stack: string[];
  facts?: { value: string; label: string }[];
  github?: string;
  download?: { label: string; href: string };
  /** Drives the placeholder visual until real screenshots are added. */
  visual: "web" | "voice" | "studio" | "mobile" | "data";
};

/**
 * The first three projects have no public repository, README or write-up yet,
 * so they show only what their names state. Add a description, stack and any
 * links here once Meghan provides them; never fill these in by guesswork.
 */
export const featuredProjects: FeaturedProject[] = [
  {
    id: "attendance-app",
    title: "Attendance App",
    category: "Attendance",
    description: "An attendance tracking app.",
    stack: [],
    visual: "web",
  },
  {
    id: "tele-crm-voice-ai",
    title: "Tele CRM Voice AI",
    category: "Voice AI",
    description: "Voice AI for a tele-calling CRM.",
    stack: [],
    visual: "voice",
  },
  {
    id: "ai-creative-studio",
    title: "AI Creative Studio",
    category: "Generative AI",
    description: "An AI creative studio.",
    stack: [],
    visual: "studio",
  },
  {
    id: "vidyarthi-bus",
    title: "Vidyarthi Bus Android Application",
    category: "Android app",
    description:
      "Real-time, crowdsourced college transport tracking and smart bus infrastructure in one Android app.",
    stack: ["Kotlin", "Android", "Jetpack Compose", "Firebase", "Generative AI"],
    github: "https://github.com/meghangowdru-debug/VidyarthiBus-Infrastructure",
    download: {
      label: "Download APK",
      href: "https://drive.google.com/file/d/1XuWJSS_smqloyuEvzp2O-UgUikX0CCRF/view?usp=drivesdk",
    },
    visual: "mobile",
  },
  {
    id: "customer-shopping-behavior",
    title: "Customer Shopping Behavior Analysis",
    category: "Data analytics",
    description:
      "End-to-end analysis of retail purchases: cleaning in Python, business questions in MySQL and a Power BI dashboard on revenue, subscriptions, discounts and loyalty.",
    stack: ["Python", "Pandas", "NumPy", "MySQL", "Power BI", "Jupyter"],
    facts: [
      { value: "3,900", label: "customer purchases" },
      { value: "18", label: "attributes analysed" },
    ],
    github: "https://github.com/meghangowdru-debug/customer-shopping-behavior-analysis",
    visual: "data",
  },
];

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
