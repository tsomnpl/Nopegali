import { BrandKicker } from "./BrandMotifs";

export function PageHero({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: string;
  lede?: string;
  tone?: "cream" | "chocolate" | "white";
}) {
  return (
    <section className="page-hero">
      <div className="container-page reveal">
        <BrandKicker>{kicker}</BrandKicker>
        <h1 className="display mt-4 text-5xl md:text-6xl">{title}</h1>
        {lede ? <p className="lede mt-4">{lede}</p> : null}
      </div>
    </section>
  );
}
