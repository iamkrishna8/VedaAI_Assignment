"use client";

import { Download } from "lucide-react";

interface PreviewBannerProps {
  userName?: string;
  onDownload: () => void;
}

export function PreviewBanner({
  userName = "Lakshya",
  onDownload,
}: PreviewBannerProps) {
  return (
    <div className="no-print mb-4 rounded-[var(--radius-lg)] bg-zinc-900 p-5 text-white lg:p-6">
      <p className="text-sm leading-relaxed sm:text-base">
        Certainly, {userName}! Here are customized Question Paper for your CBSE
        Grade 8 Science classes on the NCERT chapters:
      </p>
      <button
        type="button"
        onClick={onDownload}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
      >
        <Download className="h-4 w-4" />
        Download as PDF
      </button>
    </div>
  );
}
