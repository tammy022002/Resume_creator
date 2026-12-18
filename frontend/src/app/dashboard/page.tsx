"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Clock,
  FilePenLine,
  FileText,
  Plus,
  RotateCcw,
  UserRound,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { TEMPLATE_BY_ID } from "@/components/resume/template-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { isUuid } from "@/services/api-mappers";
import { resumeService } from "@/services/resume-service";
import { getErrorMessage } from "@/lib/errors";
import { useRouter } from "next/navigation";
import { useToast } from "@/providers/toast-provider";
import { useWorkspace } from "@/providers/workspace-provider";

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function DashboardPage() {
  const {
    profile,
    drafts,
    jobDescriptions,
    activity,
    backendOnline,
    refreshBackendState,
    resetDemoData,
    setActiveJdId,
    setActiveResume,
  } = useWorkspace();
  const router = useRouter();
  const { toast } = useToast();
  const [showEmptyPreview, setShowEmptyPreview] = useState(false);

  const openDraft = async (draftId: string) => {
    if (isUuid(draftId)) {
      try {
        const res = await resumeService.getResume(draftId);
        setActiveResume(res.data);
      } catch (error) {
        toast({ title: "Could not load draft from API", description: getErrorMessage(error), variant: "error" });
        return;
      }
    }
    router.push("/editor");
  };

  const visibleDrafts = showEmptyPreview ? [] : drafts;
  const visibleJds = showEmptyPreview ? [] : jobDescriptions;
  const visibleActivity = showEmptyPreview ? [] : activity;

  const totalSkills = profile.skillGroups.reduce((acc, g) => acc + g.skills.length, 0);

  return (
    <AppShell
      title={`Welcome back, ${profile.personal.fullName.split(" ")[0] || "there"}`}
      description="Manage your master profile, saved job descriptions, and tailored resume drafts."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Dashboard" },
      ]}
      actions={
        <>
          <Badge variant={backendOnline ? "success" : backendOnline === false ? "warning" : "secondary"}>
            {backendOnline ? "Backend Connected" : backendOnline === false ? "Backend Offline" : "Checking API..."}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refreshBackendState()}
          >
            Sync API
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowEmptyPreview((v) => !v)}
          >
            {showEmptyPreview ? "Show Data" : "Preview Empty"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              resetDemoData();
              setShowEmptyPreview(false);
              toast({
                title: "Sample data restored",
                description: "Workspace reset to default Phase 1 demo records.",
                variant: "info",
              });
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </Button>
          <Button asChild size="sm">
            <Link href="/job-description">
              <Plus className="h-4 w-4" />
              Create New Resume
            </Link>
          </Button>
        </>
      }
    >
      {/* Top KPI Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">Total Resumes</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight">{visibleDrafts.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {visibleDrafts.filter((d) => d.status === "Ready").length} marked ready
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">Saved Job Descriptions</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight">{visibleJds.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">Paste, PDF, or DOCX inputs</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">Master Profile Skills</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight">{totalSkills}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Across {profile.skillGroups.length} categories
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">Experience Entries</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight">
              {profile.experience.length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {profile.projects.length} projects linked
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Recent resumes */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Resumes</CardTitle>
                <CardDescription>Continue editing a tailored draft or start a new one.</CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/editor">Open Editor</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {visibleDrafts.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No resume drafts yet"
                  description="Start by adding a job description or building your master profile."
                  action={
                    <Button asChild size="sm">
                      <Link href="/job-description">Create New Resume</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="divide-y divide-border rounded-lg border border-border">
                  {visibleDrafts.map((draft) => {
                    const tplName = TEMPLATE_BY_ID[draft.templateId]?.name ?? draft.templateId;
                    return (
                      <div
                        key={draft.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-medium text-foreground">
                              {draft.title}
                            </p>
                            <Badge
                              variant={
                                draft.status === "Ready"
                                  ? "success"
                                  : draft.status === "In Review"
                                    ? "indigo"
                                    : "secondary"
                              }
                            >
                              {draft.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {tplName} · Updated {formatShortDate(draft.updatedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Button variant="outline" size="sm" onClick={() => void openDraft(draft.id)}>
                            <FilePenLine className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button asChild variant="ghost" size="sm">
                            <Link href="/download">Export</Link>
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent JDs */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Job Descriptions</CardTitle>
                <CardDescription>Select a role to view extracted requirements and skill matches.</CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/job-description">Add JD</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {visibleJds.length === 0 ? (
                <EmptyState
                  icon={BriefcaseBusiness}
                  title="No job descriptions uploaded"
                  description="Paste JD text or upload a PDF/DOCX file to tailor your resume."
                  action={
                    <Button asChild size="sm" variant="outline">
                      <Link href="/job-description">Upload Job Description</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="divide-y divide-border rounded-lg border border-border">
                  {visibleJds.map((jd) => (
                    <div
                      key={jd.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-medium text-foreground">
                            {jd.title}
                          </p>
                          <Badge variant="outline" className="uppercase text-[10px]">
                            {jd.sourceType}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {jd.company} · Saved {formatShortDate(jd.updatedAt)}
                        </p>
                      </div>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveJdId(jd.id)}
                      >
                        <Link href="/jd-analysis">
                          Analyze
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Saved Master Profile */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-soft text-primary">
                  <UserRound className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-sm">Saved Master Profile</CardTitle>
                  <CardDescription className="text-xs">
                    {profile.personal.fullName || "Incomplete profile"}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs font-medium text-foreground">
                {profile.personal.headline}
              </p>
              <dl className="grid grid-cols-2 gap-2.5 rounded-lg border border-border bg-secondary/40 p-3 text-xs">
                <div>
                  <dt className="text-muted-foreground">Roles</dt>
                  <dd className="font-semibold text-foreground">{profile.experience.length}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Projects</dt>
                  <dd className="font-semibold text-foreground">{profile.projects.length}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Certifications</dt>
                  <dd className="font-semibold text-foreground">{profile.certifications.length}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Achievements</dt>
                  <dd className="font-semibold text-foreground">{profile.achievements.length}</dd>
                </div>
              </dl>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/profile">Edit Master Profile</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Recent Activity</CardTitle>
              <CardDescription className="text-xs">Latest local workspace updates.</CardDescription>
            </CardHeader>
            <CardContent>
              {visibleActivity.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="No recent activity"
                  description="Your edits, uploads, and template changes will appear here."
                  className="py-6"
                />
              ) : (
                <ul className="space-y-3.5">
                  {visibleActivity.slice(0, 6).map((item) => (
                    <li key={item.id} className="flex gap-3 text-xs">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="font-medium text-foreground">{item.action}</p>
                        <p className="text-muted-foreground truncate">{item.detail}</p>
                        <p className="text-[11px] text-muted-foreground/80">{item.timestamp}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
