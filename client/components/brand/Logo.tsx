import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  size?: "sm" | "md";
  href?: string;
  showText?: boolean;
}

export function Logo({ size = "md", href = "/", showText = true }: LogoProps) {
  const imgSize = size === "sm" ? 32 : 36;
  const textSize = size === "sm" ? "text-[15px]" : "text-lg";

  const content = (
    <>
      <Image
        src="/veda-logo.png"
        alt="VedaAI"
        width={imgSize}
        height={imgSize}
        className="shrink-0 rounded-[10px]"
        priority
      />
      {showText && (
        <span className={`${textSize} font-bold tracking-tight text-zinc-900`}>
          VedaAI
        </span>
      )}
    </>
  );

  const className = "flex items-center gap-2.5";

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
