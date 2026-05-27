import Image from "next/image";
import { SCHOOL } from "@/lib/constants/branding";

interface SchoolIdentityProps {
  compact?: boolean;
  className?: string;
}

export function SchoolIdentity({
  compact = false,
  className = "",
}: SchoolIdentityProps) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl bg-zinc-50 px-2.5 py-2.5 ring-1 ring-zinc-100/80 ${className}`}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-b from-orange-50 to-white p-1.5 ring-1 ring-zinc-100">
        <Image
          src="/school.png"
          alt=""
          width={32}
          height={32}
          className="h-full w-full object-contain"
        />
      </div>
      <div className="min-w-0">
        {!compact && (
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)]">
            {SCHOOL.shortName}
          </p>
        )}
        <p className="text-xs font-medium leading-snug text-zinc-700">
          {SCHOOL.name}
        </p>
      </div>
    </div>
  );
}
