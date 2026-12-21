import { BrandKicker, GoldSwoosh } from "./BrandMotifs";

export function PageHero({
  kicker,
  title,
  lede,
  tone = "cream",
}: {
  kicker: string;
  title: string;
  lede?: string;
  tone?: "cream" | "chocolate";
}) {
  const chocolate = tone === "chocolate";
  return (
    <section className={chocolate ? "panel-chocolate" : ""}>
      <div className="container-page page-hero reveal">
        <BrandKicker>{kicker}</BrandKicker>
        <h1 className="display mt-4 text-5xl md:text-7xl">{title}</h1>
        <div className="mt-5">
          <GoldSwoosh />
        </div>
        {lede ? <p className={`lede mt-5 ${chocolate ? "" : ""}`}>{lede}</p> : null}
      </div>
    </section>
  );
}
