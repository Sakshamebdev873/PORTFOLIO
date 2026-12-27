// All site content lives here. Everything is taken from resume.pdf.

export const siteUrl = "https://portfoliotest-two-chi.vercel.app";

export const profile = {
  firstName: "Saksham",
  lastName: "Arya",
  location: "Lucknow, India",
  status: "B.Tech CSE, class of 2027",
  intro:
    "I build AI-powered web apps and payment systems, from the first commit to production.",
  email: "sakshamarya015@gmail.com",
  phone: { label: "+91 87388 53746", href: "tel:+918738853746" },
  github: { handle: "Sakshamebdev873", url: "https://github.com/Sakshamebdev873" },
  linkedin: { label: "LinkedIn", url: "https://www.linkedin.com/in/saksham-arya-b9a793330" },
  resumeUrl: "/resume.pdf",
  // The entrance plays exactly five words, one per beat.
  entranceWords: ["Hi", "I build", "Chatbots", "Web apps", "Payments"],
};

// Screens that scroll through the halftone background, printed in dots.
// To use a real screenshot: put the file in public/shots/ and set `src`, e.g. src: "/shots/nayamitrr.png".
// Without `src`, a drawn placeholder of that kind is used.
export type ShotKind = "chat" | "rewards" | "mentor" | "trophy" | "terminal" | "site";
export const backgroundShots: { kind: ShotKind; title: string; src?: string }[] = [
  { kind: "chat", title: "nayamitrr · legal assistant" },
  { kind: "rewards", title: "satsearn.app" },
  { kind: "mentor", title: "developer mate" },
  { kind: "trophy", title: "brainbytes hackathon" },
  { kind: "terminal", title: "~/projects" },
  { kind: "site", title: "aem migration" },
];

export type Project = {
  name: string;
  kind: string;
  stack: string;
  points: string[];
  repo?: string;
};

export const work: Project[] = [
  {
    name: "Satsearn.app",
    kind: "Bitcoin micro-rewards",
    stack: "Lightning Network · Full stack",
    points: [
      "Founding engineer of a Bitcoin micro-rewards platform, owning core architecture and full-stack build. Now serves 1,000+ users.",
      "Integrated the Bitcoin Lightning Network for instant, low-latency microtransactions and automated Satoshi payouts.",
    ],
  },
  {
    name: "Nayamitrr",
    kind: "Legal chatbot assistant",
    stack: "MERN · Gemini AI",
    points: [
      "AI legal chatbot for legal queries and personalised legal planning, with secure backend APIs for real-time answers.",
      "Generates legal documents (FIR, RTI) and runs interactive cyber-law quizzes.",
    ],
    repo: "https://github.com/Sakshamebdev873/nayamitrrrrr",
  },
  {
    name: "Developer Mate",
    kind: "AI mentor for beginners",
    stack: "MERN · Gemini AI",
    points: [
      "AI mentor that gives beginners coding guidance and problem-solving strategies, and checks in on their well-being.",
      "Secure chat with JWT sessions, per-user chat history and conversation memory.",
    ],
    repo: "https://github.com/Sakshamebdev873/developer-mate",
  },
];

export const experience = [
  {
    role: "Founding Engineer",
    company: "Satsearn.app",
    place: "Remote",
    dates: "Mar 2026 – May 2026",
    points: [
      "Owned core architecture and the full-stack build of a Bitcoin micro-rewards platform that now serves 1,000+ users.",
      "Integrated the Lightning Network for instant microtransactions and automated Satoshi payouts.",
    ],
  },
  {
    role: "Full Stack Developer Intern",
    company: "Edvanta Technologies Pvt Limited",
    place: "Noida (On-site)",
    dates: "Jul 2025 – Oct 2025",
    points: [
      "Migrated international websites on Adobe Experience Manager (AEM) with cross-functional teams, keeping data and responsive layouts intact.",
    ],
  },
];

export const openSource = [
  {
    project: "OpenReynolds",
    owner: "InviscidAI",
    url: "https://github.com/InviscidAI/OpenReynolds",
    about: "AI agent for CFD simulations on OpenFOAM · Python · 6 PRs merged",
    dates: "Sep 2026 – Present",
    points: [
      { text: "Built the agent's tutorial and past-case retrieval: two corpus tiers, one search, provenance on every result; 2,300+ lines.", prs: [22] },
      { text: "Fixed lost writes under concurrent appends to study-state records, plus NACA airfoil parsing and SPH CFL bugs.", prs: [254, 220, 293] },
    ],
  },
  {
    project: "AgentPhone MCP",
    owner: "AgentPhone-AI",
    url: "https://github.com/AgentPhone-AI/agentphone-mcp",
    about: "MCP server giving AI agents phone numbers, SMS and calls · TypeScript · 1 PR merged",
    dates: "Nov 2026 – Present",
    points: [
      { text: "Closed a path-traversal gap: empty, \".\" and \"..\" path IDs are rejected so tool calls can't reach other endpoints.", prs: [139] },
    ],
  },
];

export const education = {
  school: "Bipin Tripathi Kumaon Institute of Technology",
  place: "Dwarahat, Uttarakhand",
  degree: "B.Tech, Computer Science and Engineering",
  dates: "2023 – 2027",
};

export const achievements = [{ title: "1st place, BrainBytes Hackathon", year: "2025" }];

export const skills = [
  { group: "Languages", items: ["Java", "JavaScript", "TypeScript", "Python", "SQL", "NoSQL"] },
  {
    group: "Frameworks",
    items: [
      "React", "React Native", "Node.js", "Express", "FastAPI", "Django",
      "MongoDB", "Supabase", "GSAP", "Framer Motion", "shadcn/ui",
    ],
  },
  { group: "AI & agents", items: ["LLM agents", "RAG", "Model Context Protocol (MCP)"] },
  {
    group: "Tools & deployment",
    items: ["System design", "Docker", "Git", "GitHub", "Vercel", "Netlify", "Render", "VS Code", "Cursor"],
  },
];
