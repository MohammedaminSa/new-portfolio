export type ProjectCategory = 'Web' | 'Mobile' | 'Backend';
export type ProjectStatus = 'In Development' | 'Completed' | 'Project';

export interface LedgerItem {
  label: string;
  value: string;
}

export interface Profile {
  name: string;
  shortMark: string;
  role: string;
  headline: string;
  location: string;
  university: string;
  degree: string;
  email: string;
  github: string;
  githubHandle: string;
  linkedin: string;
  linkedinHandle: string;
  heroBio: string;
  aboutParagraphs: string[];
  overviewLedger: LedgerItem[];
  updatedAt?: string;
}

export interface Project {
  id: string;
  index: string;
  slug?: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  categoryLabel: string;
  status: ProjectStatus;
  featured?: boolean;
  summary: string;
  problem: string;
  solution: string;
  architectureNotes: string[];
  /** Confirmed technologies used in the project. Add more here as needed. */
  stack: string[];
  /** Concise functional domain tags displayed when stack details are not yet listed. */
  focusAreas: string[];
  /** Optional links — populate these when public repositories or live deployments are available. */
  repoUrl?: string;
  liveUrl?: string;
  sortOrder?: number;
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  description: string;
  items: string[];
  sortOrder?: number;
}

export interface Principle {
  id: string;
  index: string;
  title: string;
  description: string;
  sortOrder?: number;
}

export interface PortfolioSnapshot {
  profile: Profile;
  projects: Project[];
  skillGroups: SkillGroup[];
  principles: Principle[];
}

export const PROFILE: Profile = {
  name: 'Mohammedamin Sadik',
  shortMark: 'MS',
  role: 'Software Engineer',
  headline: 'Full-stack web systems, mobile apps, and AI-enabled software.',
  location: 'Ethiopia',
  university: 'Haramaya University',
  degree: 'Software Engineering',
  email: 'mhmmdmnsdk@gmail.com',
  github: 'https://github.com/MohammedaminSa',
  githubHandle: 'MohammedaminSa',
  linkedin: 'https://www.linkedin.com/in/mohammedamin-sadik/',
  linkedinHandle: 'mohammedamin-sadik',
  heroBio:
    'Software Engineering student and developer building reliable web and mobile products end to end—from database schemas and REST APIs to responsive interfaces and applied machine learning features.',
  aboutParagraphs: [
    'I am a Software Engineering student at Haramaya University and a developer focused on full-stack web and mobile application development. I work across the stack—designing relational and document data models, building structured REST APIs, and delivering responsive interfaces for both web and mobile.',
    'Beyond core application engineering, I am actively deepening my work in Machine Learning and Artificial Intelligence. I am particularly interested in how predictive models and intelligent workflows can be integrated cleanly into practical software products rather than treated as isolated demos.',
    'My goal is to design, build, and deploy complete software systems that solve real operational problems—with clear architecture, maintainable codebases, and thoughtful user experience.'
  ],
  overviewLedger: [
    { label: 'Focus', value: 'Full-Stack Web & Mobile' },
    { label: 'Core Stack', value: 'React · Node.js · Go · Django · Flutter' },
    { label: 'Data Layer', value: 'PostgreSQL · MySQL · MongoDB · Supabase' },
    { label: 'Education', value: 'Software Engineering, Haramaya Univ.' }
  ]
};

export const PROJECTS: Project[] = [
  {
    id: 'buildflow',
    slug: 'buildflow',
    index: '01',
    title: 'BuildFlow',
    subtitle: 'Construction Management Platform',
    category: 'Web',
    categoryLabel: 'Graduation Project · Web Platform',
    status: 'In Development',
    featured: true,
    summary:
      'A web-based construction project and resource management platform designed to help construction companies coordinate projects, employees, materials, and daily operations from one system.',
    problem:
      'Construction workflows span multiple moving parts—active sites, workforce assignments, material inventories, and operational schedules. Fragmented tracking makes it difficult for teams to maintain visibility across projects and resources.',
    solution:
      'BuildFlow centralizes project coordination, employee management, material tracking, and operational workflows into a single structured web platform engineered as my Software Engineering graduation project.',
    architectureNotes: [
      'Modular domain boundaries separating project planning, workforce records, material inventory, and operational reporting.',
      'Designed around clear data relationships to keep multi-project resource allocation consistent and traceable.',
      'Built iteratively with maintainability, role clarity, and real-world construction workflows as primary constraints.'
    ],
    stack: [],
    focusAreas: ['Project Coordination', 'Resource Tracking', 'Workforce Management', 'Operations Platform']
  },
  {
    id: 'gcse-ace',
    slug: 'gcse-ace',
    index: '02',
    title: 'GCSE Ace',
    subtitle: 'Educational Mobile Application',
    category: 'Mobile',
    categoryLabel: 'Mobile · AI Integration',
    status: 'Project',
    summary:
      'A mobile learning application built to help General Secondary Education students prepare for exams using structured learning materials, past examination papers, and AI-powered question explanations.',
    problem:
      'Students preparing for national secondary examinations often lack a single accessible mobile workspace that combines organized study content, past papers, and immediate explanations when they get stuck.',
    solution:
      'GCSE Ace delivers study materials and past examination papers inside a responsive Flutter application, paired with AI-powered explanations to help students understand concepts behind each question.',
    architectureNotes: [
      'Flutter and Dart mobile client structured with Riverpod for predictable, testable state management.',
      'Supabase backend integration for centralized storage of learning resources and examination content.',
      'Integrated AI explanation workflow focused on turning exam practice into active conceptual review.'
    ],
    stack: ['Flutter', 'Dart', 'Riverpod', 'Supabase'],
    focusAreas: ['EdTech', 'Exam Preparation', 'AI Explanations']
  },
  {
    id: 'findit',
    slug: 'findit',
    index: '03',
    title: 'FindIt',
    subtitle: 'Backend-Driven Software Application',
    category: 'Backend',
    categoryLabel: 'Backend · REST API',
    status: 'Project',
    summary:
      'A software application emphasizing clean, structured backend architecture with Go, relational data modeling in PostgreSQL, and token-based authentication.',
    problem:
      'Practical multi-user software depends on dependable API contracts, secure credential handling, and consistent relational storage before any frontend polish can matter.',
    solution:
      'Engineered a structured Go and Gin backend backed by PostgreSQL, implementing stateless JWT authentication and bcrypt password hashing for secure user access.',
    architectureNotes: [
      'RESTful API service built with Go and the Gin framework for clear routing and low-overhead request handling.',
      'Relational data persistence designed in PostgreSQL to support consistent queries and domain integrity.',
      'Authentication layer using bcrypt password hashing and signed JWT tokens for protected endpoints.'
    ],
    stack: ['Go', 'Gin', 'PostgreSQL', 'JWT', 'bcrypt'],
    focusAreas: ['API Architecture', 'Authentication', 'Relational Modeling']
  },
  {
    id: 'kururent',
    slug: 'kururent',
    index: '04',
    title: 'KuruRent.com',
    subtitle: 'Hotel Management System',
    category: 'Web',
    categoryLabel: 'Web Application · Hospitality',
    status: 'Project',
    summary:
      'A hotel management and accommodation software project focused on supporting property operations and streamlining accommodation workflows.',
    problem:
      'Hospitality and accommodation businesses rely on organized coordination between room availability, guest records, and day-to-day operational tasks.',
    solution:
      'Developed as a dedicated software system to organize hotel management and accommodation workflows inside a unified, approachable interface.',
    architectureNotes: [
      'Structured around core hospitality domain entities for accommodation records and operational tracking.',
      'Designed with usability in mind for routine front-desk and management workflows.',
      'Built to demonstrate end-to-end translation of real-world business processes into software modules.'
    ],
    stack: [],
    focusAreas: ['Hotel Management', 'Accommodations', 'Operations']
  },
  {
    id: 'restaurant-management',
    slug: 'restaurant-management',
    index: '05',
    title: 'Restaurant Management System',
    subtitle: 'Operations & Business Software',
    category: 'Web',
    categoryLabel: 'Business System · Operations',
    status: 'Project',
    summary:
      'A software solution built to support day-to-day restaurant operations and streamline core business processes.',
    problem:
      'Manual tracking across restaurant workflows introduces friction, slows down service coordination, and makes operational oversight harder as activity scales.',
    solution:
      'Created a structured management system that models restaurant workflows and supports organized day-to-day business operations.',
    architectureNotes: [
      'Focused on mapping practical restaurant workflows into clear, maintainable software modules.',
      'Prioritizes straightforward operator interactions to reduce friction during busy service periods.',
      'Emphasizes clean separation between business logic, data storage, and user-facing views.'
    ],
    stack: [],
    focusAreas: ['Workflow Automation', 'Business Processes', 'Operations']
  }
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    index: '01',
    title: 'Frontend',
    description: 'Accessible, responsive web interfaces built with structured component hierarchies and clean state flow.',
    items: ['React.js', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS']
  },
  {
    id: 'backend',
    index: '02',
    title: 'Backend',
    description: 'Maintainable REST APIs, authentication flows, and server-side architecture across modern runtimes.',
    items: ['Node.js', 'Express.js', 'Go', 'Gin', 'Python', 'Django', 'REST APIs']
  },
  {
    id: 'mobile',
    index: '03',
    title: 'Mobile',
    description: 'Cross-platform mobile apps with predictable state management, clean routing, and backend connectivity.',
    items: ['Flutter', 'Dart', 'Riverpod', 'GoRouter']
  },
  {
    id: 'databases',
    index: '04',
    title: 'Databases & Services',
    description: 'Relational and document modeling paired with managed authentication and cloud backend services.',
    items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Firebase', 'Supabase']
  },
  {
    id: 'ml-ai',
    index: '05',
    title: 'Machine Learning & AI',
    description: 'Foundational ML exploration, data analysis, and integrating intelligent capabilities into real products.',
    items: ['Python', 'ML Fundamentals', 'Data Analysis', 'AI Integration']
  },
  {
    id: 'tools',
    index: '06',
    title: 'Tools & Workflow',
    description: 'Day-to-day engineering, API testing, version control, mobile emulation, and interface design tooling.',
    items: ['Git', 'GitHub', 'VS Code', 'Android Studio', 'Postman', 'Figma']
  }
];

export const PRINCIPLES: Principle[] = [
  {
    id: 'end-to-end',
    index: '01',
    title: 'End-to-End Ownership',
    description:
      'From schema design and API contracts to responsive web and mobile interfaces, I think in complete systems rather than isolated layers.'
  },
  {
    id: 'clarity',
    index: '02',
    title: 'Clarity Over Complexity',
    description:
      'Simple, maintainable architecture scales further than clever abstractions. I prioritize readable code, clear boundaries, and predictable state.'
  },
  {
    id: 'applied-ai',
    index: '03',
    title: 'Applied Intelligence',
    description:
      'I focus on bringing Machine Learning and AI directly into practical software products where they genuinely improve usability and decision-making.'
  }
];

export const FALLBACK_SNAPSHOT: PortfolioSnapshot = {
  profile: PROFILE,
  projects: PROJECTS,
  skillGroups: SKILL_GROUPS,
  principles: PRINCIPLES
};
