import { SignUp } from "@clerk/nextjs";
import { PublicShell } from "@/components/PublicShell";
import { RegisterForm } from "@/components/AuthForm";
import { PageHero } from "@/components/PageHero";
import { isClerkConfigured } from "@/lib/clerk";

export default function RegisterPage() {
  const clerkEnabled = isClerkConfigured();

  return (
    <PublicShell>
      <PageHero
        kicker="Compte"
        title="Créer un compte"
        lede="Le compte reste facultatif. Le menu et la réservation restent ouverts sans inscription."
        tone="chocolate"
      />
      <div className="container-page pb-16">
        {clerkEnabled ? (
          <div className="flex justify-center">
            <SignUp routing="hash" signInUrl="/connexion" fallbackRedirectUrl="/compte" />
          </div>
        ) : (
          <RegisterForm />
        )}
      </div>
    </PublicShell>
  );
}
