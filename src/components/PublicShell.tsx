import { isClerkConfigured } from "@/lib/clerk";
import { getSettings } from "@/lib/settings";
import { AssistantWidget } from "./AssistantWidget";
import { CartProvider } from "./CartProvider";
import { PublicFooter } from "./PublicFooter";
import { PublicHeader } from "./PublicHeader";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <CartProvider>
      <PublicHeader clerkEnabled={isClerkConfigured()} />
      <main className="flex-1 bg-white">{children}</main>
      <PublicFooter
        address={settings.address}
        district={settings.district}
        city={settings.city}
        phones={settings.phones}
        phonesVerified={settings.phonesVerified}
        demoMode={settings.demoMode}
      />
      <AssistantWidget />
    </CartProvider>
  );
}
