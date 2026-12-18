import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FilePenLine,
  GitCompareArrows,
  LayoutTemplate,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";

import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { A4Preview } from "@/components/resume/a4-preview";
import { TEMPLATES } from "@/components/resume/template-meta";
import { RenderResumeTemplate } from "@/components/resume/templates/render-template";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DEFAULT_EDITOR_SETTINGS, SAMPLE_PROFILE } from "@/data/mock-data";

const FEATURES = [
  {
    icon: UploadCloud,
    title: "Structured Job Description Intake",
    description:
      "Paste a role description directly or upload PDF and DOCX files with immediate validation and structured preview.",
  },
  {
    icon: GitCompareArrows,
    title: "Evidence-Based Skill Matching",
    description:
      "See exactly which required skills appear in your profile, which are missing, and which need manual verification—without fake scores.",
  },
  {
    icon: LayoutTemplate,
    title: "Six Print-Ready A4 Templates",
    description:
      "Switch cleanly between ATS-focused, modern minimalist, two-column, and LaTeX-inspired layouts while preserving your content.",
  },
  {
    icon: FilePenLine,
    title: "Split-Screen Precision Editor",
    description:
      "Reorder sections, refine bullet points, tune typography and density, undo edits, and preview the final A4 page in real time.",
  },
  {
    icon: FileCheck2,
    title: "Reusable Master Profile",
    description:
      "Maintain one structured career profile across experience, projects, education, skills, certifications, and achievements.",
  },
  {
    icon: ShieldCheck,
    title: "Calm, Transparent Workflow",
    description:
      "No hidden rewriting or opaque scoring. Every edit, keyword verification, and export choice stays firmly in your control.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Add a job description",
    description: "Paste the target role text or attach a PDF/DOCX specification.",
  },
  {
    step: "02",
    title: "Build or import your profile",
    description: "Enter structured experience and skills through the guided 8-step wizard.",
  },
  {
    step: "03",
    title: "Inspect requirements & gaps",
    description: "Review extracted responsibilities alongside matched and missing skills.",
  },
  {
    step: "04",
    title: "Select template, edit & export",
    description: "Tailor bullets in the split-screen editor and choose PDF, DOCX, or LaTeX.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <MarketingHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:py-22">
            <div className="space-y-6">
              <Badge variant="indigo">Phase 1 · Interactive Frontend Workspace</Badge>
              <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl leading-[1.08]">
                Build clear, role-aligned resumes without the clutter.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                ResumeAI turns a structured master profile and target job description into
                a refined, print-grade A4 resume. Compare requirements honestly, edit side
                by side, and choose from six clean ATS, modern, and LaTeX templates.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg">
                  <Link href="/job-description">
                    Create Resume
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/templates">Explore Templates</Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                  6 realistic A4 templates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                  No fake ATS scores
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                  Light & dark themes
                </span>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[400px] lg:max-w-[430px]">
              <A4Preview>
                <RenderResumeTemplate
                  profile={SAMPLE_PROFILE}
                  settings={{ ...DEFAULT_EDITOR_SETTINGS, templateId: "modern-minimal" }}
                />
              </A4Preview>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="mb-10 max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Capabilities
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Designed for accuracy, speed, and readability
            </h2>
            <p className="text-sm text-muted-foreground">
              Every screen is built around structured career data so switching layouts or
              targeting a new role never forces you to start from scratch.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="transition-colors hover:border-border-strong">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-secondary text-primary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-y border-border bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="mb-10 max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Workflow
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Four focused steps from JD to ready draft
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-border bg-background p-5 space-y-2"
                >
                  <span className="font-mono text-xs font-semibold text-primary">
                    {item.step}
                  </span>
                  <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Template Showcase */}
        <section id="templates" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Templates
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Six distinct layouts built on real A4 proportions
              </h2>
              <p className="text-sm text-muted-foreground">
                Classic ATS, modern minimalist, engineering-focused, two-column, and
                LaTeX-styled resumes ready for live preview.
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/templates">
                View all templates
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATES.slice(0, 3).map((tpl) => (
              <Link
                key={tpl.id}
                href="/templates"
                className="group rounded-lg border border-border bg-surface p-3.5 shadow-subtle transition-all hover:border-primary/40 hover:shadow-elevated"
              >
                <div className="mb-3 overflow-hidden rounded border border-border bg-secondary/40 p-2">
                  <A4Preview>
                    <RenderResumeTemplate
                      profile={SAMPLE_PROFILE}
                      settings={{ ...DEFAULT_EDITOR_SETTINGS, templateId: tpl.id }}
                    />
                  </A4Preview>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {tpl.name}
                  </h3>
                  <Badge variant="outline">{tpl.category}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {tpl.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-border bg-surface">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:flex-row sm:items-center sm:px-6">
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Ready to tailor your next application?
              </h2>
              <p className="text-sm text-muted-foreground">
                Start with a sample job description or enter your own profile details.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
              <Button asChild>
                <Link href="/job-description">
                  Create Resume
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
