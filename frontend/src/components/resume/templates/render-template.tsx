import type { EditorSettings, ResumeProfile } from "@/types/resume";

import { AcademicLatexTemplate } from "./academic-latex";
import { ClassicAtsTemplate } from "./classic-ats";
import { EngineeringAtsTemplate } from "./engineering-ats";
import { ModernMinimalTemplate } from "./modern-minimal";
import { ProfessionalLatexTemplate } from "./professional-latex";
import { TwoColumnModernTemplate } from "./two-column-modern";

export function RenderResumeTemplate({
  profile,
  settings,
}: {
  profile: ResumeProfile;
  settings: EditorSettings;
}) {
  switch (settings.templateId) {
    case "classic-ats":
      return <ClassicAtsTemplate profile={profile} settings={settings} />;
    case "modern-minimal":
      return <ModernMinimalTemplate profile={profile} settings={settings} />;
    case "engineering-ats":
      return <EngineeringAtsTemplate profile={profile} settings={settings} />;
    case "two-column-modern":
      return <TwoColumnModernTemplate profile={profile} settings={settings} />;
    case "academic-latex":
      return <AcademicLatexTemplate profile={profile} settings={settings} />;
    case "professional-latex":
      return <ProfessionalLatexTemplate profile={profile} settings={settings} />;
    default:
      return <ModernMinimalTemplate profile={profile} settings={settings} />;
  }
}
