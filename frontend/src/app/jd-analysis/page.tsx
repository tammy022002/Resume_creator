"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Briefcase, CheckCircle2, Info, MapPin, RefreshCw } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingPanel } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/providers/toast-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import { isUuid, mapApiToAnalysis } from "@/services/api-mappers";
import { resumeService } from "@/services/resume-service";

export default function JdAnalysisPage() {
  const {
    jobDescriptions,
    activeJdId,
    setActiveJdId,
    analysis,
    analysisDisclaimer,
    setAnalysis,
  } = useWorkspace();
  const { toast } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleAnalyze = async (jdId: string) => {
    if (refreshing) return;
    setActiveJdId(jdId);
    setApiError(null);

    if (!isUuid(jdId)) {
      setApiError(
        "This item is a local placeholder. Submit or upload it on the Job Description page to run live backend mock analysis."
      );
      return;
    }

    setRefreshing(true);
    try {
      const response = await resumeService.analyzeJobDescription(jdId);
      setAnalysis(mapApiToAnalysis(response.data), response.data.disclaimer);
      toast({
        title: "Mock analysis refreshed from API",
        description: `${response.data.job_title} at ${response.data.company}`,
        variant: "success",
      });
    } catch (error) {
      const message = getErrorMessage(error);
      setApiError(message);
      toast({
        title: "Analysis request failed",
        description: message,
        variant: "error",
      });
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <AppShell
      title="Job Description Analysis"
      description="Structured breakdown returned by POST /api/v1/jd/{jd_id}/analyze (MockLLMProvider)."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "JD Analysis" },
      ]}
      actions={
        <>
          <Select
            aria-label="Select saved job description"
            value={activeJdId}
            disabled={refreshing}
            onChange={(e) => void handleAnalyze(e.target.value)}
            className="w-60"
          >
            {jobDescriptions.map((jd) => (
              <option key={jd.id} value={jd.id}>
                {jd.title} — {jd.company}
              </option>
            ))}
          </Select>
          <Button asChild size="sm">
            <Link href="/matching">
              View Resume Match
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </>
      }
    >
      <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-primary/20 bg-accent-soft px-4 py-3 text-xs text-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>
          <strong>Demonstration analysis:</strong>{" "}
          {analysisDisclaimer ??
            "Produced by MockLLMProvider using deterministic keyword rules. Not produced by Gemini or any live LLM."}
        </p>
      </div>

      {apiError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-xs text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {refreshing ? (
        <LoadingPanel label="Requesting mock analysis from FastAPI..." />
      ) : (
        <div className="space-y-6">
          <Card>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold tracking-tight text-foreground">
                    {analysis.jobTitle}
                  </h2>
                  <Badge variant="indigo">
                    {isUuid(activeJdId) ? "API Analyzed (Mock)" : "Local Sample"}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5" />
                    {analysis.company}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {analysis.location}
                  </span>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleAnalyze(activeJdId)}
                disabled={refreshing}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Run Backend Analysis
              </Button>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Required Skills</CardTitle>
                <CardDescription>Core competencies extracted from the role.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {analysis.requiredSkills.map((skill) => (
                  <Badge key={skill} variant="indigo">
                    {skill}
                  </Badge>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Preferred Skills</CardTitle>
                <CardDescription>Helpful additions and bonus experience.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {analysis.preferredSkills.length === 0 ? (
                  <span className="text-xs text-muted-foreground">None separately detected.</span>
                ) : (
                  analysis.preferredSkills.map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Responsibilities</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5 text-sm text-foreground/90">
                  {analysis.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex gap-2.5 leading-relaxed">
                      <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Experience Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="rounded-md border border-border bg-secondary/40 px-3.5 py-2.5 text-sm font-medium text-foreground">
                    {analysis.experienceRequirement}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Qualifications</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1.5 pl-4 text-sm text-foreground/90">
                    {analysis.qualifications.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Extracted Keywords</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {analysis.keywords.map((kw) => (
                <Badge key={kw} variant="outline">
                  {kw}
                </Badge>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
