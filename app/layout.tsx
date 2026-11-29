import type { Metadata } from "next";
import { Italiana, Jost } from "next/font/google";
import "./globals.css";
import type { ReactNode } from "react";

const italiana = Italiana({
  variable: "--font-italiana",
  subsets: ["latin"],
  weight: "400",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://fiorejoyeria.vercel.app"),
  title: "Fioré Joyería",
  description: "Joyas para hacer una entrada.",
  openGraph: {
    title: "Fioré Joyería",
    description: "Joyas para hacer una entrada.",
    type: "website",
    locale: "es_MX",
    siteName: "Fioré",
    images: [
      { url: "/og.jpg", width: 1200, height: 630, alt: "Fioré Joyería" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og.jpg"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`${italiana.variable} ${jost.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
