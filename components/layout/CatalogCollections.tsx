"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Reveal from "@/components/Reveal";
import type { CatalogSection } from "@/lib/catalog";
import type { Product } from "@/types/product";

type Coleccion = {
  slug: string;
  nombre: string;
  roman: string;
  descripcion: string;
};

const colecciones: Coleccion[] = [
  {
    slug: "primavera",
    nombre: "Primavera",
    roman: "I",
    descripcion: "Piezas ligeras que se abren como flores.",
  },
  {
    slug: "verano",
    nombre: "Verano",
    roman: "II",
    descripcion: "Brillo cálido para los días más largos.",
  },
  {
    slug: "otono",
    nombre: "Otoño",
    roman: "III",
    descripcion: "Tonos dorados y formas con carácter.",
  },
  {
    slug: "invierno",
    nombre: "Invierno",
    roman: "IV",
    descripcion: "Joyas serenas para las noches frías.",
  },
];

export default function CatalogCollections({
  products,
  catalogSections,
}: {
  products: Product[];
  catalogSections: CatalogSection[];
}) {
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    null,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const sectionFilters = catalogSections.filter((section) =>
    products.some((product) => product.catalogSectionId === section.id),
  );
  function selectSection(sectionId: string | null) {
    setSelectedSectionId(sectionId);
    setMenuOpen(false);
  }

  return (
    <main className="w-full bg-cream text-ink">
      <header className="px-6 pb-16 pt-36 md:px-12 md:pb-28 md:pt-48">
        <Reveal>
          <p className="flex items-center gap-4 text-[10px] uppercase tracking-[0.4em] text-caramel">
            <span aria-hidden="true" className="h-px w-8 bg-caramel/60" />
            Colección 2026
          </p>
          <h1 className="mt-8 font-display text-6xl leading-[0.95] tracking-[-0.01em] md:text-[10vw]">
            Cuatro estaciones,{" "}
            <span className="italic text-caramel">una sola firma.</span>
          </h1>
        </Reveal>

        <div className="mt-14 flex flex-col gap-8 border-t border-ink/10 pt-8 md:mt-24 md:flex-row md:items-center md:justify-between">
          <nav
            aria-label="Colecciones"
            className="group/nav flex flex-wrap gap-x-10 gap-y-3"
          >
            <Reveal as="div" className="flex flex-wrap gap-x-10 gap-y-3">
              {colecciones.map((collection) => (
                <Link
                  key={collection.slug}
                  href={`/colecciones#${collection.slug}`}
                  onClick={() => selectSection(null)}
                  className="text-[10px] uppercase tracking-[0.35em] text-ink opacity-60 outline-none transition-opacity duration-700 group-hover/nav:opacity-30 group-hover/nav:hover:opacity-100 hover:opacity-100 focus-visible:opacity-100 active:opacity-100"
                >
                  {collection.nombre}
                </Link>
              ))}
            </Reveal>
          </nav>

          {sectionFilters.length > 0 && (
            <div className="relative w-fit">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="true"
                onClick={() => setMenuOpen((value) => !value)}
                className={`flex items-center gap-3 py-2 text-[10px] uppercase tracking-[0.35em] outline-none transition-colors duration-500 ease-out hover:text-caramel focus-visible:text-caramel ${
                  menuOpen ? "text-caramel" : "text-ink/80"
                }`}
              >
                Secciones
                <svg
                  aria-hidden="true"
                  className={`h-3 w-3 transition-transform duration-500 ease-out ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 12 12"
                >
                  <path
                    d="M2 4.5 6 8l4-3.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1"
                  />
                </svg>
              </button>

              <div
                aria-hidden={!menuOpen}
                className={`absolute left-0 top-full z-20 mt-3 min-w-64 origin-top-left rounded-2xl bg-cream/95 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.09)] ring-1 ring-ink/[0.06] backdrop-blur-md transition-all duration-500 ease-out md:left-auto md:right-0 md:origin-top-right ${
                  menuOpen
                    ? "visible translate-y-0 scale-100 opacity-100"
                    : "invisible -translate-y-2 scale-[0.97] opacity-0"
                }`}
              >
                {[
                  { id: null, name: "Todas las piezas" },
                  ...sectionFilters,
                ].map((section, i) => {
                  const active = selectedSectionId === section.id;
                  return (
                    <button
                      key={section.id ?? "all"}
                      type="button"
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={() => selectSection(section.id)}
                      style={{
                        transitionDelay: menuOpen ? `${i * 50 + 80}ms` : "0ms",
                      }}
                      className={`group/item flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left text-[10px] uppercase tracking-[0.3em] transition-all duration-500 ease-out hover:bg-ink/[0.04] hover:text-caramel ${
                        active ? "text-caramel" : "text-ink/65"
                      } ${
                        menuOpen
                          ? "translate-y-0 opacity-100"
                          : "translate-y-1 opacity-0"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-px bg-caramel transition-all duration-500 ease-out ${
                          active ? "w-5" : "w-0 group-hover/item:w-3"
                        }`}
                      />
                      {section.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </header>

      {selectedSectionId ? (
        catalogSections
          .filter((section) => section.id === selectedSectionId)
          .map((section) => (
            <CatalogSectionBlock
              key={section.id}
              section={section}
              products={products.filter(
                (product) => product.catalogSectionId === section.id,
              )}
            />
          ))
      ) : (
        <>
          {colecciones.map((collection) => (
            <CollectionSection
              key={collection.slug}
              collection={collection}
              products={products.filter(
                (product) => product.collection === collection.slug,
              )}
            />
          ))}
        </>
      )}
    </main>
  );
}

function CatalogSectionBlock({
  section,
  products,
}: {
  section: CatalogSection;
  products: Product[];
}) {
  return (
    <section
      id={`catalogo-${section.id}`}
      aria-labelledby={`catalogo-${section.id}-titulo`}
      className="scroll-mt-24 border-t border-ink/10 px-6 py-20 md:px-12 md:py-32"
    >
      <Reveal>
        <p className="flex items-center gap-4 text-[10px] uppercase tracking-[0.35em] text-caramel">
          <span aria-hidden="true" className="h-px w-8 bg-caramel/60" />
          Catálogo
        </p>
        <h2
          id={`catalogo-${section.id}-titulo`}
          className="mt-6 font-display text-5xl uppercase leading-none tracking-[0.02em] md:text-8xl"
        >
          {section.name}
        </h2>
      </Reveal>
      <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 md:mt-24">
        {products.map((product, i) => (
          <Reveal key={product.id} as="li" delay={(i % 3) * 120}>
            <ProductCard product={product} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function CollectionSection({
  collection,
  products,
}: {
  collection: Coleccion;
  products: Product[];
}) {
  return (
    <section
      id={collection.slug}
      aria-labelledby={`${collection.slug}-titulo`}
      className="scroll-mt-24 border-t border-ink/10 px-6 py-20 md:px-12 md:py-32"
    >
      <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-baseline gap-5 md:gap-10">
          <span className="w-8 font-display text-base tracking-[0.2em] text-caramel/80 md:w-12">
            {collection.roman}
          </span>
          <h2
            id={`${collection.slug}-titulo`}
            className="font-display text-[13vw] uppercase leading-none tracking-[0.02em] md:text-[8vw]"
          >
            {collection.nombre}
          </h2>
        </div>
        <p className="max-w-[16rem] pl-[3.25rem] text-xs leading-relaxed text-ink/55 md:pl-0 md:text-right">
          {collection.descripcion}
        </p>
      </Reveal>
      <div className="mt-14 md:mt-24">
        {products.length ? (
          <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, i) => (
              <Reveal key={product.id} as="li" delay={(i % 3) * 120}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </ul>
        ) : (
          <p className="border border-dashed border-ink/15 px-6 py-16 text-center text-[10px] uppercase tracking-[0.35em] text-ink/40">
            Aún no hay piezas en esta colección
          </p>
        )}
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: Product }) {
  const soldOut = product.quantity <= 0;

  return (
    <article className="group/card">
      <div className={`relative aspect-[4/3] overflow-hidden ${product.tone}`}>
        {product.image ? (
          <Image
            alt={product.name}
            className={`object-cover transition-transform duration-[1400ms] ease-out group-hover/card:scale-[1.05] ${
              soldOut ? "opacity-70 saturate-50" : ""
            }`}
            fill
            quality={90}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            src={product.image}
          />
        ) : (
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-ink/30 transition-transform duration-700 ease-out group-hover/card:rotate-[135deg]"
          />
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-ink/0 transition-colors duration-700 group-hover/card:bg-ink/[0.04]"
        />
        {soldOut && (
          <span className="absolute left-4 top-4 bg-cream/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.3em] text-ink/70 backdrop-blur">
            Agotado
          </span>
        )}
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl uppercase tracking-[0.12em] transition-colors duration-500 group-hover/card:text-caramel">
          {product.name}
        </h3>
        <span className="shrink-0 text-[11px] uppercase tracking-[0.15em] text-caramel">
          {new Intl.NumberFormat("es-MX", {
            style: "currency",
            currency: "MXN",
            maximumFractionDigits: 2,
          }).format(product.price)}{" "}
          MXN
        </span>
      </div>
      {product.description && (
        <p className="mt-2 text-sm leading-relaxed text-ink/55">
          {product.description}
        </p>
      )}
      <p className="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ink/45">
        <span
          aria-hidden="true"
          className={`h-1 w-1 rounded-full ${
            soldOut ? "bg-ink/30" : "bg-caramel"
          }`}
        />
        {soldOut
          ? "Agotado"
          : `${product.quantity} ${product.quantity === 1 ? "pieza disponible" : "piezas disponibles"}`}
      </p>
    </article>
  );
}
