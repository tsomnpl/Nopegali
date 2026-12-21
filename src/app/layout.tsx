import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { frFR } from "@clerk/localizations";
import { Cormorant_Garamond, Source_Sans_3 } from "next/font/google";
import { isClerkConfigured } from "@/lib/clerk";
import "./globals.css";

const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const sans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Nopégali Restaurant — Lomé",
    template: "%s · Nopégali",
  },
  description:
    "Nopégali Boulevard à Lomé : cuisine togolaise, africaine et européenne. Informations à confirmer par le restaurant.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const clerkEnabled = isClerkConfigured();

  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${serif.variable} ${sans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {clerkEnabled ? (
          <ClerkProvider localization={frFR} signInUrl="/connexion" signUpUrl="/inscription">
            {children}
          </ClerkProvider>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
