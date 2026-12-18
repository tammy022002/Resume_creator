"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Briefcase,
  Check,
  Code2,
  FolderKanban,
  GraduationCap,
  Plus,
  Save,
  ScrollText,
  Trash2,
  UserRound,
  Wrench,
} from "lucide-react";

import { AlertCircle } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";
import { mapApiToProfile, mapProfileToApi } from "@/services/api-mappers";
import { resumeService } from "@/services/resume-service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldError, Input, Label, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useToast } from "@/providers/toast-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import type { ResumeProfile } from "@/types/resume";

const STEPS = [
  { id: "personal", label: "Personal Details", icon: UserRound },
  { id: "summary", label: "Summary", icon: ScrollText },
  { id: "experience", label: "Work Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Technical Skills", icon: Wrench },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "certifications", label: "Certifications", icon: Code2 },
  { id: "achievements", label: "Achievements", icon: Award },
] as const;

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  if (item === undefined) return list;
  copy.splice(target, 0, item);
  return copy;
}

export function ProfileWizard() {
  const router = useRouter();
  const { profile, backendProfileId, setProfile } = useWorkspace();
  const { toast } = useToast();

  const [draft, setDraft] = useState<ResumeProfile>(() => structuredClone(profile));
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const currentStep = STEPS[stepIndex]!;

  const validateCurrentStep = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (currentStep.id === "personal") {
      if (!draft.personal.fullName.trim()) {
        nextErrors.fullName = "Full name is required.";
      }
      if (!draft.personal.email.trim()) {
        nextErrors.email = "Email address is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.personal.email.trim())) {
        nextErrors.email = "Enter a valid email address.";
      }
    }
    if (currentStep.id === "summary" && draft.summary.trim().length > 0 && draft.summary.trim().length < 25) {
      nextErrors.summary = "Write at least 25 characters or leave blank.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (notify = true): Promise<boolean> => {
    if (saving) return false;
    setApiError(null);
    setSaving(true);
    try {
      const apiPayload = mapProfileToApi(draft);
      const response = backendProfileId
        ? await resumeService.updateMyProfile(apiPayload)
        : await resumeService.createProfile(apiPayload);
      const synced = mapApiToProfile(response.data);
      setProfile(synced, response.data.id);
      setDraft(structuredClone(synced));
      if (notify) {
        toast({
          title: "Profile saved to backend",
          description: "Synced with FastAPI profile store.",
          variant: "success",
        });
      }
      return true;
    } catch (error) {
      const message = getErrorMessage(error);
      setApiError(message);
      // Preserve user edits locally even when API request fails
      setProfile(structuredClone(draft));
      toast({
        title: "Saved locally (API error)",
        description: message,
        variant: "error",
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const goNext = async () => {
    if (!validateCurrentStep() || saving) return;
    await handleSave(false);
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      toast({
        title: "Master profile saved",
        description: "Moving to job description analysis.",
        variant: "success",
      });
      router.push("/jd-analysis");
    }
  };

  const goPrev = () => {
    setErrors({});
    setStepIndex((i) => Math.max(0, i - 1));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      {/* Stepper rail */}
      <aside className="rounded-lg border border-border bg-surface p-2.5 h-fit">
        <ol className="space-y-1">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const active = idx === stepIndex;
            const completed = idx < stepIndex;
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (validateCurrentStep()) {
                      handleSave(false);
                      setStepIndex(idx);
                    }
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "bg-accent-soft text-primary"
                      : completed
                        ? "text-foreground hover:bg-accent"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                      active && "border-primary bg-primary text-primary-foreground",
                      completed && "border-success/40 bg-success-soft text-success",
                      !active && !completed && "border-border text-muted-foreground"
                    )}
                  >
                    {completed ? <Check className="h-3 w-3" /> : idx + 1}
                  </span>
                  <Icon className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  <span className="truncate">{step.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </aside>

      {/* Active step form */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="font-mono text-[11px] font-medium text-primary">
              Step {stepIndex + 1} of {STEPS.length}
            </p>
            <CardTitle className="mt-0.5 text-lg">{currentStep.label}</CardTitle>
            <CardDescription>
              All entries save to your reusable master profile locally.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => void handleSave(true)} disabled={saving}>
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          {apiError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{apiError} — Your entered data was preserved locally.</span>
            </div>
          )}
          {/* 1. Personal Details */}
          {currentStep.id === "personal" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="p-name">Full Name *</Label>
                <Input
                  id="p-name"
                  value={draft.personal.fullName}
                  onChange={(e) =>
                    setDraft({ ...draft, personal: { ...draft.personal, fullName: e.target.value } })
                  }
                />
                <FieldError message={errors.fullName} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-headline">Professional Headline</Label>
                <Input
                  id="p-headline"
                  value={draft.personal.headline}
                  onChange={(e) =>
                    setDraft({ ...draft, personal: { ...draft.personal, headline: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-email">Email *</Label>
                <Input
                  id="p-email"
                  type="email"
                  value={draft.personal.email}
                  onChange={(e) =>
                    setDraft({ ...draft, personal: { ...draft.personal, email: e.target.value } })
                  }
                />
                <FieldError message={errors.email} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-phone">Phone</Label>
                <Input
                  id="p-phone"
                  value={draft.personal.phone}
                  onChange={(e) =>
                    setDraft({ ...draft, personal: { ...draft.personal, phone: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-location">Location</Label>
                <Input
                  id="p-location"
                  value={draft.personal.location}
                  onChange={(e) =>
                    setDraft({ ...draft, personal: { ...draft.personal, location: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-linkedin">LinkedIn URL</Label>
                <Input
                  id="p-linkedin"
                  value={draft.personal.linkedin}
                  onChange={(e) =>
                    setDraft({ ...draft, personal: { ...draft.personal, linkedin: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-github">GitHub URL</Label>
                <Input
                  id="p-github"
                  value={draft.personal.github}
                  onChange={(e) =>
                    setDraft({ ...draft, personal: { ...draft.personal, github: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-website">Portfolio / Website</Label>
                <Input
                  id="p-website"
                  value={draft.personal.website}
                  onChange={(e) =>
                    setDraft({ ...draft, personal: { ...draft.personal, website: e.target.value } })
                  }
                />
              </div>
            </div>
          )}

          {/* 2. Summary */}
          {currentStep.id === "summary" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="p-summary">Professional Summary</Label>
                <span className="text-xs text-muted-foreground">
                  {draft.summary.trim().split(/\s+/).filter(Boolean).length} words
                </span>
              </div>
              <Textarea
                id="p-summary"
                rows={7}
                className="min-h-[160px] leading-relaxed"
                placeholder="Summarize your core strengths, domain focus, and notable outcomes in 2–4 concise sentences."
                value={draft.summary}
                onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              />
              <FieldError message={errors.summary} />
            </div>
          )}

          {/* 3. Work Experience */}
          {currentStep.id === "experience" && (
            <div className="space-y-4">
              {draft.experience.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No work experience added"
                  description="Add internships, full-time roles, or contract engagements."
                />
              ) : (
                draft.experience.map((exp, idx) => (
                  <div key={exp.id} className="rounded-lg border border-border bg-secondary/20 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        Role {idx + 1}: {exp.role || "Untitled Role"}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={idx === 0}
                          onClick={() =>
                            setDraft({ ...draft, experience: moveItem(draft.experience, idx, -1) })
                          }
                          aria-label="Move experience up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={idx === draft.experience.length - 1}
                          onClick={() =>
                            setDraft({ ...draft, experience: moveItem(draft.experience, idx, 1) })
                          }
                          aria-label="Move experience down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              experience: draft.experience.filter((item) => item.id !== exp.id),
                            })
                          }
                          aria-label="Delete experience"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        placeholder="Job title"
                        value={exp.role}
                        onChange={(e) => {
                          const next = [...draft.experience];
                          next[idx] = { ...exp, role: e.target.value };
                          setDraft({ ...draft, experience: next });
                        }}
                      />
                      <Input
                        placeholder="Company"
                        value={exp.company}
                        onChange={(e) => {
                          const next = [...draft.experience];
                          next[idx] = { ...exp, company: e.target.value };
                          setDraft({ ...draft, experience: next });
                        }}
                      />
                      <Input
                        placeholder="Location"
                        value={exp.location}
                        onChange={(e) => {
                          const next = [...draft.experience];
                          next[idx] = { ...exp, location: e.target.value };
                          setDraft({ ...draft, experience: next });
                        }}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          placeholder="Start (e.g. 2023-01)"
                          value={exp.startDate}
                          onChange={(e) => {
                            const next = [...draft.experience];
                            next[idx] = { ...exp, startDate: e.target.value };
                            setDraft({ ...draft, experience: next });
                          }}
                        />
                        <Input
                          placeholder={exp.current ? "Present" : "End (e.g. 2024-12)"}
                          disabled={exp.current}
                          value={exp.current ? "" : exp.endDate}
                          onChange={(e) => {
                            const next = [...draft.experience];
                            next[idx] = { ...exp, endDate: e.target.value };
                            setDraft({ ...draft, experience: next });
                          }}
                        />
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={(e) => {
                          const next = [...draft.experience];
                          next[idx] = { ...exp, current: e.target.checked };
                          setDraft({ ...draft, experience: next });
                        }}
                        className="rounded border-border"
                      />
                      I currently work in this role
                    </label>

                    <div className="space-y-2">
                      <Label>Key Bullet Points</Label>
                      {exp.bullets.map((bullet, bIdx) => (
                        <div key={bIdx} className="flex gap-2">
                          <Input
                            value={bullet}
                            placeholder="Describe an action and measurable result..."
                            onChange={(e) => {
                              const bullets = [...exp.bullets];
                              bullets[bIdx] = e.target.value;
                              const next = [...draft.experience];
                              next[idx] = { ...exp, bullets };
                              setDraft({ ...draft, experience: next });
                            }}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              const bullets = exp.bullets.filter((_, i) => i !== bIdx);
                              const next = [...draft.experience];
                              next[idx] = { ...exp, bullets };
                              setDraft({ ...draft, experience: next });
                            }}
                            aria-label="Remove bullet"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const next = [...draft.experience];
                          next[idx] = { ...exp, bullets: [...exp.bullets, ""] };
                          setDraft({ ...draft, experience: next });
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add bullet
                      </Button>
                    </div>
                  </div>
                ))
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    experience: [
                      ...draft.experience,
                      {
                        id: `exp-${Date.now()}`,
                        role: "",
                        company: "",
                        location: "",
                        startDate: "",
                        endDate: "",
                        current: false,
                        bullets: [""],
                      },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Work Experience
              </Button>
            </div>
          )}

          {/* 4. Education */}
          {currentStep.id === "education" && (
            <div className="space-y-4">
              {draft.education.map((edu, idx) => (
                <div key={edu.id} className="rounded-lg border border-border bg-secondary/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Education {idx + 1}</span>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === 0}
                        onClick={() => setDraft({ ...draft, education: moveItem(draft.education, idx, -1) })}
                        aria-label="Move education up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === draft.education.length - 1}
                        onClick={() => setDraft({ ...draft, education: moveItem(draft.education, idx, 1) })}
                        aria-label="Move education down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          setDraft({ ...draft, education: draft.education.filter((e) => e.id !== edu.id) })
                        }
                        aria-label="Delete education"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      placeholder="Degree / Program"
                      value={edu.degree}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...edu, degree: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                    />
                    <Input
                      placeholder="Institution"
                      value={edu.institution}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...edu, institution: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                    />
                    <Input
                      placeholder="Location"
                      value={edu.location}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...edu, location: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                    />
                    <Input
                      placeholder="GPA (optional)"
                      value={edu.gpa}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...edu, gpa: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                    />
                    <Input
                      placeholder="Start year"
                      value={edu.startDate}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...edu, startDate: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                    />
                    <Input
                      placeholder="End year"
                      value={edu.endDate}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...edu, endDate: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                    />
                  </div>
                  <Input
                    placeholder="Relevant coursework (optional)"
                    value={edu.coursework}
                    onChange={(e) => {
                      const next = [...draft.education];
                      next[idx] = { ...edu, coursework: e.target.value };
                      setDraft({ ...draft, education: next });
                    }}
                  />
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    education: [
                      ...draft.education,
                      {
                        id: `edu-${Date.now()}`,
                        degree: "",
                        institution: "",
                        location: "",
                        startDate: "",
                        endDate: "",
                        gpa: "",
                        coursework: "",
                      },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Education
              </Button>
            </div>
          )}

          {/* 5. Technical Skills */}
          {currentStep.id === "skills" && (
            <div className="space-y-4">
              {draft.skillGroups.map((group, idx) => (
                <div key={group.id} className="rounded-lg border border-border bg-secondary/20 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      className="max-w-xs"
                      placeholder="Category (e.g. Languages)"
                      value={group.category}
                      onChange={(e) => {
                        const next = [...draft.skillGroups];
                        next[idx] = { ...group, category: e.target.value };
                        setDraft({ ...draft, skillGroups: next });
                      }}
                    />
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === 0}
                        onClick={() =>
                          setDraft({ ...draft, skillGroups: moveItem(draft.skillGroups, idx, -1) })
                        }
                        aria-label="Move skill group up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === draft.skillGroups.length - 1}
                        onClick={() =>
                          setDraft({ ...draft, skillGroups: moveItem(draft.skillGroups, idx, 1) })
                        }
                        aria-label="Move skill group down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            skillGroups: draft.skillGroups.filter((g) => g.id !== group.id),
                          })
                        }
                        aria-label="Delete skill group"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Skills (comma-separated)</Label>
                    <Input
                      placeholder="TypeScript, React, Next.js..."
                      value={group.skills.join(", ")}
                      onChange={(e) => {
                        const next = [...draft.skillGroups];
                        next[idx] = {
                          ...group,
                          skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                        };
                        setDraft({ ...draft, skillGroups: next });
                      }}
                    />
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    skillGroups: [
                      ...draft.skillGroups,
                      { id: `skill-${Date.now()}`, category: "", skills: [] },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Skill Category
              </Button>
            </div>
          )}

          {/* 6. Projects */}
          {currentStep.id === "projects" && (
            <div className="space-y-4">
              {draft.projects.map((proj, idx) => (
                <div key={proj.id} className="rounded-lg border border-border bg-secondary/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Project {idx + 1}</span>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === 0}
                        onClick={() => setDraft({ ...draft, projects: moveItem(draft.projects, idx, -1) })}
                        aria-label="Move project up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === draft.projects.length - 1}
                        onClick={() => setDraft({ ...draft, projects: moveItem(draft.projects, idx, 1) })}
                        aria-label="Move project down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          setDraft({ ...draft, projects: draft.projects.filter((p) => p.id !== proj.id) })
                        }
                        aria-label="Delete project"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      placeholder="Project name"
                      value={proj.name}
                      onChange={(e) => {
                        const next = [...draft.projects];
                        next[idx] = { ...proj, name: e.target.value };
                        setDraft({ ...draft, projects: next });
                      }}
                    />
                    <Input
                      placeholder="Tech stack (comma-separated)"
                      value={proj.techStack.join(", ")}
                      onChange={(e) => {
                        const next = [...draft.projects];
                        next[idx] = {
                          ...proj,
                          techStack: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                        };
                        setDraft({ ...draft, projects: next });
                      }}
                    />
                  </div>
                  <Input
                    placeholder="Repository or live link"
                    value={proj.link}
                    onChange={(e) => {
                      const next = [...draft.projects];
                      next[idx] = { ...proj, link: e.target.value };
                      setDraft({ ...draft, projects: next });
                    }}
                  />
                  <div className="space-y-2">
                    <Label>Highlights</Label>
                    {proj.highlights.map((h, hIdx) => (
                      <div key={hIdx} className="flex gap-2">
                        <Input
                          value={h}
                          placeholder="Key technical outcome..."
                          onChange={(e) => {
                            const highlights = [...proj.highlights];
                            highlights[hIdx] = e.target.value;
                            const next = [...draft.projects];
                            next[idx] = { ...proj, highlights };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const highlights = proj.highlights.filter((_, i) => i !== hIdx);
                            const next = [...draft.projects];
                            next[idx] = { ...proj, highlights };
                            setDraft({ ...draft, projects: next });
                          }}
                          aria-label="Remove highlight"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const next = [...draft.projects];
                        next[idx] = { ...proj, highlights: [...proj.highlights, ""] };
                        setDraft({ ...draft, projects: next });
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add highlight
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    projects: [
                      ...draft.projects,
                      { id: `proj-${Date.now()}`, name: "", role: "", techStack: [], link: "", highlights: [""] },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Project
              </Button>
            </div>
          )}

          {/* 7. Certifications */}
          {currentStep.id === "certifications" && (
            <div className="space-y-4">
              {draft.certifications.map((cert, idx) => (
                <div key={cert.id} className="rounded-lg border border-border bg-secondary/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Certification {idx + 1}</span>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === 0}
                        onClick={() =>
                          setDraft({ ...draft, certifications: moveItem(draft.certifications, idx, -1) })
                        }
                        aria-label="Move certification up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === draft.certifications.length - 1}
                        onClick={() =>
                          setDraft({ ...draft, certifications: moveItem(draft.certifications, idx, 1) })
                        }
                        aria-label="Move certification down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            certifications: draft.certifications.filter((c) => c.id !== cert.id),
                          })
                        }
                        aria-label="Delete certification"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      placeholder="Certification name"
                      value={cert.name}
                      onChange={(e) => {
                        const next = [...draft.certifications];
                        next[idx] = { ...cert, name: e.target.value };
                        setDraft({ ...draft, certifications: next });
                      }}
                    />
                    <Input
                      placeholder="Issuer"
                      value={cert.issuer}
                      onChange={(e) => {
                        const next = [...draft.certifications];
                        next[idx] = { ...cert, issuer: e.target.value };
                        setDraft({ ...draft, certifications: next });
                      }}
                    />
                    <Input
                      placeholder="Year"
                      value={cert.date}
                      onChange={(e) => {
                        const next = [...draft.certifications];
                        next[idx] = { ...cert, date: e.target.value };
                        setDraft({ ...draft, certifications: next });
                      }}
                    />
                    <Input
                      placeholder="Credential ID (optional)"
                      value={cert.credentialId}
                      onChange={(e) => {
                        const next = [...draft.certifications];
                        next[idx] = { ...cert, credentialId: e.target.value };
                        setDraft({ ...draft, certifications: next });
                      }}
                    />
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    certifications: [
                      ...draft.certifications,
                      { id: `cert-${Date.now()}`, name: "", issuer: "", date: "", credentialId: "" },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Certification
              </Button>
            </div>
          )}

          {/* 8. Achievements */}
          {currentStep.id === "achievements" && (
            <div className="space-y-4">
              {draft.achievements.map((ach, idx) => (
                <div key={ach.id} className="rounded-lg border border-border bg-secondary/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Achievement {idx + 1}</span>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === 0}
                        onClick={() =>
                          setDraft({ ...draft, achievements: moveItem(draft.achievements, idx, -1) })
                        }
                        aria-label="Move achievement up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={idx === draft.achievements.length - 1}
                        onClick={() =>
                          setDraft({ ...draft, achievements: moveItem(draft.achievements, idx, 1) })
                        }
                        aria-label="Move achievement down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            achievements: draft.achievements.filter((a) => a.id !== ach.id),
                          })
                        }
                        aria-label="Delete achievement"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Input
                      placeholder="Award or milestone title"
                      value={ach.title}
                      onChange={(e) => {
                        const next = [...draft.achievements];
                        next[idx] = { ...ach, title: e.target.value };
                        setDraft({ ...draft, achievements: next });
                      }}
                    />
                    <Input
                      placeholder="Organization / Issuer"
                      value={ach.issuer}
                      onChange={(e) => {
                        const next = [...draft.achievements];
                        next[idx] = { ...ach, issuer: e.target.value };
                        setDraft({ ...draft, achievements: next });
                      }}
                    />
                    <Input
                      placeholder="Year"
                      value={ach.year}
                      onChange={(e) => {
                        const next = [...draft.achievements];
                        next[idx] = { ...ach, year: e.target.value };
                        setDraft({ ...draft, achievements: next });
                      }}
                    />
                  </div>
                  <Textarea
                    rows={2}
                    placeholder="Short description of impact or recognition"
                    value={ach.description}
                    onChange={(e) => {
                      const next = [...draft.achievements];
                      next[idx] = { ...ach, description: e.target.value };
                      setDraft({ ...draft, achievements: next });
                    }}
                  />
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    achievements: [
                      ...draft.achievements,
                      { id: `ach-${Date.now()}`, title: "", issuer: "", year: "", description: "" },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Achievement
              </Button>
            </div>
          )}
        </CardContent>

        <CardFooter className="justify-between">
          <Button variant="outline" onClick={goPrev} disabled={stepIndex === 0}>
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button onClick={() => void goNext()} disabled={saving}>
            {saving
              ? "Saving..."
              : stepIndex === STEPS.length - 1
                ? "Save & Continue to Analysis"
                : "Save & Next"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
