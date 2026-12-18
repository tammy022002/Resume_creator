import type {
  ActivityItem,
  EditorSettings,
  JobDescriptionAnalysis,
  JobDescriptionInput,
  ResumeDraftSummary,
  ResumeProfile,
  ResumeSectionKey,
} from "@/types/resume";

export const DEFAULT_SECTION_ORDER: ResumeSectionKey[] = [
  "summary",
  "experience",
  "projects",
  "skills",
  "education",
  "certifications",
  "achievements",
];

export const SECTION_LABELS: Record<ResumeSectionKey, string> = {
  summary: "Professional Summary",
  experience: "Work Experience",
  projects: "Projects",
  skills: "Technical Skills",
  education: "Education",
  certifications: "Certifications",
  achievements: "Achievements",
};

export const SAMPLE_PROFILE: ResumeProfile = {
  personal: {
    fullName: "Aarav Mehta",
    headline: "Senior Full-Stack Software Engineer",
    email: "aarav.mehta@example.com",
    phone: "+91 98201 44510",
    location: "Bengaluru, India",
    linkedin: "linkedin.com/in/aaravmehta-dev",
    github: "github.com/aaravmehta",
    website: "aaravmehta.dev",
  },
  summary:
    "Full-stack software engineer with 6+ years building reliable web applications with TypeScript, Next.js, Python, and PostgreSQL. Experienced in API design, performance profiling, CI/CD automation, and collaborating closely with product teams to deliver measurable reliability and latency improvements.",
  experience: [
    {
      id: "exp-1",
      role: "Senior Software Engineer",
      company: "Northstar Cloud Systems",
      location: "Bengaluru, India",
      startDate: "2023-01",
      endDate: "",
      current: true,
      bullets: [
        "Led the migration of the billing console to Next.js App Router and TypeScript, reducing bundle size by 31% and improving p95 LCP from 2.9s to 1.4s.",
        "Designed FastAPI microservices with Pydantic v2 contracts and PostgreSQL indexing, sustaining 1,800 req/s with 99.96% uptime.",
        "Established automated API contract checks and end-to-end smoke suites in GitHub Actions, lowering production regressions by 42%.",
      ],
    },
    {
      id: "exp-2",
      role: "Software Engineer",
      company: "FinLedger Analytics",
      location: "Pune, India",
      startDate: "2020-07",
      endDate: "2022-12",
      current: false,
      bullets: [
        "Built role-based reporting dashboards in React, Tailwind CSS, and Recharts used daily by 1,200+ finance analysts.",
        "Implemented asynchronous document export workers in Python to generate paginated statements reliably under peak month-end traffic.",
        "Refactored SQL reporting queries and added connection pooling, cutting average query time from 840ms to 190ms.",
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "B.Tech in Computer Science and Engineering",
      institution: "National Institute of Technology Karnataka",
      location: "Surathkal, India",
      startDate: "2016",
      endDate: "2020",
      gpa: "8.7 / 10.0",
      coursework: "Operating Systems, Database Management Systems, Distributed Systems, Algorithms",
    },
  ],
  skillGroups: [
    {
      id: "skill-1",
      category: "Languages",
      skills: ["TypeScript", "JavaScript", "Python", "SQL", "HTML/CSS"],
    },
    {
      id: "skill-2",
      category: "Frontend",
      skills: ["React", "Next.js", "Tailwind CSS", "Accessibility (WCAG)", "Design Systems"],
    },
    {
      id: "skill-3",
      category: "Backend & Data",
      skills: ["FastAPI", "Node.js", "PostgreSQL", "REST APIs", "Pydantic", "Redis"],
    },
    {
      id: "skill-4",
      category: "Cloud & Engineering",
      skills: ["Docker", "GitHub Actions", "AWS", "System Design", "Testing"],
    },
  ],
  projects: [
    {
      id: "proj-1",
      name: "DocFlow — Structured Template Engine",
      role: "Creator & Maintainer",
      techStack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL"],
      link: "github.com/aaravmehta/docflow",
      highlights: [
        "Built a schema-driven resume and document editor supporting instant layout switching and structured JSON validation.",
        "Added keyboard-accessible section reordering and versioned draft snapshots backed by PostgreSQL.",
      ],
    },
    {
      id: "proj-2",
      name: "QueryLens — SQL Plan Inspector",
      role: "Lead Developer",
      techStack: ["Python", "React", "PostgreSQL", "Docker"],
      link: "github.com/aaravmehta/querylens",
      highlights: [
        "Visualized PostgreSQL EXPLAIN ANALYZE trees to highlight sequential scans, row estimate drift, and missing indexes.",
        "Adopted internally by 4 engineering squads during sprint performance reviews.",
      ],
    },
  ],
  certifications: [
    {
      id: "cert-1",
      name: "AWS Certified Developer — Associate",
      issuer: "Amazon Web Services",
      date: "2024",
      credentialId: "AWS-DVA-883421",
    },
    {
      id: "cert-2",
      name: "PostgreSQL Database Administration Essentials",
      issuer: "Linux Foundation",
      date: "2022",
      credentialId: "LF-PG-20419",
    },
  ],
  achievements: [
    {
      id: "ach-1",
      title: "Engineering Excellence Award",
      issuer: "Northstar Cloud Systems",
      year: "2024",
      description: "Recognized for leading the zero-downtime billing console architecture migration across three squads.",
    },
    {
      id: "ach-2",
      title: "Finalist — National Systems Hackathon",
      issuer: "DevSprint India",
      year: "2020",
      description: "Top 10 out of 420 teams for building a real-time collaborative code review prototype.",
    },
  ],
};

export const SAMPLE_JOB_DESCRIPTIONS: JobDescriptionInput[] = [
  {
    id: "jd-1",
    title: "Staff Full-Stack Engineer",
    company: "Meridian Works",
    sourceType: "paste",
    rawText: `Meridian Works is hiring a Staff Full-Stack Engineer to lead our document intelligence workspace.

Responsibilities:
- Architect and ship responsive customer-facing workflows using React, Next.js (App Router), and TypeScript.
- Design clean, strongly typed Python / FastAPI backend services backed by PostgreSQL.
- Establish frontend design system standards, accessibility compliance (WCAG 2.1 AA), and Core Web Vitals targets.
- Partner with product managers and infrastructure engineers on GraphQL/REST API contracts, observability, and CI/CD pipelines.
- Mentor engineers through design reviews, RFCs, and pragmatic testing practices.

Required Qualifications:
- 5+ years of full-stack software engineering experience.
- Deep proficiency in TypeScript, React, Next.js, Python, and PostgreSQL.
- Hands-on experience with REST APIs, performance profiling, and automated testing.
- Strong understanding of AWS or GCP cloud deployments and Docker containers.

Preferred Qualifications:
- Experience with Kubernetes, Terraform, or OpenTelemetry tracing.
- Prior work on collaborative document editors or design systems.
- Exposure to LLM evaluation pipelines or structured prompt orchestration.`,
    updatedAt: "2026-12-17T14:20:00Z",
  },
  {
    id: "jd-2",
    title: "Frontend Platform Engineer",
    company: "ClearStack",
    sourceType: "pdf",
    fileName: "ClearStack-Frontend-Platform-JD.pdf",
    fileSizeBytes: 184320,
    rawText: `ClearStack is looking for a Frontend Platform Engineer to own our reusable component library and developer tooling.

Responsibilities:
- Build accessible React and TypeScript UI primitives styled with Tailwind CSS.
- Optimize Next.js rendering performance, bundle splitting, and caching strategies.
- Lead testing infrastructure with Playwright and Vitest.
- Collaborate with design teams on Figma tokens and documentation.`,
    updatedAt: "2026-12-15T09:15:00Z",
  },
];

export const SAMPLE_JD_ANALYSES: Record<string, JobDescriptionAnalysis> = {
  "jd-1": {
    jdId: "jd-1",
    jobTitle: "Staff Full-Stack Engineer",
    company: "Meridian Works",
    location: "Hybrid — Bengaluru / Remote (India)",
    employmentType: "Full-time",
    experienceRequirement: "5+ years building production full-stack web applications",
    requiredSkills: [
      "TypeScript",
      "React",
      "Next.js",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "REST APIs",
      "Docker",
      "AWS",
      "Testing",
    ],
    preferredSkills: [
      "Kubernetes",
      "Terraform",
      "OpenTelemetry",
      "Design Systems",
      "GraphQL",
      "LLM Evaluation",
    ],
    responsibilities: [
      "Architect and ship customer-facing workflows with React, Next.js App Router, and TypeScript.",
      "Design strongly typed Python / FastAPI backend services backed by PostgreSQL.",
      "Maintain design system standards, WCAG accessibility, and Core Web Vitals targets.",
      "Partner on API contracts, observability, and automated CI/CD pipelines.",
      "Mentor engineers through design reviews, RFCs, and testing practices.",
    ],
    qualifications: [
      "5+ years of full-stack software engineering experience.",
      "Production experience with typed frontend and backend API boundaries.",
      "Demonstrated record optimizing web latency and SQL query performance.",
      "Familiarity with cloud deployment workflows and containerized services.",
    ],
    keywords: [
      "App Router",
      "WCAG 2.1 AA",
      "Core Web Vitals",
      "Pydantic",
      "CI/CD",
      "Design Reviews",
      "Document Editor",
      "Observability",
      "RFCs",
      "Performance Profiling",
    ],
    isSampleData: true,
  },
  "jd-2": {
    jdId: "jd-2",
    jobTitle: "Frontend Platform Engineer",
    company: "ClearStack",
    location: "Remote",
    employmentType: "Full-time",
    experienceRequirement: "4+ years of frontend engineering and design-system work",
    requiredSkills: [
      "TypeScript",
      "React",
      "Next.js",
      "Tailwind CSS",
      "Design Systems",
      "Accessibility (WCAG)",
      "Testing",
    ],
    preferredSkills: [
      "Playwright",
      "Vitest",
      "Figma Tokens",
      "Storybook",
    ],
    responsibilities: [
      "Build accessible React and TypeScript UI primitives styled with Tailwind CSS.",
      "Optimize Next.js rendering performance, bundle splitting, and caching.",
      "Maintain automated frontend testing pipelines with Playwright and Vitest.",
      "Partner with designers on token governance and component documentation.",
    ],
    qualifications: [
      "Strong fluency in modern React, TypeScript strict mode, and CSS architecture.",
      "Experience shipping accessible multi-product component libraries.",
    ],
    keywords: [
      "Component Library",
      "Bundle Splitting",
      "Design Tokens",
      "WCAG",
      "Developer Tooling",
      "Caching",
    ],
    isSampleData: true,
  },
};

export const SAMPLE_DRAFTS: ResumeDraftSummary[] = [
  {
    id: "draft-1",
    title: "Staff Full-Stack — Meridian Works",
    targetRole: "Staff Full-Stack Engineer",
    company: "Meridian Works",
    templateId: "modern-minimal",
    updatedAt: "2026-12-18T11:30:00Z",
    status: "In Review",
  },
  {
    id: "draft-2",
    title: "Frontend Platform — ClearStack",
    targetRole: "Frontend Platform Engineer",
    company: "ClearStack",
    templateId: "engineering-ats",
    updatedAt: "2026-12-16T16:45:00Z",
    status: "Ready",
  },
  {
    id: "draft-3",
    title: "General Master Resume",
    targetRole: "Senior Software Engineer",
    company: "Master Template",
    templateId: "classic-ats",
    updatedAt: "2026-12-12T08:10:00Z",
    status: "Draft",
  },
];

export const SAMPLE_ACTIVITY: ActivityItem[] = [
  {
    id: "act-1",
    action: "Updated master profile",
    detail: "Added Senior Software Engineer bullets for Northstar Cloud Systems",
    timestamp: "2 hours ago",
    type: "profile",
  },
  {
    id: "act-2",
    action: "Saved job description",
    detail: "Staff Full-Stack Engineer at Meridian Works",
    timestamp: "Yesterday",
    type: "jd",
  },
  {
    id: "act-3",
    action: "Switched template",
    detail: "Applied Modern Minimal to Meridian Works draft",
    timestamp: "2 days ago",
    type: "template",
  },
  {
    id: "act-4",
    action: "Prepared draft resume",
    detail: "Frontend Platform — ClearStack marked ready for review",
    timestamp: "4 days ago",
    type: "resume",
  },
];

export const DEFAULT_EDITOR_SETTINGS: EditorSettings = {
  templateId: "modern-minimal",
  font: "sans",
  density: "balanced",
  sectionOrder: DEFAULT_SECTION_ORDER,
  hiddenSections: [],
};

export const VERIFICATION_CANDIDATE_SKILLS = [
  "GraphQL",
  "Observability",
  "OpenTelemetry",
  "Playwright",
  "Vitest",
];
