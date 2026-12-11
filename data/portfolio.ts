// ═══════════════════════════════════════════════════════════
//  CENTRAL DATA FILE — All portfolio content lives here.
//  Components import and map over these arrays/objects.
//  Configured exclusively for Maleesha Maddegoda.
// ═══════════════════════════════════════════════════════════

export const personalInfo = {
  name: "Maleesha Maddegoda",
  title: "AI & ML Engineering | Computer Vision | Full-Stack Development",
  university: "SLIIT",
  degree: "B.Sc. (Hons) in Information Technology",
  specialization: "Artificial Intelligence",
  location: "Sri Lanka",
  email: "maleeshamaddegoda@gmail.com",
  github: "https://github.com/maleesha-maddegoda",
  linkedin: "https://www.linkedin.com/in/maleesha-maddegoda/",
  instagram: "",
  facebook: "",
  discord: "",
  huggingface: "",
  kaggle: "",
  x: "",
  whatsappNumber: "+94 77 123 4567",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  resumeLink: "/Resume.pdf",
  bio: "Third-year BSc (Hons) Information Technology undergraduate at SLIIT, specialising in Artificial Intelligence (expected 2028). Focused on building practical machine-learning solutions and AI-enabled applications, with project experience in computer vision, climate-data analysis, multilingual LLM integration and full-stack development. Interested in an opportunity in AI/ML engineering or software development.",
  heroBio: "Third-year BSc (Hons) Information Technology undergraduate at SLIIT, specialising in Artificial Intelligence (expected 2028). Focused on building practical machine-learning solutions and AI-enabled applications, with project experience in computer vision, climate-data analysis, multilingual LLM integration and full-stack development.",
  typewriterPhrases: [
    "I engineer AI & Machine Learning solutions.",
    "I develop computer vision pipelines.",
    "I analyze climate & geospatial trends.",
    "I build practical full-stack applications.",
  ],
};

export const heroStats = [
  { value: "3+", label: "Flagship Projects" },
  { value: "3rd", label: "Year @ SLIIT" },
  { value: "AI & ML", label: "Specialization" },
  { value: "LK", label: "Based in Sri Lanka" },
];

// ─── SKILLS ────────────────────────────────────────────────
export interface SkillItem {
  name: string;
  iconKey?: string;
  iconUrl?: string;
  brandColor: string;
  darkBrandColor?: string;
  bgColor: string;
  hoverGlow: string;
}

export interface SkillCategory {
  category: string;
  color: string;
  icon: string;
  items: SkillItem[];
}

export const skills: SkillCategory[] = [
  {
    category: "LANGUAGES",
    color: "bg-blue-50 border-blue-200",
    icon: "💻",
    items: [
      { name: "Python", iconKey: "python", brandColor: "#3776AB", darkBrandColor: "#5aa7e8", bgColor: "rgba(55, 118, 171, 0.12)", hoverGlow: "rgba(55, 118, 171, 0.35)" },
      { name: "TypeScript", iconKey: "typescript", brandColor: "#3178C6", darkBrandColor: "#5b9ee8", bgColor: "rgba(49, 120, 198, 0.12)", hoverGlow: "rgba(49, 120, 198, 0.35)" },
      { name: "JavaScript", iconKey: "javascript", brandColor: "#A16207", darkBrandColor: "#f7e54f", bgColor: "rgba(247, 223, 30, 0.12)", hoverGlow: "rgba(247, 223, 30, 0.35)" },
      { name: "Java", iconKey: "java", brandColor: "#ED8B00", darkBrandColor: "#f5a73b", bgColor: "rgba(237, 139, 0, 0.12)", hoverGlow: "rgba(237, 139, 0, 0.35)" },
      { name: "C++", iconKey: "cpp", brandColor: "#00599C", darkBrandColor: "#3d96db", bgColor: "rgba(0, 89, 156, 0.12)", hoverGlow: "rgba(0, 89, 156, 0.35)" },
      { name: "SQL", iconKey: "sql", brandColor: "#336791", darkBrandColor: "#5d99cc", bgColor: "rgba(51, 103, 145, 0.12)", hoverGlow: "rgba(51, 103, 145, 0.35)" },
      { name: "HTML5", iconKey: "html5", brandColor: "#E34F26", darkBrandColor: "#fa734d", bgColor: "rgba(227, 79, 38, 0.12)", hoverGlow: "rgba(227, 79, 38, 0.35)" },
      { name: "CSS3", iconKey: "css3", brandColor: "#1572B6", darkBrandColor: "#429adb", bgColor: "rgba(21, 114, 182, 0.12)", hoverGlow: "rgba(21, 114, 182, 0.35)" },
    ],
  },
  {
    category: "AI & MACHINE LEARNING",
    color: "bg-purple-50 border-purple-200",
    icon: "🧠",
    items: [
      { name: "PyTorch", iconKey: "pytorch", brandColor: "#EE4C2C", darkBrandColor: "#f76e52", bgColor: "rgba(238, 76, 44, 0.12)", hoverGlow: "rgba(238, 76, 44, 0.35)" },
      { name: "TensorFlow", iconKey: "tensorflow", brandColor: "#FF6F00", darkBrandColor: "#ff9033", bgColor: "rgba(255, 111, 0, 0.12)", hoverGlow: "rgba(255, 111, 0, 0.35)" },
      { name: "OpenCV", iconKey: "opencv", brandColor: "#5C3EE8", darkBrandColor: "#846cf0", bgColor: "rgba(92, 62, 232, 0.12)", hoverGlow: "rgba(92, 62, 232, 0.35)" },
      { name: "YOLOv8", iconKey: "yolov8", brandColor: "#0E7490", darkBrandColor: "#55ffff", bgColor: "rgba(0, 255, 255, 0.12)", hoverGlow: "rgba(0, 255, 255, 0.35)" },
      { name: "Scikit-Learn", iconKey: "scikit-learn", brandColor: "#C25E00", darkBrandColor: "#f9aa4f", bgColor: "rgba(247, 147, 30, 0.12)", hoverGlow: "rgba(247, 147, 30, 0.35)" },
      { name: "Hugging Face", iconKey: "huggingface", brandColor: "#B45309", darkBrandColor: "#ffe169", bgColor: "rgba(255, 210, 30, 0.12)", hoverGlow: "rgba(255, 210, 30, 0.35)" },
      { name: "LangChain", iconKey: "langchain", brandColor: "#1C3C3C", darkBrandColor: "#489999", bgColor: "rgba(28, 60, 60, 0.15)", hoverGlow: "rgba(72, 153, 153, 0.40)" },
      { name: "Pandas", iconKey: "pandas", brandColor: "#150458", darkBrandColor: "#7c6bb5", bgColor: "rgba(21, 4, 88, 0.15)", hoverGlow: "rgba(124, 107, 181, 0.40)" },
      { name: "NumPy", iconKey: "numpy", brandColor: "#013243", darkBrandColor: "#4eaec9", bgColor: "rgba(1, 50, 67, 0.15)", hoverGlow: "rgba(78, 174, 201, 0.40)" },
      { name: "Jupyter", iconKey: "jupyter", brandColor: "#F37626", darkBrandColor: "#f59658", bgColor: "rgba(243, 118, 38, 0.12)", hoverGlow: "rgba(243, 118, 38, 0.35)" },
    ],
  },
  {
    category: "WEB & FRAMEWORKS",
    color: "bg-emerald-50 border-emerald-200",
    icon: "🌐",
    items: [
      { name: "React", iconKey: "react", brandColor: "#61DAFB", bgColor: "rgba(97, 218, 251, 0.12)", hoverGlow: "rgba(97, 218, 251, 0.35)" },
      { name: "Next.js", iconKey: "nextjs", brandColor: "#000000", darkBrandColor: "#ffffff", bgColor: "rgba(255, 255, 255, 0.08)", hoverGlow: "rgba(255, 255, 255, 0.35)" },
      { name: "FastAPI", iconKey: "fastapi", brandColor: "#009688", darkBrandColor: "#33ab9f", bgColor: "rgba(0, 150, 136, 0.12)", hoverGlow: "rgba(0, 150, 136, 0.35)" },
      { name: "Node.js", iconKey: "nodejs", brandColor: "#339933", darkBrandColor: "#57b857", bgColor: "rgba(51, 153, 51, 0.12)", hoverGlow: "rgba(51, 153, 51, 0.35)" },
      { name: "Express", iconKey: "express", brandColor: "#000000", darkBrandColor: "#cccccc", bgColor: "rgba(255, 255, 255, 0.08)", hoverGlow: "rgba(200, 200, 200, 0.35)" },
      { name: "Flask", iconKey: "flask", brandColor: "#000000", darkBrandColor: "#e0e0e0", bgColor: "rgba(255, 255, 255, 0.08)", hoverGlow: "rgba(224, 224, 224, 0.35)" },
      { name: "Tailwind CSS", iconKey: "tailwindcss", brandColor: "#06B6D4", bgColor: "rgba(6, 182, 212, 0.12)", hoverGlow: "rgba(6, 182, 212, 0.35)" },
    ],
  },
  {
    category: "DATABASES & STORAGE",
    color: "bg-amber-50 border-amber-200",
    icon: "🗄️",
    items: [
      { name: "PostgreSQL", iconKey: "postgresql", brandColor: "#4169E1", darkBrandColor: "#6b8df2", bgColor: "rgba(65, 105, 225, 0.12)", hoverGlow: "rgba(65, 105, 225, 0.35)" },
      { name: "MySQL", iconKey: "mysql", brandColor: "#4479A1", darkBrandColor: "#6ea0c7", bgColor: "rgba(68, 121, 161, 0.12)", hoverGlow: "rgba(68, 121, 161, 0.35)" },
      { name: "MongoDB", iconKey: "mongodb", brandColor: "#47A248", darkBrandColor: "#68be69", bgColor: "rgba(71, 162, 72, 0.12)", hoverGlow: "rgba(71, 162, 72, 0.35)" },
      { name: "Supabase", iconKey: "supabase", brandColor: "#3ECF8E", darkBrandColor: "#5ef3ab", bgColor: "rgba(62, 207, 142, 0.12)", hoverGlow: "rgba(62, 207, 142, 0.35)" },
      { name: "Redis", iconKey: "redis", brandColor: "#DC382D", darkBrandColor: "#f35b52", bgColor: "rgba(220, 56, 45, 0.12)", hoverGlow: "rgba(220, 56, 45, 0.35)" },
      { name: "SQLite", iconKey: "sqlite", brandColor: "#003B57", darkBrandColor: "#4590b5", bgColor: "rgba(0, 59, 87, 0.12)", hoverGlow: "rgba(69, 144, 181, 0.35)" },
    ],
  },
  {
    category: "TOOLS & PLATFORMS",
    color: "bg-indigo-50 border-indigo-200",
    icon: "🛠️",
    items: [
      { name: "Docker", iconKey: "docker", brandColor: "#2496ED", darkBrandColor: "#57aef2", bgColor: "rgba(36, 150, 237, 0.12)", hoverGlow: "rgba(36, 150, 237, 0.35)" },
      { name: "Git", iconKey: "git", brandColor: "#F05032", darkBrandColor: "#f3725b", bgColor: "rgba(240, 80, 50, 0.12)", hoverGlow: "rgba(240, 80, 50, 0.35)" },
      { name: "GitHub", iconKey: "github", brandColor: "#181717", darkBrandColor: "#e6edf3", bgColor: "rgba(255, 255, 255, 0.08)", hoverGlow: "rgba(255, 255, 255, 0.35)" },
      { name: "Linux", iconKey: "linux", brandColor: "#A16207", darkBrandColor: "#fcd45c", bgColor: "rgba(252, 198, 36, 0.12)", hoverGlow: "rgba(252, 198, 36, 0.35)" },
      { name: "Postman", iconKey: "postman", brandColor: "#FF6C37", darkBrandColor: "#ff8c61", bgColor: "rgba(255, 108, 55, 0.12)", hoverGlow: "rgba(255, 108, 55, 0.35)" },
      { name: "VS Code", iconKey: "vscode", brandColor: "#007ACC", darkBrandColor: "#3ea2e6", bgColor: "rgba(0, 122, 204, 0.12)", hoverGlow: "rgba(0, 122, 204, 0.35)" },
      { name: "Vercel", iconKey: "vercel", brandColor: "#000000", darkBrandColor: "#ffffff", bgColor: "rgba(255, 255, 255, 0.08)", hoverGlow: "rgba(255, 255, 255, 0.35)" },
    ],
  },
  {
    category: "DESIGN",
    color: "bg-rose-50 border-rose-200",
    icon: "🖌️",
    items: [
      { name: "Figma", iconKey: "figma", brandColor: "#A259FF", darkBrandColor: "#b87dff", bgColor: "rgba(162, 89, 255, 0.12)", hoverGlow: "rgba(162, 89, 255, 0.35)" },
      { name: "Canva", iconUrl: "/canva.svg", brandColor: "#00C4CC", darkBrandColor: "#3dd4db", bgColor: "rgba(0, 196, 204, 0.12)", hoverGlow: "rgba(0, 196, 204, 0.35)" },
    ],
  },
];

// ─── FEATURED PROJECTS ────────────────────────────────────
export interface FeaturedProject {
  id: number;
  title: string;
  description: string;
  longDescription: string;
  imageUrl: string;
  tags: string[];
  github: string;
  live?: string;
  role: string;
  reversed?: boolean;
}

export const featuredProjects: FeaturedProject[] = [
  {
    id: 1,
    title: "AgriNova AI",
    description:
      "Designed an agricultural health platform combining EfficientNet-B0 crop-leaf disease classification with OpenCV/HSV lesion-severity estimation. The platform also incorporates multilingual AI advisory and geospatial outbreak monitoring.",
    longDescription:
      "Built for field-ready crop pathology triage across PyTorch inference APIs and real-time spatial telemetry.",
    imageUrl: "/projects/agrinova-showcase.jpg",
    tags: ["PyTorch", "FastAPI", "React", "OpenCV", "Google Gemini", "Supabase", "PostgreSQL"],
    github: "https://github.com/maleesha-maddegoda/agrinova-ai",
    role: "Lead AI & Full-Stack Engineer",
    reversed: false,
  },
  {
    id: 2,
    title: "Earth Scope",
    description:
      "Built a web-based Earth-science analytics platform using NASA POWER and MERRA-2 datasets. Its analysis includes spatial methods and statistical trend testing such as OLS and Mann–Kendall with multiple-testing correction.",
    longDescription:
      "Containerized climate telemetry backend with Redis query caching and interactive trend visualization.",
    imageUrl: "/projects/earthscope-showcase.jpg",
    tags: ["Python", "FastAPI", "React", "PostgreSQL", "Redis", "Docker"],
    github: "https://github.com/maleesha-maddegoda/Earth-Scope",
    role: "ML & Data Pipeline Developer",
    reversed: true,
  },
  {
    id: 3,
    title: "Legal Mind AI",
    description:
      "Created a legal-document analysis application for clause-risk assessment, document summarisation and deadline extraction, with Google Calendar synchronisation.",
    longDescription:
      "Structured LLM contract auditing workflow backed by FastAPI validation and MySQL persistence.",
    imageUrl: "/projects/legalmind-showcase.jpg",
    tags: ["React", "FastAPI", "Google Gemini", "MySQL", "Google Calendar API"],
    github: "https://github.com/maleesha-maddegoda/legal-mind-ai",
    role: "AI & Backend Architect",
    reversed: false,
  },
];

// ─── MINOR PROJECTS ───────────────────────────────────────
export interface MinorProject {
  title: string;
  description: string;
  tags: string[];
  category: "AI / ML" | "Web Development" | "Mobile App" | "Fullstack" | "Design";
  github: string;
  live?: string;
  imageUrl?: string;
  stars?: number;
  updatedAt?: string;
  isFork?: boolean;
}

export const minorProjects: MinorProject[] = [
  {
    title: "AgriNova AI",
    description:
      "Designed an agricultural health platform combining EfficientNet-B0 crop-leaf disease classification with OpenCV/HSV lesion-severity estimation. The platform also incorporates multilingual AI advisory and geospatial outbreak monitoring.",
    tags: ["PyTorch", "FastAPI", "React", "OpenCV", "Google Gemini", "Supabase", "PostgreSQL"],
    category: "AI / ML",
    github: "https://github.com/maleesha-maddegoda/agrinova-ai",
    imageUrl: "/projects/agrinova-showcase.jpg",
    stars: 0,
  },
  {
    title: "Earth Scope",
    description:
      "Built a web-based Earth-science analytics platform using NASA POWER and MERRA-2 datasets. Its analysis includes spatial methods and statistical trend testing such as OLS and Mann–Kendall with multiple-testing correction.",
    tags: ["Python", "FastAPI", "React", "PostgreSQL", "Redis", "Docker"],
    category: "AI / ML",
    github: "https://github.com/maleesha-maddegoda/Earth-Scope",
    imageUrl: "/projects/earthscope-showcase.jpg",
    stars: 0,
  },
  {
    title: "Legal Mind AI",
    description:
      "Created a legal-document analysis application for clause-risk assessment, document summarisation and deadline extraction, with Google Calendar synchronisation.",
    tags: ["React", "FastAPI", "Google Gemini", "MySQL", "Google Calendar API"],
    category: "Fullstack",
    github: "https://github.com/maleesha-maddegoda/legal-mind-ai",
    imageUrl: "/projects/legalmind-showcase.jpg",
    stars: 0,
  },
  {
    title: "Romeo And Juliet",
    description:
      "A modern, full-stack luxury gifting marketplace with separated React frontend, Node.js/Express REST API, and relational database schemas. Features glassmorphic UI, dynamic collections, and instant checkout.",
    tags: ["TypeScript", "React", "Node.js", "Express"],
    category: "Fullstack",
    github: "https://github.com/maleesha-maddegoda/romeo-and-juliet",
    imageUrl: "/projects/romeo-juliet-showcase.jpg",
    stars: 0,
  },
  {
    title: "Intermission Cinema App",
    description:
      "Built a cross-platform cinema booking system with customer reservations, seat selection, movie and showtime management, and an administrative workflow.",
    tags: ["React Native", "Expo", "Node.js", "Express", "MongoDB", "JWT"],
    category: "Mobile App",
    github: "https://github.com/maleesha-maddegoda/intermission-cinema-app",
    imageUrl: "/projects/intermission-showcase.jpg",
    stars: 0,
  },
  {
    title: "Portfolio",
    description:
      "Personal portfolio showcasing my journey as an AI & ML undergraduate. Exploring Artificial Intelligence & Machine Learning architectures, neural systems, and modern full-stack web engineering.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Three.js"],
    category: "Web Development",
    github: "https://github.com/maleesha-maddegoda/Portfolio",
    live: "https://maleesha-maddegoda.vercel.app",
    imageUrl: "/projects/portfolio-showcase.jpg",
    stars: 0,
  },
  {
    title: "The Cut Loft",
    description:
      "A modern unisex salon website with a dark, premium barbershop aesthetic and online booking.",
    tags: ["React", "TypeScript"],
    category: "Web Development",
    github: "https://github.com/maleesha-maddegoda/The-Cut-Loft",
    live: "https://salon-d3.vercel.app",
    imageUrl: "/projects/cut-loft-poster.jpg",
    stars: 0,
  },
  {
    title: "Milo",
    description:
      "A glowing 3D holographic AI voice companion with hands-free, noise-filtered speech, real-time lip-sync and trilingual support (English, Sinhala and Tamil), powered by Gemini Live.",
    tags: ["React", "Three.js", "Node.js", "Google Gemini"],
    category: "AI / ML",
    github: "https://github.com/maleesha-maddegoda/Milo",
    imageUrl: "/projects/milo-poster.jpg",
    stars: 0,
  },
];

// ─── EXPERIENCE ───────────────────────────────────────────
export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  type: "seeking" | "education" | "work";
  description: string;
  bullets: string[];
  tags: string[];
}

export const experience: ExperienceItem[] = [
  {
    role: "AI & ML Engineering Intern",
    company: "Open to Opportunities",
    period: "Seeking · 2026",
    type: "seeking",
    description:
      "Actively seeking an opportunity in AI/ML engineering or software development where I can contribute to production-grade artificial intelligence, computer vision, or full-stack software development teams. Ready to deliver impact from day one.",
    bullets: [
      "Computer vision & crop health: image-based disease classification (EfficientNet-B0) and visual lesion-severity estimation",
      "Climate & geospatial analytics: NASA POWER/MERRA-2 datasets, spatial methods, and statistical trend testing (OLS, Mann–Kendall)",
      "Multilingual conversational AI: English, Sinhala, and Tamil voice/text interaction with emotion-aware responses (Google Gemini)",
      "Document intelligence & full-stack systems: contract risk scoring, automated summarisation, deadline extraction, and administrative workflows",
    ],
    tags: ["Artificial Intelligence", "Computer Vision", "Machine Learning", "Full-Stack Development"],
  },
];

// ─── EDUCATION ────────────────────────────────────────────
export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  description: string;
  tags: string[];
  logo?: string;
}

export const education: EducationItem[] = [
  {
    degree: "B.Sc. (Hons) in Information Technology",
    institution: "Sri Lanka Institute of Information Technology (SLIIT)",
    period: "2024 — 2028 (Expected)",
    description:
      "Specialization in Artificial Intelligence. Comprehensive curriculum encompassing advanced mathematical modeling, machine learning theory, deep learning architectures, computer vision, NLP, and production software engineering.",
    tags: ["Artificial Intelligence Specialization", "SLIIT Malabe"],
    logo: "/sliit-logo.png",
  },
  {
    degree: "G.C.E. Advanced Level (A/L) — Technology Stream",
    institution: "Mahinda Rajapaksha College – Homagama",
    period: "Completed",
    description:
      "Secondary education completed with a focus on Engineering Technology, Science for Technology, and Information Technology, establishing strong analytical and engineering fundamentals.",
    tags: ["Engineering Technology", "Science for Technology", "IT"],
    logo: "/mrc-logo.png",
  },
];

// ─── CERTIFICATIONS ───────────────────────────────────────
export interface Certification {
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  link?: string;
  image?: string;
}

export const certifications: Certification[] = [
  {
    title: "AI/ML Engineer - Stage 1",
    issuer: "SLIIT",
    date: "Jul 2025",
    credentialId: "nvmv1pm18q",
    link: "https://code.sliit.org/certificates/nvmv1pml8q",
    image: "/sliit-logo.png",
  },
  {
    title: "Introduction to Generative AI",
    issuer: "Google Cloud",
    date: "Nov 2024",
    credentialId: "12985809",
    link: "https://www.skills.google/public_profiles/ac635ad9-8edd-49c1-8509-0181059d365f/badges/12985809",
    image: "/certificates/google-genai.png",
  },
  {
    title: "Introduction to Large Language Models",
    issuer: "Google Cloud",
    date: "Nov 2024",
    credentialId: "12986456",
    link: "https://www.skills.google/public_profiles/ac635ad9-8edd-49c1-8509-0181059d365f/badges/12986456",
    image: "/certificates/google-llm.png",
  },
  {
    title: "Introduction to Responsible AI",
    issuer: "Google Cloud",
    date: "Nov 2024",
    credentialId: "12986508",
    link: "https://www.skills.google/public_profiles/ac635ad9-8edd-49c1-8509-0181059d365f/badges/12986508",
    image: "/certificates/google-responsible-ai.png",
  },
  {
    title: "Introduction to Cybersecurity",
    issuer: "Cisco Networking Academy",
    date: "Jul 2024",
    credentialId: "20240708-7-iz2kt1",
    link: "https://www.credly.com/badges/f4b62ec1-dd40-4fff-a8e8-14013ba15d49/linked_in_profile",
    image: "/certificates/cisco-cybersecurity.png",
  },
  {
    title: "Python for Beginners",
    issuer: "University of Moratuwa",
    date: "Feb 2024",
    credentialId: "1296456",
    link: "/certificates/Python_for_Beginners_E-Certificate.pdf",
    image: "/certificates/uom-python.png",
  },
];

// ─── ACHIEVEMENTS ─────────────────────────────────────────
export interface Achievement {
  title: string;
  organizer: string;
  date?: string;
  result: string;
  team?: string;
  description: string;
  certificate?: string;
  links?: { label: string; url: string }[];
}

export const achievements: Achievement[] = [
  {
    title: "NASA Space Apps Challenge 2026",
    organizer: "NASA & Global Space Agency Partners",
    date: "Nov 2026",
    result: "Galactic Problem Solver",
    description:
      "Awarded the Galactic Problem Solver credential for outstanding participation and engineering innovative problem-solving approaches to address critical challenges on Earth and in space.",
    certificate: "/achievements/nasa-space-apps.jpg",
  },
  {
    title: "TensorForge 2.0 — AI Engineering & MLOps Buildathon",
    organizer: "IEEE Computer Society Student Branch Chapter, KDU",
    team: "Team Ascension",
    date: "2026",
    result: "Outstanding Performance",
    description:
      "Recognized for outstanding technical contribution, dedication, and creativity in developing an end-to-end Machine Learning MVP during Phase 2 of the Inter-University AI Engineering and MLOps Buildathon.",
    certificate: "/achievements/tensorforge.jpg",
  },
  {
    title: "CodeAréna'26 — Competitive Programming Hackathon",
    organizer: "The Institution of Engineering and Technology (IET) KDU",
    team: "Zero Day",
    date: "2026",
    result: "Certificate of Appreciation",
    description:
      "Honored for active role, positive technical contribution, and collaborative problem solving with team 'Zero Day' in the CodeAréna'26 hackathon and competitive coding arena.",
    certificate: "/achievements/codearena.jpg",
  },
];


// ─── TECHNICAL FOCUS & APPLIED AREAS (FROM CV) ─────────────
export const technicalFocus = [
  "Computer vision and image-based classification",
  "Machine-learning model development and evaluation",
  "Climate and geospatial data analysis",
  "Multilingual AI assistants and LLM integration",
  "End-to-end web and mobile application development",
];

export const appliedProjectAreas = [
  {
    area: "Computer Vision & Crop Health",
    description: "Image-based disease classification, visual severity estimation and geospatial outbreak monitoring.",
  },
  {
    area: "Climate & Geospatial Analytics",
    description: "Environmental datasets, spatial analysis and statistical trend testing.",
  },
  {
    area: "Multilingual Conversational AI",
    description: "English, Sinhala and Tamil voice/text interaction with emotion-aware responses.",
  },
  {
    area: "Document Intelligence",
    description: "Contract clause-risk assessment, document summarisation and deadline extraction.",
  },
  {
    area: "Full-Stack Booking Systems",
    description: "Customer reservations, seat selection, showtime management and administrative workflows.",
  },
];
