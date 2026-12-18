from app.schemas.resume import Template, TemplateCategory

TEMPLATE_CATALOG: list[Template] = [
    Template(
        id="classic-ats",
        name="Classic ATS",
        category=TemplateCategory.ATS,
        description="Traditional single-column layout with full-width section rules for reliable ATS parsing.",
        best_for="Enterprise, finance, consulting, and general software roles",
        layout_label="Single column",
        font_label="Serif / Sans",
    ),
    Template(
        id="modern-minimal",
        name="Modern Minimal",
        category=TemplateCategory.MODERN,
        description="Clean asymmetric header with a restrained indigo accent bar and generous breathing room.",
        best_for="Product-led SaaS startups and design-conscious engineering teams",
        layout_label="Single column",
        font_label="Inter Sans",
    ),
    Template(
        id="engineering-ats",
        name="Engineering ATS",
        category=TemplateCategory.ATS,
        description="High-density technical layout prioritizing skills, projects, and measurable engineering outcomes.",
        best_for="Backend, full-stack, platform, and systems engineering roles",
        layout_label="Single column",
        font_label="Sans + Mono",
    ),
    Template(
        id="two-column-modern",
        name="Two Column Modern",
        category=TemplateCategory.MODERN,
        description="Balanced sidebar for contact, skills, education, and certifications beside primary experience.",
        best_for="Full-stack, frontend, and multidisciplinary product engineers",
        layout_label="Two column",
        font_label="Inter Sans",
    ),
    Template(
        id="academic-latex",
        name="Academic LaTeX",
        category=TemplateCategory.LATEX,
        description="Crisp serif typesetting inspired by classic TeX articles with small-caps headers.",
        best_for="Research roles, graduate programs, ML engineering, and academia",
        layout_label="Single column",
        font_label="Classic Serif",
    ),
    Template(
        id="professional-latex",
        name="Professional LaTeX",
        category=TemplateCategory.LATEX,
        description="Overleaf-inspired CV with crisp horizontal rules, bold anchors, and subtle slate-blue accents.",
        best_for="Senior individual contributors, staff engineers, and technical leads",
        layout_label="Single column",
        font_label="Serif / Sans",
    ),
]


class TemplateService:
    def list_templates(self) -> list[Template]:
        return [tpl.model_copy(deep=True) for tpl in TEMPLATE_CATALOG]

    def exists(self, template_id: str) -> bool:
        return any(tpl.id == template_id for tpl in TEMPLATE_CATALOG)
