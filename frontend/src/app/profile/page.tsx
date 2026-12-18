import { AppShell } from "@/components/layout/app-shell";
import { ProfileWizard } from "@/components/profile/profile-wizard";

export default function ProfilePage() {
  return (
    <AppShell
      title="Personal Profile Wizard"
      description="Build and maintain your reusable master career profile across eight structured sections."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "Master Profile" },
      ]}
    >
      <ProfileWizard />
    </AppShell>
  );
}
