import { VERIFICATION_CANDIDATE_SKILLS } from "@/data/mock-data";
import type {
  JobDescriptionAnalysis,
  ResumeMatchItem,
  ResumeMatchReport,
  ResumeProfile,
} from "@/types/resume";

function normalizeTerm(term: string): string {
  return term.toLowerCase().replace(/[^a-z0-9+#.]/g, " ").replace(/\s+/g, " ").trim();
}

function collectProfileCorpus(profile: ResumeProfile): {
  explicitSkills: Set<string>;
  fullText: string;
} {
  const explicitSkills = new Set<string>();
  for (const group of profile.skillGroups) {
    for (const skill of group.skills) {
      explicitSkills.add(normalizeTerm(skill));
    }
  }
  for (const project of profile.projects) {
    for (const tech of project.techStack) {
      explicitSkills.add(normalizeTerm(tech));
    }
  }

  const fullText = normalizeTerm(
    [
      profile.summary,
      ...profile.experience.flatMap((item) => [item.role, item.company, ...item.bullets]),
      ...profile.projects.flatMap((item) => [item.name, ...item.techStack, ...item.highlights]),
      ...profile.certifications.map((c) => `${c.name} ${c.issuer}`),
      ...profile.education.map((e) => `${e.degree} ${e.coursework}`),
      ...profile.achievements.map((a) => `${a.title} ${a.description}`),
    ].join(" ")
  );

  return { explicitSkills, fullText };
}

function findEvidence(profile: ResumeProfile, term: string): string | undefined {
  const norm = normalizeTerm(term);
  for (const group of profile.skillGroups) {
    if (group.skills.some((s) => normalizeTerm(s) === norm || normalizeTerm(s).includes(norm))) {
      return `Listed in ${group.category}`;
    }
  }
  for (const exp of profile.experience) {
    if (exp.bullets.some((b) => normalizeTerm(b).includes(norm))) {
      return `Mentioned in ${exp.company}`;
    }
  }
  for (const proj of profile.projects) {
    if (
      proj.techStack.some((t) => normalizeTerm(t).includes(norm)) ||
      proj.highlights.some((h) => normalizeTerm(h).includes(norm))
    ) {
      return `Used in ${proj.name}`;
    }
  }
  return undefined;
}

/**
 * Computes a transparent, factual skill-by-skill comparison without generating
 * synthetic or arbitrary ATS percentage scores.
 */
export function computeResumeMatchReport(
  profile: ResumeProfile,
  analysis: JobDescriptionAnalysis
): ResumeMatchReport {
  const { explicitSkills, fullText } = collectProfileCorpus(profile);
  const verificationSet = new Set(VERIFICATION_CANDIDATE_SKILLS.map(normalizeTerm));

  const matchedSkills: ResumeMatchItem[] = [];
  const missingSkills: ResumeMatchItem[] = [];
  const verificationSkills: ResumeMatchItem[] = [];

  const evaluateSkill = (skill: string, source: "required" | "preferred") => {
    const norm = normalizeTerm(skill);
    const shortNorm = norm.replace(/\(.*?\)/g, "").trim();
    const isExplicit =
      explicitSkills.has(norm) ||
      explicitSkills.has(shortNorm) ||
      Array.from(explicitSkills).some(
        (s) => s.includes(shortNorm) || (shortNorm.length > 2 && shortNorm.includes(s))
      );

    if (isExplicit) {
      matchedSkills.push({
        skill,
        source,
        evidence: findEvidence(profile, skill) ?? "Listed in profile",
      });
      return;
    }

    if (verificationSet.has(norm) || fullText.includes(shortNorm)) {
      verificationSkills.push({
        skill,
        source,
        evidence: fullText.includes(shortNorm)
          ? "Indirectly referenced in resume text — confirm proficiency"
          : "Related domain experience found — verify before adding",
      });
      return;
    }

    missingSkills.push({
      skill,
      source,
      evidence: "Not found in current profile",
    });
  };

  for (const skill of analysis.requiredSkills) evaluateSkill(skill, "required");
  for (const skill of analysis.preferredSkills) evaluateSkill(skill, "preferred");

  const allTargetTerms = [...analysis.requiredSkills, ...analysis.preferredSkills, ...analysis.keywords];

  const matchText = (text: string): string[] => {
    const normText = normalizeTerm(text);
    const found = new Set<string>();
    for (const term of allTargetTerms) {
      const normTerm = normalizeTerm(term).replace(/\(.*?\)/g, "").trim();
      if (normTerm.length >= 2 && normText.includes(normTerm)) {
        found.add(term);
      }
    }
    return Array.from(found);
  };

  const relevantProjects = profile.projects
    .map((proj) => ({
      id: proj.id,
      title: proj.name,
      subtitle: proj.techStack.join(", "),
      matchedTerms: matchText([proj.name, ...proj.techStack, ...proj.highlights].join(" ")),
    }))
    .filter((item) => item.matchedTerms.length > 0);

  const relevantExperience = profile.experience
    .map((exp) => ({
      id: exp.id,
      title: exp.role,
      subtitle: `${exp.company} · ${exp.startDate} – ${exp.current ? "Present" : exp.endDate}`,
      matchedTerms: matchText([exp.role, exp.company, ...exp.bullets].join(" ")),
    }))
    .filter((item) => item.matchedTerms.length > 0);

  return {
    matchedSkills,
    missingSkills,
    verificationSkills,
    relevantProjects,
    relevantExperience,
  };
}
