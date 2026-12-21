import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { PublicShell } from "@/components/PublicShell";
import { LoginForm } from "@/components/AuthForm";
import { PageHero } from "@/components/PageHero";
import { isClerkConfigured } from "@/lib/clerk";

export default function LoginPage() {
  const clerkEnabled = isClerkConfigured();

  return (
    <PublicShell>
      <PageHero
        kicker="Compte"
        title="Connexion"
        lede="Le compte reste facultatif. Le menu et la réservation restent ouverts sans connexion."
        tone="chocolate"
      />
      <div className="container-page pb-16">
        {clerkEnabled ? (
          <div className="flex justify-center">
            <SignIn routing="hash" signUpUrl="/inscription" fallbackRedirectUrl="/compte" />
          </div>
        ) : (
          <LoginForm />
        )}
        <p className="mt-4">
          Pas encore de compte ? <Link href="/inscription">S&apos;inscrire</Link>
        </p>
        <p className="mt-2 text-sm text-muted">
          Équipe : <Link href="/equipe/connexion">connexion interne</Link>
        </p>
      </div>
    </PublicShell>
  );
}
