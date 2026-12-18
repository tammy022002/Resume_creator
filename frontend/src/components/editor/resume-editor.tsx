"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Plus,
  Redo2,
  Save,
  Sparkles,
  Trash2,
  Undo2,
} from "lucide-react";

import { AlertCircle, Info } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";
import {
  isUuid,
  mapProfileToApi,
  mapProfileToResumeContent,
  mapResumeContentToProfile,
} from "@/services/api-mappers";
import { resumeService } from "@/services/resume-service";
import { A4Preview } from "@/components/resume/a4-preview";
import { RenderResumeTemplate } from "@/components/resume/templates/render-template";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { SECTION_LABELS } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useToast } from "@/providers/toast-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import type {
  DensityChoice,
  EditorSettings,
  FontChoice,
  ResumeProfile,
  ResumeSectionKey,
  TemplateId,
} from "@/types/resume";

interface EditorSnapshot {
  profile: ResumeProfile;
  settings: EditorSettings;
}

type EditorTab = "content" | "layout";

export function ResumeEditor() {
  const {
    profile: storedProfile,
    backendProfileId,
    activeJdId,
    activeResumeId,
    activeResume,
    templates,
    editorSettings: storedSettings,
    setProfile: persistProfile,
    setActiveResume,
    setEditorSettings: persistSettings,
    saveDraft,
  } = useWorkspace();
  const { toast } = useToast();

  const [snapshot, setSnapshot] = useState<EditorSnapshot>(() => ({
    profile: activeResume
      ? mapResumeContentToProfile(activeResume.content)
      : structuredClone(storedProfile),
    settings: activeResume
      ? {
          ...structuredClone(storedSettings),
          templateId: activeResume.template_id as TemplateId,
        }
      : structuredClone(storedSettings),
  }));
  const [past, setPast] = useState<EditorSnapshot[]>([]);
  const [future, setFuture] = useState<EditorSnapshot[]>([]);
  const [activeTab, setActiveTab] = useState<EditorTab>("content");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tailoring, setTailoring] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const commit = useCallback((next: EditorSnapshot) => {
    setPast((prev) => [...prev.slice(-24), snapshot]);
    setFuture([]);
    setSnapshot(next);
    setDirty(true);
  }, [snapshot]);

  const updateProfile = useCallback(
    (updater: (current: ResumeProfile) => ResumeProfile) => {
      commit({
        ...snapshot,
        profile: updater(snapshot.profile),
      });
    },
    [commit, snapshot]
  );

  const updateSettings = useCallback(
    (updater: (current: EditorSettings) => EditorSettings) => {
      commit({
        ...snapshot,
        settings: updater(snapshot.settings),
      });
    },
    [commit, snapshot]
  );

  const handleUndo = () => {
    const previous = past[past.length - 1];
    if (!previous) return;
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [snapshot, ...prev.slice(0, 24)]);
    setSnapshot(previous);
    setDirty(true);
  };

  const handleRedo = () => {
    const next = future[0];
    if (!next) return;
    setFuture((prev) => prev.slice(1));
    setPast((prev) => [...prev.slice(-24), snapshot]);
    setSnapshot(next);
    setDirty(true);
  };

  const handleSave = async () => {
    if (saving) return;
    setApiError(null);
    setSaving(true);
    persistProfile(structuredClone(snapshot.profile));
    persistSettings(structuredClone(snapshot.settings));

    try {
      const contentPayload = mapProfileToResumeContent(
        snapshot.profile,
        activeResume?.content ?? null
      );

      if (activeResumeId && isUuid(activeResumeId)) {
        const updated = await resumeService.updateResume(activeResumeId, {
          template_id: snapshot.settings.templateId,
          content: contentPayload,
        });
        setActiveResume(updated.data);
        setDirty(false);
        toast({
          title: `Saved version ${updated.data.version_number}`,
          description: "Synced directly with FastAPI backend.",
          variant: "success",
        });
      } else {
        let profileId = backendProfileId;
        if (!profileId) {
          const pRes = await resumeService.createProfile(mapProfileToApi(snapshot.profile));
          profileId = pRes.data.id;
          persistProfile(structuredClone(snapshot.profile), profileId);
        }
        const created = await resumeService.tailorResume({
          profile_id: profileId,
          jd_id: isUuid(activeJdId) ? activeJdId : null,
          template_id: snapshot.settings.templateId,
        });
        setActiveResume(created.data);
        setDirty(false);
        toast({
          title: "Draft created on backend",
          description: "Stored as demonstration resume version.",
          variant: "success",
        });
      }
    } catch (error) {
      const message = getErrorMessage(error);
      saveDraft();
      setApiError(message);
      toast({
        title: "Saved locally (backend unavailable)",
        description: message,
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateMockTailored = async () => {
    if (tailoring) return;
    setApiError(null);
    setTailoring(true);
    try {
      let profileId = backendProfileId;
      if (!profileId) {
        const pRes = await resumeService.createProfile(mapProfileToApi(snapshot.profile));
        profileId = pRes.data.id;
        persistProfile(structuredClone(snapshot.profile), profileId);
      }
      const response = await resumeService.tailorResume({
        profile_id: profileId,
        jd_id: isUuid(activeJdId) ? activeJdId : null,
        template_id: snapshot.settings.templateId,
      });
      setActiveResume(response.data);
      const nextProfile = mapResumeContentToProfile(response.data.content);
      commit({
        profile: nextProfile,
        settings: snapshot.settings,
      });
      setDirty(false);
      toast({
        title: "Mock tailored resume generated",
        description: "Review separated suggestions labeled as AI-suggested demo notes.",
        variant: "success",
      });
    } catch (error) {
      const message = getErrorMessage(error);
      setApiError(message);
      toast({
        title: "Mock tailoring failed",
        description: message,
        variant: "error",
      });
    } finally {
      setTailoring(false);
    }
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const order = [...snapshot.settings.sectionOrder];
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const [item] = order.splice(index, 1);
    if (!item) return;
    order.splice(target, 0, item);
    updateSettings((s) => ({ ...s, sectionOrder: order }));
  };

  const toggleSectionVisibility = (key: ResumeSectionKey) => {
    updateSettings((s) => {
      const hidden = new Set(s.hiddenSections);
      if (hidden.has(key)) hidden.delete(key);
      else hidden.add(key);
      return { ...s, hiddenSections: Array.from(hidden) };
    });
  };

  const { profile, settings } = snapshot;

  return (
    <div className="space-y-4">
      {/* Compact Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3.5 py-2.5 shadow-subtle">
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Switch resume template"
            value={settings.templateId}
            onChange={(e) =>
              updateSettings((s) => ({
                ...s,
                templateId: e.target.value as TemplateId,
              }))
            }
            className="h-8 w-44 text-xs"
          >
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Font style"
            value={settings.font}
            onChange={(e) =>
              updateSettings((s) => ({ ...s, font: e.target.value as FontChoice }))
            }
            className="h-8 w-28 text-xs"
          >
            <option value="sans">Sans</option>
            <option value="serif">Serif</option>
            <option value="mono">Mono</option>
          </Select>

          <Select
            aria-label="Spacing density"
            value={settings.density}
            onChange={(e) =>
              updateSettings((s) => ({ ...s, density: e.target.value as DensityChoice }))
            }
            className="h-8 w-28 text-xs"
          >
            <option value="compact">Compact</option>
            <option value="balanced">Balanced</option>
            <option value="spacious">Spacious</option>
          </Select>

          <div className="h-5 w-px bg-border hidden sm:block" />

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleUndo}
            disabled={past.length === 0}
            aria-label="Undo change"
            title="Undo"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleRedo}
            disabled={future.length === 0}
            aria-label="Redo change"
            title="Redo"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dirty ? (
            <Badge variant="warning">Unsaved changes</Badge>
          ) : (
            <Badge variant="success">Saved</Badge>
          )}
          <Button size="sm" variant="outline" onClick={() => void handleSave()} disabled={saving || tailoring}>
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Draft"}
          </Button>
          <Button asChild size="sm">
            <Link href="/download">
              <Download className="h-3.5 w-3.5" />
              Export
            </Link>
          </Button>
        </div>
      </div>

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {activeResume && (activeResume.content.suggested_additions.length > 0 || activeResume.is_mock_tailored) && (
        <div className="rounded-lg border border-primary/20 bg-accent-soft px-4 py-3 text-xs text-foreground space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Info className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="font-semibold">
              Demonstration Draft (v{activeResume.version_number}) — MockLLMProvider
            </span>
          </div>
          {activeResume.content.suggested_additions.map((note, idx) => (
            <p key={idx} className="pl-5 text-muted-foreground">
              {note.text}
            </p>
          ))}
        </div>
      )}

      {/* Split-Screen Workspace */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] xl:items-start">
        {/* Left Editor Panel */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Tabs<EditorTab>
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { value: "content", label: "Edit Content" },
                { value: "layout", label: "Sections & Order" },
              ]}
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => void handleGenerateMockTailored()}
              disabled={tailoring || saving}
              title="Generates a clearly labelled demonstration draft using MockLLMProvider."
            >
              <Sparkles className="h-3.5 w-3.5" />
              {tailoring ? "Tailoring..." : "Demo Tailor (Mock)"}
            </Button>
          </div>

          {activeTab === "layout" ? (
            <Card>
              <CardContent className="p-4 space-y-2.5">
                <p className="text-xs text-muted-foreground mb-3">
                  Reorder sections or toggle visibility to customize your A4 layout immediately.
                </p>
                {settings.sectionOrder.map((key, idx) => {
                  const hidden = settings.hiddenSections.includes(key);
                  return (
                    <div
                      key={key}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-md border px-3 py-2",
                        hidden ? "border-border bg-secondary/20 opacity-60" : "border-border bg-surface"
                      )}
                    >
                      <span className="text-sm font-medium text-foreground">
                        {SECTION_LABELS[key]}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => toggleSectionVisibility(key)}
                          aria-label={hidden ? `Show ${SECTION_LABELS[key]}` : `Hide ${SECTION_LABELS[key]}`}
                          title={hidden ? "Show section" : "Hide section"}
                        >
                          {hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={idx === 0}
                          onClick={() => moveSection(idx, -1)}
                          aria-label={`Move ${SECTION_LABELS[key]} up`}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={idx === settings.sectionOrder.length - 1}
                          onClick={() => moveSection(idx, 1)}
                          aria-label={`Move ${SECTION_LABELS[key]} down`}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {/* Header */}
              <Card>
                <CardContent className="p-4 space-y-3">
                  <h2 className="text-sm font-semibold">Header Details</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label>Full Name</Label>
                      <Input
                        value={profile.personal.fullName}
                        onChange={(e) =>
                          updateProfile((p) => ({
                            ...p,
                            personal: { ...p.personal, fullName: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Headline</Label>
                      <Input
                        value={profile.personal.headline}
                        onChange={(e) =>
                          updateProfile((p) => ({
                            ...p,
                            personal: { ...p.personal, headline: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Email</Label>
                      <Input
                        value={profile.personal.email}
                        onChange={(e) =>
                          updateProfile((p) => ({
                            ...p,
                            personal: { ...p.personal, email: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Location</Label>
                      <Input
                        value={profile.personal.location}
                        onChange={(e) =>
                          updateProfile((p) => ({
                            ...p,
                            personal: { ...p.personal, location: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Summary */}
              <Card>
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold">Professional Summary</h2>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled
                      className="h-7 text-xs"
                    >
                      <Sparkles className="h-3 w-3" />
                      Improve (Simulated off)
                    </Button>
                  </div>
                  <Textarea
                    rows={4}
                    value={profile.summary}
                    onChange={(e) =>
                      updateProfile((p) => ({ ...p, summary: e.target.value }))
                    }
                  />
                </CardContent>
              </Card>

              {/* Experience */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Work Experience</h2>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateProfile((p) => ({
                          ...p,
                          experience: [
                            ...p.experience,
                            {
                              id: `exp-${Date.now()}`,
                              role: "New Role",
                              company: "Company",
                              location: "",
                              startDate: "2024-01",
                              endDate: "",
                              current: true,
                              bullets: ["Add measurable impact statement here."],
                            },
                          ],
                        }))
                      }
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Role
                    </Button>
                  </div>

                  {profile.experience.map((exp, idx) => (
                    <div key={exp.id} className="space-y-2.5 rounded-md border border-border bg-secondary/20 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          {exp.role || "Role"} · {exp.company || "Company"}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() =>
                            updateProfile((p) => ({
                              ...p,
                              experience: p.experience.filter((item) => item.id !== exp.id),
                            }))
                          }
                          aria-label="Remove role"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </Button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Input
                          value={exp.role}
                          placeholder="Role"
                          onChange={(e) =>
                            updateProfile((p) => ({
                              ...p,
                              experience: p.experience.map((item, i) =>
                                i === idx ? { ...item, role: e.target.value } : item
                              ),
                            }))
                          }
                        />
                        <Input
                          value={exp.company}
                          placeholder="Company"
                          onChange={(e) =>
                            updateProfile((p) => ({
                              ...p,
                              experience: p.experience.map((item, i) =>
                                i === idx ? { ...item, company: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        {exp.bullets.map((bullet, bIdx) => (
                          <div key={bIdx} className="flex items-start gap-1.5">
                            <Textarea
                              rows={2}
                              className="min-h-[54px] text-xs"
                              value={bullet}
                              onChange={(e) =>
                                updateProfile((p) => ({
                                  ...p,
                                  experience: p.experience.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          bullets: item.bullets.map((b, bi) =>
                                            bi === bIdx ? e.target.value : b
                                          ),
                                        }
                                      : item
                                  ),
                                }))
                              }
                            />
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() =>
                                updateProfile((p) => ({
                                  ...p,
                                  experience: p.experience.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          bullets: item.bullets.filter((_, bi) => bi !== bIdx),
                                        }
                                      : item
                                  ),
                                }))
                              }
                              aria-label="Remove bullet"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs"
                          onClick={() =>
                            updateProfile((p) => ({
                              ...p,
                              experience: p.experience.map((item, i) =>
                                i === idx ? { ...item, bullets: [...item.bullets, ""] } : item
                              ),
                            }))
                          }
                        >
                          <Plus className="h-3 w-3" />
                          Add Bullet
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Projects */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Projects</h2>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateProfile((p) => ({
                          ...p,
                          projects: [
                            ...p.projects,
                            {
                              id: `proj-${Date.now()}`,
                              name: "New Project",
                              role: "",
                              techStack: ["TypeScript"],
                              link: "",
                              highlights: ["Summarize the project outcome."],
                            },
                          ],
                        }))
                      }
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Project
                    </Button>
                  </div>

                  {profile.projects.map((proj, idx) => (
                    <div key={proj.id} className="space-y-2 rounded-md border border-border bg-secondary/20 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">{proj.name || "Project"}</span>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() =>
                            updateProfile((p) => ({
                              ...p,
                              projects: p.projects.filter((item) => item.id !== proj.id),
                            }))
                          }
                          aria-label="Remove project"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </Button>
                      </div>
                      <Input
                        value={proj.name}
                        placeholder="Project name"
                        onChange={(e) =>
                          updateProfile((p) => ({
                            ...p,
                            projects: p.projects.map((item, i) =>
                              i === idx ? { ...item, name: e.target.value } : item
                            ),
                          }))
                        }
                      />
                      <Input
                        value={proj.techStack.join(", ")}
                        placeholder="Tech stack (comma-separated)"
                        onChange={(e) =>
                          updateProfile((p) => ({
                            ...p,
                            projects: p.projects.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    techStack: e.target.value
                                      .split(",")
                                      .map((t) => t.trim())
                                      .filter(Boolean),
                                  }
                                : item
                            ),
                          }))
                        }
                      />
                      {proj.highlights.map((h, hIdx) => (
                        <div key={hIdx} className="flex gap-1.5">
                          <Input
                            className="text-xs"
                            value={h}
                            onChange={(e) =>
                              updateProfile((p) => ({
                                ...p,
                                projects: p.projects.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        highlights: item.highlights.map((val, hi) =>
                                          hi === hIdx ? e.target.value : val
                                        ),
                                      }
                                    : item
                                ),
                              }))
                            }
                          />
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() =>
                              updateProfile((p) => ({
                                ...p,
                                projects: p.projects.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        highlights: item.highlights.filter((_, hi) => hi !== hIdx),
                                      }
                                    : item
                                ),
                              }))
                            }
                            aria-label="Remove project bullet"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() =>
                          updateProfile((p) => ({
                            ...p,
                            projects: p.projects.map((item, i) =>
                              i === idx
                                ? { ...item, highlights: [...item.highlights, ""] }
                                : item
                            ),
                          }))
                        }
                      >
                        <Plus className="h-3 w-3" />
                        Add Highlight
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Technical Skills */}
              <Card>
                <CardContent className="p-4 space-y-3">
                  <h2 className="text-sm font-semibold">Technical Skills</h2>
                  {profile.skillGroups.map((group, idx) => (
                    <div key={group.id} className="grid gap-2 sm:grid-cols-[140px_1fr]">
                      <Input
                        value={group.category}
                        onChange={(e) =>
                          updateProfile((p) => ({
                            ...p,
                            skillGroups: p.skillGroups.map((g, i) =>
                              i === idx ? { ...g, category: e.target.value } : g
                            ),
                          }))
                        }
                      />
                      <Input
                        value={group.skills.join(", ")}
                        onChange={(e) =>
                          updateProfile((p) => ({
                            ...p,
                            skillGroups: p.skillGroups.map((g, i) =>
                              i === idx
                                ? {
                                    ...g,
                                    skills: e.target.value
                                      .split(",")
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  }
                                : g
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Right Live A4 Preview */}
        <div className="xl:sticky xl:top-20">
          <div className="rounded-xl border border-border bg-secondary/45 p-3 sm:p-5">
            <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
              <span>Live A4 Preview · 210 × 297 mm</span>
              <span className="capitalize">{settings.font} · {settings.density}</span>
            </div>
            <A4Preview>
              <RenderResumeTemplate profile={profile} settings={settings} />
            </A4Preview>
          </div>
        </div>
      </div>
    </div>
  );
}
