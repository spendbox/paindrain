import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Synapse – find the right help for your pain",
  description: "Tell us where it hurts. Synapse points you to pain relief, physiotherapy or a doctor in Lagos.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f6e5c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/" className="logo">Synapse</Link>
          <nav>
            <Link href="/shop">Shop</Link>
            <Link href="/physio">Physio</Link>
          </nav>
        </header>
        <main className="wrap">{children}</main>
        <footer className="foot">
          Synapse is a guide, not a diagnosis. In an emergency call <a href="tel:112">112</a> or{" "}
          <a href="tel:767">767</a> (Lagos). Pain relief is sold and delivered by licensed partner pharmacies.
        </footer>
      </body>
    </html>
  );
}
