import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";

export default async function FaqPage() {
  const faqs = await prisma.faqItem.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });
  return (
    <PublicShell>
      <PageHero kicker="Aide" title="Questions fréquentes" />
      <div className="container-page grid gap-4 pb-16">
        {faqs.map((faq) => (
          <article key={faq.id} className="card-brand">
            <h2 className="font-serif text-2xl">{faq.question}</h2>
            <p className="mt-2 text-muted">{faq.answer}</p>
          </article>
        ))}
      </div>
    </PublicShell>
  );
}
