"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, ClipboardPaste, FileText, FileType2 } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { FileDropzone, type SelectedFileInfo } from "@/components/shared/file-dropzone";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingPanel } from "@/components/ui/empty-state";
import { FieldError, Input, Label, Textarea } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { SAMPLE_JOB_DESCRIPTIONS } from "@/data/mock-data";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/providers/toast-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import { mapApiToAnalysis, mapApiToJdInput } from "@/services/api-mappers";
import { resumeService } from "@/services/resume-service";

type InputMethod = "paste" | "pdf" | "docx";

export default function JobDescriptionPage() {
  const router = useRouter();
  const { jobDescriptions, activeJdId, addOrUpdateJobDescription, setAnalysis } =
    useWorkspace();
  const { toast } = useToast();

  const currentJd = jobDescriptions.find((j) => j.id === activeJdId) ?? jobDescriptions[0];

  const [method, setMethod] = useState<InputMethod>("paste");
  const [title, setTitle] = useState(currentJd?.title ?? "");
  const [company, setCompany] = useState(currentJd?.company ?? "");
  const [rawText, setRawText] = useState(currentJd?.rawText ?? "");
  const [selectedFile, setSelectedFile] = useState<SelectedFileInfo | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const handleMethodChange = (next: InputMethod) => {
    setMethod(next);
    setFileError(null);
    setFormError(null);
    setSelectedFile(null);
  };

  const handleLoadSample = () => {
    const sample = SAMPLE_JOB_DESCRIPTIONS[0];
    if (!sample) return;
    setMethod("paste");
    setTitle(sample.title);
    setCompany(sample.company);
    setRawText(sample.rawText);
    setFormError(null);
    setTitleError(undefined);
    toast({
      title: "Sample JD loaded",
      description: `${sample.title} at ${sample.company}`,
      variant: "info",
    });
  };

  const handleContinue = async () => {
    if (loading) return;
    setFormError(null);
    setTitleError(undefined);

    if (!title.trim()) {
      setTitleError("Please enter the target job title.");
      return;
    }

    if (method === "paste" && rawText.trim().length < 30) {
      setFormError("Please paste at least 30 characters of job description text to continue.");
      return;
    }

    if ((method === "pdf" || method === "docx") && !selectedFile) {
      setFileError(`Please upload a ${method.toUpperCase()} file before continuing.`);
      return;
    }

    setLoading(true);
    try {
      const jdResponse =
        method === "paste"
          ? await resumeService.createJobDescriptionText({
              title: title.trim(),
              company: company.trim() || "Target Company",
              raw_text: rawText.trim(),
            })
          : await resumeService.uploadJobDescription({
              file: selectedFile!.file,
              title: title.trim(),
              company: company.trim() || "Target Company",
            });

      const savedJd = mapApiToJdInput(jdResponse.data);
      addOrUpdateJobDescription(savedJd);

      const analysisResponse = await resumeService.analyzeJobDescription(savedJd.id);
      setAnalysis(
        mapApiToAnalysis(analysisResponse.data),
        analysisResponse.data.disclaimer
      );

      toast({
        title: "Job description saved to backend",
        description: `Mock analysis ready for ${savedJd.title}.`,
        variant: "success",
      });
      router.push("/resume-source");
    } catch (error) {
      const message = getErrorMessage(error);
      setFormError(message);
      toast({
        title: "Could not submit job description",
        description: message,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="Job Description"
      description="Submit a job description by pasting text or uploading a PDF/DOCX file to the FastAPI backend."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "Job Description" },
      ]}
      actions={
        <Button variant="outline" size="sm" onClick={handleLoadSample} disabled={loading}>
          Load Sample JD
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>Input Method</CardTitle>
                <CardDescription>Choose how to supply the job posting.</CardDescription>
              </div>
              <Tabs<InputMethod>
                value={method}
                onChange={handleMethodChange}
                options={[
                  { value: "paste", label: "Paste Text", icon: <ClipboardPaste className="h-3.5 w-3.5" /> },
                  { value: "pdf", label: "Upload PDF", icon: <FileText className="h-3.5 w-3.5" /> },
                  { value: "docx", label: "Upload DOCX", icon: <FileType2 className="h-3.5 w-3.5" /> },
                ]}
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="jd-title">Target Job Title *</Label>
                <Input
                  id="jd-title"
                  placeholder="e.g. Staff Full-Stack Engineer"
                  value={title}
                  disabled={loading}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (titleError) setTitleError(undefined);
                  }}
                />
                <FieldError message={titleError} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="jd-company">Company Name</Label>
                <Input
                  id="jd-company"
                  placeholder="e.g. Meridian Works"
                  value={company}
                  disabled={loading}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>

            {method === "paste" ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="jd-text">Job Description Text *</Label>
                  <span className="text-xs text-muted-foreground">
                    {rawText.trim().length} characters
                  </span>
                </div>
                <Textarea
                  id="jd-text"
                  rows={12}
                  disabled={loading}
                  className="min-h-[260px] font-sans leading-relaxed"
                  placeholder="Paste responsibilities, required skills, preferred qualifications, and experience details..."
                  value={rawText}
                  onChange={(e) => {
                    setRawText(e.target.value);
                    if (formError) setFormError(null);
                  }}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Upload {method.toUpperCase()} Job Description *</Label>
                <FileDropzone
                  acceptedExtensions={[method]}
                  selectedFile={selectedFile}
                  onSelect={(info) => {
                    setSelectedFile(info);
                    setFileError(null);
                    setFormError(null);
                  }}
                  onRemove={() => setSelectedFile(null)}
                  error={fileError}
                  onError={setFileError}
                  label={`Drop your ${method.toUpperCase()} job description here`}
                />
                <p className="text-xs text-muted-foreground">
                  Uploaded files are parsed server-side with PyMuPDF / python-docx and deleted immediately after text extraction.
                </p>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {loading && (
              <LoadingPanel label="Submitting job description and running mock analysis..." />
            )}
          </CardContent>

          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">
              Data entered here is preserved if a request fails.
            </span>
            <Button onClick={() => void handleContinue()} disabled={loading}>
              {loading ? "Submitting..." : "Submit & Continue"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Supported Inputs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs leading-relaxed text-muted-foreground">
              <p>Text posts go to <code className="font-mono text-foreground">POST /api/v1/jd/text</code>.</p>
              <p>PDF and DOCX uploads go to <code className="font-mono text-foreground">POST /api/v1/jd/upload</code>.</p>
              <div className="pt-2 flex flex-wrap gap-1.5">
                <Badge variant="outline">PDF up to 5 MB</Badge>
                <Badge variant="outline">DOCX up to 5 MB</Badge>
                <Badge variant="outline">Min 30 chars</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Saved Job Descriptions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {jobDescriptions.map((jd) => (
                <button
                  key={jd.id}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setMethod("paste");
                    setTitle(jd.title);
                    setCompany(jd.company);
                    setRawText(jd.rawText);
                    setFormError(null);
                    setTitleError(undefined);
                    toast({ title: "Loaded JD", description: jd.title, variant: "info" });
                  }}
                  className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-secondary cursor-pointer disabled:opacity-50"
                >
                  <p className="text-xs font-medium text-foreground">{jd.title}</p>
                  <p className="text-[11px] text-muted-foreground">{jd.company}</p>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
