import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { Phone } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Synapse – find the right help for your pain",
  description: "Tell us where it hurts. Synapse points you to pain relief, physiotherapy or a doctor in Lagos.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  appleWebApp: { capable: true, title: "Synapse", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f7f5",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <div className="topbar-outer">
          <header className="topbar">
            <Link href="/" className="logo" aria-label="Synapse home">
              <LogoMark />
              Synapse
            </Link>
            <a href="tel:112" className="pill-btn sos" aria-label="Emergency: call 112">
              <Phone size={16} strokeWidth={2.4} /> Emergency
            </a>
          </header>
        </div>
        <main className="wrap">{children}</main>
        <footer className="foot">
          Synapse is a guide, not a diagnosis. Pain relief is sold and delivered by licensed partner pharmacies.
          <br />
          In an emergency call <a href="tel:112">112</a> or <a href="tel:767">767</a> (Lagos).
        </footer>
      </body>
    </html>
  );
}
