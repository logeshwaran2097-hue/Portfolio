// Centralized Portfolio Data Configuration for Logeshwaran G

const offlineHackathons = 6;
const onlineHackathons = 10;

export const PORTFOLIO_CONFIG = {
  achievements: {
    offlineHackathons,
    onlineHackathons,
    totalHackathons: offlineHackathons + onlineHackathons,
    leetcodeProblems: '100+',
    coreTechnologies: 44,
    entrepreneurialVentures: 2,
    teamName: 'AI Thinkers',
  },
  personal: {
    name: 'Logeshwaran G',
    monogram: 'LG',
    wordmark: 'LOGESHWARAN',
    primaryTitle: 'AI & Data Science Student | AI Developer | Backend Developer',
    secondaryRoles: [
      'Software Developer',
      'AI Application Developer',
      'Aspiring AI Engineer',
      'Founder of LB Digital Creations & AL Technologies',
    ],
    animatedRoleLabels: [
      'AI Developer',
      'Backend Developer',
      'Software Developer',
      'Problem Solver',
      'Founder — LBDC & AL',
    ],
    heroSubtitle: 'Building Intelligence. Engineering Solutions.',
    heroDescription:
      'AI & Data Science student passionate about developing intelligent software, scalable backend systems and meaningful digital experiences.',
    email: 'logeshwaran2097@gmail.com',
    phone: '+91 6381366088',
    phoneHref: 'tel:+916381366088',
    showPhone: true, // Set to false before deployment if you want to hide the public phone number
    languages: ['English', 'Tamil'],
    careerObjective:
      'Seeking opportunities to apply AI, Python, backend engineering and problem-solving skills through internships, hackathons and real-world software projects.',
    portraitWebp: 'public/media/Logeshwaran_G_FullBody.webp',
    portraitPng: 'public/media/fullbody_cutout.png',
    portraitPacked: 'public/media/fullbody_packed.png',
    resumePdf: 'public/resume/Logeshwaran_G_Premium_Resume.pdf',
    resumeFilename: 'Logeshwaran_G_Premium_Resume.pdf',
  },

  about: {
    heading: 'Beyond the Code',
    paragraphs: [
      'I am Logeshwaran G, an Artificial Intelligence and Data Science student focused on building real-world software solutions.',
      'I have hands-on experience in Python, backend APIs, RAG and LLM applications, Natural Language Processing, databases and web development.',
      'Through academic projects, hackathons and collaborative development, I continuously explore how artificial intelligence can solve practical challenges.',
      'I am the founder of LB Digital Creations and AL Technologies. At LB Digital Creations, I create event-focused websites and interactive digital experiences; AL Technologies focuses on software development, AI and automation, and education & career.',
      'My current focus is developing deeper expertise in AI engineering, backend systems and problem solving.',
    ],
    stats: [
      { value: '100+', label: 'LeetCode Problems', numeric: 100, suffix: '+' },
      { value: '4', label: 'Featured Projects', numeric: 4, suffix: '' },
      { value: '44', label: 'Technologies & Tools', numeric: 44, suffix: '' },
      { value: '2', label: 'Entrepreneurial Ventures', numeric: 2, suffix: '' },
    ],
  },

  technologies: [
    // Programming (4)
    {
      name: 'Python',
      category: 'Programming',
      code: 'PY',
      description: 'Primary language for AI engineering, RAG pipelines, NLP workflows, and backend APIs.',
    },
    {
      name: 'C',
      category: 'Programming',
      code: 'C',
      description: 'Foundational systems programming, memory concepts, and algorithmic problem solving.',
    },
    {
      name: 'Java',
      category: 'Programming',
      code: 'JV',
      description: 'Object-oriented programming, data structures, and structured application logic.',
    },
    {
      name: 'SQL',
      category: 'Programming',
      code: 'SQL',
      description: 'Relational querying, joins, schema modeling, and data integrity management.',
    },
    // Backend development (2)
    {
      name: 'FastAPI',
      category: 'Backend Development',
      code: 'FA',
      description: 'High-performance asynchronous Python APIs for AI services and multi-agent backends.',
    },
    {
      name: 'Flask',
      category: 'Backend Development',
      code: 'FL',
      description: 'Lightweight Python web services, authentication flows, and database-backed portals.',
    },
    // Frontend development (2)
    {
      name: 'React.js',
      category: 'Frontend Development',
      code: 'RE',
      description: 'Component-driven interactive web interfaces and dynamic state management.',
    },
    {
      name: 'Tailwind CSS',
      category: 'Frontend Development',
      code: 'TW',
      description: 'Utility-first styling for responsive, modern, and high-contrast user interfaces.',
    },
    // Artificial intelligence (4)
    {
      name: 'Retrieval-Augmented Generation (RAG)',
      category: 'Artificial Intelligence',
      code: 'RAG',
      description: 'Document retrieval pipelines grounding LLM responses in verified knowledge bases.',
    },
    {
      name: 'Natural Language Processing (NLP)',
      category: 'Artificial Intelligence',
      code: 'NLP',
      description: 'Text classification, emotion detection, priority prediction, and multilingual AI.',
    },
    {
      name: 'Large Language Model Applications',
      category: 'Artificial Intelligence',
      code: 'LLM',
      description: 'Prompt-driven AI assistants, mentoring workflows, and intelligent automation.',
    },
    {
      name: 'Multi-Agent AI',
      category: 'Artificial Intelligence',
      code: 'AGT',
      description: 'Coordinated agentic workflows for autonomous reasoning and dispute resolution.',
    },
    // Databases and caching (2)
    {
      name: 'PostgreSQL',
      category: 'Databases & Caching',
      code: 'PG',
      description: 'Reliable relational persistence for examination, academic, and case-management systems.',
    },
    {
      name: 'Redis',
      category: 'Databases & Caching',
      code: 'RD',
      description: 'In-memory caching and fast key-value data structures for responsive backends.',
    },
    // Developer tools and deployment (3)
    {
      name: 'Git/GitHub',
      category: 'Developer Tools & Deployment',
      code: 'GIT',
      description: 'Version control, repository management, and collaborative team workflows.',
    },
    {
      name: 'Docker',
      category: 'Developer Tools & Deployment',
      code: 'DCK',
      description: 'Containerized environments for consistent development and deployment.',
    },
    {
      name: 'Vercel',
      category: 'Developer Tools & Deployment',
      code: 'VCL',
      description: 'Fast static and full-stack web deployment with preview workflows.',
    },
    // Mobile, infrastructure and integration tools used in project workflows.
    { name: "Flutter / Dart", category: "Mobile development", code: "FD", description: "Build native Android customer and admin experiences using Flutter and Dart." },
    { name: "REST APIs", category: "Backend development", code: "API", description: "Design and integrate authenticated HTTP APIs for orders, tracking and app workflows." },
    { name: "Firebase", category: "Identity & backend", code: "FB", description: "Firebase identity, authentication and cloud integrations for customer applications." },
    { name: "Supabase", category: "Backend & storage", code: "SB", description: "PostgreSQL-backed APIs, database and private object storage in app projects." },
    { name: "Resend", category: "Transactional email", code: "RS", description: "Email OTP and transactional notifications in application workflows." },
    { name: "DNS / SSL", category: "Web infrastructure", code: "DNS", description: "Configure domain records, HTTPS certificates and secure web deployment." },
    { name: "Hostinger", category: "Domains & hosting", code: "H", description: "Domain and website hosting configuration for web projects." },
    { name: "Neon", category: "Managed databases", code: "N", description: "Managed PostgreSQL hosting and branch-based database workflows." },
    { name: "Razorpay", category: "Payment integration", code: "RP", description: "Order-based checkout, signature verification and webhook processing in LBDC." },
    { name: "PayU", category: "Payment sandbox", code: "PU", description: "Explored PayU sandbox web checkout and payment signature testing." },
    { name: "Render", category: "Backend hosting", code: "RN", description: "Deploy and operate application backends using managed web services." },
    { name: "GitHub Actions", category: "CI / CD", code: "CI", description: "Automated tests, application builds and release workflows." },
    { name: "GoDaddy", category: "Domains & DNS", code: "GD", description: "Domain registration and DNS configuration for business websites." },
    // Verified web foundations and One-Click project stack.
    { name: "HTML5", category: "Web foundations", code: "HTML", description: "Structured, semantic and accessible web page markup." },
    { name: "CSS3", category: "Web foundations", code: "CSS", description: "Responsive layouts, visual systems, transitions and motion." },
    { name: "JavaScript (ES6+)", category: "Programming", code: "JS", description: "Modern modules and interactive browser application logic." },
    { name: "WebGL / GLSL", category: "Web graphics", code: "GL", description: "GPU-rendered browser scenes and programmable shader effects." },
    { name: "Node.js", category: "Backend runtime", code: "JS", description: "Server-side JavaScript and API runtime in One-Click Security Scanner." },
    { name: "Express", category: "Backend framework", code: "EX", description: "HTTP routes and middleware in One-Click Security Scanner." },
    { name: "Vite", category: "Build tooling", code: "V", description: "Frontend development and production builds in project repositories." },
    { name: "Prisma ORM", category: "Data access", code: "PR", description: "Schema-driven PostgreSQL access and migrations in One-Click Security Scanner." },
    // Verified project tools and explicitly labelled foundational study.
    { name: "TypeScript", category: "Programming", code: "TS", description: "Typed JavaScript used in the QB-Studio team project." },
    { name: "Three.js", category: "Web graphics", code: "3D", description: "Interactive 3D scenes and rendering in the portfolio." },
    { name: "C++ Foundations", category: "Foundational study", code: "C++", description: "School-level programming foundations; currently refreshing the language." },
    { name: "SQLite", category: "Databases", code: "SQ", description: "Local relational databases in academic web applications." },
    { name: "SQLAlchemy", category: "Data access", code: "SA", description: "Python ORM models and data access in academic web applications." },
    { name: "MySQL Foundations", category: "Foundational study", code: "MY", description: "School and college database study: DDL, DML, DQL, DCL and TCL concepts; no production deployment claim." },
  ],

  journey: [
    {
      year: '2025',
      key: 'Beginning My Engineering Journey',
      status: 'Completed / Active',
      lines: ['Started B.Tech AI & DS', 'V.S.B. Engineering College'],
      description:
        'Started B.Tech in Artificial Intelligence and Data Science at V.S.B. Engineering College, Karur.',
    },
    {
      year: 'Phase 02',
      key: 'Programming Foundations',
      status: 'Academic Development',
      lines: ['Python, C, Java, SQL', 'DSA & Problem Solving'],
      description:
        'Developing skills in Python, C, Java, SQL, data structures and problem solving.',
    },
    {
      year: 'Phase 03',
      key: 'Building Real Software',
      status: 'Project Development',
      lines: ['Backend & Databases', 'AI-Assisted Platforms'],
      description:
        'Exploring backend development, database integration, authentication, web applications and AI-assisted learning platforms.',
    },
    {
      year: 'Phase 04',
      key: 'Team AI Thinkers',
      status: 'My Team · Hackathon',
      lines: ['github.com/aithinkers2529', 'AI & Agentic AI'],
      description:
        'Collaborating with Team AI Thinkers (github.com/aithinkers2529) in national-level hackathon activities involving AI, Agentic AI, prototype development and technical presentations.',
    },
    {
      year: 'Phase 05',
      key: 'Startup · LB Digital Creations',
      status: 'My Startup · Founder',
      lines: ['lbdigitalcreations.in', 'Event Websites & Invites'],
      description:
        'Founder and operator of LB Digital Creations, my startup building event websites, animated invitations and personalized digital experiences.',
    },
    {
      year: '2029 Goal',
      key: 'Future AI Engineer',
      status: 'Future Goal',
      lines: ['Expected Graduation', 'AI & Backend Systems'],
      description:
        'Expected B.Tech graduation and continued development toward AI engineering, backend development and real-world software solutions.',
    },
  ],

  education: {
    degree: 'Bachelor of Technology — Artificial Intelligence & Data Science',
    institution: 'V.S.B. Engineering College, Karur',
    duration: '2025–2029',
    affiliation: 'Anna University, Chennai',
    status: 'Currently Pursuing',
    milestones: [
      { period: '2025', title: 'Admission & Core Foundations', detail: 'Enrolled in B.Tech AI & DS; programming in C, Python, and computing fundamentals.' },
      { period: '2025–2026', title: 'Data Structures, Databases & Web', detail: 'Java, SQL, PostgreSQL, Flask/FastAPI APIs, React.js, and 100+ LeetCode problems.' },
      { period: '2026–Present', title: 'AI Engineering & Multi-Agent Systems', detail: 'Hands-on prototypes in RAG, NLP, LLM applications, and national hackathon teamwork.' },
      { period: '2029 (Expected)', title: 'B.Tech Graduation Goal', detail: 'Transitioning into full-time AI Engineering & Backend Software Development.' },
    ],
  },

  projects: [
    {
      id: 'quantum-mentor',
      poster: 'public/projects/quantummentor.webp',
      animId: 'p03_build',
      number: '01',
      title: 'QuantumMentor',
      category: 'AI-Powered Education',
      filterGroup: 'Education',
      secondaryFilter: 'Artificial Intelligence',
      status: 'Prototype',
      tech: ['Python', 'AI / LLM', 'Interactive Learning', 'Quantum Simulation'],
      description:
        'An AI-assisted quantum learning platform designed to provide interactive educational experiences for students and instructors.',
      features: [
        'Student and instructor roles',
        'Learning modules',
        'Interactive quizzes',
        'Educational games',
        'Quantum circuit simulation',
        'AI mentor',
        'Progress tracking',
        'Certificates',
      ],
      previewLabel: 'Illustrative Interface Preview — QuantumMentor Learning Studio',
      previewMetrics: ['Student & Instructor Roles', 'Circuit Simulator + AI Mentor', 'Quiz Gate & Certificates'],
    },
    {
      id: 'online-exam-system',
      poster: 'public/projects/examination-system.webp',
      animId: 'p01_timeless',
      number: '02',
      title: 'Online Examination System',
      category: 'Full-Stack Web Application',
      filterGroup: 'Web Development',
      secondaryFilter: 'Web Development',
      status: 'Academic Build',
      tech: ['Python', 'Flask', 'PostgreSQL'],
      description:
        'A software platform for managing online examinations, student accounts, examination administration and automated results.',
      features: [
        'Student and administrator modules',
        'Authentication',
        'OTP workflow',
        'Timed examinations',
        'Automated evaluation',
        'Result management',
      ],
      previewLabel: 'Illustrative Interface Preview — Examination & OTP Portal',
      previewMetrics: ['Flask + PostgreSQL', 'OTP Auth & Timed Exams', 'Automated Result Engine'],
    },
    {
      id: 'cx-intelligence',
      poster: 'public/projects/cx-intelligence.webp',
      animId: 'p04_driven',
      number: '03',
      title: 'CX Intelligence & Autonomous Dispute Resolution',
      category: 'Artificial Intelligence and Agentic AI',
      filterGroup: 'Artificial Intelligence',
      secondaryFilter: 'Artificial Intelligence',
      status: 'Platform Concept / Prototype',
      tech: ['Python', 'FastAPI', 'NLP', 'RAG', 'Multi-Agent AI'],
      description:
        'An AI platform concept designed to improve customer complaint understanding and support intelligent dispute resolution.',
      features: [
        'Complaint classification',
        'Emotion detection',
        'Priority prediction',
        'Knowledge retrieval',
        'Multi-agent workflows',
      ],
      previewLabel: 'Illustrative Interface Preview — Agentic Triage Concept',
      previewMetrics: ['Emotion & Priority NLP', 'RAG Policy Retrieval', 'FastAPI Multi-Agent Flow'],
    },
    {
      id: 'ai-robo-twin',
      poster: 'public/projects/ai-robo-twin.webp',
      animId: 'p11_cleaner',
      number: '04',
      title: 'AI Robo Twin',
      category: 'Digital Twin and Artificial Intelligence',
      filterGroup: 'Digital Twin',
      secondaryFilter: 'Artificial Intelligence',
      status: 'Concept',
      tech: ['Artificial Intelligence', 'Digital Twin', 'Anomaly Detection', 'Predictive Maintenance'],
      description:
        'A digital-twin concept for intelligent robot monitoring, anomaly detection and predictive maintenance.',
      features: [
        'Robot performance monitoring',
        'Anomaly detection',
        'Predictive maintenance',
        'Intelligent monitoring',
        'Digital twin visualization',
      ],
      previewLabel: 'Illustrative Interface Preview — Digital Twin Telemetry Concept',
      previewMetrics: ['Telemetry Monitoring', 'Anomaly Detection', 'Predictive Maintenance'],
    },
  ],

  experiences: [
    {
      title: 'AI Thinkers — National-Level Hackathon',
      tag: 'My Team · Hackathon',
      teamUrl: 'https://github.com/aithinkers2529',
      points: [
        'AI and Agentic AI problem solving',
        'Prototype development',
        'Technical presentation',
        'Team-based innovation',
      ],
    },
    {
      title: 'Collaborative Development',
      tag: 'Team Engineering',
      points: [
        'Frontend and backend development',
        'AI integration',
        'Database integration',
        'Deployment planning',
      ],
    },
    {
      title: 'Git and GitHub',
      tag: 'Version Control',
      points: [
        'Repository management',
        'Version control',
        'Collaborative development workflows',
      ],
    },
    {
      title: 'AI-Assisted Development',
      tag: 'Modern Workflow',
      points: [
        'Antigravity IDE',
        'Rapid prototyping',
        'AI-assisted software implementation',
      ],
    },
  ],

  entrepreneurship: {
    heading: 'Building Beyond Boundaries',
    brand: 'LB Digital Creations',
    tagline: 'Turning Moments into Digital Memories.',
    role: 'Founder / Operator — Logeshwaran G',
    website: 'https://lbdigitalcreations.in',
    officialSocials: [{"name":"Instagram","url":"https://www.instagram.com/lb_digital_creations"},{"name":"WhatsApp Channel","url":"https://whatsapp.com/channel/0029Vb7jTKl9sBIAWhoh383E"}],
    description:
      'LB Digital Creations focuses on building event-based websites, interactive invitations and personalized digital experiences.',
    services: [
      'Event Websites',
      'Animated Digital Invitations',
      'Personalized Website Design',
      'Interactive Digital Experiences',
      'WhatsApp Invitation Links',
      'QR-Based Access',
      '3D Design (Available)',
      'Motion Graphics (Available)',
      'Motion Transformation (Available)',
    ],
  },

  technologyVenture: {
    brand: 'AL Technologies',
    tagline: 'Beyond Innovation. Towards Excellence.',
    role: 'Founder — Logeshwaran G',
    websitePreview: 'https://altechnologies.online/',
    officialSocials: [{"name":"Instagram","url":"https://www.instagram.com/al_technologies27/"},{"name":"WhatsApp Channel","url":"https://whatsapp.com/channel/0029VbDxieF9WtC06KDDQl3U"}],
    services: ['Software Development', 'AI & Automation', 'Education & Career'],
  },

  problemSolving: {
    heading: 'Engineering the Way I Think',
    count: 100,
    display: '100+ LeetCode Problems',
    description:
      'Practicing Data Structures and Algorithms, logical thinking and application-oriented programming.',
    url: 'https://leetcode.com/u/Lonely_Boy/',
  },

  socials: [
    {
      name: 'GitHub',
      handle: 'github.com/logeshwaran2097-hue',
      url: 'https://github.com/logeshwaran2097-hue',
    },
    {
      name: 'LinkedIn',
      handle: 'linkedin.com/in/logeshwaran-g-15bb0538b',
      url: 'https://linkedin.com/in/logeshwaran-g-15bb0538b',
    },
    {
      name: 'LeetCode',
      handle: 'leetcode.com/u/Lonely_Boy/',
      url: 'https://leetcode.com/u/Lonely_Boy/',
    },
    {
      name: 'Talentely',
      handle: 'lms.talentely.com/in/dc4f0c4a...',
      url: 'https://lms.talentely.com/in/dc4f0c4a-cdee-426b-ad99-e6f5b0265572',
    },
    {
      name: 'Team AI Thinkers',
      handle: 'github.com/aithinkers2529',
      url: 'https://github.com/aithinkers2529',
    },
    {
      name: 'LB Digital Creations (Startup)',
      handle: 'lbdigitalcreations.in',
      url: 'https://lbdigitalcreations.in',
    },
    {
      name: 'AL Technologies',
      handle: 'AL Technologies',
      url: 'https://altechnologies.online/',
    },
  ],
};
