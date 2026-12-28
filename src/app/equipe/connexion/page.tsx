import Link from "next/link";
import { LoginForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { isClerkConfigured } from "@/lib/clerk";

export default function StaffLoginPage() {
  return (
    <div className="container-page py-16">
      <Logo />
      <h1 className="font-serif mt-8 text-5xl">Espace équipe</h1>
      {isClerkConfigured() ? (
        <>
          <p className="mt-4 max-w-xl text-muted">
            Connectez-vous avec l&apos;adresse e-mail donnée à l&apos;administrateur du restaurant. Votre espace s&apos;ouvre
            automatiquement.
          </p>
          <Link href="/connexion" className="btn btn-gold mt-8">
            Se connecter
          </Link>
        </>
      ) : (
        <div className="mt-8">
          <LoginForm />
        </div>
      )}
    </div>
  );
}
