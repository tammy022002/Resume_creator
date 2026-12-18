import type { EditorSettings, ResumeProfile } from "@/types/resume";
import {
  densityTokens,
  fontClass,
  formatDateRange,
  getVisibleSections,
} from "./template-utils";

export interface ResumeTemplateProps {
  profile: ResumeProfile;
  settings: EditorSettings;
}

export function ClassicAtsTemplate({ profile, settings }: ResumeTemplateProps) {
  const d = densityTokens(settings.density);
  const sections = getVisibleSections(settings.sectionOrder, settings.hiddenSections);
  const { personal } = profile;

  const contactItems = [
    personal.location,
    personal.email,
    personal.phone,
    personal.linkedin,
    personal.github,
  ].filter(Boolean);

  return (
    <article
      className={`h-full w-full bg-white text-slate-900 ${d.pagePadding} ${fontClass(settings.font === "sans" ? "serif" : settings.font)} ${d.bodyText}`}
    >
      <header className="mb-5 border-b-2 border-slate-900 pb-3 text-center">
        <h1 className="text-[26px] font-bold tracking-wide uppercase text-slate-950">
          {personal.fullName || "Your Name"}
        </h1>
        {personal.headline && (
          <p className="mt-0.5 text-[12px] font-medium text-slate-700">{personal.headline}</p>
        )}
        <p className="mt-1.5 text-[10.5px] text-slate-600">{contactItems.join("  |  ")}</p>
      </header>

      <div className={d.sectionGap}>
        {sections.map((key) => {
          if (key === "summary" && profile.summary) {
            return (
              <section key={key}>
                <h2 className={`border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-widest text-slate-900 ${d.headingGap}`}>
                  Summary
                </h2>
                <p className="text-slate-800">{profile.summary}</p>
              </section>
            );
          }

          if (key === "experience" && profile.experience.length > 0) {
            return (
              <section key={key}>
                <h2 className={`border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-widest text-slate-900 ${d.headingGap}`}>
                  Experience
                </h2>
                <div className={d.itemGap}>
                  {profile.experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-bold text-slate-950">
                          {exp.role} — <span className="font-semibold">{exp.company}</span>
                        </h3>
                        <span className="shrink-0 text-[10.5px] text-slate-600">
                          {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                        </span>
                      </div>
                      {exp.location && (
                        <p className="text-[10.5px] italic text-slate-600">{exp.location}</p>
                      )}
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-800">
                        {exp.bullets.filter(Boolean).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (key === "projects" && profile.projects.length > 0) {
            return (
              <section key={key}>
                <h2 className={`border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-widest text-slate-900 ${d.headingGap}`}>
                  Projects
                </h2>
                <div className={d.itemGap}>
                  {profile.projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-bold text-slate-950">{proj.name}</h3>
                        <span className="text-[10.5px] italic text-slate-600">
                          {proj.techStack.join(", ")}
                        </span>
                      </div>
                      <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-slate-800">
                        {proj.highlights.filter(Boolean).map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (key === "skills" && profile.skillGroups.length > 0) {
            return (
              <section key={key}>
                <h2 className={`border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-widest text-slate-900 ${d.headingGap}`}>
                  Technical Skills
                </h2>
                <div className="space-y-1">
                  {profile.skillGroups.map((g) => (
                    <p key={g.id}>
                      <span className="font-bold text-slate-950">{g.category}: </span>
                      <span className="text-slate-800">{g.skills.join(", ")}</span>
                    </p>
                  ))}
                </div>
              </section>
            );
          }

          if (key === "education" && profile.education.length > 0) {
            return (
              <section key={key}>
                <h2 className={`border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-widest text-slate-900 ${d.headingGap}`}>
                  Education
                </h2>
                <div className={d.itemGap}>
                  {profile.education.map((edu) => (
                    <div key={edu.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-bold text-slate-950">{edu.degree}</h3>
                        <span className="text-[10.5px] text-slate-600">
                          {formatDateRange(edu.startDate, edu.endDate)}
                        </span>
                      </div>
                      <p className="text-slate-700">
                        {edu.institution}, {edu.location}
                        {edu.gpa ? ` · GPA: ${edu.gpa}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (key === "certifications" && profile.certifications.length > 0) {
            return (
              <section key={key}>
                <h2 className={`border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-widest text-slate-900 ${d.headingGap}`}>
                  Certifications
                </h2>
                <ul className="list-disc space-y-0.5 pl-4">
                  {profile.certifications.map((c) => (
                    <li key={c.id}>
                      <span className="font-semibold">{c.name}</span> — {c.issuer} ({c.date})
                    </li>
                  ))}
                </ul>
              </section>
            );
          }

          if (key === "achievements" && profile.achievements.length > 0) {
            return (
              <section key={key}>
                <h2 className={`border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-widest text-slate-900 ${d.headingGap}`}>
                  Achievements
                </h2>
                <ul className="list-disc space-y-0.5 pl-4">
                  {profile.achievements.map((a) => (
                    <li key={a.id}>
                      <span className="font-semibold">{a.title}</span> ({a.year}) — {a.description}
                    </li>
                  ))}
                </ul>
              </section>
            );
          }

          return null;
        })}
      </div>
    </article>
  );
}
