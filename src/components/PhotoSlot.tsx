import Image from "next/image";

export function PhotoSlot({
  expect,
  src,
  alt,
  frame = "wide",
  className = "",
  priority = false,
}: {
  expect: string;
  note?: string;
  src?: string | null;
  alt?: string;
  frame?: "hero" | "portrait" | "wide" | "card";
  className?: string;
  priority?: boolean;
}) {
  if (!src) return null;
  const local = src.startsWith("/");

  return (
    <figure className={`photo-frame photo-frame--${frame} ${className}`}>
      {local ? (
        <Image
          src={src}
          alt={alt ?? expect}
          fill
          sizes={frame === "hero" ? "100vw" : "(max-width: 768px) 100vw, 50vw"}
          className="object-cover"
          preload={priority}
          loading={priority ? "eager" : "lazy"}
        />
      ) : (
        // External official URLs are accepted from the administration.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt ?? expect} />
      )}
    </figure>
  );
}
