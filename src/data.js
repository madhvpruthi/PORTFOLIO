// All site content lives here. Edit this file to change what the page says.

export const profile = {
  name: "Madhav Pruthi",
  short: "Madhav",
  
  email: "madhavpruthi@icloud.com",
  resume: "https://drive.google.com/file/d/15yoU2mdF39GctagLY-OgjVzUDK2EqLpF/view?usp=sharing",
  github: "https://github.com/madhvpruthi",
  linkedin: "https://linkedin.com/in/madhavpruthi",
  instagram: "https://www.instagram.com/madhavvpruthi",
};

// About → the "crew record" rows
export const record = [
  { key: "Name", val: "Madhav Pruthi" },
  { key: "Role", val: "Software & Android Developer" },
  { key: "Focus", val: "Native Android, full-stack web, scalable systems" },
  { key: "Based in", val: "India (IST)" },
  { key: "Email", val: "madhavpruthi@icloud.com", href: "mailto:madhavpruthi@icloud.com" },
  { key: "Resume", val: "View CV", href: profile.resume },
];

/* Projects → planets.
   `world` describes the procedural surface painted onto each 3D planet:
   base = latitude gradient (pole → equator → pole), mottle = soft blotches,
   bands/storm = gas-giant features, craters = rocky worlds, ring/moon optional. */
export const projects = [
  {
    id: "veyro",
    tech: ["Next.js", "FastAPI", "Redis", "AWS"],
    name: "Veyro",
    desc: "Ultra-low latency video conferencing: Jitsi Meet, async FastAPI microservices, Redis + Firestore, Dockerised on AWS.",
    href: "https://veyro-three.vercel.app/",
    cta: "View app",
    size: 168,
    glow: "rgba(139,92,246,.45)",
    fallback: "#5b3fd1",
    world: {
      base: ["#b7a6ff", "#7c5cff", "#4b2fc4", "#2c1a80", "#8f78ff"],
      mottleColors: ["rgba(90,200,255,0.45)", "rgba(30,10,90,0.5)", "rgba(230,220,255,0.35)"],
      mottle: 24, craters: 0, rim: "rgba(255,255,255,0.5)",
      bands: { count: 22, colors: ["rgba(220,210,255,0.4)", "rgba(40,20,120,0.45)"] },
      storm: { x: 0.4, y: 0.44, r: 100, hot: "rgba(220,245,255,0.95)", cool: "rgba(90,180,255,0.6)" },
      tilt: 0.2, ring: "#a5b4fc",
    },
  },
  {
    id: "dukaan",
    tech: ["Kotlin", "Room", "Coroutines", "Firebase"],
    name: "Dukaan",
    desc: "Offline-first Android POS & inventory. Kotlin, Room DB, Coroutines, ZXing barcode scanning and Firestore sync.",
    href: "https://github.com/madhvpruthi/Dukaan/releases/tag/v1.0",
    cta: "Release",
    size: 146,
    glow: "rgba(245,158,11,.45)",
    fallback: "#c27a12",
    world: {
      base: ["#f6d79a", "#e3a64a", "#b86f1c", "#7a4410", "#d99a45"],
      mottleColors: ["rgba(34,197,94,0.4)", "rgba(90,40,10,0.5)", "rgba(255,240,210,0.4)"],
      mottle: 26, craters: 26, rim: "rgba(255,240,215,0.8)", tilt: -0.18,
      moon: { color: "#22c55e", size: 0.2, dist: 1.8 },
    },
  },
  {
    id: "grahak",
    name: "Grahak",
    tech: ["Kotlin", "JetPack", "Cloudinary", "Firestore", "Maps"],
    desc: "Consumer & plumber services marketplace: order materials, book on-demand plumbers and get it all delivered to your door.",
    href: "https://github.com/madhvpruthi/grahak/releases/latest",
    cta: "Release",
    size: 152,
    glow: "rgba(56,189,248,.45)",
    fallback: "#0e6aa8",
    world: {
      base: ["#bfe9ff", "#38a8e8", "#0e6aa8", "#083e6b", "#4cb6ef"],
      mottleColors: ["rgba(251,146,60,0.5)", "rgba(230,250,255,0.45)", "rgba(5,30,60,0.5)"],
      mottle: 26, craters: 0, rim: "rgba(255,255,255,0.5)",
      bands: { count: 20, colors: ["rgba(225,245,255,0.42)", "rgba(8,50,90,0.4)"] },
      storm: { x: 0.62, y: 0.4, r: 95, hot: "rgba(255,240,225,0.95)", cool: "rgba(251,146,60,0.65)" },
      caps: "rgba(250,253,255,0.85)", tilt: -0.14,
      moon: { color: "#fb923c", size: 0.19, dist: 1.8 },
    },
  },
  {
    id: "nudge",
    tech: ["Kotlin", "Compose", "Android SDK"],
    name: "Nudge",
    desc: "A quiet guide for daily life: intelligent reminders and motivational nudges, built with Kotlin and Jetpack Compose.",
    href: "https://github.com/madhvpruthi/NUDGE",
    cta: "View code",
    size: 156,
    glow: "rgba(45,212,191,.45)",
    fallback: "#14907f",
    world: {
      base: ["#e6fbf6", "#9fe6d6", "#1fae96", "#127565", "#7fd8c6"],
      mottleColors: ["rgba(56,130,246,0.4)", "rgba(250,255,252,0.5)", "rgba(10,60,50,0.45)"],
      mottle: 18, craters: 3, rim: "rgba(255,255,250,0.7)",
      bands: { count: 18, colors: ["rgba(250,255,252,0.38)", "rgba(20,110,100,0.35)"] },
      tilt: 0.12, ring: "#99f6e4",
    },
  },
  {
    id: "roov",
    tech: ["React", "Node", "MongoDB", "Cloudinary"],
    name: "ROOV",
    desc: "A visual, effortless home search. React, Node, Express and MongoDB with Cloudinary multi-image uploads and admin tools.",
    href: "https://roov.netlify.app",
    cta: "View app",
    size: 136,
    glow: "rgba(234,88,12,.45)",
    fallback: "#b4471a",
    world: {
      base: ["#f1d2b6", "#d98a5c", "#b2512b", "#7d3117", "#cf7a4c"],
      mottleColors: ["rgba(255,230,200,0.45)", "rgba(80,25,10,0.55)", "rgba(240,120,70,0.45)"],
      mottle: 26, craters: 30, rim: "rgba(255,236,220,0.8)",
      caps: "rgba(255,252,248,0.9)", tilt: 0.22,
      moon: { color: "#e5e7eb", size: 0.18, dist: 1.85 },
    },
  },
  {
    id: "expense",
    tech: ["Java", "Swing", "OOP"],
    name: "Expense Tracker",
    desc: "A no-distraction Java Swing desktop app that brings clarity to personal finances with categorised transactions.",
    href: "https://github.com/madhvpruthi/java_exepense_tracker",
    cta: "View code",
    size: 140,
    glow: "rgba(34,197,94,.4)",
    fallback: "#1c7a43",
    world: {
      base: ["#a7e3b8", "#4caf6e", "#22803f", "#13512a", "#5fbf7f"],
      mottleColors: ["rgba(10,40,20,0.6)", "rgba(200,240,210,0.35)", "rgba(250,204,21,0.35)"],
      mottle: 26, craters: 22, rim: "rgba(220,255,230,0.6)", tilt: -0.3,
    },
  },
  {
    id: "chatbot",
    tech: ["Python", "NLP", "APIs"],
    name: "AI Travel Chatbot",
    desc: "Track travel expenses as naturally as you speak: NLP parsing, automatic categorisation and personal spending insights.",
    href: "https://github.com/madhvpruthi/Ai-Travel-Chatbot",
    cta: "View code",
    size: 150,
    glow: "rgba(217,70,239,.45)",
    fallback: "#9d2bb5",
    world: {
      base: ["#f0b6ff", "#c35ce0", "#8e1fae", "#5c0f74", "#b84ad6"],
      mottleColors: ["rgba(34,211,238,0.45)", "rgba(250,230,255,0.35)", "rgba(40,5,50,0.5)"],
      mottle: 22, craters: 4, rim: "rgba(255,230,255,0.6)",
      bands: { count: 18, colors: ["rgba(255,225,255,0.4)", "rgba(70,10,90,0.4)"] },
      storm: { x: 0.32, y: 0.5, r: 110, hot: "rgba(220,255,255,0.9)", cool: "rgba(34,211,238,0.7)" },
      tilt: 0.3,
      moon: { color: "#67e8f9", size: 0.18, dist: 1.85 },
    },
  },
  {
    id: "rtos",
    tech: ["JavaScript", "Google Fit", "Scheduling"],
    name: "Real-Time OS Simulator",
    desc: "A lightweight real-time OS for wearables: efficient scheduling, memory handling and live health data from Google Fit.",
    href: "https://github.com/JATIN-JAY/RealTimeOsForWearableDevices",
    cta: "View code",
    size: 132,
    glow: "rgba(239,68,68,.5)",
    fallback: "#7a1414",
    world: {
      base: ["#c24a3a", "#8f1f1a", "#641010", "#3d0808", "#a2302a"],
      mottleColors: ["rgba(15,3,3,0.6)", "rgba(255,140,60,0.45)", "rgba(255,240,230,0.2)"],
      mottle: 24, craters: 26, rim: "rgba(255,200,170,0.6)", tilt: -0.2, ring: "#fecaca",
    },
  },
];

// Certificates → the "Deep Space Network" downlink panel
export const certificates = [
  {
    name: "Kotlin",
    issuer: "Meta",
    desc: "Kotlin programming by Meta: Android-compatible OOP paradigms, coding structures and mobile syntax.",
    href: "https://coursera.org/share/8fd20cc254e9a20406ff874d8876d552",
    sig: 100,
  },
  {
    name: "Problem Solving",
    issuer: "HackerRank",
    desc: "Algorithms, data structures and optimised computational reasoning, verified by HackerRank.",
    href: "https://www.hackerrank.com/certificates/df908156a4e3",
    sig: 86,
  },
  {
    name: "Deep Learning",
    issuer: "NPTEL",
    desc: "Neural networks, optimisation algorithms and advanced ML architectures.",
    href: "https://archive.nptel.ac.in/content/noc/NOC25/SEM1/Ecertificates/106/noc25-ee16/Course/NPTEL25EE16S64750095404511245.pdf",
    sig: 72,
  },
  {
    name: "Java Maestro: Developing GUI",
    issuer: "LPU",
    desc: "Modern Java GUI development with object-oriented design and interactive application building.",
    href: "https://files.lpu.in/umsweb/skilldevcourse/SkillDevelopmentCertificates/12314273_834_20_08_2025.pdf",
    sig: 64,
  },
  {
    name: "Master Gen AI",
    issuer: "Infosys",
    desc: "Generative AI, natural language processing and large language models.",
    href: "https://udemy-certificate.s3.amazonaws.com/pdf/UC-5a03cc23-20f7-447d-a53e-c6d1b71cec68.pdf",
    sig: 92,
  },
];

/* Journey → the five named stars in the swipeable constellations.
   A fresher's timeline of real milestones rather than job titles.
   Exactly five entries; when you land an internship, swap one out. */
export const experience = [
  { org: "Client Projects", role: "Built Grahak, a customer & plumber services app", when: "Delivered" },
  { org: "Shipped Android apps", role: "Dukaan v1.0 · Grahak v2.2.0", when: "Releases" },
  { org: "Live on the web", role: "Veyro on Vercel · ROOV on Netlify", when: "Deployed" },
  { org: "Certified", role: "Meta · NPTEL · HackerRank · Infosys", when: "5 certificates" },
  { org: "Open to work", role: "Android & software engineering roles", when: "Now" },
];

// Skills → the draggable 3D tag sphere. weight 1–3 sets the font size.
export const skillCategories = [
  { id: "languages", label: "Languages", color: "#8fcaff" },
  { id: "mobile", label: "Android & Mobile", color: "#b39dff" },
  { id: "web", label: "Web, Cloud & Data", color: "#ffc98f" },
  { id: "testing", label: "Testing & Tools", color: "#6ee7d5" },
];

export const skills = [
  ["Kotlin", "languages", 3], ["Java", "languages", 3], ["JavaScript", "languages", 2],
  ["C++", "languages", 2], ["C", "languages", 1], ["Python", "languages", 2], ["SQL", "languages", 1],

  ["Android SDK", "mobile", 3], ["App Development", "mobile", 3], ["Jetpack Compose", "mobile", 2],
  ["Room DB", "mobile", 2], ["Coroutines", "mobile", 2], ["Firebase", "mobile", 2],
  ["ZXing", "mobile", 1], ["Java Swing", "mobile", 1],

  ["React", "web", 3], ["Node.js", "web", 3], ["REST API", "web", 3], ["Next.js", "web", 2],
  ["Express.js", "web", 2], ["FastAPI", "web", 2], ["MongoDB", "web", 2], ["MySQL", "web", 2],
  ["Docker", "web", 2], ["AWS", "web", 1], ["Redis", "web", 1], ["Tailwind CSS", "web", 1],
  ["Cloudinary", "web", 1], ["Multer", "web", 1], ["API Integration", "web", 1],

  ["Git / GitHub", "testing", 3], ["Selenium", "testing", 2], ["Appium", "testing", 2],
  ["Postman", "testing", 2], ["Apache JMeter", "testing", 1],
].map(([name, cat, weight]) => ({ name, cat, weight }));
