"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import { logoutAction } from "@/actions/auth";

export function LogoutButton({
  label = "Déconnexion",
  clerkEnabled = false,
}: {
  label?: string;
  clerkEnabled?: boolean;
}) {
  if (!clerkEnabled) {
    return (
      <form action={logoutAction}>
        <button className="btn btn-ghost" type="submit">
          {label}
        </button>
      </form>
    );
  }
  return <ClerkAwareLogout label={label} />;
}

function ClerkAwareLogout({ label }: { label: string }) {
  const { isSignedIn } = useAuth();
  const { signOut } = useClerk();

  return (
    <button
      className="btn btn-ghost"
      type="button"
      onClick={async () => {
        if (isSignedIn) {
          await signOut();
        }
        await logoutAction();
      }}
    >
      {label}
    </button>
  );
}
