import type {
  ApiJDAnalysis,
  ApiJobDescription,
  ApiProfileMatchResult,
  ApiResumeContent,
  ApiResumeStatus,
  ApiResumeVersion,
  ApiSkill,
  ApiTemplate,
  ApiUserProfile,
  ApiUserProfileUpsert,
} from "@/types/api";
import type {
  JobDescriptionAnalysis,
  JobDescriptionInput,
  ResumeDraftSummary,
  ResumeMatchReport,
  ResumeProfile,
  SkillGroup,
  TemplateId,
  TemplateMetadata,
} from "@/types/resume";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function maybeUuid(id: string | undefined): string | undefined {
  return id && UUID_REGEX.test(id) ? id : undefined;
}

export function isUuid(id: string | null | undefined): id is string {
  return Boolean(id && UUID_REGEX.test(id));
}

function groupSkills(skills: ApiSkill[]): SkillGroup[] {
  const byCategory = new Map<string, string[]>();
  for (const skill of skills) {
    const category = skill.category.trim() || "General";
    const list = byCategory.get(category) ?? [];
    list.push(skill.name);
    byCategory.set(category, list);
  }
  return Array.from(byCategory.entries()).map(([category, items], index) => ({
    id: `skill-cat-${index}-${category.toLowerCase().replace(/\s+/g, "-")}`,
    category,
    skills: items,
  }));
}

function flattenSkillGroups(groups: SkillGroup[]): ApiSkill[] {
  const flat: ApiSkill[] = [];
  for (const group of groups) {
    const category = group.category.trim() || "General";
    for (const skill of group.skills) {
      const name = skill.trim();
      if (name) {
        flat.push({ name, category, origin: "user_provided" });
      }
    }
  }
  return flat;
}

export function mapProfileToApi(profile: ResumeProfile): ApiUserProfileUpsert {
  return {
    full_name: profile.personal.fullName.trim(),
    headline: profile.personal.headline.trim(),
    email: profile.personal.email.trim(),
    phone: profile.personal.phone.trim(),
    location: profile.personal.location.trim(),
    linkedin: profile.personal.linkedin.trim(),
    github: profile.personal.github.trim(),
    website: profile.personal.website.trim(),
    summary: profile.summary.trim(),
    experience: profile.experience
      .filter((e) => e.role.trim() && e.company.trim())
      .map((e) => ({
        id: maybeUuid(e.id),
        role: e.role.trim(),
        company: e.company.trim(),
        location: e.location.trim(),
        start_date: e.startDate.trim(),
        end_date: e.endDate.trim(),
        current: e.current,
        bullets: e.bullets.map((b) => b.trim()).filter(Boolean),
        origin: "user_provided",
      })),
    education: profile.education
      .filter((e) => e.degree.trim() && e.institution.trim())
      .map((e) => ({
        id: maybeUuid(e.id),
        degree: e.degree.trim(),
        institution: e.institution.trim(),
        location: e.location.trim(),
        start_date: e.startDate.trim(),
        end_date: e.endDate.trim(),
        gpa: e.gpa.trim(),
        coursework: e.coursework.trim(),
        origin: "user_provided",
      })),
    skills: flattenSkillGroups(profile.skillGroups),
    projects: profile.projects
      .filter((p) => p.name.trim())
      .map((p) => ({
        id: maybeUuid(p.id),
        name: p.name.trim(),
        role: p.role.trim(),
        tech_stack: p.techStack.map((t) => t.trim()).filter(Boolean),
        link: p.link.trim(),
        highlights: p.highlights.map((h) => h.trim()).filter(Boolean),
        origin: "user_provided",
      })),
    certifications: profile.certifications
      .filter((c) => c.name.trim())
      .map((c) => ({
        id: maybeUuid(c.id),
        name: c.name.trim(),
        issuer: c.issuer.trim(),
        date: c.date.trim(),
        credential_id: c.credentialId.trim(),
        origin: "user_provided",
      })),
    achievements: profile.achievements
      .filter((a) => a.title.trim())
      .map((a) => ({
        id: maybeUuid(a.id),
        title: a.title.trim(),
        issuer: a.issuer.trim(),
        year: a.year.trim(),
        description: a.description.trim(),
        origin: "user_provided",
      })),
  };
}

export function mapApiToProfile(api: ApiUserProfile): ResumeProfile {
  return {
    personal: {
      fullName: api.full_name,
      headline: api.headline,
      email: api.email,
      phone: api.phone,
      location: api.location,
      linkedin: api.linkedin,
      github: api.github,
      website: api.website,
    },
    summary: api.summary,
    experience: api.experience.map((e, i) => ({
      id: e.id ?? `exp-${i}`,
      role: e.role,
      company: e.company,
      location: e.location,
      startDate: e.start_date,
      endDate: e.end_date,
      current: e.current,
      bullets: e.bullets,
    })),
    education: api.education.map((e, i) => ({
      id: e.id ?? `edu-${i}`,
      degree: e.degree,
      institution: e.institution,
      location: e.location,
      startDate: e.start_date,
      endDate: e.end_date,
      gpa: e.gpa,
      coursework: e.coursework,
    })),
    skillGroups: groupSkills(api.skills),
    projects: api.projects.map((p, i) => ({
      id: p.id ?? `proj-${i}`,
      name: p.name,
      role: p.role,
      techStack: p.tech_stack,
      link: p.link,
      highlights: p.highlights,
    })),
    certifications: api.certifications.map((c, i) => ({
      id: c.id ?? `cert-${i}`,
      name: c.name,
      issuer: c.issuer,
      date: c.date,
      credentialId: c.credential_id,
    })),
    achievements: api.achievements.map((a, i) => ({
      id: a.id ?? `ach-${i}`,
      title: a.title,
      issuer: a.issuer,
      year: a.year,
      description: a.description,
    })),
  };
}

export function mapProfileToResumeContent(
  profile: ResumeProfile,
  existing?: ApiResumeContent | null
): ApiResumeContent {
  const api = mapProfileToApi(profile);
  return {
    full_name: api.full_name,
    headline: api.headline,
    email: api.email,
    phone: api.phone,
    location: api.location,
    linkedin: api.linkedin,
    github: api.github,
    website: api.website,
    summary: { text: api.summary, origin: "user_provided" },
    experience: api.experience,
    education: api.education,
    skills: api.skills,
    projects: api.projects,
    certifications: api.certifications,
    achievements: api.achievements,
    suggested_additions: existing?.suggested_additions ?? [],
    items_requiring_verification: existing?.items_requiring_verification ?? [],
  };
}

export function mapResumeContentToProfile(content: ApiResumeContent): ResumeProfile {
  return {
    personal: {
      fullName: content.full_name,
      headline: content.headline,
      email: content.email,
      phone: content.phone,
      location: content.location,
      linkedin: content.linkedin,
      github: content.github,
      website: content.website,
    },
    summary: content.summary.text,
    experience: content.experience.map((e, i) => ({
      id: e.id ?? `exp-${i}`,
      role: e.role,
      company: e.company,
      location: e.location,
      startDate: e.start_date,
      endDate: e.end_date,
      current: e.current,
      bullets: e.bullets,
    })),
    education: content.education.map((e, i) => ({
      id: e.id ?? `edu-${i}`,
      degree: e.degree,
      institution: e.institution,
      location: e.location,
      startDate: e.start_date,
      endDate: e.end_date,
      gpa: e.gpa,
      coursework: e.coursework,
    })),
    skillGroups: groupSkills(content.skills),
    projects: content.projects.map((p, i) => ({
      id: p.id ?? `proj-${i}`,
      name: p.name,
      role: p.role,
      techStack: p.tech_stack,
      link: p.link,
      highlights: p.highlights,
    })),
    certifications: content.certifications.map((c, i) => ({
      id: c.id ?? `cert-${i}`,
      name: c.name,
      issuer: c.issuer,
      date: c.date,
      credentialId: c.credential_id,
    })),
    achievements: content.achievements.map((a, i) => ({
      id: a.id ?? `ach-${i}`,
      title: a.title,
      issuer: a.issuer,
      year: a.year,
      description: a.description,
    })),
  };
}

export function mapApiToJdInput(api: ApiJobDescription): JobDescriptionInput {
  return {
    id: api.id,
    title: api.title,
    company: api.company,
    sourceType: api.source_type === "text" ? "paste" : api.source_type,
    fileName: api.file_name ?? undefined,
    fileSizeBytes: api.file_size_bytes ?? undefined,
    rawText: api.raw_text,
    updatedAt: api.updated_at,
  };
}

export function mapApiToAnalysis(api: ApiJDAnalysis): JobDescriptionAnalysis {
  return {
    jdId: api.jd_id,
    jobTitle: api.job_title,
    company: api.company,
    location: "Extracted from job description",
    employmentType: api.is_mock ? "Mock analysis" : "Full-time",
    experienceRequirement: api.experience_requirement,
    requiredSkills: api.required_skills,
    preferredSkills: api.preferred_skills,
    responsibilities: api.responsibilities,
    qualifications: api.qualifications,
    keywords: api.keywords,
    isSampleData: api.is_mock,
  };
}

export function mapApiToMatchReport(
  api: ApiProfileMatchResult,
  profile: ResumeProfile
): ResumeMatchReport {
  const expById = new Map(profile.experience.map((e) => [e.id, e]));
  const projById = new Map(profile.projects.map((p) => [p.id, p]));

  return {
    matchedSkills: api.matched_skills.map((item) => ({
      skill: item.skill,
      source: item.source === "preferred" ? "preferred" : "required",
      evidence: item.evidence ?? undefined,
    })),
    missingSkills: api.missing_skills.map((item) => ({
      skill: item.skill,
      source: item.source === "preferred" ? "preferred" : "required",
      evidence: item.evidence ?? undefined,
    })),
    verificationSkills: api.skills_requiring_verification.map((item) => ({
      skill: item.skill,
      source: item.source === "preferred" ? "preferred" : "required",
      evidence: item.evidence ?? undefined,
    })),
    relevantExperience: api.relevant_experience_ids
      .map((id) => expById.get(id))
      .filter((e): e is NonNullable<typeof e> => Boolean(e))
      .map((e) => ({
        id: e.id,
        title: e.role,
        subtitle: `${e.company} · ${e.startDate} – ${e.current ? "Present" : e.endDate}`,
        matchedTerms: api.matched_skills.slice(0, 4).map((m) => m.skill),
      })),
    relevantProjects: api.relevant_project_ids
      .map((id) => projById.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => ({
        id: p.id,
        title: p.name,
        subtitle: p.techStack.join(", "),
        matchedTerms: p.techStack.slice(0, 4),
      })),
  };
}

export function mapApiToTemplate(api: ApiTemplate): TemplateMetadata {
  return {
    id: api.id as TemplateId,
    name: api.name,
    category: api.category,
    description: api.description,
    bestFor: api.best_for,
    layoutLabel: api.layout_label,
    fontLabel: api.font_label,
  };
}

export function mapApiToDraftSummary(api: ApiResumeVersion): ResumeDraftSummary {
  const statusMap: Record<ApiResumeStatus, ResumeDraftSummary["status"]> = {
    draft: "Draft",
    in_review: "In Review",
    ready: "Ready",
  };
  return {
    id: api.id,
    title: api.title,
    targetRole: api.target_role || api.content.headline,
    company: api.company,
    templateId: api.template_id as TemplateId,
    updatedAt: api.updated_at,
    status: statusMap[api.status] ?? "Draft",
  };
}
