export function GoldSwoosh({ className = "" }: { className?: string }) {
  return (
    <svg className={`swoosh ${className}`} viewBox="0 0 160 24" aria-hidden="true">
      <path d="M4 16c28-14 62-16 96-8 18 4 36 6 56 2" />
    </svg>
  );
}

export function ForkMark() {
  return (
    <span className="fork-mark" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export function BrandKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="kicker">
      <ForkMark />
      {children}
    </p>
  );
}
