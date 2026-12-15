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
  roles: ["Full-Stack Developer", "AI Developer", "App Developer"],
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
  portrait: "images/meghan-portrait.jpg",
} as const;

export const navSections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof navSections)[number]["id"];

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export const aboutStatement =
  "I’m an Electronics & Communication engineer who builds software end to end — Android apps in Kotlin, interfaces in React, and the data and AI layers that make them genuinely useful.";

export const aboutParagraphs = [
  "I’m currently an App Developer Intern at BNK Realtors, building applications with AI-powered development workflows.",
  "Before that I shipped two Android apps with three Generative AI use cases at MindMatrix, and as a Data Analytics Intern at TechMiya I cleaned and validated data from three sources and built the Power BI dashboards the team reported from.",
  "I’m most interested in full-stack development and automation: connecting a clean interface to reliable data, then letting software take over the repetitive work.",
];

/** Only figures stated in the original portfolio or resume. */
export const aboutStats = [
  { value: 2, suffix: "", label: "Android apps delivered at MindMatrix" },
  { value: 3, suffix: "", label: "Generative AI use cases shipped" },
  { value: 50, suffix: "K+", label: "rows cleaned & validated at TechMiya" },
  { value: 4, suffix: " hrs", label: "of manual reporting cut every week" },
] as const;

export const education = [
  {
    title: "B.E. Electronics & Communication Engineering",
    place: "Cambridge Institute of Technology",
    period: "2022 – 2026",
    note: "CGPA 7.79",
  },
  {
    title: "XII (PUC)",
    place: "Sri Ranganatha PU College",
    period: "2019 – 2021",
    note: "95.66%",
  },
] as const;

export type Recognition = {
  kind: "Certification" | "Publication" | "Hackathon";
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
  {
    kind: "Hackathon",
    title: "Finalist, Electrolython National Hackathon",
    detail: "CMRIT · 2025 · SignSpeak, an ASL interpreter using CNN, OpenCV and TensorFlow",
  },
];

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

export type SkillIcon =
  | { type: "brand"; name: BrandIconName }
  | { type: "glyph"; name: GlyphIconName };

export type BrandIconName =
  | "python"
  | "javascript"
  | "typescript"
  | "html"
  | "css"
  | "mysql"
  | "postgresql"
  | "kotlin"
  | "react"
  | "android"
  | "compose"
  | "gemini"
  | "git"
  | "github"
  | "pandas"
  | "numpy"
  | "sklearn"
  | "jupyter";

export type GlyphIconName =
  | "sparkles"
  | "workflow"
  | "chart"
  | "table"
  | "cloud"
  | "shield"
  | "bot"
  | "line";

export type Skill = {
  name: string;
  icon: SkillIcon;
  /** Where the skill was actually used — shown on hover / focus. */
  usedIn: string[];
};

export type SkillGroup = {
  id: string;
  title: string;
  blurb: string;
  skills: Skill[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "apps",
    title: "Apps & Web",
    blurb: "Native Android and modern web interfaces.",
    skills: [
      { name: "Kotlin", icon: { type: "brand", name: "kotlin" }, usedIn: ["2 Android apps at MindMatrix"] },
      { name: "Android", icon: { type: "brand", name: "android" }, usedIn: ["2 Android apps at MindMatrix", "App development at BNK Realtors"] },
      { name: "Jetpack Compose", icon: { type: "brand", name: "compose" }, usedIn: ["Android UI at MindMatrix"] },
      { name: "React", icon: { type: "brand", name: "react" }, usedIn: ["This portfolio"] },
      { name: "TypeScript", icon: { type: "brand", name: "typescript" }, usedIn: ["This portfolio"] },
      { name: "JavaScript", icon: { type: "brand", name: "javascript" }, usedIn: ["This portfolio"] },
      { name: "HTML", icon: { type: "brand", name: "html" }, usedIn: ["This portfolio"] },
      { name: "CSS", icon: { type: "brand", name: "css" }, usedIn: ["This portfolio"] },
    ],
  },
  {
    id: "ai",
    title: "AI & Automation",
    blurb: "LLM features and workflows that remove manual work.",
    skills: [
      { name: "Generative AI", icon: { type: "glyph", name: "sparkles" }, usedIn: ["3 GenAI use cases at MindMatrix", "OCI Generative AI Professional"] },
      { name: "Gemini API", icon: { type: "brand", name: "gemini" }, usedIn: ["CommerceIQ executive summaries (Gemini 2.5 Flash-Lite)"] },
      { name: "LLMs & Prompting", icon: { type: "glyph", name: "bot" }, usedIn: ["CommerceIQ", "MindMatrix GenAI apps"] },
      { name: "AI-assisted development", icon: { type: "glyph", name: "workflow" }, usedIn: ["App development at BNK Realtors"] },
      { name: "Python automation", icon: { type: "brand", name: "python" }, usedIn: ["Automated reporting in CommerceIQ", "Validation pipeline in KYC Data Quality"] },
      { name: "Computer vision", icon: { type: "glyph", name: "shield" }, usedIn: ["SignSpeak — CNN, OpenCV, TensorFlow (hackathon finalist)"] },
    ],
  },
  {
    id: "data",
    title: "Data & Backend",
    blurb: "Clean, queryable data underneath every product.",
    skills: [
      { name: "Python", icon: { type: "brand", name: "python" }, usedIn: ["CommerceIQ", "Customer Churn", "AML Detection", "KYC Data Quality", "Fuel Economy", "TechMiya"] },
      { name: "SQL / MySQL", icon: { type: "brand", name: "mysql" }, usedIn: ["CommerceIQ (CTEs, window functions, views, indexes)", "AML Detection", "TechMiya"] },
      { name: "PostgreSQL", icon: { type: "brand", name: "postgresql" }, usedIn: ["KYC Data Quality"] },
      { name: "Pandas", icon: { type: "brand", name: "pandas" }, usedIn: ["Customer Churn", "Fuel Economy", "TechMiya data cleaning"] },
      { name: "NumPy", icon: { type: "brand", name: "numpy" }, usedIn: ["Analytics projects"] },
      { name: "Scikit-learn", icon: { type: "brand", name: "sklearn" }, usedIn: ["Customer Churn models", "AML anomaly detection"] },
      { name: "Power BI & DAX", icon: { type: "glyph", name: "chart" }, usedIn: ["3 dashboards at TechMiya", "CommerceIQ", "Customer Churn", "AML", "KYC"] },
      { name: "Excel", icon: { type: "glyph", name: "table" }, usedIn: ["TechMiya", "AML Detection", "KYC Data Quality"] },
    ],
  },
  {
    id: "tools",
    title: "Tooling",
    blurb: "The everyday kit for shipping and collaborating.",
    skills: [
      { name: "Git", icon: { type: "brand", name: "git" }, usedIn: ["Every project"] },
      { name: "GitHub", icon: { type: "brand", name: "github" }, usedIn: ["Project repositories"] },
      { name: "Jupyter", icon: { type: "brand", name: "jupyter" }, usedIn: ["Analysis notebooks"] },
      { name: "AWS (basics)", icon: { type: "glyph", name: "cloud" }, usedIn: ["Foundational knowledge"] },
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
    role: "Data Analytics Intern",
    company: "TechMiya",
    location: "Bengaluru",
    period: "Jul 2026 – Sep 2026",
    summary: "Data quality, validation and reporting automation.",
    points: [
      "Improved data accuracy by 15% — fewer duplicate and missing records across 50K+ rows — by validating and cleaning data from 3 sources with SQL, Python (Pandas) and Excel.",
      "Investigated data discrepancies by defining validation rules and tracing flagged records back to source data in SQL.",
      "Cut manual reporting by 4 hours/week with 3 Power BI dashboards tracking 8 KPIs.",
      "Presented findings and next steps in weekly insight reviews.",
      "Documented validation rules, workflows and findings so each issue could be reviewed and repeated.",
    ],
    tags: ["SQL", "Python", "Pandas", "Power BI", "Excel"],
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

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
