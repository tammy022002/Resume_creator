import re

from app.adapters.llm_base import LLMProvider
from app.schemas.common import ContentOrigin
from app.schemas.jd import (
    JDAnalysis,
    JobDescription,
    ProfileMatchResult,
    SkillMatchItem,
)
from app.schemas.profile import TrackedStatement, UserProfile
from app.schemas.resume import ResumeContent, ResumeValidationResult

KNOWN_SKILL_CATALOG = [
    "Python",
    "FastAPI",
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "Tailwind CSS",
    "PostgreSQL",
    "SQL",
    "REST APIs",
    "GraphQL",
    "Pydantic",
    "Redis",
    "Docker",
    "Kubernetes",
    "AWS",
    "GCP",
    "Terraform",
    "OpenTelemetry",
    "GitHub Actions",
    "CI/CD",
    "Testing",
    "Playwright",
    "Vitest",
    "Design Systems",
    "Accessibility (WCAG)",
    "System Design",
    "Node.js",
]

MOCK_DISCLAIMER = (
    "DEMONSTRATION DATA: Produced by MockLLMProvider using deterministic rules. "
    "This is NOT genuine Gemini or LLM analysis."
)


def _normalize(value: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9+#.]", " ", value.lower())).strip()


class MockLLMProvider(LLMProvider):
    """Deterministic mock LLM provider with explicit demonstration labels."""

    def analyze_jd(self, jd: JobDescription) -> JDAnalysis:
        norm_text = _normalize(jd.raw_text)
        detected = [
            skill
            for skill in KNOWN_SKILL_CATALOG
            if _normalize(skill).replace(" wcag", "") in norm_text
            or (skill == "REST APIs" and "rest" in norm_text)
            or (skill == "Accessibility (WCAG)" and "wcag" in norm_text)
        ]

        if not detected:
            required = ["TypeScript", "React", "Python", "FastAPI", "PostgreSQL"]
            preferred = ["Docker", "AWS", "OpenTelemetry"]
        else:
            split_idx = max(1, (len(detected) * 2 + 2) // 3)
            required = detected[:split_idx]
            preferred = detected[split_idx:]

        exp_match = re.search(r"(\d+\+?\s*years?)", jd.raw_text, flags=re.IGNORECASE)
        experience_requirement = (
            f"{exp_match.group(1)} of relevant software engineering experience (sample parse)"
            if exp_match
            else "Experience requirement not explicitly detected (sample placeholder)"
        )

        bullet_lines = [
            line.lstrip("-*• ").strip()
            for line in jd.raw_text.splitlines()
            if line.lstrip().startswith(("-", "*", "•")) and len(line.strip()) > 12
        ]

        responsibilities = bullet_lines[:5] or [
            "Design, build, and maintain production web application features.",
            "Collaborate on clean API contracts, automated testing, and performance tuning.",
        ]
        qualifications = [
            line
            for line in bullet_lines[5:9]
        ] or [
            "Demonstrated experience delivering typed frontend and backend systems.",
            "Clear written communication and collaborative engineering practices.",
        ]

        return JDAnalysis(
            jd_id=jd.id,
            job_title=jd.title,
            company=jd.company,
            experience_requirement=experience_requirement,
            required_skills=required,
            preferred_skills=preferred,
            responsibilities=responsibilities,
            qualifications=qualifications,
            keywords=list(dict.fromkeys([*required[:5], "API Contracts", "Automated Testing", "Code Reviews"])),
            origin=ContentOrigin.AI_SUGGESTED,
            is_mock=True,
            disclaimer=MOCK_DISCLAIMER,
        )

    def match_profile(
        self, profile: UserProfile, analysis: JDAnalysis
    ) -> ProfileMatchResult:
        explicit_skills = {_normalize(skill.name) for skill in profile.skills}
        for proj in profile.projects:
            for tech in proj.tech_stack:
                explicit_skills.add(_normalize(tech))

        corpus = _normalize(
            " ".join(
                [
                    profile.summary,
                    *(exp.role + " " + " ".join(exp.bullets) for exp in profile.experience),
                    *(proj.name + " " + " ".join(proj.highlights) for proj in profile.projects),
                ]
            )
        )

        matched: list[SkillMatchItem] = []
        missing: list[SkillMatchItem] = []
        verify: list[SkillMatchItem] = []

        def check_skill(skill: str, source: str) -> None:
            norm = _normalize(skill)
            short = re.sub(r"\(.*?\)", "", norm).strip()
            if norm in explicit_skills or any(short and short in s for s in explicit_skills):
                matched.append(
                    SkillMatchItem(
                        skill=skill,
                        source=source,
                        evidence="Listed in user-provided profile",
                        origin=ContentOrigin.USER_PROVIDED,
                    )
                )
            elif short and short in corpus:
                verify.append(
                    SkillMatchItem(
                        skill=skill,
                        source=source,
                        evidence="Referenced indirectly in resume text — confirm proficiency",
                        origin=ContentOrigin.AI_SUGGESTED,
                    )
                )
            else:
                missing.append(
                    SkillMatchItem(
                        skill=skill,
                        source=source,
                        evidence="Not present in current profile",
                        origin=ContentOrigin.AI_SUGGESTED,
                    )
                )

        for req in analysis.required_skills:
            check_skill(req, "required")
        for pref in analysis.preferred_skills:
            check_skill(pref, "preferred")

        target_terms = [_normalize(s) for s in [*analysis.required_skills, *analysis.preferred_skills]]
        relevant_exp_ids = [
            exp.id
            for exp in profile.experience
            if any(term and term in _normalize(" ".join([exp.role, *exp.bullets])) for term in target_terms)
        ]
        relevant_proj_ids = [
            proj.id
            for proj in profile.projects
            if any(
                term and term in _normalize(" ".join([proj.name, *proj.tech_stack, *proj.highlights]))
                for term in target_terms
            )
        ]

        return ProfileMatchResult(
            jd_id=analysis.jd_id,
            profile_id=profile.id,
            matched_skills=matched,
            missing_skills=missing,
            skills_requiring_verification=verify,
            relevant_experience_ids=relevant_exp_ids,
            relevant_project_ids=relevant_proj_ids,
            is_mock=True,
            disclaimer=(
                "DEMONSTRATION DATA: Deterministic string match via MockLLMProvider. "
                "No synthetic ATS percentage score is produced."
            ),
        )

    def tailor_resume(
        self,
        profile: UserProfile,
        analysis: JDAnalysis | None,
        match_result: ProfileMatchResult | None,
    ) -> ResumeContent:
        suggestions: list[TrackedStatement] = []
        verification_items: list[str] = []

        if analysis is not None:
            suggestions.append(
                TrackedStatement(
                    text=(
                        f"[DEMO SUGGESTION] Emphasize measurable outcomes relevant to "
                        f"{analysis.job_title} at {analysis.company} using only verified facts."
                    ),
                    origin=ContentOrigin.AI_SUGGESTED,
                )
            )

        if match_result is not None:
            verification_items = [
                item.skill
                for item in [
                    *match_result.skills_requiring_verification,
                    *match_result.missing_skills[:3],
                ]
            ]
            if match_result.matched_skills:
                top_matched = ", ".join(item.skill for item in match_result.matched_skills[:4])
                suggestions.append(
                    TrackedStatement(
                        text=f"[DEMO SUGGESTION] Highlight verified experience with: {top_matched}.",
                        origin=ContentOrigin.AI_SUGGESTED,
                    )
                )

        return ResumeContent(
            full_name=profile.full_name,
            headline=profile.headline,
            email=str(profile.email),
            phone=profile.phone,
            location=profile.location,
            linkedin=profile.linkedin,
            github=profile.github,
            website=profile.website,
            summary=TrackedStatement(
                text=profile.summary,
                origin=ContentOrigin.USER_PROVIDED,
            ),
            experience=[exp.model_copy(deep=True) for exp in profile.experience],
            education=[edu.model_copy(deep=True) for edu in profile.education],
            skills=[skill.model_copy(deep=True) for skill in profile.skills],
            projects=[proj.model_copy(deep=True) for proj in profile.projects],
            certifications=[cert.model_copy(deep=True) for cert in profile.certifications],
            achievements=[ach.model_copy(deep=True) for ach in profile.achievements],
            suggested_additions=suggestions,
            items_requiring_verification=verification_items,
        )

    def validate_resume(self, content: ResumeContent) -> ResumeValidationResult:
        warnings: list[str] = []
        missing_sections: list[str] = []

        if not content.summary.text.strip():
            missing_sections.append("summary")
        if not content.experience:
            missing_sections.append("experience")
        if not content.skills:
            missing_sections.append("skills")
        if not content.education:
            missing_sections.append("education")
        if content.items_requiring_verification:
            warnings.append(
                "Some job description skills still require manual verification before exporting."
            )
        if content.suggested_additions:
            warnings.append(
                "Review mock AI-suggested notes separately; they are not auto-merged into facts."
            )

        return ResumeValidationResult(
            is_valid=len(missing_sections) == 0,
            warnings=warnings,
            missing_sections=missing_sections,
            is_mock=True,
            disclaimer=MOCK_DISCLAIMER,
        )
