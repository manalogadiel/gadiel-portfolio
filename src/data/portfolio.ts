export interface ProjectLink {
  label: string;
  url: string;
  primary: boolean;
}

export interface ProjectScreenshot {
  src: string;
  caption: string;
}

export type ProjectCategory = "Mobile" | "Web" | "AI & Tools";

export interface ProjectItem {
  id: string;
  title: string;
  shortCode: string;
  featured: boolean;
  category: ProjectCategory;
  year: string;
  badgeMeta: string[];
  tileSubtitle: string;
  role: string;
  cover: string;
  coverPosition?: string;
  screenshots: ProjectScreenshot[];
  ambientA: string;
  ambientB: string;
  swatch: string;
  summary: string;
  description: string;
  highlights: string[];
  stack: string[];
  links: ProjectLink[];
  accessNote?: string;
}

export interface FolderSlot {
  type: "folder";
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  meta: string[];
  ambientA: string;
  ambientB: string;
  projectIds: string[];
}

export interface ProjectSlotRef {
  type: "project";
  id: string;
}

export type HomeSlot = ProjectSlotRef | FolderSlot;

export interface ActivityEntry {
  date: string;
  projectId: string;
  title: string;
  detail: string;
}

export interface StackGroup {
  group: string;
  items: string[];
}

export const CATEGORIES: Array<"All" | ProjectCategory> = [
  "All",
  "Mobile",
  "Web",
  "AI & Tools"
];

export const OWNER = {
  name: "Gadiel Manalo",
  fullName: "Gadiel Gospel L. Manalo",
  role: "Computer Science Student & Full-Stack / Mobile Developer",
  location: "BatStateU Alangilan, Philippines",
  email: "gadielmanalo19@gmail.com",
  githubHandle: "manalogadiel",
  githubUrl: "https://github.com/manalogadiel",
  avatar: "/assets/avatar/gadiel-avatar.jpg",
  bio: "Computer Science student at BatStateU Alangilan building offline-first mobile apps, full-stack web products, and practical computer vision and AI tools in Flutter, Kotlin, Next.js, TypeScript, FastAPI, and Supabase.",
  focusAreas: [
    {
      title: "Offline-First Mobile",
      text: "Native Android SMS and WorkManager pipelines in Kotlin and cross-platform Flutter apps with local SQLite, NFC UID reading, and home-screen widgets."
    },
    {
      title: "Full-Stack Web & Architecture",
      text: "Next.js, TypeScript, and Supabase applications structured with hexagonal ports-and-adapters, Realtime multiplayer, and automated test suites."
    },
    {
      title: "Applied Vision & Local AI",
      text: "YOLOv8s computer vision pipelines, MobileSAM segmentation, grounded LLM workflows, Whisper speech input, and TTS playback built for real hardware limits."
    },
    {
      title: "Developer Tooling",
      text: "Multi-model orchestration playbooks, test-first engineering guardrails, and keyboard-first interactive interfaces."
    }
  ]
};

export const HOME_SLOTS: HomeSlot[] = [
  { type: "project", id: "noggin" },
  { type: "project", id: "sockrates" },
  { type: "project", id: "lola-gateway" },
  { type: "project", id: "taptrack" },
  {
    type: "folder",
    id: "indie-collection",
    title: "Indie Collection",
    subtitle: "8 More Builds & Tools",
    summary: "Timetable apps, church web platforms, offline retail tools, study PWAs, and multi-model dev workflows built in 2026.",
    meta: ["8 Projects", "2026", "Flutter · React · Node.js"],
    ambientA: "#2a3552",
    ambientB: "#171d2e",
    projectIds: [
      "schediel",
      "ifbbc",
      "paldo",
      "gismo",
      "gupai",
      "issa",
      "studiel",
      "orch"
    ]
  },
  { type: "project", id: "clippass" },
  { type: "project", id: "stewardie" }
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "noggin",
    title: "Noggin",
    shortCode: "NG",
    featured: true,
    category: "Web",
    year: "2026",
    badgeMeta: ["Next.js 16 + Supabase", "397 Commits", "PRs #1-#126"],
    tileSubtitle: "Next.js 16 + Supabase",
    role: "Backend & Integration Lead",
    cover: "/assets/projects/noggin/icon.png",
    screenshots: [
      {
        src: "/assets/projects/noggin/discover.png",
        caption: "Discover hero screen featuring the 3D flying Nog holding a study notebook."
      },
      {
        src: "/assets/projects/noggin/arena.png",
        caption: "Party Arena 50-player lobby with 3D Nogs standing on stage risers."
      },
      {
        src: "/assets/projects/noggin/quiz.png",
        caption: "Live quiz round drawing questions strictly from taught thought cards."
      },
      {
        src: "/assets/projects/noggin/answer.png",
        caption: "Post-answer feedback and progression state inside the arena loop."
      }
    ],
    ambientA: "#285939",
    ambientB: "#152522",
    swatch: "#4f8a45",
    summary: "Raise 3D study companions by teaching them in your own words; quizzes pull strictly from their own notebook.",
    description: "Noggin: Raise a Genius is a group study web application built on hexagonal architecture across 397 commits and PRs #1 through #126. Students raise 3D Nogs across 9 species and 4 evolutions, teach lessons by text or bilingual EN/FIL voice, and compete in a 50-player Realtime Party Arena.",
    highlights: [
      "Architected hexagonal ports and adapters with atomic Supabase RPCs, quote-grounded memory cards (card_evidence), and 558+ passing tests.",
      "Shipped 50-player Supabase Realtime Party Arena, 9 species with 4 evolutions, and synthesized Web Audio BGM.",
      "Integrated Groq Qwen reasoning, Whisper bilingual EN/FIL voice transcription, and Gemini TTS playback at zero billing cost.",
      "Served as Backend & Integration Lead and sole merger to main across 126 pull requests."
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "Three.js", "Groq", "Whisper", "Gemini TTS"],
    links: [],
    accessNote: "Private repository (manalogadiel/noggin)"
  },
  {
    id: "sockrates",
    title: "SOCKRATES",
    shortCode: "SR",
    featured: true,
    category: "AI & Tools",
    year: "2026",
    badgeMeta: ["2nd Place · Pandesal.DEV Wackathon", "YOLOv8s + Next.js", "64 Commits"],
    tileSubtitle: "2nd Place Wackathon · CV Pipeline",
    role: "Team Lead (Team Elvin Presley)",
    cover: "/assets/projects/sockrates/icon.png",
    screenshots: [
      {
        src: "/assets/projects/sockrates/home.png",
        caption: "SOCKRATES Darkroom Studio intro screen with chirality geometry overlay."
      },
      {
        src: "/assets/projects/sockrates/portrait.png",
        caption: "High-resolution engraving artwork and bronze coin medallion branding."
      }
    ],
    ambientA: "#6e2e1a",
    ambientB: "#181316",
    swatch: "#c74a1c",
    summary: "2nd Place Pandesal.DEV Wackathon winner: camera-first multi-sock left/right foot classifier backed by 360-degree YOLOv8s and MobileSAM.",
    description: "Built with Team Elvin Presley for Pandesal.DEV Wackathon (Certificate PDEV-WCKTHN-2026-035), SOCKRATES pairs a Next.js 16 Darkroom Studio frontend with a FastAPI computer vision pipeline. It detects up to 12 socks per frame, segments transparent cutouts via MobileSAM, and classifies left vs. right chirality with inspectable metrology evidence and printable bronze medallion certificates.",
    highlights: [
      "Won 2nd Place at Pandesal.DEV Wackathon (Dec 5, 2026) with 93.8% mAP@50 and 92.8% exact left/right chirality accuracy (180/194).",
      "Trained a 360-degree rotation-invariant YOLOv8s detector paired with OpenCV metrology, SQLite Re-ID, and Bayesian scan fusion.",
      "Built batched MobileSAM transparent cutouts, local IndexedDB record ledger, and multi-page printable PDF certificates (v1.0.0)."
    ],
    stack: ["Next.js", "TypeScript", "FastAPI", "YOLOv8s", "MobileSAM", "OpenCV", "IndexedDB"],
    links: [
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/sockrates", primary: true }
    ]
  },
  {
    id: "lola-gateway",
    title: "Lola Gateway",
    shortCode: "LG",
    featured: true,
    category: "Mobile",
    year: "2026",
    badgeMeta: ["Kotlin Android + React PWA", "Live Web Chat", "CS 312"],
    tileSubtitle: "Kotlin SMS Gateway + React PWA",
    role: "Lead Full Stack",
    cover: "/assets/projects/lola-gateway/icon.jpg",
    screenshots: [
      {
        src: "/assets/projects/lola-gateway/intro.png",
        caption: "Lola Gateway Welcome & Sign In intro screen with waving Lola mascot and family code pairing."
      },
      {
        src: "/assets/projects/lola-gateway/overview.png",
        caption: "Onboarding, family chats, and linked keypad senior screens in Light Cream theme."
      },
      {
        src: "/assets/projects/lola-gateway/wireframes-dark.png",
        caption: "Dark Twilight theme parity across onboarding, chat, and people views."
      }
    ],
    ambientA: "#3b428a",
    ambientB: "#1d1a38",
    swatch: "#5e69dc",
    summary: "Android SMS gateway bridging a senior's unmodified keypad phone to a live browser family group chat.",
    description: "Built for CS 312 Mobile Computing, Lola Gateway pairs a plain Kotlin Jetpack Compose Android SMS relay with a live React PWA family chat at lola-gateway.web.app. Family members message in a familiar chat interface while an older relative replies from any regular keypad phone over GSM SMS, with inline delivery states.",
    highlights: [
      "Implemented native Android SmsManager, BroadcastReceiver status listeners, Room offline queueing, and WorkManager retry backoff.",
      "Engineered a zero-card backend combining Firebase Spark (Auth, Firestore, FCM) with a Cloudflare Worker sending FCM HTTP v1 wakeups.",
      "Tracks Queued, Sent, Pending, Delivered, and Failed delivery states inline inside chat bubbles across Wi-Fi and 4G handoffs.",
      "Shipped custom Lola mascot branding in Light Cream and Dark Twilight themes and defended final build on Dec 2, 2026."
    ],
    stack: ["Kotlin", "Jetpack Compose", "Room", "WorkManager", "React", "Firebase", "Cloudflare Workers"],
    links: [
      { label: "Open Live Web Chat", url: "https://lola-gateway.web.app", primary: true },
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/lola-gateway", primary: false }
    ]
  },
  {
    id: "taptrack",
    title: "TapTrack",
    shortCode: "TT",
    featured: true,
    category: "Mobile",
    year: "2026",
    badgeMeta: ["Flutter + NFC", "48 Commits", "Offline-First"],
    tileSubtitle: "Flutter + NFC School ID Tracker",
    role: "Solo Developer",
    cover: "/assets/projects/taptrack/icon.png",
    screenshots: [
      {
        src: "/assets/projects/taptrack/nfc.png",
        caption: "Live NFC attendance scanner showing the 3D tilted BatStateU school ID card in Waiting state."
      },
      {
        src: "/assets/projects/taptrack/scanned.png",
        caption: "Instant Scanned confirmation state with emerald edge glow and logged student timestamp."
      },
      {
        src: "/assets/projects/taptrack/banner.png",
        caption: "TapTrack one-tap school ID attendance overview."
      }
    ],
    ambientA: "#8a3c16",
    ambientB: "#1c1310",
    swatch: "#e85d22",
    summary: "Offline-first campus attendance tracker that logs student taps from NFC school IDs and exports official A4 PDF sheets.",
    description: "TapTrack replaces paper roll-call sheets in face-to-face university classes. Professors tap NFC-enabled school IDs onto their phone to log student timestamps with zero internet connection, backed by an offline rotating QR fallback, Cloudflare registration sync, Android home widget, and one-tap official A4 PDF export.",
    highlights: [
      "Reads static NfcA / MifareClassic hardware UIDs strictly read-only so campus gate and library credentials stay untouched.",
      "Includes an 8-table SQLite schema, salted SHA-256 4-digit PIN lock, offline HMAC-SHA256 QR fallback, and iOS CoreNFC polling.",
      "Added multi-section cloud registration sync via Cloudflare Worker, Schediel week view, Android home widget, and Cobalt Blue UI redesign.",
      "Generates printable A4 attendance PDFs matching the official university template layout."
    ],
    stack: ["Flutter", "Dart", "SQLite", "Android NFC", "iOS CoreNFC", "Cloudflare Workers"],
    links: [],
    accessNote: "Private repository (manalogadiel/taptrack)"
  },
  {
    id: "clippass",
    title: "ClipPass",
    shortCode: "CP",
    featured: true,
    category: "Web",
    year: "2026",
    badgeMeta: ["TypeScript + Stellar", "HTTP 402", "62 Commits"],
    tileSubtitle: "Agentic HTTP 402 Licensing",
    role: "Contributor",
    cover: "/assets/projects/clippass/icon.png",
    screenshots: [
      {
        src: "/assets/projects/clippass/studio.png",
        caption: "ClipPass Studio landing view with the scene prompt chatbox, mood selector, and 1 XLM checkout."
      },
      {
        src: "/assets/projects/clippass/filmstrip.png",
        caption: "HTTP 402 filmstrip budget interface showing asset pricing and 1 XLM card limit."
      },
      {
        src: "/assets/projects/clippass/job.png",
        caption: "Live settlement breakdown displaying per-artist Stellar Testnet receipts."
      }
    ],
    ambientA: "#6e3818",
    ambientB: "#1c1614",
    swatch: "#c7581f",
    summary: "Creator agent that licenses stock music, b-roll, and SFX per reel on Stellar Testnet within a strict spending cap.",
    description: "ClipPass replaces monthly stock subscriptions with pay-per-use licensing. A constrained agent key buys music, b-roll, and sound effects via HTTP 402 Payment Required responses, settling directly to each artist on Stellar Testnet and refusing assets above the card cap.",
    highlights: [
      "Demonstrates HTTP 402 machine-to-machine payment negotiation with verifiable on-chain license receipts per artist.",
      "Enforces escrow-backed card limits (1 XLM per payment cap) that automatically reject over-budget exclusive tracks.",
      "Monorepo built in TypeScript with Vitest coverage and live web demo deployment on Vercel."
    ],
    stack: ["TypeScript", "Node.js", "Stellar Testnet", "HTTP 402", "Vitest"],
    links: [
      { label: "Open Live Demo", url: "https://clippass.vercel.app", primary: true },
      { label: "View GitHub Repository", url: "https://github.com/dnlaldrn/PayPerQuery", primary: false }
    ]
  },
  {
    id: "stewardie",
    title: "Stewardie",
    shortCode: "SW",
    featured: true,
    category: "Mobile",
    year: "2026",
    badgeMeta: ["Flutter + Firebase", "125 Commits", "Android APK"],
    tileSubtitle: "Flutter + Firebase",
    role: "Creator & Developer",
    cover: "/assets/projects/stewardie/icon.png",
    screenshots: [
      {
        src: "/assets/projects/stewardie/today.png",
        caption: "Today dashboard with shared crew mood check-in, calendar preview, and task counts."
      },
      {
        src: "/assets/projects/stewardie/mood.png",
        caption: "Crew member mood view with soft-pop clay character artwork."
      },
      {
        src: "/assets/projects/stewardie/task.png",
        caption: "Task detail sheet for coordinating household responsibilities."
      }
    ],
    ambientA: "#5a4d2c",
    ambientB: "#1d1a16",
    swatch: "#3b5ee6",
    summary: "Shared-life companion app for families, housemates, dormmates, and crews to coordinate everyday plans together.",
    description: "Stewardie brings household routines, group plans, mood check-ins, and shared moments into a warm Flutter experience across Android and web, released under AGPLv3 with downloadable Android APKs and a demo walkthrough.",
    highlights: [
      "Developed across 125 commits with Firebase Firestore synchronization, rules checks, and a companion web landing page.",
      "Designed around a tactile soft-pop visual system with custom clay greeting characters.",
      "Shipped public Android APK releases on GitHub alongside a YouTube demo walkthrough."
    ],
    stack: ["Flutter", "Dart", "Firebase", "Android", "HTML/CSS/JS"],
    links: [
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/stewardie", primary: true },
      { label: "Watch Demo Video", url: "https://youtu.be/y56WUBOP-VQ", primary: false },
      { label: "Download Android APK", url: "https://github.com/manalogadiel/stewardie/releases/latest", primary: false }
    ]
  },
  {
    id: "schediel",
    title: "Schediel",
    shortCode: "SC",
    featured: false,
    category: "Mobile",
    year: "2026",
    badgeMeta: ["Flutter + Widgets", "57 Commits", "8 Themes"],
    tileSubtitle: "Flutter + Native Widgets",
    role: "Creator & Developer",
    cover: "/assets/projects/schediel/icon.png",
    screenshots: [
      {
        src: "/assets/projects/schediel/themes.png",
        caption: "Today timetable view paired with the 8-theme visual switcher (Lilac, Clay, Pop, Mint, Midnight, Pixel, Sketch, Custom)."
      },
      {
        src: "/assets/projects/schediel/dark-ui.png",
        caption: "Dark mode Flutter component primitives golden test capture."
      }
    ],
    ambientA: "#493e82",
    ambientB: "#1c1933",
    swatch: "#6c5ce7",
    summary: "Offline-first Flutter timetable app with Today and Week views, 8 visual themes, reminders, and theme-matched home widgets.",
    description: "Schediel helps students organize repeating class schedules, rooms, professors, and reminders completely offline. It includes native Android home-screen widgets that mirror the active app theme and preview-first HTTPS share links.",
    highlights: [
      "Built 8 distinct built-in themes (Lilac, Clay, Pop, Mint, Midnight, Pixel, Sketch, and Custom Color) synchronized to home-screen widgets.",
      "Engineered Android JVM unit tests, golden UI tests, and a standalone share preview web page.",
      "Supports preview-first HTTPS schedule sharing links and scanned class time imports."
    ],
    stack: ["Flutter", "Dart", "Android Widgets", "AlarmKit", "Vanilla JS"],
    links: [
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/schediel", primary: true }
    ]
  },
  {
    id: "ifbbc",
    title: "IFBBC",
    shortCode: "IF",
    featured: false,
    category: "Web",
    year: "2026",
    badgeMeta: ["React 19 + Supabase", "76 Commits", "Web Platform"],
    tileSubtitle: "Church Web & Events Platform",
    role: "Creator & Developer",
    cover: "/assets/projects/ifbbc/icon.png",
    screenshots: [
      {
        src: "/assets/projects/ifbbc/home.png",
        caption: "Inicbulan Fundamental Baptist Bible Church homepage with live Sunday gathering countdown and ministries navigation."
      }
    ],
    ambientA: "#1e3766",
    ambientB: "#0f1522",
    swatch: "#2563eb",
    summary: "Architectural church website and event announcements platform with live service countdown, sermons, and prayer wall integration.",
    description: "Built for Inicbulan Fundamental Baptist Bible Church, Inc., IFBBC is a React 19, Vite 6, Tailwind CSS, and Supabase web platform featuring weekly schedule countdowns, fellowship announcements, leadership directory, sermons, and dark/light theme support.",
    highlights: [
      "Developed across 76 commits with responsive editorial typography, live gathering countdown timer, and announcement posters.",
      "Backed by Supabase for dynamic announcements, schedule updates, and community prayer wall integration.",
      "Built with React 19, Vite 6, Motion transitions, and light/dark theme switching."
    ],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Supabase"],
    links: [
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/ifbbc", primary: true }
    ]
  },
  {
    id: "paldo",
    title: "Pal.do",
    shortCode: "PD",
    featured: false,
    category: "AI & Tools",
    year: "2026",
    badgeMeta: ["React + Capacitor", "74 Commits", "Local Voice AI"],
    tileSubtitle: "Student Schedule & Voice App",
    role: "Creator & Developer",
    cover: "/assets/projects/paldo/icon.png",
    screenshots: [
      {
        src: "/assets/projects/paldo/today.png",
        caption: "Adaptive Today view displaying class blocks, timers, and voice companion controls."
      },
      {
        src: "/assets/projects/paldo/week.png",
        caption: "Weekly timetable view extracted from imported student schedule documents."
      },
      {
        src: "/assets/projects/paldo/tasks.png",
        caption: "Task manager and focus session breakdown."
      }
    ],
    ambientA: "#2a4e73",
    ambientB: "#141d2c",
    swatch: "#3b82c4",
    summary: "Student planner and study timer with PDF/DOCX class schedule import and on-device hands-free voice companions.",
    description: "Pal.do combines class schedule extraction from PDFs, DOCX files, and images with Pomodoro, 52/17, and Flowtime study timers plus local voice companion personas running through PWA caching and Capacitor Android packaging.",
    highlights: [
      "Parses student timetables directly from PDF (PDF.js) and DOCX (Mammoth) files into structured calendar blocks.",
      "Integrates on-device Hugging Face Transformers, Kokoro TTS, and Web VAD for hands-free voice interactions.",
      "Validated by automated dialogue, intent, and safety evaluation scripts across 74 commits."
    ],
    stack: ["React", "Vite", "Capacitor", "PDF.js", "Transformers.js", "Kokoro TTS"],
    links: [
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/paldo2", primary: true }
    ]
  },
  {
    id: "gismo",
    title: "Gismo",
    shortCode: "GS",
    featured: false,
    category: "Mobile",
    year: "2026",
    badgeMeta: ["Expo + Supabase", "69 Commits", "Spaced Repetition"],
    tileSubtitle: "Unlimited-Lives Study Loop",
    role: "Creator & Developer",
    cover: "/assets/projects/gismo/icon.png",
    screenshots: [
      {
        src: "/assets/projects/gismo/home.png",
        caption: "Gismo onboarding screen showcasing custom mascots and the unlimited-lives study promise."
      }
    ],
    ambientA: "#52437a",
    ambientB: "#1a172b",
    swatch: "#8264c9",
    summary: "Clean-room Expo React Native study app built around spaced repetition, PPTX imports, and unlimited lives.",
    description: "Gismo pairs notes-to-flashcard generation, spaced repetition, and XP streaks with a strict UnlimitedLivesPolicy interface so wrong answers never lock learners out of studying.",
    highlights: [
      "Architected as a pnpm monorepo separating pure TypeScript game-core, import-core (.pptx extraction), and PGlite SQL migration tests.",
      "Connects an Expo Router mobile/web client to Supabase Edge Functions for card and question generation.",
      "Reached 69 commits with automated game-core and database migration checks."
    ],
    stack: ["Expo", "React Native", "TypeScript", "Supabase", "PGlite", "pnpm"],
    links: [
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/gismo", primary: true }
    ]
  },
  {
    id: "gupai",
    title: "GupAi",
    shortCode: "GA",
    featured: false,
    category: "AI & Tools",
    year: "2026",
    badgeMeta: ["Local AI · Hackathon", "35 Commits", "Offline LAN"],
    tileSubtitle: "Offline Barbershop AI",
    role: "Developer (AppBuildersPH 2026)",
    cover: "/assets/projects/gupai/icon.png",
    screenshots: [
      {
        src: "/assets/projects/gupai/home.png",
        caption: "GupAi Tagalog consultation home screen built for Filipino barbershop chairs."
      }
    ],
    ambientA: "#2a4e3e",
    ambientB: "#181d1a",
    swatch: "#2e5c47",
    summary: "Offline local-AI haircut consultation assistant for Filipino barbershops so barber and customer agree before the first cut.",
    description: "Built for AppBuildersPH Hackathon 2026 (Local AI), GupAi runs inference locally on the shop laptop while chairs connect via single-use QR codes over LAN. It guides customers in Tagalog and Taglish through reference photos, sides/top choices, and shared plan approval.",
    highlights: [
      "Runs completely offline after initial model download using local inference and cached Tagalog/Taglish TTS playback.",
      "Single-use QR chair pairing lets multiple barbershop chairs share one shop laptop over local Wi-Fi.",
      "Includes guided front/left/right photo capture, face/hair observations, and mutual barber-customer plan sign-off."
    ],
    stack: ["Local AI", "React", "Voice TTS", "QR Pairing", "LAN"],
    links: [
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/GupAi", primary: true }
    ]
  },
  {
    id: "issa",
    title: "ISSA",
    shortCode: "IS",
    featured: false,
    category: "Mobile",
    year: "2026",
    badgeMeta: ["Flutter + SQLite Drift", "41 Commits", "FIFO Accounting"],
    tileSubtitle: "FIFO Sales & Inventory Tracker",
    role: "Creator & Developer",
    cover: "/assets/projects/issa/icon.jpg",
    screenshots: [
      {
        src: "/assets/projects/issa/icon.jpg",
        caption: "ISSA Sales Tracker brand mark for offline FIFO batch inventory management."
      }
    ],
    ambientA: "#4d3880",
    ambientB: "#181426",
    swatch: "#8866e0",
    summary: "Offline-first Flutter sales and inventory tracker with FIFO batch cost accounting and Gemini Vision receipt digitizing.",
    description: "Built for small retail and reselling businesses, ISSA tracks stock in cost-accurate FIFO (First-In, First-Out) batches inside local SQLite/Drift storage so historical profit calculations stay exact even when supplier prices shift.",
    highlights: [
      "Implements strict FIFO batch cost accounting instead of flat average pricing.",
      "Uses Gemini Vision OCR to convert supplier paper receipts into stock entries while keeping business records on-device.",
      "Ships on Android with Flutter 3, Dart 3, and Drift ORM across 41 commits."
    ],
    stack: ["Flutter", "Dart", "SQLite / Drift", "Gemini Vision", "Android"],
    links: [
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/issa", primary: true }
    ]
  },
  {
    id: "studiel",
    title: "Studiel",
    shortCode: "ST",
    featured: false,
    category: "Web",
    year: "2026",
    badgeMeta: ["React + Tailwind v4 PWA", "33 Commits", "Offline Study"],
    tileSubtitle: "Active Recall Study PWA",
    role: "Creator & Developer",
    cover: "/assets/projects/studiel/icon.png",
    screenshots: [
      {
        src: "/assets/projects/studiel/home.png",
        caption: "Studiel flashcard study interface showing GED 104 deck, keyboard flip controls, and Quiz/Identify/Review modes."
      }
    ],
    ambientA: "#165c59",
    ambientB: "#0f1e22",
    swatch: "#17b8a6",
    summary: "Offline-ready Progressive Web App for flashcards, active recall drills, quizzes, and multi-subject exam review.",
    description: "Studiel provides students with a fast, browser-installable study environment built on React, TypeScript, Vite, Radix UI primitives, and Tailwind CSS v4 with keyboard shortcuts and offline PWA persistence.",
    highlights: [
      "Combines flashcard flipping (Spacebar / swipe), Quiz, Identify, and Review modes in an offline-capable PWA.",
      "Built with accessible Radix UI primitives, TypeScript, and Tailwind CSS v4 across 33 commits."
    ],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Radix UI", "PWA"],
    links: [
      { label: "View GitHub Repository", url: "https://github.com/manalogadiel/studiel", primary: true }
    ]
  },
  {
    id: "orch",
    title: "orch",
    shortCode: "OR",
    featured: false,
    category: "AI & Tools",
    year: "2026",
    badgeMeta: ["Node.js + CLI", "Multi-Model Workflow", "3 Seat Panes"],
    tileSubtitle: "Multi-Model Dev Workflow",
    role: "Creator",
    cover: "/assets/projects/orch/icon.png",
    screenshots: [
      {
        src: "/assets/projects/orch/arch.png",
        caption: "Role-separated 3-seat orchestration pipeline coordinating planning, failing-first tests, and adversarial code review."
      }
    ],
    ambientA: "#16546d",
    ambientB: "#101e2c",
    swatch: "#1ca3c7",
    summary: "One-command multi-model coding workflow coordinating planning, test-first verification, building, and live seat panes.",
    description: "orch lets a single /orch-on command configure any repository so three distinct AI models collaborate through strict role contracts: one leads planning and integration, one co-plans and builds features, and one writes failing tests first and runs adversarial reviews.",
    highlights: [
      "Enforces strict engineering guardrails: tests must fail before implementation, builders cannot alter test files, and models never review their own work.",
      "Streams live agent handoffs and edits into dedicated VS Code terminal seat panes via Node.js scripts.",
      "Supports combined web and mobile repositories with automatic stack detection."
    ],
    stack: ["Node.js", "CLI", "Git Worktrees", "VS Code Tasks", "Markdown"],
    links: [],
    accessNote: "Local developer toolkit (unpushed local workspace)"
  }
];

export const PROJECT_MAP = new Map<string, ProjectItem>(
  PROJECTS.map((p) => [p.id, p])
);

export const ACTIVITY_LOG: ActivityEntry[] = [
  {
    date: "Dec 8, 2026",
    projectId: "taptrack",
    title: "TapTrack: Cobalt Blue UI redesign & 48 commits",
    detail: "Expanded offline-first NFC/QR attendance tracker with multi-section cloud sync, Schediel week view, and Android home widget."
  },
  {
    date: "Dec 6, 2026",
    projectId: "noggin",
    title: "Noggin: 397 commits across PRs #1-#126",
    detail: "Shipped 9 species with 4 evolutions, 50-player Realtime Party Arena, bilingual EN/FIL voice loop, and Web Audio BGM."
  },
  {
    date: "Dec 5, 2026",
    projectId: "sockrates",
    title: "SOCKRATES: 2nd Place at Pandesal.DEV Wackathon",
    detail: "Awarded 2nd Place (Certificate PDEV-WCKTHN-2026-035) with 93.8% mAP@50 360-degree YOLOv8s + MobileSAM multi-sock pipeline."
  },
  {
    date: "Dec 2, 2026",
    projectId: "lola-gateway",
    title: "Lola Gateway: Final defense & live PWA launch",
    detail: "Delivered Kotlin Android SMS relay + React PWA (lola-gateway.web.app) with finalized Lola mascot branding and motion polish."
  },
  {
    date: "Nov 7, 2026",
    projectId: "clippass",
    title: "ClipPass: Stellar HTTP 402 payment demo shipped",
    detail: "Demonstrated per-use creator stock licensing with constrained 1 XLM spending caps on Stellar Testnet (62 commits)."
  },
  {
    date: "Oct 26, 2026",
    projectId: "ifbbc",
    title: "IFBBC: 76 commits on church web & announcements platform",
    detail: "Built React 19 + Vite 6 + Supabase platform with live Sunday service countdown and event poster management."
  },
  {
    date: "Oct 26, 2026",
    projectId: "gismo",
    title: "Gismo: Pure TypeScript game-core & PGlite DB tests",
    detail: "Completed 69 commits across spaced repetition, PPTX card import, and unlimited-lives policy tests."
  },
  {
    date: "Oct 22, 2026",
    projectId: "schediel",
    title: "Schediel: 8 themes + native home-screen widgets",
    detail: "Deployed optional HTTPS preview-first share links alongside offline Flutter timetable and widget sync (57 commits)."
  },
  {
    date: "Oct 10, 2026",
    projectId: "gupai",
    title: "GupAi: AppBuildersPH Local AI Hackathon entry",
    detail: "Built offline Tagalog/Taglish barbershop consultation assistant with LAN chair QR pairing and cached voice playback."
  },
  {
    date: "Oct 5, 2026",
    projectId: "stewardie",
    title: "Stewardie: Android APK release & demo video",
    detail: "Published AGPLv3 Flutter companion release (125 commits) for households and dormmates."
  }
];

export const STACK_GROUPS: StackGroup[] = [
  {
    group: "Mobile & Native",
    items: ["Flutter", "Dart", "Kotlin", "Jetpack Compose", "Android NFC", "iOS CoreNFC", "Expo", "React Native", "Capacitor"]
  },
  {
    group: "Web & Frontend",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Vite", "PWA", "Vanilla JS", "Three.js"]
  },
  {
    group: "Backend, Data & Cloud",
    items: ["Supabase", "Firebase", "FastAPI", "SQLite", "Room", "Cloudflare Workers", "Node.js", "PGlite", "Stellar Testnet"]
  },
  {
    group: "Vision, AI & Tooling",
    items: ["YOLOv8s", "MobileSAM", "OpenCV", "Groq", "Whisper", "Gemini TTS", "Gemini Vision", "Local AI", "Vitest"]
  }
];
