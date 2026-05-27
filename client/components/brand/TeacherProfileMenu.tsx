"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";
import { TeacherAvatar } from "@/components/brand/TeacherAvatar";
import { Toast } from "@/components/ui/Toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { TEACHER } from "@/lib/constants/branding";

interface TeacherProfileMenuProps {
  /** Full row with name on desktop header */
  variant?: "full" | "avatar";
}

export function TeacherProfileMenu({ variant = "full" }: TeacherProfileMenuProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [logoutToast, setLogoutToast] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    setLogoutToast(true);
    setTimeout(() => {
      router.replace("/login");
    }, 1400);
  };

  return (
    <>
      <div ref={rootRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`flex items-center rounded-full border transition ${
            open
              ? "border-zinc-200 bg-white/80"
              : "border-transparent hover:border-zinc-100 hover:bg-white/60"
          } ${variant === "full" ? "gap-2.5 py-1 pl-1 pr-2.5" : "p-0.5"}`}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Teacher account menu"
        >
          <TeacherAvatar size={variant === "full" ? "md" : "sm"} />
          {variant === "full" && (
            <>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium leading-tight text-zinc-800">
                  {TEACHER.displayName}
                </span>
                <span className="block text-[10px] font-medium text-zinc-500">
                  {TEACHER.role}
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </>
          )}
        </button>

        {open && (
          <div
            role="menu"
            className={`absolute z-50 overflow-hidden rounded-xl border border-white/70 bg-white/95 backdrop-blur-xl shadow-xl ${
              variant === "full"
                ? "right-0 top-full mt-2 origin-top-right w-56"
                : "left-1/2 top-full mt-2 -translate-x-1/2 origin-top-center w-56 max-w-[calc(100vw-2rem)]"
            }`}
          >
            <div className="border-b border-zinc-100 px-4 py-3">
              <div className="flex items-center gap-3">
                <TeacherAvatar size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-zinc-900">
                    {TEACHER.displayName}
                  </p>
                  <p className="text-xs text-zinc-500">{TEACHER.role}</p>
                </div>
              </div>
            </div>
            <div className={variant === "full" ? "p-1.5" : "p-2"}>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>

      <Toast
        open={logoutToast}
        title="Successfully logged out!"
        message="See you soon. Redirecting to sign in…"
        onClose={() => setLogoutToast(false)}
        duration={2000}
      />
    </>
  );
}
