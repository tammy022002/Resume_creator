"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, ClipboardList, FileText, UploadCloud } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { FileDropzone, type SelectedFileInfo } from "@/components/shared/file-dropzone";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingPanel } from "@/components/ui/empty-state";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";
import { useToast } from "@/providers/toast-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import { resumeService } from "@/services/resume-service";

export default function ResumeSourcePage() {
  const router = useRouter();
  const {
    resumeSource,
    setResumeSource,
    uploadedResume,
    setUploadedResume,
    recordActivity,
  } = useWorkspace();
  const { toast } = useToast();

  const [selected, setSelected] = useState<"upload" | "form">(resumeSource ?? "form");
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileSelect = async (info: SelectedFileInfo) => {
    if (uploading) return;
    setFileError(null);
    setUploading(true);
    try {
      const response = await resumeService.uploadResume(info.file);
      const data = response.data;
      setUploadedResume({
        uploadId: data.upload_id,
        fileName: data.file_name,
        fileSizeBytes: data.file_size_bytes,
        fileType: data.file_type,
        extractedText: data.extracted_text,
        characterCount: data.character_count,
        pageCount: data.page_count,
        warning: data.warning,
        uploadedAt: data.uploaded_at,
      });
      recordActivity({
        action: "Uploaded resume document",
        detail: `${data.file_name} (${data.character_count} chars extracted)`,
        type: "resume",
      });
      toast({
        title: "Resume parsed successfully",
        description: `Extracted ${data.character_count} characters from ${data.file_name}.`,
        variant: "success",
      });
    } catch (error) {
      const message = getErrorMessage(error);
      setFileError(message);
      toast({
        title: "Resume upload failed",
        description: message,
        variant: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleContinue = () => {
    if (selected === "upload" && !uploadedResume) {
      setFileError("Please upload a PDF or DOCX resume before continuing.");
      return;
    }
    setResumeSource(selected);
    router.push(selected === "form" ? "/profile" : "/jd-analysis");
  };

  return (
    <AppShell
      title="Resume Source"
      description="Upload an existing PDF/DOCX resume for backend text extraction or enter details via the guided profile wizard."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "Job Description", href: "/job-description" },
        { label: "Resume Source" },
      ]}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setSelected("upload");
            setFileError(null);
          }}
          className={cn(
            "text-left rounded-lg border p-6 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            selected === "upload"
              ? "border-primary bg-accent-soft/40 shadow-subtle"
              : "border-border bg-surface hover:border-border-strong"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-primary">
              <UploadCloud className="h-5 w-5" />
            </div>
            {selected === "upload" && (
              <Badge variant="indigo">
                <CheckCircle2 className="h-3 w-3" />
                Selected
              </Badge>
            )}
          </div>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            Upload Existing Resume
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Extracts real text from PDF/DOCX via PyMuPDF and python-docx on the backend. Temporary files are removed immediately after parsing.
          </p>
          <p className="mt-4 text-xs font-medium text-muted-foreground">
            Accepted formats: PDF, DOCX · Max 5 MB
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelected("form");
            setFileError(null);
          }}
          className={cn(
            "text-left rounded-lg border p-6 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            selected === "form"
              ? "border-primary bg-accent-soft/40 shadow-subtle"
              : "border-border bg-surface hover:border-border-strong"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-primary">
              <ClipboardList className="h-5 w-5" />
            </div>
            {selected === "form" && (
              <Badge variant="indigo">
                <CheckCircle2 className="h-3 w-3" />
                Selected
              </Badge>
            )}
          </div>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            Create Resume Using Forms
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Use the guided 8-step master profile wizard and sync directly with FastAPI profile endpoints.
          </p>
          <p className="mt-4 text-xs font-medium text-muted-foreground">
            Recommended for structured editing and mock tailoring
          </p>
        </button>
      </div>

      {selected === "upload" && (
        <div className="mt-6 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Upload Resume File</CardTitle>
              <CardDescription>
                Posts multipart upload to <code className="font-mono text-foreground">POST /api/v1/resumes/upload</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FileDropzone
                acceptedExtensions={["pdf", "docx"]}
                selectedFile={
                  uploadedResume
                    ? {
                        fileName: uploadedResume.fileName,
                        fileSizeBytes: uploadedResume.fileSizeBytes,
                        extension: uploadedResume.fileType,
                      }
                    : null
                }
                onSelect={(info) => void handleFileSelect(info)}
                onRemove={() => {
                  setUploadedResume(null);
                  setFileError(null);
                }}
                error={fileError}
                onError={setFileError}
                label="Drag and drop your PDF or DOCX resume here"
              />
              {uploading && (
                <LoadingPanel label="Uploading and extracting document text..." />
              )}
            </CardContent>
          </Card>

          {uploadedResume?.extractedText && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4 text-primary" />
                    Extracted Text Preview
                  </CardTitle>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="success">Parsed</Badge>
                    <Badge variant="outline">
                      {uploadedResume.characterCount ?? uploadedResume.extractedText.length} chars
                    </Badge>
                    {uploadedResume.pageCount != null && (
                      <Badge variant="outline">
                        {uploadedResume.pageCount} page{uploadedResume.pageCount === 1 ? "" : "s"}
                      </Badge>
                    )}
                  </div>
                </div>
                {uploadedResume.warning && (
                  <CardDescription className="text-xs">{uploadedResume.warning}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <pre className="max-h-72 overflow-auto rounded-lg border border-border bg-secondary/50 p-4 font-sans text-xs leading-relaxed whitespace-pre-wrap text-foreground">
                  {uploadedResume.extractedText}
                </pre>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
        <Button variant="outline" onClick={() => router.push("/job-description")} disabled={uploading}>
          Back
        </Button>
        <Button onClick={handleContinue} disabled={uploading}>
          {selected === "form" ? "Open Profile Wizard" : "Continue to Analysis"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </AppShell>
  );
}
