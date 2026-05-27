"use client";

interface StudentInfo {
  name: string;
  rollNumber: string;
  section: string;
}

interface StudentInfoFormProps {
  value: StudentInfo;
  onChange: (value: StudentInfo) => void;
  className?: string;
}

export function StudentInfoForm({
  value,
  onChange,
  className = "",
}: StudentInfoFormProps) {
  return (
    <div
      className={`mb-6 space-y-3 border-b border-zinc-100 pb-5 text-sm text-zinc-700 ${className}`}
    >
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-medium">Name:</span>
        <input
          type="text"
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
          className="min-w-[200px] flex-1 border-b border-dashed border-zinc-300 bg-transparent outline-none"
        />
      </div>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-medium">Roll Number:</span>
        <input
          type="text"
          value={value.rollNumber}
          onChange={(e) => onChange({ ...value, rollNumber: e.target.value })}
          className="min-w-[120px] flex-1 border-b border-dashed border-zinc-300 bg-transparent outline-none"
        />
      </div>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-medium">Class: 5th Section:</span>
        <input
          type="text"
          value={value.section}
          onChange={(e) => onChange({ ...value, section: e.target.value })}
          className="min-w-[80px] flex-1 border-b border-dashed border-zinc-300 bg-transparent outline-none"
        />
      </div>
    </div>
  );
}
