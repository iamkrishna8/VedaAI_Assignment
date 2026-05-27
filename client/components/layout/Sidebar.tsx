"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  FileText,
  LayoutGrid,
  Plus,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SchoolIdentity } from "@/components/brand/SchoolIdentity";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutGrid;
  match: (p: string) => boolean;
  disabled?: boolean;
  badge?: number;
};

const navItems: NavItem[] = [
  { href: "/", label: "Home", icon: LayoutGrid, match: (p: string) => p === "/" },
  {
    href: "/groups",
    label: "My Groups",
    icon: Users,
    match: (p: string) => p === "/groups" || p.startsWith("/groups/"),
  },
  {
    href: "/assignments",
    label: "Assignments",
    icon: FileText,
    match: (p: string) =>
      p === "/assignments" ||
      p.startsWith("/assignments/") ||
      p.startsWith("/create"),
  },
  {
    href: "/library",
    label: "My Library",
    icon: Clock,
    match: (p: string) => p === "/library" || p.startsWith("/library/"),
  },
  {
    href: "/toolkit",
    label: "AI Teacher's Toolkit",
    icon: Sparkles,
    match: (p: string) => p === "/toolkit" || p.startsWith("/toolkit/"),
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[var(--sidebar-width)] flex-col border-r border-[var(--border)] bg-white lg:flex">
      <div className="px-5 py-5">
        <Logo />
      </div>

      <div className="px-4 pb-3">
        <Link
          href="/create"
          className="btn-create-primary flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors"
        >
          <Sparkles className="h-4 w-4" />
          <Plus className="h-3.5 w-3.5" strokeWidth={3} />
          Create Assignment
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = !item.disabled && item.match(pathname);
          if (item.disabled) {
            return (
              <span
                key={item.label}
                className="flex cursor-not-allowed items-center justify-between rounded-xl px-3 py-2.5 text-sm text-zinc-300"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  {item.label}
                </span>
                {item.badge != null && (
                  <span className="rounded-md bg-orange-100 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                    {item.badge}
                  </span>
                )}
              </span>
            );
          }
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active ? "nav-active" : "text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                {item.label}
              </span>
              {item.badge != null && (
                <span className="rounded-md bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[var(--border)] p-4">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-zinc-500"
          disabled
        >
          <Settings className="h-[18px] w-[18px]" />
          Settings
        </button>
        <SchoolIdentity />
      </div>
    </aside>
  );
}
