import { LoginForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";

export default function StaffLoginPage() {
  return (
    <div className="container-page py-16">
      <Logo />
      <h1 className="font-serif mt-8 text-5xl">Espace équipe</h1>
      <div className="mt-8">
        <LoginForm staff />
      </div>
    </div>
  );
}
