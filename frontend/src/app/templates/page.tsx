"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Eye } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { A4Preview } from "@/components/resume/a4-preview";
import { RenderResumeTemplate } from "@/components/resume/templates/render-template";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useToast } from "@/providers/toast-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import { mapApiToTemplate } from "@/services/api-mappers";
import { resumeService } from "@/services/resume-service";
import type { TemplateId, TemplateMetadata } from "@/types/resume";

type CategoryFilter = "All" | "ATS" | "Modern" | "LaTeX";

export default function TemplatesPage() {
  const router = useRouter();
  const {
    profile,
    editorSettings,
    setSelectedTemplate,
    templates,
    templatesFromApi,
    setTemplates,
  } = useWorkspace();
  const { toast } = useToast();

  const [filter, setFilter] = useState<CategoryFilter>("All");
  const [previewTemplate, setPreviewTemplate] = useState<TemplateMetadata | null>(null);

  useEffect(() => {
    if (templatesFromApi) return;
    resumeService
      .listTemplates()
      .then((res) => {
        if (res.data.length > 0) {
          setTemplates(res.data.map(mapApiToTemplate), true);
        }
      })
      .catch(() => {
        // Keep local fallback when API is offline
      });
  }, [templatesFromApi, setTemplates]);

  const visibleTemplates =
    filter === "All" ? templates : templates.filter((t) => t.category === filter);

  const handleSelect = (id: TemplateId, openEditor = false) => {
    setSelectedTemplate(id);
    const tpl = templates.find((t) => t.id === id);
    toast({
      title: `Selected ${tpl?.name ?? id}`,
      description: openEditor
        ? "Opening split-screen editor with your selected layout."
        : "Template updated for your active resume preview.",
      variant: "success",
    });
    if (openEditor) {
      router.push("/editor");
    }
  };

  return (
    <AppShell
      title="Template Gallery"
      description={
        templatesFromApi
          ? "Loaded from GET /api/v1/templates and rendered with your current profile data."
          : "Compare six distinct A4 resume designs rendered with your current profile data."
      }
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "Templates" },
      ]}
      actions={
        <>
          <Tabs<CategoryFilter>
            value={filter}
            onChange={setFilter}
            options={[
              { value: "All", label: `All (${templates.length})` },
              { value: "ATS", label: "ATS" },
              { value: "Modern", label: "Modern" },
              { value: "LaTeX", label: "LaTeX" },
            ]}
          />
          <Button size="sm" onClick={() => router.push("/editor")}>
            Open Editor
            <ArrowRight className="h-4 w-4" />
          </Button>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {visibleTemplates.map((tpl) => {
          const isSelected = editorSettings.templateId === tpl.id;
          return (
            <div
              key={tpl.id}
              className={cn(
                "flex flex-col rounded-lg border bg-surface p-4 shadow-subtle transition-all",
                isSelected ? "border-primary ring-1 ring-primary/30" : "border-border hover:border-border-strong"
              )}
            >
              <div className="relative mb-4 overflow-hidden rounded-md border border-border bg-secondary/40 p-2.5">
                <A4Preview>
                  <RenderResumeTemplate
                    profile={profile}
                    settings={{ ...editorSettings, templateId: tpl.id }}
                  />
                </A4Preview>
                <div className="absolute right-4 top-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPreviewTemplate(tpl)}
                    className="shadow-subtle"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Button>
                </div>
              </div>

              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-foreground">{tpl.name}</h2>
                  <div className="flex items-center gap-1.5">
                    {isSelected && (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" />
                        Active
                      </Badge>
                    )}
                    <Badge variant="outline">{tpl.category}</Badge>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {tpl.description}
                </p>
                <p className="pt-1 text-[11px] text-muted-foreground">
                  <span className="font-medium text-foreground">Best for:</span> {tpl.bestFor}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-border pt-3.5">
                <Button
                  size="sm"
                  variant={isSelected ? "secondary" : "default"}
                  className="flex-1"
                  onClick={() => handleSelect(tpl.id, false)}
                >
                  {isSelected ? "Selected" : "Use Template"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleSelect(tpl.id, true)}
                >
                  Edit
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog
        open={previewTemplate !== null}
        onClose={() => setPreviewTemplate(null)}
        title={previewTemplate?.name ?? "Template Preview"}
        description={previewTemplate?.description}
        maxWidthClass="max-w-3xl"
        footer={
          previewTemplate && (
            <>
              <Button variant="outline" size="sm" onClick={() => setPreviewTemplate(null)}>
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  const id = previewTemplate.id;
                  setPreviewTemplate(null);
                  handleSelect(id, true);
                }}
              >
                Use & Open Editor
                <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          )
        }
      >
        {previewTemplate && (
          <div className="mx-auto max-w-[620px]">
            <A4Preview>
              <RenderResumeTemplate
                profile={profile}
                settings={{ ...editorSettings, templateId: previewTemplate.id }}
              />
            </A4Preview>
          </div>
        )}
      </Dialog>
    </AppShell>
  );
}
