// All site content lives here. Everything is taken from resume.pdf.

export const profile = {
  firstName: "Saksham",
  lastName: "Arya",
  location: "Lucknow, India",
  status: "B.Tech CSE · Class of 2027",
  intro:
    "I build AI-powered web apps and payment systems, from the first commit to production.",
  email: "sakshamarya015@gmail.com",
  // Note: resume.pdf lists +91 87388 53746; this is the number given directly.
  phone: { label: "+91 87388 57346", href: "tel:+918738857346" },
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
};

export const work: Project[] = [
  {
    name: "Satsearn.app",
    kind: "Bitcoin micro-rewards",
    stack: "Lightning Network · Full stack",
    points: [
      "Founding engineer for a Bitcoin micro-rewards platform, driving core architecture and full-stack implementation. Now serves 1,000+ users.",
      "Integrated Bitcoin Lightning Network protocols for instant, low-latency microtransactions and automated Satoshi payouts.",
    ],
  },
  {
    name: "Nayamitrr",
    kind: "Legal chatbot assistant",
    stack: "MERN · Gemini AI",
    points: [
      "AI-powered legal chatbot that helps people with legal queries and personalized legal planning.",
      "Generates legal documents such as FIR and RTI, runs interactive cyber law quizzes and gives chatbot-driven legal advice.",
      "Responsive, user-friendly interface with a secure backend API for real-time assistance.",
    ],
  },
  {
    name: "Developer Mate",
    kind: "AI mentor for beginners",
    stack: "MERN · Gemini AI",
    points: [
      "AI mentoring assistant that gives beginner developers coding guidance, well-being checks and problem-solving strategies.",
      "Personalized prompt-based help, regular wellness assessments and curated solutions to common learning problems.",
      "Secure chat interface with user session tracking and intelligent feedback.",
    ],
  },
];

export const experience = [
  {
    role: "Founding Engineer",
    company: "Satsearn.app",
    place: "Remote",
    dates: "Mar 2026 – May 2026",
    points: [
      "Drove core architecture and full-stack implementation of a Bitcoin micro-rewards platform.",
      "Integrated Lightning Network protocols for instant microtransactions and automated Satoshi payouts.",
    ],
  },
  {
    role: "Full Stack Developer Intern",
    company: "Edvanta Technologies Pvt Limited",
    place: "Noida, Sector 62 (On-site)",
    dates: "Jul 2025 – Oct 2025",
    points: [
      "Worked on Adobe Experience Manager (AEM) to support and run the migration of foreign websites.",
      "Collaborated with cross-functional teams on smooth data transitions and responsive design.",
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
  { group: "Languages", items: ["Java", "JavaScript", "Python", "SQL", "NoSQL"] },
  {
    group: "Frameworks",
    items: [
      "React", "React Native", "Node.js", "Express", "FastAPI", "Django",
      "MongoDB", "Supabase", "GSAP", "Framer Motion", "shadcn/ui", "daisyUI", "Bootstrap",
    ],
  },
  {
    group: "Systems & deploy",
    items: ["System design", "Docker", "Vercel", "Netlify", "Render", "Git", "GitHub"],
  },
  { group: "Tools", items: ["VS Code", "Cursor", "Windsurf", "CodeSandbox"] },
];
