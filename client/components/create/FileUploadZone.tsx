"use client";

import { CloudUpload } from "lucide-react";

interface FileUploadZoneProps {
  onFile: (file: File) => void;
  fileName?: string;
}

export function FileUploadZone({ onFile, fileName }: FileUploadZoneProps) {
  return (
    <div
      className="rounded-xl border-2 border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-8 text-center"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm">
        <CloudUpload className="h-6 w-6 text-zinc-700" />
      </div>
      <p className="text-sm font-medium text-zinc-800">
        Choose a file or drag & drop it here
      </p>
      <p className="mt-1 text-xs text-zinc-500">JPEG, PNG, upto 10MB</p>
      <label className="mt-4 inline-block cursor-pointer rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50">
        Browse Files
        <input
          type="file"
          accept="image/jpeg,image/png,.txt,.pdf"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
          }}
        />
      </label>
      {fileName && (
        <p className="mt-2 text-xs text-[var(--accent)]">{fileName}</p>
      )}
      <p className="mt-4 text-xs text-zinc-400">
        Upload images of your preferred document/image
      </p>
    </div>
  );
}
