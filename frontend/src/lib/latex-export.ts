import type { EditorSettings, ResumeProfile } from "@/types/resume";

function escapeLatex(text: string): string {
  return text
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/([&%$#_{}])/g, "\\$1")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}");
}

/**
 * Generates a readable LaTeX source preview from the active resume profile.
 * Actual server-side LaTeX compilation (PDF rendering) is deferred to a later phase.
 */
export function buildLatexSourcePreview(
  profile: ResumeProfile,
  settings: EditorSettings
): string {
  const { personal } = profile;
  const visible = settings.sectionOrder.filter(
    (section) => !settings.hiddenSections.includes(section)
  );

  const sections: string[] = [];

  for (const key of visible) {
    if (key === "summary" && profile.summary.trim()) {
      sections.push(`\\section*{Summary}\n${escapeLatex(profile.summary)}`);
    }
    if (key === "experience" && profile.experience.length > 0) {
      const blocks = profile.experience.map((exp) => {
        const range = `${exp.startDate} -- ${exp.current ? "Present" : exp.endDate}`;
        const items = exp.bullets.map((b) => `  \\item ${escapeLatex(b)}`).join("\n");
        return `\\textbf{${escapeLatex(exp.role)}} --- ${escapeLatex(exp.company)} \\hfill ${escapeLatex(range)}\\\\\n\\textit{${escapeLatex(exp.location)}}\n\\begin{itemize}\n${items}\n\\end{itemize}`;
      });
      sections.push(`\\section*{Experience}\n${blocks.join("\n\n")}`);
    }
    if (key === "projects" && profile.projects.length > 0) {
      const blocks = profile.projects.map((proj) => {
        const items = proj.highlights.map((h) => `  \\item ${escapeLatex(h)}`).join("\n");
        return `\\textbf{${escapeLatex(proj.name)}} --- \\textit{${escapeLatex(proj.techStack.join(", "))}}\n\\begin{itemize}\n${items}\n\\end{itemize}`;
      });
      sections.push(`\\section*{Projects}\n${blocks.join("\n\n")}`);
    }
    if (key === "skills" && profile.skillGroups.length > 0) {
      const lines = profile.skillGroups
        .map((g) => `\\textbf{${escapeLatex(g.category)}:} ${escapeLatex(g.skills.join(", "))}`)
        .join(" \\\\\n");
      sections.push(`\\section*{Technical Skills}\n${lines}`);
    }
    if (key === "education" && profile.education.length > 0) {
      const blocks = profile.education.map(
        (edu) =>
          `\\textbf{${escapeLatex(edu.degree)}} \\hfill ${escapeLatex(`${edu.startDate} -- ${edu.endDate}`)}\\\\\n${escapeLatex(edu.institution)}, ${escapeLatex(edu.location)}${edu.gpa ? ` --- GPA: ${escapeLatex(edu.gpa)}` : ""}`
      );
      sections.push(`\\section*{Education}\n${blocks.join("\n\n")}`);
    }
    if (key === "certifications" && profile.certifications.length > 0) {
      const items = profile.certifications
        .map((c) => `  \\item \\textbf{${escapeLatex(c.name)}} --- ${escapeLatex(c.issuer)} (${escapeLatex(c.date)})`)
        .join("\n");
      sections.push(`\\section*{Certifications}\n\\begin{itemize}\n${items}\n\\end{itemize}`);
    }
    if (key === "achievements" && profile.achievements.length > 0) {
      const items = profile.achievements
        .map((a) => `  \\item \\textbf{${escapeLatex(a.title)}} (${escapeLatex(a.year)}) --- ${escapeLatex(a.description)}`)
        .join("\n");
      sections.push(`\\section*{Achievements}\n\\begin{itemize}\n${items}\n\\end{itemize}`);
    }
  }

  return `% ResumeAI — Phase 1 LaTeX Source Preview (Template: ${settings.templateId})
% Server-side PDF compilation will be connected in a later phase.
\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.6in]{geometry}
\\usepackage[hidelinks]{hyperref}
\\usepackage{enumitem}
\\setlist[itemize]{noitemsep,topsep=2pt}

\\begin{document}

\\begin{center}
  {\\LARGE \\textbf{${escapeLatex(personal.fullName)}}}\\\\[3pt]
  ${escapeLatex(personal.location)} $\\cdot$ ${escapeLatex(personal.email)} $\\cdot$ ${escapeLatex(personal.phone)}\\\\
  ${escapeLatex(personal.linkedin)} $\\cdot$ ${escapeLatex(personal.github)}
\\end{center}

${sections.join("\n\n")}

\\end{document}
`;
}
