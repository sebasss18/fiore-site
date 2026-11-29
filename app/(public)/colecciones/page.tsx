import { Suspense } from "react";
import type { Metadata } from "next";
import { getProducts } from "@/lib/products";
import { getCatalogSections } from "@/lib/catalog";
import CatalogCollections from "@/components/layout/CatalogCollections";

export const metadata: Metadata = {
  title: "Colecciones | Fioré",
  description:
    "Descubre las colecciones de primavera, verano, otoño e invierno de Fioré.",
  alternates: { canonical: "/colecciones" },
  openGraph: {
    title: "Colecciones | Fioré",
    description:
      "Cuatro estaciones, una sola firma. Descubre las colecciones de Fioré.",
    type: "website",
    locale: "es_MX",
    siteName: "Fioré",
    images: [
      { url: "/og.jpg", width: 1200, height: 630, alt: "Fioré Joyería" },
    ],
  },
};

export default function ColeccionesPage() {
  return (
    <Suspense fallback={<ColeccionesFallback />}>
      <ColeccionesContent />
    </Suspense>
  );
}

function ColeccionesFallback() {
  return (
    <main
      aria-busy="true"
      aria-label="Cargando colecciones"
      className="min-h-dvh w-full bg-cream px-6 pb-16 pt-36 md:px-12 md:pb-24 md:pt-48"
    >
      <div className="animate-pulse">
        <div className="h-2.5 w-32 bg-caramel/30" />
        <div className="mt-6 h-14 w-3/4 bg-ink/[0.06] md:h-[9vw]" />
        <div className="mt-3 h-14 w-1/2 bg-ink/[0.06] md:h-[9vw]" />
        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-ink/15 pt-6 md:mt-20">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-2.5 w-20 bg-ink/10" />
          ))}
        </div>
      </div>
    </main>
  );
}

async function ColeccionesContent() {
  const [products, catalogSections] = await Promise.all([
    getProducts(),
    getCatalogSections(),
  ]);

  return (
    <CatalogCollections catalogSections={catalogSections} products={products} />
  );
}
