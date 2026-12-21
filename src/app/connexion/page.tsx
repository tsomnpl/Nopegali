import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { LoginForm } from "@/components/AuthForm";
import { PageHero } from "@/components/PageHero";

export default function LoginPage() {
  return (
    <PublicShell>
      <PageHero kicker="Compte" title="Connexion client" />
      <div className="container-page pb-16">
        <LoginForm />
        <p className="mt-4">
          Pas encore de compte ? <Link href="/inscription">S&apos;inscrire</Link>
        </p>
      </div>
    </PublicShell>
  );
}
