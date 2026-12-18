import type { TemplateId, TemplateMetadata } from "@/types/resume";

export const TEMPLATES: TemplateMetadata[] = [
  {
    id: "classic-ats",
    name: "Classic ATS",
    category: "ATS",
    description:
      "Traditional single-column layout with full-width section rules engineered for reliable automated parsing.",
    bestFor: "Enterprise, finance, consulting, and general software roles",
    layoutLabel: "Single column",
    fontLabel: "Serif / Sans",
  },
  {
    id: "modern-minimal",
    name: "Modern Minimal",
    category: "Modern",
    description:
      "Clean asymmetric header with a restrained indigo accent bar, generous breathing room, and sharp hierarchy.",
    bestFor: "Product-led SaaS startups and design-conscious engineering teams",
    layoutLabel: "Single column",
    fontLabel: "Inter Sans",
  },
  {
    id: "engineering-ats",
    name: "Engineering ATS",
    category: "ATS",
    description:
      "High-density technical layout prioritizing skills, projects, and measurable impact bullets with monospace dates.",
    bestFor: "Backend, full-stack, platform, and systems engineering roles",
    layoutLabel: "Single column",
    fontLabel: "Sans + Mono",
  },
  {
    id: "two-column-modern",
    name: "Two Column Modern",
    category: "Modern",
    description:
      "Balanced sidebar displaying contact details, skills, education, and certifications beside core experience.",
    bestFor: "Full-stack, frontend, and multidisciplinary product engineers",
    layoutLabel: "Two column",
    fontLabel: "Inter Sans",
  },
  {
    id: "academic-latex",
    name: "Academic LaTeX",
    category: "LaTeX",
    description:
      "Crisp serif typesetting inspired by classic TeX articles with small-caps headers and generous margins.",
    bestFor: "Research roles, graduate programs, ML engineering, and academia",
    layoutLabel: "Single column",
    fontLabel: "Classic Serif",
  },
  {
    id: "professional-latex",
    name: "Professional LaTeX",
    category: "LaTeX",
    description:
      "Structured Overleaf-inspired CV using crisp horizontal rules, bold anchors, and subtle slate-blue accents.",
    bestFor: "Senior individual contributors, staff engineers, and technical leads",
    layoutLabel: "Single column",
    fontLabel: "Serif / Sans",
  },
];

export const TEMPLATE_BY_ID: Record<TemplateId, TemplateMetadata> = Object.fromEntries(
  TEMPLATES.map((t) => [t.id, t])
) as Record<TemplateId, TemplateMetadata>;
