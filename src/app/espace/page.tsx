import { redirect } from "next/navigation";
import { staffHome } from "@/lib/roles";
import { getSession } from "@/lib/session";

/** Arrivée après connexion : chaque personne rejoint directement son espace. */
export default async function WorkspaceRedirectPage() {
  const session = await getSession();
  redirect(session ? staffHome(session.role) : "/connexion");
}
