export type Project = {
  id: string;
  name: string;
  suffix: string;
  what: string;
  builtWith: string;
  href?: string;
  description: string;
};

const projects: Project[] = [
  {
    id: "edgevision-pi5",
    name: "EdgeVision-Pi5",
    suffix: "./INT8",
    what: "On-device AI library",
    builtWith: "Python, pytest, GitHub Actions",
    description:
      "Runs INT8-quantized vision and audio models on a Raspberry Pi 5 with no GPU. Benchmarked against the Gemini cloud API, with a command-line tool, test suite and CI.",
  },
  {
    id: "railintel",
    name: "RailIntel",
    suffix: "./SIH-2026",
    what: "Train arrival forecasting",
    builtWith: "React, Leaflet, REST APIs",
    description:
      "Predicts when Indian Railways trains will arrive, using live location and past delays. Aryan worked on the frontend in a six-person team for Smart India Hackathon 2026: map dashboards for stations and control rooms.",
  },
  {
    id: "agrivision",
    name: "AgriVision",
    suffix: "./2025",
    what: "Voice-first farm assistant",
    builtWith: "React, TypeScript, Supabase, Gemini",
    // "Agrivison" is the repo's real spelling.
    href: "https://github.com/aryano06-paul/Agrivison",
    description:
      "Farmers ask questions out loud in Malayalam or English and hear the answer back. Also checks crop photos for pests. Built during an internship at InAmigos Foundation.",
  },
  {
    id: "meridian",
    name: "Meridian",
    suffix: "./2026",
    what: "Automated business audits",
    builtWith: "React, Express, Claude API",
    href: "https://github.com/aryano06-paul/Meridian-AI-Audit-Generator",
    description:
      "Someone fills in a form. Meridian researches their company, writes an audit with an LLM, turns it into a PDF and emails it to them.",
  },
  {
    id: "spendwise",
    name: "SpendWise",
    suffix: "./2026",
    what: "Personal finance app",
    builtWith: "Flutter, Dart",
    href: "https://github.com/aryano06-paul/spendwise",
    description:
      "Expenses, budgets, savings goals and tasks in one app. About 2,500 lines of Flutter for Android, iOS, web and desktop, with CSV export and backups.",
  },
];

export const site = {
  name: "Aryan Paul",
  title: "Aryan Paul, Software & AI Engineer",
  description:
    "Aryan Paul is a computer science student at KIIT who builds LLM apps, on-device models and the interfaces around them.",
  links: {
    github: "https://github.com/aryano06-paul",
    linkedin: "https://linkedin.com/in/aryan-paul-9192b0344",
    email: "aryan300606@gmail.com",
    resume: "/Aryan-Paul-Resume.pdf",
  },
  frame: { github: "GITHUB ↗", linkedin: "LINKEDIN ↗", contact: "CONTACT" },
  loader: ["LOADING", "HELLO", "NOMOSHKAR", "NAMASTE", "HALLO"],
  hero: {
    label: "Software & AI Engineer",
    training: "(IN TRAINING) B.TECH CSE, CLASS OF 2028",
    location: "BASED IN BHUBANESWAR, INDIA",
    name: "ARYAN PAUL",
    role: "DEPUTY DIRECTOR, PR & FINANCE, FED KIIT",
    pitch: "LLM APPS, ON-DEVICE MODELS AND THE INTERFACES AROUND THEM.",
  },
  about: {
    statements: [
      "I'M ARYAN. I BUILD AI TOOLS THAT PEOPLE CAN ACTUALLY USE: ON A PHONE, IN A FIELD, OR ON A RASPBERRY PI.",
      "I ALSO RAISE THE MONEY. I CO-RAISED INR 2.8 LAKH IN ABOUT TWO WEEKS FOR OMEGA 6.0, AGAINST A TARGET OF 2.5.",
    ],
    asides: ["./KIIT, CGPA 8.72", "— 1,000+ PEOPLE AT THE EVENTS I HELPED RUN"],
  },
  work: {
    columns: ["SELECTED WORK", "WHAT IT IS", "BUILT WITH"],
    linkLabel: "CODE ↗",
    projects,
  },
  research: {
    title: "RESEARCH AND HACKATHONS",
    items: [
      "QUASAR: QUALITY-AWARE SYNTHETIC DATA GENERATION FOR ML. PAPER ACCEPTED AT A SPRINGER CONFERENCE, 2026",
      "ISRO BHARATIYA ANTARIKSH HACKATHON 2026. TEAM LEAD, EXOPLANET DETECTION",
      "SATELLITE IMAGE RETRIEVAL HACKATHON. CROSS-MODAL SEARCH WITH TORCHGEO AND FAISS",
      "SMART INDIA HACKATHON, 2025 AND 2026",
    ],
  },
  tools: {
    title: "TOOLS",
    list: "PYTHON – TYPESCRIPT – REACT – NEXT.JS – NODE – FASTAPI – PYTORCH – LANGCHAIN – LANGGRAPH – FAISS – SUPABASE – FLUTTER",
    coordinates: "20°21′ N 85°49′ E",
  },
  footer: {
    thanks: "THANKS FOR SCROLLING",
    headline: "LET'S BUILD SOMETHING",
    looking: "LOOKING FOR AN AI OR SOFTWARE INTERNSHIP.",
    copied: "COPIED",
    resume: "RESUME ↓",
  },
  quantize: { hint: "HOLD TO QUANTIZE", on: "INT8", off: "FP32" },
  terminal: {
    commands: ["about", "work", "skills", "contact", "resume", "quantize", "clear", "help"],
    unknown: 'NOT TRAINED ON THAT. TRY "HELP".',
    noResume: "NO RESUME FILE ON THIS SITE. EMAIL ARYAN300606@GMAIL.COM.",
  },
} as const;
