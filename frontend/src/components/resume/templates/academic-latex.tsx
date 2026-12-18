import type { ResumeTemplateProps } from "./classic-ats";
import {
  densityTokens,
  formatDateRange,
  getVisibleSections,
} from "./template-utils";

export function AcademicLatexTemplate({ profile, settings }: ResumeTemplateProps) {
  const d = densityTokens(settings.density);
  const sections = getVisibleSections(settings.sectionOrder, settings.hiddenSections);
  const { personal } = profile;

  return (
    <article
      className={`h-full w-full bg-white text-black px-12 py-10 font-[Georgia,Cambria,'Times_New_Roman',Times,serif] ${d.bodyText}`}
    >
      <header className="mb-5 text-center">
        <h1 className="text-[25px] font-normal tracking-wide text-black">
          {personal.fullName || "Your Name"}
        </h1>
        <p className="mt-1 text-[10.5px] text-neutral-700">
          {[personal.location, personal.email, personal.phone].filter(Boolean).join("  •  ")}
        </p>
        <p className="text-[10px] text-neutral-600">
          {[personal.linkedin, personal.github, personal.website].filter(Boolean).join("  •  ")}
        </p>
      </header>

      <div className={d.sectionGap}>
        {sections.map((key) => {
          const Heading = ({ title }: { title: string }) => (
            <h2 className="mb-1.5 border-b border-black pb-0.5 text-[11px] font-normal uppercase tracking-[0.18em] text-black">
              {title}
            </h2>
          );

          if (key === "summary" && profile.summary) {
            return (
              <section key={key}>
                <Heading title="Research & Engineering Profile" />
                <p className="text-neutral-900">{profile.summary}</p>
              </section>
            );
          }

          if (key === "education" && profile.education.length > 0) {
            return (
              <section key={key}>
                <Heading title="Education" />
                {profile.education.map((edu) => (
                  <div key={edu.id} className="mb-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-bold">{edu.institution}</span>
                      <span className="text-[10.5px]">{formatDateRange(edu.startDate, edu.endDate)}</span>
                    </div>
                    <p className="italic">
                      {edu.degree}{edu.gpa ? `, GPA: ${edu.gpa}` : ""}
                    </p>
                    {edu.coursework && (
                      <p className="mt-0.5 text-[10.5px] text-neutral-700">
                        Coursework: {edu.coursework}
                      </p>
                    )}
                  </div>
                ))}
              </section>
            );
          }

          if (key === "experience" && profile.experience.length > 0) {
            return (
              <section key={key}>
                <Heading title="Experience" />
                <div className={d.itemGap}>
                  {profile.experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-bold">{exp.company}</span>
                        <span className="text-[10.5px] italic">{exp.location}</span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="italic">{exp.role}</span>
                        <span className="text-[10.5px]">
                          {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                        </span>
                      </div>
                      <ul className="mt-1 list-[circle] space-y-0.5 pl-5">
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
                <Heading title="Selected Works & Projects" />
                <div className={d.itemGap}>
                  {profile.projects.map((proj) => (
                    <div key={proj.id}>
                      <p>
                        <span className="font-bold">{proj.name}</span>{" "}
                        <span className="italic">({proj.techStack.join(", ")})</span>
                      </p>
                      <ul className="mt-0.5 list-[circle] space-y-0.5 pl-5">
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
                <Heading title="Technical Proficiencies" />
                <div className="space-y-0.5">
                  {profile.skillGroups.map((g) => (
                    <p key={g.id}>
                      <span className="font-bold">{g.category}: </span>
                      {g.skills.join(", ")}
                    </p>
                  ))}
                </div>
              </section>
            );
          }

          if (key === "certifications" && profile.certifications.length > 0) {
            return (
              <section key={key}>
                <Heading title="Certifications" />
                <ul className="list-[circle] space-y-0.5 pl-5">
                  {profile.certifications.map((c) => (
                    <li key={c.id}>
                      {c.name}, <span className="italic">{c.issuer}</span>, {c.date}
                    </li>
                  ))}
                </ul>
              </section>
            );
          }

          if (key === "achievements" && profile.achievements.length > 0) {
            return (
              <section key={key}>
                <Heading title="Honors & Awards" />
                <ul className="list-[circle] space-y-0.5 pl-5">
                  {profile.achievements.map((a) => (
                    <li key={a.id}>
                      <span className="font-bold">{a.title}</span>, {a.issuer} ({a.year}). {a.description}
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
