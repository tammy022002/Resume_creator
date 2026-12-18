"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseBusiness,
  Download,
  FileCheck2,
  FilePenLine,
  FileText,
  GitCompareArrows,
  LayoutDashboard,
  LayoutTemplate,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UploadCloud,
  UserRound,
  X,
} from "lucide-react";

import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { appConfig } from "@/lib/config";
import { cn } from "@/lib/utils";
import { resumeService } from "@/services/resume-service";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/job-description", label: "Job Description", icon: BriefcaseBusiness },
      { href: "/resume-source", label: "Resume Source", icon: UploadCloud },
      { href: "/profile", label: "Master Profile", icon: UserRound },
    ],
  },
  {
    label: "Tailor",
    items: [
      { href: "/jd-analysis", label: "JD Analysis", icon: FileCheck2 },
      { href: "/matching", label: "Resume Matching", icon: GitCompareArrows },
      { href: "/templates", label: "Templates", icon: LayoutTemplate },
      { href: "/editor", label: "Resume Editor", icon: FilePenLine },
      { href: "/download", label: "Download", icon: Download },
    ],
  },
];

function ApiStatusDot({ compact }: { compact: boolean }) {
  const [status, setStatus] = useState<"checking" | "online" | "offline">("checking");

  useEffect(() => {
    let active = true;
    resumeService
      .checkBackendHealth()
      .then(() => {
        if (active) setStatus("online");
      })
      .catch(() => {
        if (active) setStatus("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  const label =
    status === "online"
      ? "API online"
      : status === "offline"
        ? "Mock mode (API off)"
        : "Checking API...";

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-md border border-border bg-secondary/50 px-2.5 py-1.5 text-[11px] text-muted-foreground",
        compact && "justify-center px-1.5"
      )}
      title={`${label} — ${appConfig.api.v1BaseUrl}/health`}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 shrink-0 rounded-full",
          status === "online" && "bg-success",
          status === "offline" && "bg-warning",
          status === "checking" && "bg-muted-foreground animate-pulse"
        )}
      />
      {!compact && <span className="truncate">{label}</span>}
    </div>
  );
}

export function AppShell({
  title,
  description,
  breadcrumbs,
  actions,
  fullWidth = false,
  children,
}: {
  title: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
  actions?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const renderNav = (compact: boolean) => (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-14 items-center border-b border-border px-4",
          compact ? "justify-center px-2" : "justify-between"
        )}
      >
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <FileText className="h-4 w-4" />
          </span>
          {!compact && (
            <span className="text-sm text-foreground">{appConfig.appName}</span>
          )}
        </Link>
        {!compact && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCollapsed(true)}
            className="hidden lg:inline-flex"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </Button>
        )}
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!compact && (
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={compact ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150",
                        compact && "justify-center px-2",
                        active
                          ? "bg-accent-soft text-primary"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!compact && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3 space-y-2">
        <ApiStatusDot compact={compact} />
        {compact && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCollapsed(false)}
            className="hidden w-full lg:inline-flex"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-border bg-surface transition-[width] duration-200 lg:block",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {renderNav(collapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 flex w-64 flex-col border-r border-border bg-surface shadow-elevated">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3.5"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </Button>
            {renderNav(false)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div className="min-w-0 truncate">
              <Breadcrumbs items={breadcrumbs} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
              <Link href="/editor">Open Editor</Link>
            </Button>
          </div>
        </header>

        <main
          className={cn(
            "flex-1 px-4 py-6 sm:px-6 lg:px-8",
            fullWidth ? "w-full" : "mx-auto w-full max-w-6xl"
          )}
        >
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {title}
              </h1>
              {description && (
                <p className="text-sm text-muted-foreground max-w-2xl">
                  {description}
                </p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
