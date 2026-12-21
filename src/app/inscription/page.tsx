import { PublicShell } from "@/components/PublicShell";
import { RegisterForm } from "@/components/AuthForm";
import { PageHero } from "@/components/PageHero";

export default function RegisterPage() {
  return (
    <PublicShell>
      <PageHero
        kicker="Compte"
        title="Créer un compte"
        lede="Le compte reste facultatif pour commander."
      />
      <div className="container-page pb-16">
        <RegisterForm />
      </div>
    </PublicShell>
  );
}
