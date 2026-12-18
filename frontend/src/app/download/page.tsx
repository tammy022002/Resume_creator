"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileText,
  FileType2,
  Info,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { A4Preview } from "@/components/resume/a4-preview";
import { TEMPLATE_BY_ID } from "@/components/resume/template-meta";
import { RenderResumeTemplate } from "@/components/resume/templates/render-template";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { getErrorMessage } from "@/lib/errors";
import { buildLatexSourcePreview } from "@/lib/latex-export";
import { cn } from "@/lib/utils";
import { useToast } from "@/providers/toast-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import { isUuid, mapProfileToApi } from "@/services/api-mappers";
import { resumeService } from "@/services/resume-service";
import type { ApiExportResponse } from "@/types/api";
import type { ExportFormat } from "@/types/resume";

const FORMAT_OPTIONS: {
  id: ExportFormat;
  title: string;
  extension: string;
  description: string;
  icon: typeof FileText;
  note: string;
}[] = [
  {
    id: "pdf",
    title: "PDF Document",
    extension: ".pdf",
    description: "Print-ready A4 PDF preserving exact margins, typography, and spacing.",
    icon: FileText,
    note: "Returns explicit NOT_IMPLEMENTED from MockDocumentRenderer.",
  },
  {
    id: "docx",
    title: "Microsoft Word",
    extension: ".docx",
    description: "Editable Word document suitable for recruiter portals requesting DOCX files.",
    icon: FileType2,
    note: "Returns explicit NOT_IMPLEMENTED from MockDocumentRenderer.",
  },
  {
    id: "latex",
    title: "LaTeX Source",
    extension: ".tex",
    description: "Clean LaTeX source generated from your structured resume data for Overleaf or local TeX.",
    icon: Code2,
    note: "Returns stub preview with NOT_IMPLEMENTED compilation status; full client preview available.",
  },
];

export default function DownloadPage() {
  const {
    profile,
    backendProfileId,
    setProfile,
    activeJdId,
    activeResumeId,
    setActiveResume,
    editorSettings,
    analysis,
    recordActivity,
  } = useWorkspace();
  const { toast } = useToast();

  const [format, setFormat] = useState<ExportFormat>("pdf");
  const [busy, setBusy] = useState(false);
  const [showLatexModal, setShowLatexModal] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastResponse, setLastResponse] = useState<ApiExportResponse | null>(null);

  const latexSource = useMemo(
    () => buildLatexSourcePreview(profile, editorSettings),
    [profile, editorSettings]
  );

  const activeTemplateName =
    TEMPLATE_BY_ID[editorSettings.templateId]?.name ?? editorSettings.templateId;

  const handleExport = async (targetFormat: ExportFormat) => {
    if (busy) return;
    setApiError(null);
    setBusy(true);
    try {
      let resumeId = activeResumeId;
      if (!resumeId || !isUuid(resumeId)) {
        let profileId = backendProfileId;
        if (!profileId) {
          const pRes = await resumeService.createProfile(mapProfileToApi(profile));
          profileId = pRes.data.id;
          setProfile(profile, profileId);
        }
        const created = await resumeService.tailorResume({
          profile_id: profileId,
          jd_id: isUuid(activeJdId) ? activeJdId : null,
          template_id: editorSettings.templateId,
        });
        setActiveResume(created.data);
        resumeId = created.data.id;
      }

      const response = await resumeService.exportResume(resumeId, {
        format: targetFormat,
        template_id: editorSettings.templateId,
      });
      setLastResponse(response.data);

      recordActivity({
        action: `Requested ${targetFormat.toUpperCase()} export`,
        detail: `${activeTemplateName} · Backend status: ${response.data.status}`,
        type: "export",
      });

      toast({
        title: `Export status: ${response.data.status}`,
        description: response.data.message,
        variant: "warning",
      });

      if (targetFormat === "latex") {
        setShowLatexModal(true);
      }
    } catch (error) {
      const message = getErrorMessage(error);
      setApiError(message);
      toast({
        title: "Export request failed",
        description: message,
        variant: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCopyLatex = async () => {
    try {
      await navigator.clipboard.writeText(latexSource);
      toast({
        title: "LaTeX copied",
        description: "Source preview copied to your clipboard.",
        variant: "success",
      });
    } catch {
      toast({
        title: "Copy failed",
        description: "Select and copy the text manually from the preview box.",
        variant: "error",
      });
    }
  };

  return (
    <AppShell
      title="Download Resume"
      description="Calls POST /api/v1/resumes/{resume_id}/export via the mock document renderer."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "Editor", href: "/editor" },
        { label: "Download" },
      ]}
      actions={
        <Button asChild variant="outline" size="sm">
          <Link href="/editor">Back to Editor</Link>
        </Button>
      }
    >
      <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-xs text-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
        <p>
          <strong>Mock renderer notice:</strong> Actual server-side PDF, DOCX, and LaTeX compilation engines will be connected in a later phase. The backend explicitly responds with <code className="font-mono">status: &quot;NOT_IMPLEMENTED&quot;</code>.
        </p>
      </div>

      {apiError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-xs text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.9fr] lg:items-start">
        <div className="space-y-4">
          <div className="grid gap-3">
            {FORMAT_OPTIONS.map((option) => {
              const Icon = option.icon;
              const selected = format === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={busy}
                  onClick={() => setFormat(option.id)}
                  className={cn(
                    "flex w-full items-start gap-4 rounded-lg border p-4 text-left transition-all cursor-pointer",
                    selected
                      ? "border-primary bg-accent-soft/40 shadow-subtle"
                      : "border-border bg-surface hover:border-border-strong"
                  )}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {option.title}
                      </span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {option.extension}
                      </Badge>
                      {selected && (
                        <Badge variant="indigo">
                          <CheckCircle2 className="h-3 w-3" />
                          Selected
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {option.description}
                    </p>
                    <p className="text-[11px] text-warning">{option.note}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Export Summary</CardTitle>
              <CardDescription className="text-xs">
                Review metadata before submitting the export request.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-secondary/40 p-3.5 text-xs">
                <div>
                  <dt className="text-muted-foreground">Candidate</dt>
                  <dd className="font-medium text-foreground">{profile.personal.fullName}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Target Role</dt>
                  <dd className="font-medium text-foreground">{analysis.jobTitle}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Template</dt>
                  <dd className="font-medium text-foreground">{activeTemplateName}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Format</dt>
                  <dd className="font-mono font-medium uppercase text-foreground">{format}</dd>
                </div>
              </dl>

              {lastResponse && (
                <div className="rounded-lg border border-warning/30 bg-warning-soft/60 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">Latest backend response</span>
                    <Badge variant="warning" className="font-mono text-[10px]">
                      {lastResponse.status}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">{lastResponse.message}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Button onClick={() => void handleExport(format)} disabled={busy}>
                  <Download className="h-4 w-4" />
                  {busy ? "Requesting..." : `Request ${format.toUpperCase()} Export`}
                </Button>
                <Button variant="outline" onClick={() => setShowLatexModal(true)}>
                  <Code2 className="h-4 w-4" />
                  Preview LaTeX Source
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="rounded-xl border border-border bg-secondary/45 p-4">
          <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>Final Preview</span>
            <span>{activeTemplateName}</span>
          </div>
          <A4Preview>
            <RenderResumeTemplate profile={profile} settings={editorSettings} />
          </A4Preview>
        </div>
      </div>

      <Dialog
        open={showLatexModal}
        onClose={() => setShowLatexModal(false)}
        title="LaTeX Source Preview (.tex)"
        description="Generated locally from your active resume profile. Server-side PDF compilation will connect in a later phase."
        maxWidthClass="max-w-3xl"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowLatexModal(false)}>
              Close
            </Button>
            <Button size="sm" onClick={() => void handleCopyLatex()}>
              <Copy className="h-3.5 w-3.5" />
              Copy LaTeX
            </Button>
          </>
        }
      >
        <pre className="max-h-[60vh] overflow-auto rounded-lg border border-border bg-secondary p-4 font-mono text-xs leading-relaxed text-foreground">
          {latexSource}
        </pre>
      </Dialog>
    </AppShell>
  );
}
