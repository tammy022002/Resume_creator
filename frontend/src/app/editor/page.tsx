import { ResumeEditor } from "@/components/editor/resume-editor";
import { AppShell } from "@/components/layout/app-shell";

export default function EditorPage() {
  return (
    <AppShell
      title="Resume Editor"
      description="Edit sections side by side with a live A4 preview. AI rewrite actions are disabled until a later phase."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "Editor" },
      ]}
      fullWidth
    >
      <ResumeEditor />
    </AppShell>
  );
}
