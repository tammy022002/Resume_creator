import type { ResumeTemplateProps } from "./classic-ats";
import {
  densityTokens,
  fontClass,
  formatDateRange,
  getVisibleSections,
} from "./template-utils";

export function ProfessionalLatexTemplate({ profile, settings }: ResumeTemplateProps) {
  const d = densityTokens(settings.density);
  const sections = getVisibleSections(settings.sectionOrder, settings.hiddenSections);
  const { personal } = profile;

  return (
    <article
      className={`h-full w-full bg-white text-slate-900 ${d.pagePadding} ${fontClass(settings.font === "sans" ? "serif" : settings.font)} ${d.bodyText}`}
    >
      <header className="mb-4 border-b-[1.5px] border-slate-800 pb-3">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-slate-900">
              {personal.fullName || "Your Name"}
            </h1>
            <p className="text-[11.5px] italic text-slate-700">{personal.headline}</p>
          </div>
          <div className="text-right text-[10px] leading-[1.55] text-slate-700">
            <p>{personal.email} · {personal.phone}</p>
            <p>{personal.location}</p>
            <p className="text-indigo-800">
              {[personal.linkedin, personal.github].filter(Boolean).join("  |  ")}
            </p>
          </div>
        </div>
      </header>

      <div className={d.sectionGap}>
        {sections.map((key) => {
          const Heading = ({ title }: { title: string }) => (
            <div className="mb-1.5 flex items-center gap-2.5">
              <h2 className="shrink-0 text-[11px] font-bold uppercase tracking-[0.12em] text-indigo-900">
                {title}
              </h2>
              <div className="h-[1px] flex-1 bg-indigo-900/35" />
            </div>
          );

          if (key === "summary" && profile.summary) {
            return (
              <section key={key}>
                <Heading title="Executive Summary" />
                <p className="text-slate-800">{profile.summary}</p>
              </section>
            );
          }

          if (key === "experience" && profile.experience.length > 0) {
            return (
              <section key={key}>
                <Heading title="Professional Experience" />
                <div className={d.itemGap}>
                  {profile.experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-bold text-slate-950">
                          {exp.company} <span className="font-normal text-slate-500">—</span>{" "}
                          <span className="italic font-semibold">{exp.role}</span>
                        </h3>
                        <span className="text-[10.5px] italic text-slate-600">
                          {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                        </span>
                      </div>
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
                <Heading title="Technical Projects" />
                <div className={d.itemGap}>
                  {profile.projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-bold text-slate-950">{proj.name}</h3>
                        <span className="text-[10px] italic text-slate-600">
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
                <Heading title="Core Competencies" />
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[10.5px]">
                  {profile.skillGroups.map((g) => (
                    <p key={g.id}>
                      <span className="font-bold text-slate-950">{g.category}: </span>
                      <span>{g.skills.join(", ")}</span>
                    </p>
                  ))}
                </div>
              </section>
            );
          }

          if (key === "education" && profile.education.length > 0) {
            return (
              <section key={key}>
                <Heading title="Education" />
                {profile.education.map((edu) => (
                  <div key={edu.id} className="flex items-baseline justify-between gap-2">
                    <p>
                      <span className="font-bold">{edu.degree}</span> — {edu.institution}
                      {edu.gpa ? `, GPA ${edu.gpa}` : ""}
                    </p>
                    <span className="text-[10.5px] italic text-slate-600">
                      {formatDateRange(edu.startDate, edu.endDate)}
                    </span>
                  </div>
                ))}
              </section>
            );
          }

          if (key === "certifications" && profile.certifications.length > 0) {
            return (
              <section key={key}>
                <Heading title="Certifications" />
                <div className="space-y-0.5">
                  {profile.certifications.map((c) => (
                    <p key={c.id}>
                      <span className="font-bold">{c.name}</span>, {c.issuer} ({c.date})
                    </p>
                  ))}
                </div>
              </section>
            );
          }

          if (key === "achievements" && profile.achievements.length > 0) {
            return (
              <section key={key}>
                <Heading title="Achievements" />
                <ul className="list-disc space-y-0.5 pl-4">
                  {profile.achievements.map((a) => (
                    <li key={a.id}>
                      <span className="font-bold">{a.title}</span> ({a.year}) — {a.description}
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
