import type { ResumeTemplateProps } from "./classic-ats";
import {
  densityTokens,
  fontClass,
  formatDateRange,
  getVisibleSections,
} from "./template-utils";

export function TwoColumnModernTemplate({ profile, settings }: ResumeTemplateProps) {
  const d = densityTokens(settings.density);
  const visible = new Set(getVisibleSections(settings.sectionOrder, settings.hiddenSections));
  const { personal } = profile;

  const mainOrder = settings.sectionOrder.filter(
    (s) => visible.has(s) && ["summary", "experience", "projects", "achievements"].includes(s)
  );

  return (
    <article
      className={`grid h-full w-full grid-cols-[248px_1fr] bg-white text-slate-900 ${fontClass(settings.font)} ${d.bodyText}`}
    >
      <aside className="flex flex-col gap-5 bg-slate-900 px-6 py-8 text-slate-100">
        <div>
          <h1 className="text-[22px] font-bold leading-tight tracking-tight text-white">
            {personal.fullName || "Your Name"}
          </h1>
          <p className="mt-1 text-[11px] font-medium text-indigo-300">
            {personal.headline}
          </p>
        </div>

        <section className="space-y-1 text-[10px] text-slate-300">
          <h2 className="mb-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-indigo-300">
            Contact
          </h2>
          {personal.email && <p className="break-all">{personal.email}</p>}
          {personal.phone && <p>{personal.phone}</p>}
          {personal.location && <p>{personal.location}</p>}
          {personal.linkedin && <p className="break-all">{personal.linkedin}</p>}
          {personal.github && <p className="break-all">{personal.github}</p>}
        </section>

        {visible.has("skills") && profile.skillGroups.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-indigo-300">
              Skills
            </h2>
            {profile.skillGroups.map((g) => (
              <div key={g.id}>
                <p className="text-[10px] font-semibold text-white">{g.category}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {g.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded bg-slate-800 px-1.5 py-0.5 text-[9.5px] text-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {visible.has("education") && profile.education.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-indigo-300">
              Education
            </h2>
            {profile.education.map((edu) => (
              <div key={edu.id} className="text-[10px]">
                <p className="font-semibold text-white">{edu.degree}</p>
                <p className="text-slate-300">{edu.institution}</p>
                <p className="text-slate-400">
                  {formatDateRange(edu.startDate, edu.endDate)}
                  {edu.gpa ? ` · ${edu.gpa}` : ""}
                </p>
              </div>
            ))}
          </section>
        )}

        {visible.has("certifications") && profile.certifications.length > 0 && (
          <section className="space-y-1.5">
            <h2 className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-indigo-300">
              Certifications
            </h2>
            {profile.certifications.map((c) => (
              <div key={c.id} className="text-[10px]">
                <p className="font-medium text-white">{c.name}</p>
                <p className="text-slate-400">{c.issuer} · {c.date}</p>
              </div>
            ))}
          </section>
        )}
      </aside>

      <main className={`px-7 py-8 ${d.sectionGap}`}>
        {mainOrder.map((key) => {
          if (key === "summary" && profile.summary) {
            return (
              <section key={key}>
                <h2 className="mb-1.5 border-b border-indigo-200 pb-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-indigo-700">
                  About
                </h2>
                <p className="text-slate-700">{profile.summary}</p>
              </section>
            );
          }

          if (key === "experience" && profile.experience.length > 0) {
            return (
              <section key={key}>
                <h2 className="mb-2 border-b border-indigo-200 pb-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-indigo-700">
                  Experience
                </h2>
                <div className={d.itemGap}>
                  {profile.experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-bold text-slate-950">{exp.role}</h3>
                        <span className="shrink-0 text-[10px] text-slate-500">
                          {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                        </span>
                      </div>
                      <p className="text-[10.5px] font-medium text-indigo-600">
                        {exp.company} · {exp.location}
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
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
                <h2 className="mb-2 border-b border-indigo-200 pb-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-indigo-700">
                  Selected Projects
                </h2>
                <div className={d.itemGap}>
                  {profile.projects.map((proj) => (
                    <div key={proj.id}>
                      <h3 className="font-bold text-slate-950">{proj.name}</h3>
                      <p className="text-[10px] text-slate-500">{proj.techStack.join(" · ")}</p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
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

          if (key === "achievements" && profile.achievements.length > 0) {
            return (
              <section key={key}>
                <h2 className="mb-1.5 border-b border-indigo-200 pb-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-indigo-700">
                  Achievements
                </h2>
                <div className="space-y-1.5">
                  {profile.achievements.map((a) => (
                    <div key={a.id}>
                      <p className="font-semibold text-slate-950">
                        {a.title} <span className="font-normal text-slate-500">({a.year})</span>
                      </p>
                      <p className="text-slate-700">{a.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          return null;
        })}
      </main>
    </article>
  );
}
