import type { ResumeTemplateProps } from "./classic-ats";
import {
  densityTokens,
  fontClass,
  formatDateRange,
  getVisibleSections,
} from "./template-utils";

export function EngineeringAtsTemplate({ profile, settings }: ResumeTemplateProps) {
  const d = densityTokens(settings.density);
  const sections = getVisibleSections(settings.sectionOrder, settings.hiddenSections);
  const { personal } = profile;

  return (
    <article
      className={`h-full w-full bg-white text-slate-900 px-9 py-8 ${fontClass(settings.font)} ${d.bodyText}`}
    >
      <header className="mb-4 border-b border-slate-900 pb-2.5">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[24px] font-bold tracking-tight text-slate-950">
            {personal.fullName || "Your Name"}
          </h1>
          <span className="font-mono text-[10.5px] font-medium text-slate-600">
            {personal.headline}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[10px] text-slate-600">
          <span>{personal.email}</span>
          <span>{personal.phone}</span>
          <span>{personal.location}</span>
          {personal.github && <span>{personal.github}</span>}
          {personal.linkedin && <span>{personal.linkedin}</span>}
        </div>
      </header>

      <div className="space-y-3">
        {sections.map((key) => {
          const Heading = ({ title }: { title: string }) => (
            <h2 className="mb-1.5 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-wider text-slate-950">
              <span>{title}</span>
              <span className="h-px flex-1 bg-slate-300" />
            </h2>
          );

          if (key === "summary" && profile.summary) {
            return (
              <section key={key}>
                <Heading title="Summary" />
                <p className="text-slate-800">{profile.summary}</p>
              </section>
            );
          }

          if (key === "skills" && profile.skillGroups.length > 0) {
            return (
              <section key={key}>
                <Heading title="Skills" />
                <div className="space-y-1 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-[10.5px]">
                  {profile.skillGroups.map((g) => (
                    <div key={g.id} className="grid grid-cols-[125px_1fr] gap-2">
                      <span className="font-mono font-semibold text-slate-900">{g.category}:</span>
                      <span className="text-slate-700">{g.skills.join(" · ")}</span>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (key === "experience" && profile.experience.length > 0) {
            return (
              <section key={key}>
                <Heading title="Experience" />
                <div className="space-y-2.5">
                  {profile.experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-bold text-slate-950">
                          {exp.role} <span className="font-normal text-slate-500">|</span>{" "}
                          <span className="font-semibold text-slate-800">{exp.company}</span>
                        </h3>
                        <span className="shrink-0 font-mono text-[10px] text-slate-600">
                          {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                        </span>
                      </div>
                      <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-slate-800">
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
                <Heading title="Projects" />
                <div className="space-y-2">
                  {profile.projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-bold text-slate-950">{proj.name}</h3>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[9.5px] text-slate-700">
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

          if (key === "education" && profile.education.length > 0) {
            return (
              <section key={key}>
                <Heading title="Education" />
                {profile.education.map((edu) => (
                  <div key={edu.id} className="flex items-baseline justify-between gap-2">
                    <p>
                      <span className="font-bold text-slate-950">{edu.degree}</span>, {edu.institution}
                      {edu.gpa ? ` (GPA: ${edu.gpa})` : ""}
                    </p>
                    <span className="font-mono text-[10px] text-slate-600">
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
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[10.5px]">
                  {profile.certifications.map((c) => (
                    <span key={c.id}>
                      <span className="font-semibold">{c.name}</span> ({c.issuer}, {c.date})
                    </span>
                  ))}
                </div>
              </section>
            );
          }

          if (key === "achievements" && profile.achievements.length > 0) {
            return (
              <section key={key}>
                <Heading title="Achievements" />
                <ul className="list-disc space-y-0.5 pl-4 text-[10.5px]">
                  {profile.achievements.map((a) => (
                    <li key={a.id}>
                      <span className="font-semibold">{a.title}</span> [{a.year}] — {a.description}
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
