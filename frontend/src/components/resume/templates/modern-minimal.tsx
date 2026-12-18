import type { ResumeTemplateProps } from "./classic-ats";
import {
  densityTokens,
  fontClass,
  formatDateRange,
  getVisibleSections,
} from "./template-utils";

export function ModernMinimalTemplate({ profile, settings }: ResumeTemplateProps) {
  const d = densityTokens(settings.density);
  const sections = getVisibleSections(settings.sectionOrder, settings.hiddenSections);
  const { personal } = profile;

  return (
    <article
      className={`h-full w-full bg-white text-slate-900 ${fontClass(settings.font)} ${d.bodyText}`}
    >
      <div className="h-1.5 w-full bg-indigo-600" />
      <div className={d.pagePadding}>
        <header className="mb-6 flex items-end justify-between gap-6 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight text-slate-950">
              {personal.fullName || "Your Name"}
            </h1>
            <p className="mt-0.5 text-[13px] font-medium text-indigo-600">
              {personal.headline}
            </p>
          </div>
          <div className="text-right text-[10.5px] leading-[1.6] text-slate-600">
            <p>{personal.email}</p>
            <p>{personal.phone} · {personal.location}</p>
            <p>{[personal.linkedin, personal.github].filter(Boolean).join(" · ")}</p>
          </div>
        </header>

        <div className={d.sectionGap}>
          {sections.map((key) => {
            if (key === "summary" && profile.summary) {
              return (
                <section key={key} className="grid grid-cols-[120px_1fr] gap-4">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600 pt-0.5">
                    Profile
                  </h2>
                  <p className="text-slate-700">{profile.summary}</p>
                </section>
              );
            }

            if (key === "experience" && profile.experience.length > 0) {
              return (
                <section key={key} className="grid grid-cols-[120px_1fr] gap-4">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600 pt-0.5">
                    Experience
                  </h2>
                  <div className={d.itemGap}>
                    {profile.experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-semibold text-slate-950">
                            {exp.role}{" "}
                            <span className="font-normal text-slate-500">at {exp.company}</span>
                          </h3>
                          <span className="shrink-0 text-[10px] font-medium text-slate-500">
                            {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                          </span>
                        </div>
                        <ul className="mt-1 space-y-0.5 text-slate-700">
                          {exp.bullets.filter(Boolean).map((b, i) => (
                            <li key={i} className="relative pl-3">
                              <span className="absolute left-0 top-[6px] h-1 w-1 rounded-full bg-indigo-500" />
                              {b}
                            </li>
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
                <section key={key} className="grid grid-cols-[120px_1fr] gap-4">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600 pt-0.5">
                    Projects
                  </h2>
                  <div className={d.itemGap}>
                    {profile.projects.map((proj) => (
                      <div key={proj.id}>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-semibold text-slate-950">{proj.name}</h3>
                          <span className="text-[10px] text-slate-500">
                            {proj.techStack.join(" · ")}
                          </span>
                        </div>
                        <ul className="mt-1 space-y-0.5 text-slate-700">
                          {proj.highlights.filter(Boolean).map((h, i) => (
                            <li key={i} className="relative pl-3">
                              <span className="absolute left-0 top-[6px] h-1 w-1 rounded-full bg-slate-400" />
                              {h}
                            </li>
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
                <section key={key} className="grid grid-cols-[120px_1fr] gap-4">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600 pt-0.5">
                    Skills
                  </h2>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                    {profile.skillGroups.map((g) => (
                      <div key={g.id}>
                        <p className="text-[10.5px] font-semibold text-slate-900">{g.category}</p>
                        <p className="text-[10.5px] text-slate-600">{g.skills.join(", ")}</p>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (key === "education" && profile.education.length > 0) {
              return (
                <section key={key} className="grid grid-cols-[120px_1fr] gap-4">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600 pt-0.5">
                    Education
                  </h2>
                  <div className="space-y-1.5">
                    {profile.education.map((edu) => (
                      <div key={edu.id} className="flex items-baseline justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-950">{edu.degree}</p>
                          <p className="text-slate-600">
                            {edu.institution} {edu.gpa ? `· GPA ${edu.gpa}` : ""}
                          </p>
                        </div>
                        <span className="text-[10px] text-slate-500">
                          {formatDateRange(edu.startDate, edu.endDate)}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (key === "certifications" && profile.certifications.length > 0) {
              return (
                <section key={key} className="grid grid-cols-[120px_1fr] gap-4">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600 pt-0.5">
                    Credentials
                  </h2>
                  <div className="space-y-0.5 text-slate-700">
                    {profile.certifications.map((c) => (
                      <p key={c.id}>
                        <span className="font-medium text-slate-900">{c.name}</span> · {c.issuer} ({c.date})
                      </p>
                    ))}
                  </div>
                </section>
              );
            }

            if (key === "achievements" && profile.achievements.length > 0) {
              return (
                <section key={key} className="grid grid-cols-[120px_1fr] gap-4">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600 pt-0.5">
                    Honors
                  </h2>
                  <div className="space-y-1 text-slate-700">
                    {profile.achievements.map((a) => (
                      <p key={a.id}>
                        <span className="font-medium text-slate-900">{a.title}</span> ({a.year}) — {a.description}
                      </p>
                    ))}
                  </div>
                </section>
              );
            }

            return null;
          })}
        </div>
      </div>
    </article>
  );
}
