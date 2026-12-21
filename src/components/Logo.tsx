import Image from "next/image";
import Link from "next/link";

type LogoSize = "header" | "hero" | "footer" | "compact";

const sizes: Record<LogoSize, { width: number; height: number; className: string }> = {
  header: { width: 220, height: 147, className: "logo-header" },
  hero: { width: 340, height: 227, className: "logo-hero" },
  footer: { width: 260, height: 173, className: "logo-footer" },
  compact: { width: 140, height: 93, className: "h-12 w-auto" },
};

export function Logo({
  dark = false,
  compact = false,
  variant,
  size,
}: {
  dark?: boolean;
  compact?: boolean;
  variant?: "on-light" | "on-dark";
  size?: LogoSize;
}) {
  const resolvedVariant = variant ?? (dark ? "on-dark" : "on-light");
  const resolvedSize = size ?? (compact ? "compact" : "header");
  const dim = sizes[resolvedSize];
  const src = resolvedVariant === "on-dark" ? "/brand/logo-on-dark.png" : "/brand/logo-on-light.png";

  return (
    <Link href="/" className="inline-flex items-center" aria-label="Nopégali Restaurant">
      <Image
        src={src}
        alt="Nopégali Restaurant — Saveurs d'ici et d'ailleurs"
        width={dim.width}
        height={dim.height}
        className={`${dim.className} object-contain`}
        priority={resolvedSize === "header" || resolvedSize === "hero"}
      />
    </Link>
  );
}
