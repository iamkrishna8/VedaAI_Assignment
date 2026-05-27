import Image from "next/image";

const sizes = {
  sm: { box: "h-9 w-9", px: 36 },
  md: { box: "h-10 w-10", px: 40 },
  lg: { box: "h-12 w-12", px: 48 },
} as const;

interface TeacherAvatarProps {
  size?: keyof typeof sizes;
  className?: string;
}

export function TeacherAvatar({ size = "md", className = "" }: TeacherAvatarProps) {
  const { box, px } = sizes[size];

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-orange-50 ring-2 ring-white shadow-sm ${box} ${className}`}
    >
      <Image
        src="/teacher.png"
        alt="Teacher profile"
        width={px}
        height={px}
        className="h-full w-full object-cover object-[center_15%]"
        priority={size === "md"}
      />
    </div>
  );
}
