import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";

const allowed = ["cgv", "confidentialite", "cookies", "livraison", "mentions-legales"];

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!allowed.includes(slug)) notFound();
  const page = await prisma.pageContent.findUnique({ where: { slug } });
  if (!page || !page.published) notFound();
  return (
    <PublicShell>
      <PageHero kicker="Informations" title={page.title} />
      <div className="container-page pb-16">
        <p className="max-w-3xl whitespace-pre-wrap text-muted">{page.body}</p>
      </div>
    </PublicShell>
  );
}
