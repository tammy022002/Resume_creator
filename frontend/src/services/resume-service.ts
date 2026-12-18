import { apiClient } from "@/lib/api-client";
import { fetchBackendHealth, type HealthResponse } from "@/lib/health";
import type {
  ApiEnvelope,
  ApiExportResponse,
  ApiJDAnalysis,
  ApiJobDescription,
  ApiProfileMatchResult,
  ApiResumeContent,
  ApiResumeStatus,
  ApiResumeUploadResponse,
  ApiResumeVersion,
  ApiTemplate,
  ApiUserProfile,
  ApiUserProfileUpsert,
} from "@/types/api";
import type { ExportFormat } from "@/types/resume";

/**
 * Centralized frontend API service layer.
 * Every HTTP call to the FastAPI backend lives exclusively in this module.
 */
export const resumeService = {
  async checkBackendHealth(): Promise<HealthResponse> {
    return fetchBackendHealth();
  },

  // --- Job Descriptions ---
  async createJobDescriptionText(payload: {
    title: string;
    company: string;
    raw_text: string;
  }): Promise<ApiEnvelope<ApiJobDescription>> {
    return apiClient.post<ApiEnvelope<ApiJobDescription>>("/jd/text", payload);
  },

  async uploadJobDescription(params: {
    file: File;
    title?: string;
    company?: string;
  }): Promise<ApiEnvelope<ApiJobDescription>> {
    const form = new FormData();
    form.append("file", params.file);
    if (params.title?.trim()) form.append("title", params.title.trim());
    if (params.company?.trim()) form.append("company", params.company.trim());
    return apiClient.post<ApiEnvelope<ApiJobDescription>>("/jd/upload", form);
  },

  async getJobDescription(jdId: string): Promise<ApiEnvelope<ApiJobDescription>> {
    return apiClient.get<ApiEnvelope<ApiJobDescription>>(`/jd/${jdId}`);
  },

  async analyzeJobDescription(jdId: string): Promise<ApiEnvelope<ApiJDAnalysis>> {
    return apiClient.post<ApiEnvelope<ApiJDAnalysis>>(`/jd/${jdId}/analyze`);
  },

  async matchProfileToJd(
    jdId: string,
    profileId?: string
  ): Promise<ApiEnvelope<ApiProfileMatchResult>> {
    const query = profileId ? `?profile_id=${encodeURIComponent(profileId)}` : "";
    return apiClient.post<ApiEnvelope<ApiProfileMatchResult>>(`/jd/${jdId}/match${query}`);
  },

  // --- Profiles ---
  async createProfile(payload: ApiUserProfileUpsert): Promise<ApiEnvelope<ApiUserProfile>> {
    return apiClient.post<ApiEnvelope<ApiUserProfile>>("/profiles", payload);
  },

  async getMyProfile(): Promise<ApiEnvelope<ApiUserProfile>> {
    return apiClient.get<ApiEnvelope<ApiUserProfile>>("/profiles/me");
  },

  async updateMyProfile(payload: ApiUserProfileUpsert): Promise<ApiEnvelope<ApiUserProfile>> {
    return apiClient.put<ApiEnvelope<ApiUserProfile>>("/profiles/me", payload);
  },

  // --- Resumes ---
  async uploadResume(file: File): Promise<ApiEnvelope<ApiResumeUploadResponse>> {
    const form = new FormData();
    form.append("file", file);
    return apiClient.post<ApiEnvelope<ApiResumeUploadResponse>>("/resumes/upload", form);
  },

  async tailorResume(payload: {
    profile_id?: string | null;
    jd_id?: string | null;
    template_id: string;
    title?: string;
  }): Promise<ApiEnvelope<ApiResumeVersion>> {
    return apiClient.post<ApiEnvelope<ApiResumeVersion>>("/resumes/tailor", payload);
  },

  async listResumes(): Promise<ApiEnvelope<ApiResumeVersion[]>> {
    return apiClient.get<ApiEnvelope<ApiResumeVersion[]>>("/resumes");
  },

  async getResume(resumeId: string): Promise<ApiEnvelope<ApiResumeVersion>> {
    return apiClient.get<ApiEnvelope<ApiResumeVersion>>(`/resumes/${resumeId}`);
  },

  async updateResume(
    resumeId: string,
    payload: {
      title?: string;
      template_id?: string;
      status?: ApiResumeStatus;
      content?: ApiResumeContent;
    }
  ): Promise<ApiEnvelope<ApiResumeVersion>> {
    return apiClient.put<ApiEnvelope<ApiResumeVersion>>(`/resumes/${resumeId}`, payload);
  },

  // --- Templates ---
  async listTemplates(): Promise<ApiEnvelope<ApiTemplate[]>> {
    return apiClient.get<ApiEnvelope<ApiTemplate[]>>("/templates");
  },

  // --- Export ---
  async exportResume(
    resumeId: string,
    payload: { format: ExportFormat; template_id?: string }
  ): Promise<ApiEnvelope<ApiExportResponse>> {
    return apiClient.post<ApiEnvelope<ApiExportResponse>>(
      `/resumes/${resumeId}/export`,
      payload
    );
  },
};
