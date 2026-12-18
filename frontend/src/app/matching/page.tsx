"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  Info,
  RefreshCw,
  Sparkles,
  XCircle,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, LoadingPanel } from "@/components/ui/empty-state";
import { getErrorMessage } from "@/lib/errors";
import { computeResumeMatchReport } from "@/lib/matching";
import { useToast } from "@/providers/toast-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import {
  isUuid,
  mapApiToMatchReport,
  mapProfileToApi,
} from "@/services/api-mappers";
import { resumeService } from "@/services/resume-service";

export default function MatchingPage() {
  const router = useRouter();
  const {
    profile,
    backendProfileId,
    setProfile,
    activeJdId,
    analysis,
    matchReport,
    matchDisclaimer,
    setMatchResult,
    editorSettings,
    setActiveResume,
  } = useWorkspace();
  const { toast } = useToast();

  const [loadingMatch, setLoadingMatch] = useState(false);
  const [tailoring, setTailoring] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const fallbackReport = useMemo(
    () => computeResumeMatchReport(profile, analysis),
    [profile, analysis]
  );

  const activeReport = matchReport ?? fallbackReport;

  const runBackendMatch = async () => {
    if (loadingMatch) return;
    setApiError(null);
    if (!isUuid(activeJdId)) {
      setApiError(
        "Submit a job description to the backend first to run POST /api/v1/jd/{jd_id}/match."
      );
      return;
    }

    setLoadingMatch(true);
    try {
      let profileId = backendProfileId;
      if (!profileId) {
        const createdProfile = await resumeService.createProfile(mapProfileToApi(profile));
        profileId = createdProfile.data.id;
        setProfile(profile, profileId);
      }
      const response = await resumeService.matchProfileToJd(activeJdId, profileId);
      setMatchResult(
        mapApiToMatchReport(response.data, profile),
        response.data.disclaimer
      );
      toast({
        title: "Match refreshed from backend",
        description: "Returned deterministic comparison from MockLLMProvider.",
        variant: "success",
      });
    } catch (error) {
      const message = getErrorMessage(error);
      setApiError(message);
      toast({ title: "Match request failed", description: message, variant: "error" });
    } finally {
      setLoadingMatch(false);
    }
  };

  useEffect(() => {
    if (isUuid(activeJdId) && backendProfileId && !matchReport) {
      void runBackendMatch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeJdId, backendProfileId]);

  const handleTailorResume = async () => {
    if (tailoring) return;
    setApiError(null);
    setTailoring(true);
    try {
      let profileId = backendProfileId;
      if (!profileId) {
        const createdProfile = await resumeService.createProfile(mapProfileToApi(profile));
        profileId = createdProfile.data.id;
        setProfile(profile, profileId);
      }

      const response = await resumeService.tailorResume({
        profile_id: profileId,
        jd_id: isUuid(activeJdId) ? activeJdId : null,
        template_id: editorSettings.templateId,
      });

      setActiveResume(response.data);
      toast({
        title: "Demonstration tailored draft created",
        description: "User facts preserved separately from mock AI suggestions.",
        variant: "success",
      });
      router.push("/editor");
    } catch (error) {
      const message = getErrorMessage(error);
      setApiError(message);
      toast({ title: "Tailoring request failed", description: message, variant: "error" });
    } finally {
      setTailoring(false);
    }
  };

  return (
    <AppShell
      title="Resume Matching"
      description={`Direct comparison between your master profile and ${analysis.jobTitle} at ${analysis.company}.`}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "JD Analysis", href: "/jd-analysis" },
        { label: "Resume Matching" },
      ]}
      actions={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void runBackendMatch()}
            disabled={loadingMatch || tailoring}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingMatch ? "animate-spin" : ""}`} />
            Refresh Match
          </Button>
          <Button size="sm" onClick={() => void handleTailorResume()} disabled={tailoring}>
            <Sparkles className="h-3.5 w-3.5" />
            {tailoring ? "Creating Draft..." : "Generate Demo Tailored Resume"}
          </Button>
        </>
      }
    >
      <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>
          <strong className="text-foreground">Factual gap view (no ATS scores):</strong>{" "}
          {matchDisclaimer ??
            "ResumeAI avoids synthetic percentage scores. Connect to a backend JD to load MockLLMProvider match results directly."}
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

      {loadingMatch ? (
        <LoadingPanel label="Matching profile against job description on FastAPI..." />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Matched Skills</p>
                  <p className="mt-1 text-2xl font-semibold text-success">
                    {activeReport.matchedSkills.length}
                  </p>
                </div>
                <CheckCircle2 className="h-6 w-6 text-success" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Requires Verification</p>
                  <p className="mt-1 text-2xl font-semibold text-warning">
                    {activeReport.verificationSkills.length}
                  </p>
                </div>
                <AlertTriangle className="h-6 w-6 text-warning" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Missing Skills</p>
                  <p className="mt-1 text-2xl font-semibold text-danger">
                    {activeReport.missingSkills.length}
                  </p>
                </div>
                <XCircle className="h-6 w-6 text-danger" />
              </CardContent>
            </Card>
          </div>

          <div className="mb-6 grid gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  Matched Skills
                </CardTitle>
                <CardDescription className="text-xs">Explicitly evidenced in your profile.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {activeReport.matchedSkills.length === 0 ? (
                  <EmptyState icon={CheckCircle2} title="No matched skills" description="Add skills in your profile wizard." className="py-6" />
                ) : (
                  activeReport.matchedSkills.map((item) => (
                    <div key={`${item.source}-${item.skill}`} className="rounded-md border border-success/20 bg-success-soft/50 px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">{item.skill}</span>
                        <Badge variant="outline" className="text-[10px] capitalize">{item.source}</Badge>
                      </div>
                      {item.evidence && (
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{item.evidence}</p>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  Skills Requiring Verification
                </CardTitle>
                <CardDescription className="text-xs">Confirm hands-on experience before listing.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {activeReport.verificationSkills.length === 0 ? (
                  <EmptyState icon={AlertTriangle} title="Nothing to verify" description="No indirect mentions detected." className="py-6" />
                ) : (
                  activeReport.verificationSkills.map((item) => (
                    <div key={`${item.source}-${item.skill}`} className="rounded-md border border-warning/25 bg-warning-soft/50 px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">{item.skill}</span>
                        <Badge variant="outline" className="text-[10px] capitalize">{item.source}</Badge>
                      </div>
                      {item.evidence && (
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{item.evidence}</p>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <XCircle className="h-4 w-4 text-danger" />
                  Missing Skills
                </CardTitle>
                <CardDescription className="text-xs">Add only if you genuinely hold them.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {activeReport.missingSkills.length === 0 ? (
                  <EmptyState icon={CheckCircle2} title="No missing skills" description="All JD skills appear in your profile." className="py-6" />
                ) : (
                  activeReport.missingSkills.map((item) => (
                    <div key={`${item.source}-${item.skill}`} className="rounded-md border border-danger/20 bg-danger-soft/40 px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">{item.skill}</span>
                        <Badge variant="outline" className="text-[10px] capitalize">{item.source}</Badge>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{item.evidence}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Briefcase className="h-4 w-4 text-primary" />
                  Relevant Experience
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeReport.relevantExperience.length === 0 ? (
                  <EmptyState icon={Briefcase} title="No direct overlaps found" description="Review experience bullets in your profile wizard." className="py-6" />
                ) : (
                  activeReport.relevantExperience.map((item) => (
                    <div key={item.id} className="rounded-lg border border-border bg-secondary/30 p-3.5 space-y-2">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {item.matchedTerms.map((term) => (
                          <Badge key={term} variant="indigo">{term}</Badge>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <FolderKanban className="h-4 w-4 text-primary" />
                  Relevant Projects
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeReport.relevantProjects.length === 0 ? (
                  <EmptyState icon={FolderKanban} title="No matching projects found" description="Add projects aligned with your target stack." className="py-6" />
                ) : (
                  activeReport.relevantProjects.map((item) => (
                    <div key={item.id} className="rounded-lg border border-border bg-secondary/30 p-3.5 space-y-2">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {item.matchedTerms.map((term) => (
                          <Badge key={term} variant="secondary">{term}</Badge>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-border pt-5">
            <Button asChild variant="outline">
              <Link href="/templates">
                Choose Template
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </>
      )}
    </AppShell>
  );
}
