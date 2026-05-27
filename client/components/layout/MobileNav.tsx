"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Download,
  FileText,
  LayoutGrid,
  Menu,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { TeacherProfileMenu } from "@/components/brand/TeacherProfileMenu";

export function MobileHeader({
  showLogo = true,
}: {
  showLogo?: boolean;
}) {
  if (!showLogo) return null;
  return (
    <header className="main-glass mx-3 mt-3 flex items-center justify-between rounded-2xl border border-white/60 px-4 py-3 shadow-sm lg:hidden">
      <Logo size="sm" href="/" />
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4 text-zinc-600" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
        </button>
        <TeacherProfileMenu variant="avatar" />
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center text-zinc-700"
          aria-label="Menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}

export function MobileSubHeader({
  title,
  backHref = "/",
  showExport,
  onExport,
}: {
  title: string;
  backHref?: string;
  showExport?: boolean;
  onExport?: () => void;
}) {
  return (
    <div className="relative flex items-center justify-center px-4 py-3 lg:hidden">
      <Link
        href={backHref}
        className="main-glass absolute left-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 shadow-sm"
        aria-label="Back"
      >
        <ArrowLeft className="h-5 w-5" />
      </Link>
      <h1 className="text-base font-semibold text-zinc-900">{title}</h1>
      {showExport && onExport ? (
        <button
          type="button"
          onClick={onExport}
          className="main-glass absolute right-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 shadow-sm"
          aria-label="Export"
        >
          <Download className="h-5 w-5" />
        </button>
      ) : null}
    </div>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();

  const items = [
    {
      href: "/",
      label: "Home",
      icon: LayoutGrid,
      active: pathname === "/",
    },
    {
      href: "/assignments",
      label: "Assignments",
      icon: FileText,
      active:
        pathname === "/assignments" ||
        pathname.startsWith("/assignments/") ||
        pathname.startsWith("/create"),
    },
    {
      href: "/library",
      label: "Library",
      icon: FileText,
      active: pathname === "/library" || pathname.startsWith("/library/"),
    },
    {
      href: "/toolkit",
      label: "AI Toolkit",
      icon: Sparkles,
      active: pathname === "/toolkit" || pathname.startsWith("/toolkit/"),
    },
  ];

  return (
    <nav className="fixed bottom-3 left-3 right-3 z-40 flex rounded-2xl bg-[var(--nav-dark)] px-2 py-2 shadow-lg lg:hidden">
      {items.map(({ href, label, icon: Icon, active }) => (
        <Link
          key={label}
          href={href}
          className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] font-medium ${
            active ? "text-white" : "text-zinc-500"
          }`}
        >
          <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function MobileFAB({ href = "/create" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="fixed bottom-[5.5rem] right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-lg lg:hidden"
      aria-label="Create assignment"
    >
      <span className="text-3xl font-light leading-none text-[var(--accent)]">
        +
      </span>
    </Link>
  );
}
