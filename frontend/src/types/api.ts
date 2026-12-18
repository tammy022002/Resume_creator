/**
 * TypeScript mirrors of FastAPI Pydantic v2 contracts (docs/API_CONTRACTS.md).
 */

export type ContentOrigin = "user_provided" | "ai_suggested" | "verified";

export interface ApiResponseMeta {
  request_id?: string | null;
  timestamp: string;
  is_mock: boolean;
  disclaimer?: string | null;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta: ApiResponseMeta;
}

export interface ApiTrackedStatement {
  text: string;
  origin: ContentOrigin;
}

export interface ApiSkill {
  id?: string;
  name: string;
  category: string;
  proficiency?: string | null;
  origin?: ContentOrigin;
}

export interface ApiExperience {
  id?: string;
  role: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  current: boolean;
  bullets: string[];
  origin?: ContentOrigin;
}

export interface ApiEducation {
  id?: string;
  degree: string;
  institution: string;
  location: string;
  start_date: string;
  end_date: string;
  gpa: string;
  coursework: string;
  origin?: ContentOrigin;
}

export interface ApiProject {
  id?: string;
  name: string;
  role: string;
  tech_stack: string[];
  link: string;
  highlights: string[];
  origin?: ContentOrigin;
}

export interface ApiCertification {
  id?: string;
  name: string;
  issuer: string;
  date: string;
  credential_id: string;
  origin?: ContentOrigin;
}

export interface ApiAchievement {
  id?: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
  origin?: ContentOrigin;
}

export interface ApiUserProfileUpsert {
  full_name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  summary: string;
  experience: ApiExperience[];
  education: ApiEducation[];
  skills: ApiSkill[];
  projects: ApiProject[];
  certifications: ApiCertification[];
  achievements: ApiAchievement[];
}

export interface ApiUserProfile extends ApiUserProfileUpsert {
  id: string;
  origin: ContentOrigin;
  created_at: string;
  updated_at: string;
}

export interface ApiJobDescription {
  id: string;
  title: string;
  company: string;
  source_type: "text" | "pdf" | "docx";
  file_name?: string | null;
  content_type?: string | null;
  file_size_bytes?: number | null;
  raw_text: string;
  character_count: number;
  origin: ContentOrigin;
  created_at: string;
  updated_at: string;
}

export interface ApiJDAnalysis {
  id: string;
  jd_id: string;
  job_title: string;
  company: string;
  experience_requirement: string;
  required_skills: string[];
  preferred_skills: string[];
  responsibilities: string[];
  qualifications: string[];
  keywords: string[];
  origin: ContentOrigin;
  is_mock: boolean;
  disclaimer: string;
  analyzed_at: string;
}

export interface ApiSkillMatchItem {
  skill: string;
  source: string;
  evidence?: string | null;
  origin: ContentOrigin;
}

export interface ApiProfileMatchResult {
  jd_id: string;
  profile_id: string;
  matched_skills: ApiSkillMatchItem[];
  missing_skills: ApiSkillMatchItem[];
  skills_requiring_verification: ApiSkillMatchItem[];
  relevant_experience_ids: string[];
  relevant_project_ids: string[];
  is_mock: boolean;
  disclaimer: string;
}

export interface ApiResumeContent {
  full_name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  summary: ApiTrackedStatement;
  experience: ApiExperience[];
  education: ApiEducation[];
  skills: ApiSkill[];
  projects: ApiProject[];
  certifications: ApiCertification[];
  achievements: ApiAchievement[];
  suggested_additions: ApiTrackedStatement[];
  items_requiring_verification: string[];
}

export interface ApiResumeValidation {
  is_valid: boolean;
  warnings: string[];
  missing_sections: string[];
  is_mock: boolean;
  disclaimer: string;
}

export type ApiResumeStatus = "draft" | "in_review" | "ready";

export interface ApiResumeVersion {
  id: string;
  profile_id?: string | null;
  jd_id?: string | null;
  title: string;
  target_role: string;
  company: string;
  template_id: string;
  version_number: number;
  status: ApiResumeStatus;
  content: ApiResumeContent;
  validation?: ApiResumeValidation | null;
  is_mock_tailored: boolean;
  disclaimer?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiResumeUploadResponse {
  upload_id: string;
  file_name: string;
  content_type: string;
  file_size_bytes: number;
  file_type: "pdf" | "docx";
  extracted_text: string;
  character_count: number;
  page_count?: number | null;
  warning?: string | null;
  uploaded_at: string;
}

export interface ApiTemplate {
  id: string;
  name: string;
  category: "ATS" | "Modern" | "LaTeX";
  description: string;
  best_for: string;
  layout_label: string;
  font_label: string;
  is_mock: boolean;
}

export interface ApiExportResponse {
  resume_id: string;
  format: "pdf" | "docx" | "latex";
  template_id: string;
  status: "NOT_IMPLEMENTED";
  message: string;
  preview_content?: string | null;
  is_mock: boolean;
  disclaimer: string;
  requested_at: string;
}
