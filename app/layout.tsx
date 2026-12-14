import type { Metadata, Viewport } from "next";
import "./globals.css";
import PrivateConciergeWidget from "@/components/shared/PrivateConciergeWidget";
import { CurrencyProvider } from "@/context/CurrencyContext";

export const metadata: Metadata = {
  title: "BRICK | Space, Considered — Architectural Real Estate",
  description:
    "Residences shaped by architecture, light, and material. Curated private estates, villas, and interactive 3D spatial walkthroughs.",
};

export const viewport: Viewport = {
  themeColor: "#EDE6D6",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#EDE6D6] text-[#2A2725] font-sans selection:bg-[#2A2725]/15 selection:text-[#2A2725]">
        <CurrencyProvider>
          {children}
          <PrivateConciergeWidget />
        </CurrencyProvider>
      </body>
    </html>
  );
}
