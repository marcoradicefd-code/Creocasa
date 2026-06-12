import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { SITE_URL } from "@/lib/agency";

// Display/heading typeface. Body type is Verdana (a system font, set in globals.css).
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Creocasa · Agenzia immobiliare dal 1988 · Solaro e Brianza Ovest",
    template: "%s · Creocasa",
  },
  description:
    "Creocasa è l'agenzia immobiliare di Solaro attiva dal 1988. Case, ville e appartamenti in vendita a Solaro, Saronno, Limbiate, Ceriano Laghetto, Cogliate, Cesate e Caronno Pertusella.",
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "Creocasa",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="it"
      className={montserrat.variable}
      // The inline script below adds `has-js` to <html> before hydration, so the
      // class list intentionally differs from the server render. Suppress the warning.
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-ink text-paper antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('has-js')",
          }}
        />
        <SmoothScroll>
          <Navbar />
          <main id="contenuto">{children}</main>
          <Footer />
          <WhatsAppFab />
        </SmoothScroll>
      </body>
    </html>
  );
}
