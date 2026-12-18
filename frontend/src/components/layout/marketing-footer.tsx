import Link from "next/link";
import { FileText } from "lucide-react";

import { appConfig } from "@/lib/config";

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-4 sm:px-6">
        <div className="sm:col-span-2 space-y-2.5">
          <div className="flex items-center gap-2 font-semibold">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <FileText className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm">{appConfig.appName}</span>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            Structured resume creation and transparent job-description tailoring.
            Phase 1 frontend workspace running on sample local data.
          </p>
        </div>

        <div className="space-y-2 text-xs">
          <p className="font-semibold text-foreground">Product</p>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><Link href="/dashboard" className="hover:text-foreground">Dashboard</Link></li>
            <li><Link href="/templates" className="hover:text-foreground">Templates</Link></li>
            <li><Link href="/editor" className="hover:text-foreground">Resume Editor</Link></li>
            <li><Link href="/download" className="hover:text-foreground">Export Formats</Link></li>
          </ul>
        </div>

        <div className="space-y-2 text-xs">
          <p className="font-semibold text-foreground">Workflow</p>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><Link href="/job-description" className="hover:text-foreground">Upload JD</Link></li>
            <li><Link href="/profile" className="hover:text-foreground">Master Profile</Link></li>
            <li><Link href="/jd-analysis" className="hover:text-foreground">JD Analysis</Link></li>
            <li><Link href="/matching" className="hover:text-foreground">Resume Matching</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-xs text-muted-foreground sm:px-6">
          <span>© 2026 {appConfig.appName}. All rights reserved.</span>
          <span>Phase 1 · Frontend Preview</span>
        </div>
      </div>
    </footer>
  );
}
