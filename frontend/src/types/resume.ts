export type TemplateId =
  | "classic-ats"
  | "modern-minimal"
  | "engineering-ats"
  | "two-column-modern"
  | "academic-latex"
  | "professional-latex";

export type ResumeSectionKey =
  | "summary"
  | "experience"
  | "projects"
  | "skills"
  | "education"
  | "certifications"
  | "achievements";

export type FontChoice = "sans" | "serif" | "mono";
export type DensityChoice = "compact" | "balanced" | "spacious";

export interface PersonalDetails {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
  coursework: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  techStack: string[];
  link: string;
  highlights: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
}

export interface ResumeProfile {
  personal: PersonalDetails;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skillGroups: SkillGroup[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
}

export interface JobDescriptionInput {
  id: string;
  title: string;
  company: string;
  sourceType: "paste" | "pdf" | "docx";
  fileName?: string;
  fileSizeBytes?: number;
  rawText: string;
  updatedAt: string;
}

export interface JobDescriptionAnalysis {
  jdId: string;
  jobTitle: string;
  company: string;
  location: string;
  employmentType: string;
  experienceRequirement: string;
  requiredSkills: string[];
  preferredSkills: string[];
  responsibilities: string[];
  qualifications: string[];
  keywords: string[];
  isSampleData: boolean;
}

export interface ResumeMatchItem {
  skill: string;
  source: "required" | "preferred";
  evidence?: string;
}

export interface RelevantExperienceMatch {
  id: string;
  title: string;
  subtitle: string;
  matchedTerms: string[];
}

export interface ResumeMatchReport {
  matchedSkills: ResumeMatchItem[];
  missingSkills: ResumeMatchItem[];
  verificationSkills: ResumeMatchItem[];
  relevantProjects: RelevantExperienceMatch[];
  relevantExperience: RelevantExperienceMatch[];
}

export interface ResumeDraftSummary {
  id: string;
  title: string;
  targetRole: string;
  company: string;
  templateId: TemplateId;
  updatedAt: string;
  status: "Draft" | "In Review" | "Ready";
}

export interface ActivityItem {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
  type: "resume" | "jd" | "profile" | "template" | "export";
}

export interface EditorSettings {
  templateId: TemplateId;
  font: FontChoice;
  density: DensityChoice;
  sectionOrder: ResumeSectionKey[];
  hiddenSections: ResumeSectionKey[];
}

export interface UploadedResumeMeta {
  uploadId?: string;
  fileName: string;
  fileSizeBytes: number;
  fileType: "pdf" | "docx";
  extractedText?: string;
  characterCount?: number;
  pageCount?: number | null;
  warning?: string | null;
  uploadedAt: string;
}

export interface TemplateMetadata {
  id: TemplateId;
  name: string;
  category: "ATS" | "Modern" | "LaTeX";
  description: string;
  bestFor: string;
  layoutLabel: string;
  fontLabel: string;
}

export type ExportFormat = "pdf" | "docx" | "latex";
