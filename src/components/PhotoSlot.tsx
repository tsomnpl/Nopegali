export function PhotoSlot({
  expect,
  note,
  src,
  alt,
  frame = "wide",
  className = "",
}: {
  expect: string;
  note: string;
  src?: string | null;
  alt?: string;
  frame?: "hero" | "portrait" | "wide" | "card";
  className?: string;
}) {
  return (
    <figure className={`photo-frame photo-frame--${frame} ${className}`}>
      {src ? (
        // Official photos will be served from restaurant-provided URLs later.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt ?? expect} />
      ) : (
        <div className="photo-frame__slot">
          <div className="photo-frame__corners" />
          <p className="photo-frame__label">Photographie officielle attendue</p>
          <p className="photo-frame__expect">{expect}</p>
          <p className="photo-frame__note">{note}</p>
        </div>
      )}
    </figure>
  );
}
