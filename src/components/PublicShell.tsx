import { isClerkConfigured } from "@/lib/clerk";
import { getSettings } from "@/lib/settings";
import { AssistantWidget } from "./AssistantWidget";
import { CartProvider } from "./CartProvider";
import { DemoBanner } from "./DemoBanner";
import { PublicFooter } from "./PublicFooter";
import { PublicHeader } from "./PublicHeader";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <CartProvider>
      <DemoBanner enabled={settings.demoMode} />
      <PublicHeader clerkEnabled={isClerkConfigured()} />
      <main className="flex-1">{children}</main>
      <PublicFooter address={settings.address} city={settings.city} phones={settings.phones} />
      <AssistantWidget />
    </CartProvider>
  );
}
