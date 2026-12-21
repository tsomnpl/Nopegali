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
        <p className="mt-4 max-w-xl text-muted">
          Les administrateurs se connectent avec Clerk via la{" "}
          <Link href="/connexion" className="underline">
            connexion client
          </Link>
          . Les e-mails listés dans <code>ADMIN_EMAILS</code> reçoivent le rôle administrateur.
        </p>
      ) : null}
      <div className="mt-8">
        <LoginForm staff />
      </div>
    </div>
  );
}
