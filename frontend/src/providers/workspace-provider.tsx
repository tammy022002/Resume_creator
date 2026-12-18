"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { TEMPLATES } from "@/components/resume/template-meta";
import {
  DEFAULT_EDITOR_SETTINGS,
  SAMPLE_ACTIVITY,
  SAMPLE_DRAFTS,
  SAMPLE_JD_ANALYSES,
  SAMPLE_JOB_DESCRIPTIONS,
  SAMPLE_PROFILE,
} from "@/data/mock-data";
import {
  mapApiToDraftSummary,
  mapApiToProfile,
  mapApiToTemplate,
} from "@/services/api-mappers";
import { resumeService } from "@/services/resume-service";
import type { ApiResumeVersion } from "@/types/api";
import type {
  ActivityItem,
  EditorSettings,
  JobDescriptionAnalysis,
  JobDescriptionInput,
  ResumeDraftSummary,
  ResumeMatchReport,
  ResumeProfile,
  TemplateId,
  TemplateMetadata,
  UploadedResumeMeta,
} from "@/types/resume";

interface WorkspacePersistedState {
  profile: ResumeProfile;
  backendProfileId: string | null;
  jobDescriptions: JobDescriptionInput[];
  activeJdId: string;
  analysis: JobDescriptionAnalysis;
  analysisDisclaimer: string | null;
  matchReport: ResumeMatchReport | null;
  matchDisclaimer: string | null;
  drafts: ResumeDraftSummary[];
  activeResumeId: string | null;
  activeResume: ApiResumeVersion | null;
  activity: ActivityItem[];
  editorSettings: EditorSettings;
  uploadedResume: UploadedResumeMeta | null;
  resumeSource: "upload" | "form" | null;
}

const STORAGE_KEY = "resume-ai-workspace-v2";

function createInitialState(): WorkspacePersistedState {
  return {
    profile: structuredClone(SAMPLE_PROFILE),
    backendProfileId: null,
    jobDescriptions: structuredClone(SAMPLE_JOB_DESCRIPTIONS),
    activeJdId: SAMPLE_JOB_DESCRIPTIONS[0]!.id,
    analysis: structuredClone(SAMPLE_JD_ANALYSES["jd-1"]!),
    analysisDisclaimer:
      "Initial placeholder shown until you analyze a job description via FastAPI.",
    matchReport: null,
    matchDisclaimer: null,
    drafts: structuredClone(SAMPLE_DRAFTS),
    activeResumeId: null,
    activeResume: null,
    activity: structuredClone(SAMPLE_ACTIVITY),
    editorSettings: structuredClone(DEFAULT_EDITOR_SETTINGS),
    uploadedResume: null,
    resumeSource: "form",
  };
}

interface WorkspaceContextValue extends WorkspacePersistedState {
  hydrated: boolean;
  backendOnline: boolean | null;
  templates: TemplateMetadata[];
  templatesFromApi: boolean;
  refreshBackendState: () => Promise<void>;
  setProfile: (profile: ResumeProfile, backendId?: string | null) => void;
  addOrUpdateJobDescription: (jd: JobDescriptionInput) => void;
  setActiveJdId: (jdId: string) => void;
  setAnalysis: (analysis: JobDescriptionAnalysis, disclaimer?: string | null) => void;
  setMatchResult: (report: ResumeMatchReport | null, disclaimer?: string | null) => void;
  setActiveResume: (resume: ApiResumeVersion | null) => void;
  setDrafts: (drafts: ResumeDraftSummary[]) => void;
  setTemplates: (templates: TemplateMetadata[], fromApi: boolean) => void;
  setSelectedTemplate: (templateId: TemplateId) => void;
  setEditorSettings: (settings: EditorSettings) => void;
  setUploadedResume: (meta: UploadedResumeMeta | null) => void;
  setResumeSource: (source: "upload" | "form") => void;
  saveDraft: (title?: string) => void;
  recordActivity: (item: Omit<ActivityItem, "id" | "timestamp">) => void;
  resetDemoData: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspacePersistedState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [templates, setTemplatesState] = useState<TemplateMetadata[]>(TEMPLATES);
  const [templatesFromApi, setTemplatesFromApi] = useState(false);

  const refreshBackendState = useCallback(async () => {
    try {
      await resumeService.checkBackendHealth();
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
      return;
    }

    // Fetch backend templates (non-destructive if it fails)
    try {
      const tplRes = await resumeService.listTemplates();
      if (tplRes.data.length > 0) {
        setTemplatesState(tplRes.data.map(mapApiToTemplate));
        setTemplatesFromApi(true);
      }
    } catch {
      // Keep local metadata fallback
    }

    // Sync active backend profile if one exists
    try {
      const profileRes = await resumeService.getMyProfile();
      setState((prev) => ({
        ...prev,
        profile: mapApiToProfile(profileRes.data),
        backendProfileId: profileRes.data.id,
      }));
    } catch {
      // 404 simply means no backend profile created yet
    }

    // Sync stored backend resume versions if any exist
    try {
      const resumesRes = await resumeService.listResumes();
      if (resumesRes.data.length > 0) {
        const mapped = resumesRes.data.map(mapApiToDraftSummary);
        setState((prev) => ({
          ...prev,
          drafts: mapped,
          activeResume: prev.activeResume ?? resumesRes.data[0] ?? null,
          activeResumeId: prev.activeResumeId ?? resumesRes.data[0]?.id ?? null,
        }));
      }
    } catch {
      // Keep current drafts list on failure
    }
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WorkspacePersistedState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          editorSettings: {
            ...prev.editorSettings,
            ...(parsed.editorSettings ?? {}),
          },
        }));
      }
    } catch {
      // Ignore malformed localStorage entries
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void refreshBackendState();
  }, [hydrated, refreshBackendState]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state, hydrated]);

  const recordActivity = useCallback(
    (item: Omit<ActivityItem, "id" | "timestamp">) => {
      setState((prev) => ({
        ...prev,
        activity: [
          { ...item, id: `act-${Date.now()}`, timestamp: "Just now" },
          ...prev.activity.slice(0, 14),
        ],
      }));
    },
    []
  );

  const setProfile = useCallback(
    (profile: ResumeProfile, backendId?: string | null) => {
      setState((prev) => ({
        ...prev,
        profile,
        backendProfileId:
          backendId !== undefined ? backendId : prev.backendProfileId,
        activity: [
          {
            id: `act-${Date.now()}`,
            action: "Saved master profile",
            detail: `${profile.personal.fullName || "Profile"} ${backendId ? "synced with API" : "stored locally"}`,
            timestamp: "Just now",
            type: "profile",
          },
          ...prev.activity.slice(0, 14),
        ],
      }));
    },
    []
  );

  const addOrUpdateJobDescription = useCallback((jd: JobDescriptionInput) => {
    setState((prev) => {
      const exists = prev.jobDescriptions.some((item) => item.id === jd.id);
      const nextList = exists
        ? prev.jobDescriptions.map((item) => (item.id === jd.id ? jd : item))
        : [jd, ...prev.jobDescriptions];
      return {
        ...prev,
        jobDescriptions: nextList,
        activeJdId: jd.id,
        activity: [
          {
            id: `act-${Date.now()}`,
            action: "Saved job description",
            detail: `${jd.title || "Untitled role"} at ${jd.company || "Company"}`,
            timestamp: "Just now",
            type: "jd",
          },
          ...prev.activity.slice(0, 14),
        ],
      };
    });
  }, []);

  const setActiveJdId = useCallback((jdId: string) => {
    setState((prev) => ({
      ...prev,
      activeJdId: jdId,
      analysis: SAMPLE_JD_ANALYSES[jdId]
        ? structuredClone(SAMPLE_JD_ANALYSES[jdId]!)
        : prev.analysis,
    }));
  }, []);

  const setAnalysis = useCallback(
    (analysis: JobDescriptionAnalysis, disclaimer?: string | null) => {
      setState((prev) => ({
        ...prev,
        analysis,
        analysisDisclaimer:
          disclaimer !== undefined ? disclaimer : prev.analysisDisclaimer,
      }));
    },
    []
  );

  const setMatchResult = useCallback(
    (report: ResumeMatchReport | null, disclaimer?: string | null) => {
      setState((prev) => ({
        ...prev,
        matchReport: report,
        matchDisclaimer:
          disclaimer !== undefined ? disclaimer : prev.matchDisclaimer,
      }));
    },
    []
  );

  const setActiveResume = useCallback((resume: ApiResumeVersion | null) => {
    setState((prev) => {
      if (!resume) {
        return { ...prev, activeResume: null, activeResumeId: null };
      }
      const summary = mapApiToDraftSummary(resume);
      const exists = prev.drafts.some((d) => d.id === summary.id);
      return {
        ...prev,
        activeResume: resume,
        activeResumeId: resume.id,
        drafts: exists
          ? prev.drafts.map((d) => (d.id === summary.id ? summary : d))
          : [summary, ...prev.drafts],
      };
    });
  }, []);

  const setDrafts = useCallback((drafts: ResumeDraftSummary[]) => {
    setState((prev) => ({ ...prev, drafts }));
  }, []);

  const setTemplates = useCallback((list: TemplateMetadata[], fromApi: boolean) => {
    setTemplatesState(list);
    setTemplatesFromApi(fromApi);
  }, []);

  const setSelectedTemplate = useCallback((templateId: TemplateId) => {
    setState((prev) => ({
      ...prev,
      editorSettings: { ...prev.editorSettings, templateId },
      activity: [
        {
          id: `act-${Date.now()}`,
          action: "Selected resume template",
          detail: `Active template changed to ${templateId}`,
          timestamp: "Just now",
          type: "template",
        },
        ...prev.activity.slice(0, 14),
      ],
    }));
  }, []);

  const setEditorSettings = useCallback((editorSettings: EditorSettings) => {
    setState((prev) => ({ ...prev, editorSettings }));
  }, []);

  const setUploadedResume = useCallback((uploadedResume: UploadedResumeMeta | null) => {
    setState((prev) => ({ ...prev, uploadedResume }));
  }, []);

  const setResumeSource = useCallback((resumeSource: "upload" | "form") => {
    setState((prev) => ({ ...prev, resumeSource }));
  }, []);

  const saveDraft = useCallback((title?: string) => {
    setState((prev) => {
      const draftTitle =
        title?.trim() || `${prev.analysis.jobTitle} — ${prev.analysis.company}`;
      const existingIndex = prev.drafts.findIndex((d) => d.title === draftTitle);
      const updatedDraft: ResumeDraftSummary = {
        id: existingIndex >= 0 ? prev.drafts[existingIndex]!.id : `draft-${Date.now()}`,
        title: draftTitle,
        targetRole: prev.analysis.jobTitle,
        company: prev.analysis.company,
        templateId: prev.editorSettings.templateId,
        updatedAt: new Date().toISOString(),
        status: "Draft",
      };
      const nextDrafts =
        existingIndex >= 0
          ? prev.drafts.map((d, i) => (i === existingIndex ? updatedDraft : d))
          : [updatedDraft, ...prev.drafts];
      return {
        ...prev,
        drafts: nextDrafts,
        activity: [
          {
            id: `act-${Date.now()}`,
            action: "Saved resume draft",
            detail: draftTitle,
            timestamp: "Just now",
            type: "resume",
          },
          ...prev.activity.slice(0, 14),
        ],
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    window.localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        ...state,
        hydrated,
        backendOnline,
        templates,
        templatesFromApi,
        refreshBackendState,
        setProfile,
        addOrUpdateJobDescription,
        setActiveJdId,
        setAnalysis,
        setMatchResult,
        setActiveResume,
        setDrafts,
        setTemplates,
        setSelectedTemplate,
        setEditorSettings,
        setUploadedResume,
        setResumeSource,
        saveDraft,
        recordActivity,
        resetDemoData,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return ctx;
}
