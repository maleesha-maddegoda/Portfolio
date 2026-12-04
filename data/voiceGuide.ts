export type VoiceLanguage = "en" | "si" | "ta";

export type VoiceSectionId =
  | "home"
  | "about"
  | "projects"
  | "skills"
  | "experience"
  | "achievements"
  | "certifications"
  | "contact";

export interface VoiceLanguageOption {
  code: VoiceLanguage;
  label: string;
  nativeLabel: string;
  bcp47: string;
  matchPrefixes: string[];
  studioVoiceLabel: string;
}

export interface LocalizedNarration {
  title: string;
  script: string;
  /** Optional pre-recorded neural audio path in /public/audio */
  audioUrl?: string;
}

export interface VoiceHighlightCue {
  id: string;
  label: string;
  summary: string;
  /** Progress range (0-100) within the section narration when this point is spoken */
  startPct: number;
  endPct: number;
  /** Optional Tech Stack tab index when cue targets a specific skill category */
  toolkitTabIndex?: number;
}

export interface VoiceSectionScript {
  id: VoiceSectionId;
  domId: string;
  shortLabel: string;
  cues: VoiceHighlightCue[];
  translations: Record<VoiceLanguage, LocalizedNarration>;
}

export const VOICE_LANGUAGES: Record<VoiceLanguage, VoiceLanguageOption> = {
  en: {
    code: "en",
    label: "English",
    nativeLabel: "English",
    bcp47: "en-US",
    matchPrefixes: ["en"],
    studioVoiceLabel: "Andrew (Neural Studio)",
  },
  si: {
    code: "si",
    label: "Sinhala",
    nativeLabel: "සිංහල",
    bcp47: "si-LK",
    matchPrefixes: ["si-lk", "si"],
    studioVoiceLabel: "Sameera (Neural Studio)",
  },
  ta: {
    code: "ta",
    label: "Tamil",
    nativeLabel: "தமிழ்",
    bcp47: "ta-LK",
    matchPrefixes: ["ta-lk", "ta-in", "ta-sg", "ta"],
    studioVoiceLabel: "Kumar (Neural Studio)",
  },
};

export const VOICE_GUIDE_INTRO =
  "Explore Maleesha's journey in Artificial Intelligence, Machine Learning and Full-Stack Development.";

export const VOICE_TOUR_SECTIONS: VoiceSectionScript[] = [
  {
    id: "home",
    domId: "home",
    shortLabel: "Introduction",
    cues: [
      {
        id: "home-identity",
        label: "Role & Identity",
        summary: "AI & ML Engineer and Full-Stack Developer based in Sri Lanka",
        startPct: 0,
        endPct: 50,
      },
      {
        id: "home-focus",
        label: "Mission & Actions",
        summary: "Machine learning systems, computer vision pipelines & CTAs",
        startPct: 50,
        endPct: 100,
      },
    ],
    translations: {
      en: {
        title: "Introduction & Hero",
        script:
          "Welcome to the portfolio of Maleesha Maddegoda, an AI and Machine Learning Engineer and Full-Stack Developer based in Sri Lanka. He builds practical machine learning systems, computer vision pipelines, and modern digital applications built for real-world impact.",
      },
      si: {
        title: "හැඳින්වීම",
        script:
          "ශ්‍රී ලංකාවේ AI සහ Machine Learning ඉංජිනේරුවෙකු මෙන්ම Full-Stack සංවර්ධකයෙකු වන මලීෂ මැද්දේගොඩගේ Portfolio වෙබ් අඩවියට සාදරයෙන් පිළිගනිමු. ඔහු Computer Vision, Machine Learning සහ නවීන Web යෙදුම් නිර්මාණය කිරීමට විශේෂ අවධානයක් යොමු කරයි.",
      },
      ta: {
        title: "அறிமுகம்",
        script:
          "இலங்கையைச் சேர்ந்த AI மற்றும் Machine Learning பொறியாளரும் Full-Stack மென்பொருள் உருவாக்குநருமான மலீஷ மத்தேகொடவின் Portfolio தளத்திற்கு வரவேற்கிறோம். அவர் நடைமுறை Machine Learning அமைப்புகள், Computer Vision மற்றும் நவீன Web பயன்பாடுகளை உருவாக்குகிறார்.",
      },
    },
  },
  {
    id: "about",
    domId: "about",
    shortLabel: "About Me",
    cues: [
      {
        id: "about-bio",
        label: "Academic Profile",
        summary: "3rd-year B.Sc. (Hons) IT specializing in AI at SLIIT (2028)",
        startPct: 0,
        endPct: 45,
      },
      {
        id: "about-stats",
        label: "Key Metrics",
        summary: "Flagship projects, academic year, specialization & location",
        startPct: 45,
        endPct: 75,
      },
      {
        id: "about-capabilities",
        label: "Core Capabilities",
        summary: "Applied ML and full-stack tooling matrix",
        startPct: 75,
        endPct: 100,
      },
    ],
    translations: {
      en: {
        title: "About Me",
        script:
          "Maleesha is a third-year Bachelor of Science Honours undergraduate in Information Technology at SLIIT, specializing in Artificial Intelligence and expecting to graduate in 2028. He focuses on connecting applied machine learning with reliable full-stack engineering across PyTorch, FastAPI, React, and PostgreSQL, and is actively seeking a 2026 internship in AI, Machine Learning, or software engineering.",
      },
      si: {
        title: "මා ගැන",
        script:
          "මලීෂ SLIIT විශ්වවිද්‍යාලයේ Artificial Intelligence විශේෂීකරණය සහිත තොරතුරු තාක්ෂණ උපාධිය හදාරන තෙවන වසරේ ශිෂ්‍යයෙකි. ඔහු PyTorch, FastAPI, React සහ PostgreSQL වැනි තාක්ෂණයන් භාවිතයෙන් AI සහ Full-Stack පද්ධති ගොඩනඟන අතර, 2026 වසර සඳහා AI හෝ Software Engineering සීමාවාසික අවස්ථාවක් අපේක්ෂා කරයි.",
      },
      ta: {
        title: "என்னைப் பற்றி",
        script:
          "மலீஷ SLIIT பல்கலைக்கழகத்தில் Artificial Intelligence துறையில் சிறப்புப் பட்டம் பயிலும் மூன்றாம் ஆண்டு மாணவர் ஆவார். PyTorch, FastAPI, React மற்றும் PostgreSQL போன்ற தொழில்நுட்பங்களுடன் AI மற்றும் Full-Stack அமைப்புகளை உருவாக்கும் அவர், 2026 ஆம் ஆண்டிற்கான AI அல்லது Software Engineering பயிற்சி வாய்ப்பைத் தேடுகிறார்.",
      },
    },
  },
  {
    id: "projects",
    domId: "projects",
    shortLabel: "Featured Projects",
    cues: [
      {
        id: "projects-sync",
        label: "Live GitHub Sync",
        summary: "Public repositories synchronized directly from GitHub",
        startPct: 0,
        endPct: 18,
      },
      {
        id: "project-agrinova-ai",
        label: "AgriNova AI",
        summary: "PyTorch leaf disease diagnosis, OpenCV severity & Gemini advisory",
        startPct: 18,
        endPct: 40,
      },
      {
        id: "project-earth-scope",
        label: "Earth Scope",
        summary: "NASA POWER & MERRA-2 climate analytics with OLS & Mann-Kendall",
        startPct: 40,
        endPct: 62,
      },
      {
        id: "project-legal-mind-ai",
        label: "Legal Mind AI",
        summary: "Clause-risk auditing, summarization & Google Calendar sync",
        startPct: 62,
        endPct: 82,
      },
      {
        id: "project-intermission-cinema-app",
        label: "Intermission App",
        summary: "Full-stack React Native cinema reservation & seat-booking platform",
        startPct: 82,
        endPct: 100,
      },
    ],
    translations: {
      en: {
        title: "Featured Projects",
        script:
          "All public repositories sync live from GitHub alongside Maleesha's flagship AI systems. AgriNova AI combines PyTorch leaf disease classification and OpenCV lesion analysis with multilingual Gemini guidance. Earth Scope models NASA climate datasets using statistical trend testing. Serenity AI Companion offers empathetic voice and text wellness support in English, Sinhala, and Tamil, Legal Mind AI audits contract clauses with Calendar integration, and Intermission delivers a full-stack React Native cinema booking platform.",
      },
      si: {
        title: "ප්‍රධාන ව්‍යාපෘති",
        script:
          "මෙම කොටස GitHub සමඟ සජීවීව සම්බන්ධ වන අතර මලීෂගේ ප්‍රධාන ව්‍යාපෘති ඉදිරිපත් කරයි. AgriNova AI මගින් PyTorch සහ OpenCV භාවිතයෙන් බෝග රෝග හඳුනා ගනී. Earth Scope NASA දත්ත මත පදනම් වූ දේශගුණ විශ්ලේෂණ පද්ධතියකි. Serenity AI Companion ඉංග්‍රීසි, සිංහල සහ දෙමළ භාෂාවලින් සහය දක්වයි. එසේම Legal Mind AI සහ React Native Intermission යෙදුමද ඔහුගේ නිර්මාණ අතර වේ.",
      },
      ta: {
        title: "சிறப்புத் திட்டங்கள்",
        script:
          "இந்தப் பகுதி GitHub உடன் நேரடியாக இணைக்கப்பட்டு மலீஷாவின் முக்கிய திட்டங்களைக் காட்டுகிறது. AgriNova AI PyTorch மற்றும் OpenCV மூலம் பயிர் நோய்களைக் கண்டறிகிறது. Earth Scope NASA தரவுகளில் காலநிலை போக்குகளை பகுப்பாய்வு செய்கிறது. Serenity AI Companion தமிழ், சிங்களம் மற்றும் ஆங்கிலத்தில் குரல் ஆதரவு வழங்குகிறது. Legal Mind AI மற்றும் React Native Intermission ஆகியவையும் இதில் அடங்கும்.",
      },
    },
  },
  {
    id: "skills",
    domId: "skills",
    shortLabel: "Technical Skills",
    cues: [
      {
        id: "skills-languages",
        label: "Languages",
        summary: "Python, TypeScript, JavaScript, Java, C++, and SQL",
        startPct: 0,
        endPct: 32,
        toolkitTabIndex: 0,
      },
      {
        id: "skills-ai-ml",
        label: "AI & ML Stack",
        summary: "PyTorch, TensorFlow, OpenCV, YOLOv8, Scikit-Learn, Hugging Face & LangChain",
        startPct: 32,
        endPct: 66,
        toolkitTabIndex: 1,
      },
      {
        id: "skills-web",
        label: "Web & Frameworks",
        summary: "React, Next.js, FastAPI, Node.js, Express, Flask & Tailwind",
        startPct: 66,
        endPct: 80,
        toolkitTabIndex: 2,
      },
      {
        id: "skills-databases",
        label: "Databases",
        summary: "PostgreSQL, MySQL, MongoDB, Supabase, Redis & SQLite",
        startPct: 80,
        endPct: 90,
        toolkitTabIndex: 3,
      },
      {
        id: "skills-tools",
        label: "Tools & Platforms",
        summary: "Docker, Git, GitHub, Linux, Postman, VS Code & Vercel",
        startPct: 90,
        endPct: 100,
        toolkitTabIndex: 4,
      },
    ],
    translations: {
      en: {
        title: "Technical Skills",
        script:
          "Maleesha works across Python, TypeScript, JavaScript, Java, C++, and SQL. For AI and machine learning, he builds models and pipelines with PyTorch, TensorFlow, OpenCV, YOLOv8, Scikit-Learn, Hugging Face, LangChain, Pandas, and NumPy. On the application side, his stack includes React, Next.js, React Native, FastAPI, Node.js, PostgreSQL, MongoDB, Redis, Supabase, Docker, Git, and Figma.",
      },
      si: {
        title: "තාක්ෂණික කුසලතා",
        script:
          "මලීෂ Python, TypeScript, JavaScript, Java, C++ සහ SQL භාෂා භාවිතා කරයි. AI සහ Machine Learning සඳහා PyTorch, TensorFlow, OpenCV, YOLOv8, Scikit-Learn, Hugging Face සහ LangChain යොදා ගනී. Web සහ Backend සඳහා React, Next.js, FastAPI, Node.js, PostgreSQL, MongoDB, Redis, Supabase සහ Docker භාවිතා කරයි.",
      },
      ta: {
        title: "தொழில்நுட்பத் திறன்கள்",
        script:
          "மலீஷா Python, TypeScript, JavaScript, Java, C++ மற்றும் SQL ஆகியவற்றில் பணியாற்றுகிறார். AI மற்றும் Machine Learning துறைகளில் PyTorch, TensorFlow, OpenCV, YOLOv8, Scikit-Learn, Hugging Face மற்றும் LangChain பயன்படுத்துகிறார். Web உருவாக்கத்தில் React, Next.js, FastAPI, Node.js, PostgreSQL, MongoDB, Redis, Supabase மற்றும் Docker ஆகியவற்றைக் கையாள்கிறார்.",
      },
    },
  },
  {
    id: "experience",
    domId: "experience",
    shortLabel: "Education & Journey",
    cues: [
      {
        id: "experience-internship",
        label: "2026 Internship Goal",
        summary: "Seeking AI/ML & Full-Stack Engineering internship opportunities",
        startPct: 0,
        endPct: 52,
      },
      {
        id: "experience-sliit",
        label: "SLIIT B.Sc. (Hons)",
        summary: "IT specializing in Artificial Intelligence (2024–2028)",
        startPct: 52,
        endPct: 82,
      },
      {
        id: "experience-mrc",
        label: "A/L Technology Stream",
        summary: "Mahinda Rajapaksha College – Homagama",
        startPct: 82,
        endPct: 100,
      },
    ],
    translations: {
      en: {
        title: "Education & Engineering Journey",
        script:
          "Maleesha is preparing for a 2026 AI and Machine Learning or software engineering internship where he can contribute to computer vision, climate analytics, multilingual AI, and full-stack software teams. Academically, he is pursuing his Bachelor of Science Honours degree in Information Technology specializing in Artificial Intelligence at SLIIT, after completing Advanced Level studies in the Technology stream at Mahinda Rajapaksha College in Homagama.",
      },
      si: {
        title: "අධ්‍යාපනය සහ ගමන් මග",
        script:
          "හෝමාගම මහින්ද රාජපක්ෂ විද්‍යාලයෙන් තාක්ෂණවේදය අංශයෙන් උසස් පෙළ සම්පූර්ණ කිරීමෙන් පසු, මලීෂ දැනට SLIIT විශ්වවිද්‍යාලයේ Artificial Intelligence විශේෂීකරණය සහිත තොරතුරු තාක්ෂණ උපාධිය හදාරමින් සිටී. 2026 වසරේදී Computer Vision සහ Full-Stack කණ්ඩායම් සමඟ සීමාවාසික පුහුණුවකට එක්වීමට ඔහු සූදානම්ය.",
      },
      ta: {
        title: "கல்வி மற்றும் பயணம்",
        script:
          "ஹோமாகம மஹிந்த ராஜபக்ஷ கல்லூரியில் தொழில்நுட்பப் பிரிவில் உயர்தரக் கல்வியை முடித்த மலீஷா, தற்போது SLIIT பல்கலைக்கழகத்தில் Artificial Intelligence சிறப்புப் பட்டத்தைப் பயில்கிறார். 2026 ஆம் ஆண்டில் Computer Vision, AI மற்றும் Full-Stack மென்பொருள் குழுக்களில் பயிற்சிப் பொறியாளராகப் பணியாற்றத் தயாராக உள்ளார்.",
      },
    },
  },
  {
    id: "achievements",
    domId: "achievements",
    shortLabel: "Achievements",
    cues: [
      {
        id: "achievement-nasa",
        label: "NASA Space Apps",
        summary: "Galactic Problem Solver credential (2026)",
        startPct: 0,
        endPct: 38,
      },
      {
        id: "achievement-tensorforge",
        label: "TensorForge 2.0",
        summary: "Outstanding Performance with Team Ascension (IEEE CS KDU)",
        startPct: 38,
        endPct: 72,
      },
      {
        id: "achievement-codearena",
        label: "CodeAréna'26",
        summary: "Certificate of Appreciation with Team Zero Day (IET KDU)",
        startPct: 72,
        endPct: 100,
      },
    ],
    translations: {
      en: {
        title: "Achievements",
        script:
          "Across competitions and hackathons in 2026, Maleesha earned the Galactic Problem Solver credential at the NASA Space Apps Challenge, achieved Outstanding Performance with Team Ascension at the TensorForge 2.0 AI Engineering and MLOps Buildathon hosted by IEEE Computer Society at KDU, and received a Certificate of Appreciation with Team Zero Day at the CodeArena hackathon hosted by IET KDU.",
      },
      si: {
        title: "ජයග්‍රහණ",
        script:
          "2026 වසරේ තරඟාවලි අතරින්, NASA Space Apps Challenge තරඟයේදී Galactic Problem Solver සම්මානය මලීෂ දිනා ගත්තේය. එමෙන්ම IEEE CS KDU සංවිධානය කළ TensorForge 2.0 AI Buildathon තරඟයේදී Team Ascension සමඟ විශිෂ්ට දක්ෂතා ඇගයීමට ලක් වූ අතර CodeArena hackathon හිදී Team Zero Day සමඟ ඇගයීම් සහතිකයක් හිමිකර ගත්තේය.",
      },
      ta: {
        title: "சாதனைகள்",
        script:
          "2026 ஆம் ஆண்டு போட்டிகளில், NASA Space Apps Challenge இல் Galactic Problem Solver சான்றிதழை மலீஷா பெற்றார். மேலும் IEEE CS KDU நடத்திய TensorForge 2.0 AI மற்றும் MLOps Buildathon இல் Team Ascension உடன் சிறந்த செயல்திறன் அங்கீகாரமும், CodeArena hackathon இல் Team Zero Day உடன் பாராட்டுச் சான்றிதழும் பெற்றார்.",
      },
    },
  },
  {
    id: "certifications",
    domId: "certifications",
    shortLabel: "Certifications",
    cues: [
      {
        id: "cert-sliit",
        label: "SLIIT AI/ML Stage 1",
        summary: "AI/ML Engineer Stage 1 certification",
        startPct: 0,
        endPct: 32,
      },
      {
        id: "cert-google",
        label: "Google Cloud AI Badges",
        summary: "Generative AI, Large Language Models & Responsible AI",
        startPct: 32,
        endPct: 68,
      },
      {
        id: "cert-cisco-uom",
        label: "Cisco & UoM",
        summary: "Introduction to Cybersecurity & Python for Beginners",
        startPct: 68,
        endPct: 100,
      },
    ],
    translations: {
      en: {
        title: "Licenses & Certifications",
        script:
          "His verified credentials include AI and ML Engineer Stage 1 from SLIIT, Google Cloud badges in Generative AI, Large Language Models, and Responsible AI, Introduction to Cybersecurity from Cisco Networking Academy, and Python for Beginners from the University of Moratuwa.",
      },
      si: {
        title: "සහතිකපත්",
        script:
          "මලීෂ SLIIT ආයතනයෙන් AI සහ ML Engineer Stage 1 සහතිකයද, Google Cloud වෙතින් Generative AI, Large Language Models සහ Responsible AI සහතිකද, Cisco Networking Academy වෙතින් Cybersecurity සහ මොරටුව විශ්වවිද්‍යාලයෙන් Python සහතිකයද ලබාගෙන ඇත.",
      },
      ta: {
        title: "சான்றிதழ்கள்",
        script:
          "SLIIT வழங்கிய AI மற்றும் ML Engineer Stage 1 சான்றிதழ், Google Cloud வழங்கிய Generative AI, Large Language Models மற்றும் Responsible AI சான்றிதழ்கள், Cisco Networking Academy வழங்கிய Cybersecurity சான்றிதழ் மற்றும் மொரட்டுவ பல்கலைக்கழகத்தின் Python சான்றிதழ் ஆகியவை இவரது தகுதிகளாகும்.",
      },
    },
  },
  {
    id: "contact",
    domId: "contact",
    shortLabel: "Contact",
    cues: [
      {
        id: "contact-form",
        label: "Comms Transmitter",
        summary: "Direct message form on this page",
        startPct: 0,
        endPct: 50,
      },
      {
        id: "contact-links",
        label: "Direct Channels & CV",
        summary: "Email, GitHub, LinkedIn, and downloadable Resume",
        startPct: 50,
        endPct: 100,
      },
    ],
    translations: {
      en: {
        title: "Contact",
        script:
          "Thank you for touring Maleesha Maddegoda's portfolio. You can connect directly through the contact form on this page, send an email to maleeshamaddegoda at gmail dot com, explore his code on GitHub, visit his LinkedIn profile, or download a copy of his curriculum vitae.",
      },
      si: {
        title: "සම්බන්ධ වන්න",
        script:
          "මලීෂ මැද්දේගොඩගේ Portfolio සංචාරයට ස්තූතියි. මෙහි ඇති Contact පෝරමය මගින්, maleeshamaddegoda@gmail.com විද්‍යුත් තැපෑල හරහා, හෝ GitHub සහ LinkedIn ඔස්සේ ඔහු සමඟ සම්බන්ධ විය හැකිය.",
      },
      ta: {
        title: "தொடர்பு கொள்ள",
        script:
          "மலீஷ மத்தேகொடவின் Portfolio சுற்றுப்பயணத்திற்கு நன்றி. இந்தப் பக்கத்தில் உள்ள தொடர்பு படிவம் மூலமாகவோ, maleeshamaddegoda@gmail.com என்ற மின்னஞ்சல் வழியாகவோ, அல்லது GitHub மற்றும் LinkedIn தளங்கள் வழியாகவோ நீங்கள் அவரைத் தொடர்பு கொள்ளலாம்.",
      },
    },
  },
];

export const VOICE_SECTION_MAP = new Map<VoiceSectionId, VoiceSectionScript>(
  VOICE_TOUR_SECTIONS.map((section) => [section.id, section])
);

/**
 * Resolves curated pre-generated MP3 URLs cleanly per section and language.
 */
export function getStudioAudioUrl(sectionId: VoiceSectionId, language: VoiceLanguage): string {
  const custom = VOICE_SECTION_MAP.get(sectionId)?.translations[language]?.audioUrl;
  return custom || `/audio/${language}/${sectionId}.mp3`;
}

/**
 * Formats technical tokens into speech-friendly phrasing so both neural TTS
 * and fallback browser speech engines pronounce them naturally without slurring.
 */
export function formatTextForSpeech(text: string, language: VoiceLanguage): string {
  let out = text.replace(/\s+/g, " ").trim();
  if (!out) return "";

  if (language === "en") {
    out = out
      .replace(/\bSLIIT\b/g, "S L I I T")
      .replace(/\bYOLOv8\b/g, "Yolo v 8")
      .replace(/\bOpenCV\b/g, "Open C V")
      .replace(/\bNext\.js\b/g, "Next J S")
      .replace(/\bNode\.js\b/g, "Node J S")
      .replace(/\bFastAPI\b/g, "Fast A P I")
      .replace(/\bMLOps\b/g, "M L Ops")
      .replace(/\bSQL\b/g, "S Q L")
      .replace(/\bIEEE\b/g, "I triple E")
      .replace(/\bIET\b/g, "I E T")
      .replace(/\bKDU\b/g, "K D U")
      .replace(/\bUI\/UX\b/gi, "U I and U X");
  } else {
    // Give Sinhala and Tamil TTS engines cleaner spacing on Romanized acronyms
    out = out
      .replace(/\bSLIIT\b/g, "S L I I T")
      .replace(/\bOpenCV\b/g, "Open C V")
      .replace(/\bYOLOv8\b/g, "Yolo v 8")
      .replace(/\bNext\.js\b/g, "Next J S")
      .replace(/\bNode\.js\b/g, "Node J S");
  }

  return out;
}

/**
 * Splits curated scripts cleanly by sentence boundaries so queued
 * SpeechSynthesisUtterance playback tracks sentence progress without long-clip Chrome drops.
 */
export function splitNarrationSegments(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];

  const parts = normalized
    .split(/(?<=[.!?।])\s+/)
    .map((segment) => segment.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : [normalized];
}
