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
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Nopégali Restaurant — Lomé",
    template: "%s · Nopégali",
  },
  description:
    "Nopégali Boulevard à Lomé. Les saveurs d'ici et d'ailleurs. Menu, réservation et contact.",
  openGraph: {
    title: "Nopégali Restaurant — Lomé",
    description: "Les saveurs d'ici et d'ailleurs. Nopégali Boulevard, Lomé.",
    images: [{ url: "/photos/hero-nopegali.jpg", width: 1024, height: 576, alt: "Photographie culinaire Nopégali" }],
  },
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
