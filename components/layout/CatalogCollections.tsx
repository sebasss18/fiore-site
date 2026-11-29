"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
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

const priceFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 2,
});

function pad(value: number) {
  return String(value).padStart(2, "0");
}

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
  const menuRef = useRef<HTMLDivElement>(null);

  const sectionFilters = useMemo(
    () =>
      catalogSections.filter((section) =>
        products.some((product) => product.catalogSectionId === section.id),
      ),
    [catalogSections, products],
  );

  const selectedSection = sectionFilters.find(
    (section) => section.id === selectedSectionId,
  );

  useEffect(() => {
    if (!menuOpen) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    function handleClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClick);
    };
  }, [menuOpen]);

  function selectSection(sectionId: string | null) {
    setSelectedSectionId(sectionId);
    setMenuOpen(false);
  }

  function goToCollection(event: React.MouseEvent, slug: string) {
    event.preventDefault();
    selectSection(null);
    window.setTimeout(() => {
      document
        .getElementById(slug)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  return (
    <main className="w-full overflow-x-hidden bg-cream text-ink">
      <header className="px-5 pb-10 pt-28 md:px-12 md:pb-28 md:pt-48">
        <Reveal>
          <p className="flex items-center gap-4 text-[10px] uppercase tracking-[0.4em] text-caramel">
            <span aria-hidden="true" className="h-px w-8 bg-caramel/60" />
            Colección 2026
          </p>
          <h1 className="mt-5 font-display text-[13vw] leading-[0.98] tracking-[-0.01em] sm:text-6xl md:mt-8 md:text-[10vw]">
            Cuatro estaciones,{" "}
            <span className="italic text-caramel">una sola firma.</span>
          </h1>
        </Reveal>

        <div className="mt-8 flex flex-col gap-4 border-t border-ink/10 pt-5 md:mt-24 md:flex-row md:items-center md:justify-between md:gap-8 md:pt-8">
          <nav aria-label="Colecciones" className="group/nav">
            <Reveal
              as="div"
              className="grid grid-cols-4 gap-1 md:flex md:flex-wrap md:gap-x-10 md:gap-y-3"
            >
              {colecciones.map((collection) => (
                <Link
                  key={collection.slug}
                  href={`/colecciones#${collection.slug}`}
                  onClick={(event) => goToCollection(event, collection.slug)}
                  className="py-2.5 text-center text-[9px] uppercase tracking-[0.18em] text-ink opacity-70 outline-none transition-opacity duration-700 group-hover/nav:opacity-30 group-hover/nav:hover:opacity-100 hover:opacity-100 focus-visible:opacity-100 active:opacity-100 md:py-2 md:text-left md:text-[10px] md:tracking-[0.35em] md:opacity-60"
                >
                  {collection.nombre}
                </Link>
              ))}
            </Reveal>
          </nav>

          {sectionFilters.length > 0 && (
            <div ref={menuRef} className="relative w-full md:w-fit">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="true"
                onClick={() => setMenuOpen((value) => !value)}
                className={`flex w-full items-center justify-between gap-3 border border-ink/5 rounded-full px-4 py-3 text-[10px] uppercase tracking-[0.3em] outline-none transition-colors duration-500 ease-out hover:text-caramel focus-visible:text-caramel md:w-auto md:justify-start md:border-0 md:px-0 md:py-2 md:tracking-[0.35em] ${
                  menuOpen || selectedSection ? "text-caramel" : "text-ink/80"
                }`}
              >
                {selectedSection ? selectedSection.name : "Secciones"}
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
                className={`absolute left-0 top-full z-20 mt-2 max-h-[60vh] w-full origin-top overflow-y-auto rounded-2xl bg-cream/95 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.09)] ring-1 ring-ink/[0.06] backdrop-blur-md transition-all duration-500 ease-out md:left-auto md:right-0 md:mt-3 md:w-auto md:min-w-64 md:origin-top-right ${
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
                      className={`group/item flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-[10px] uppercase tracking-[0.3em] transition-all duration-500 ease-out hover:bg-ink/[0.04] hover:text-caramel ${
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

      {selectedSection ? (
        <CatalogSectionBlock
          section={selectedSection}
          products={products.filter(
            (product) => product.catalogSectionId === selectedSection.id,
          )}
        />
      ) : (
        colecciones.map((collection) => (
          <CollectionSection
            key={collection.slug}
            collection={collection}
            products={products.filter(
              (product) => product.collection === collection.slug,
            )}
          />
        ))
      )}
    </main>
  );
}

function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  count,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  count?: number;
}) {
  return (
    <Reveal className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
      <div>
        {eyebrow && (
          <p className="flex items-center gap-4 text-[10px] uppercase tracking-[0.4em] text-caramel">
            <span aria-hidden="true" className="h-px w-8 bg-caramel/60" />
            {eyebrow}
            {count !== undefined && (
              <span className="text-ink/35">· {pad(count)}</span>
            )}
          </p>
        )}
        <h2
          id={id}
          className={`font-display text-[13vw] uppercase leading-none tracking-[0.02em] ${
            eyebrow ? "mt-4 md:mt-6" : ""
          } md:text-[8vw]`}
        >
          {title}
        </h2>
      </div>
      {description && (
        <p className="max-w-[18rem] text-xs leading-relaxed text-ink/55 md:text-right">
          {description}
        </p>
      )}
    </Reveal>
  );
}

function GhostMark({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -right-4 top-0 select-none font-display text-[50vw] leading-none text-ink/[0.04] md:-right-4 md:-top-10 md:text-[28vw] md:text-ink/[0.035]"
    >
      {children}
    </span>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <p className="border border-dashed border-ink/15 px-6 py-12 text-center text-[10px] uppercase tracking-[0.35em] text-ink/40 md:py-16">
      {message}
    </p>
  );
}

function ProductGrid({ products }: { products: Product[] }) {
  const featured =
    products.length >= 3
      ? products.find((product) => product.quantity > 0)
      : undefined;

  const ordered = featured
    ? [featured, ...products.filter((product) => product !== featured)]
    : products;

  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3">
      {ordered.map((product, i) => {
        const isFeatured = product === featured;
        return (
          <Reveal
            key={product.id}
            as="li"
            delay={(i % 3) * 100}
            className={isFeatured ? "col-span-2 lg:row-span-2" : ""}
          >
            <ProductCard product={product} featured={isFeatured} />
          </Reveal>
        );
      })}
    </ul>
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
      className="relative scroll-mt-24 overflow-hidden border-t border-ink/10 px-5 py-12 md:px-12 md:py-32"
    >
      <GhostMark>{pad(products.length)}</GhostMark>
      <SectionHeader
        id={`catalogo-${section.id}-titulo`}
        eyebrow="Catálogo"
        title={section.name}
        count={products.length}
      />
      <div className="relative mt-8 md:mt-24">
        {products.length ? (
          <ProductGrid products={products} />
        ) : (
          <EmptyState message="Aún no hay piezas en esta sección" />
        )}
      </div>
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
      className="relative scroll-mt-24 overflow-hidden border-t border-ink/10 px-5 py-12 md:px-12 md:py-32"
    >
      <GhostMark>{collection.roman}</GhostMark>
      <SectionHeader
        id={`${collection.slug}-titulo`}
        title={collection.nombre}
        description={collection.descripcion}
      />
      <div className="relative mt-8 md:mt-24">
        {products.length ? (
          <ProductGrid products={products} />
        ) : (
          <EmptyState message="Aún no hay piezas en esta colección" />
        )}
      </div>
    </section>
  );
}

function ProductCard({
  product,
  featured = false,
}: {
  product: Product;
  featured?: boolean;
}) {
  const soldOut = product.quantity <= 0;

  return (
    <article className="group/card">
      <div
        className={`relative overflow-hidden ${
          featured
            ? "aspect-[4/3] lg:aspect-[5/4]"
            : "aspect-[4/5] sm:aspect-[4/3]"
        } ${product.tone}`}
      >
        {product.image ? (
          <Image
            alt={product.name}
            className={`object-cover transition-transform duration-[1400ms] ease-out group-hover/card:scale-[1.05] ${
              soldOut ? "opacity-70 saturate-50" : ""
            }`}
            fill
            quality={90}
            sizes={
              featured
                ? "(max-width: 1024px) 100vw, 66vw"
                : "(max-width: 1024px) 50vw, 33vw"
            }
            src={product.image}
          />
        ) : (
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-ink/30 transition-transform duration-700 ease-out group-hover/card:rotate-[135deg] md:h-12 md:w-12"
          />
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-ink/0 transition-colors duration-700 group-hover/card:bg-ink/[0.04]"
        />
        {soldOut && (
          <span className="absolute left-2 top-2 bg-cream/90 px-2 py-1 text-[8px] uppercase tracking-[0.25em] text-ink/70 backdrop-blur md:left-4 md:top-4 md:px-3 md:py-1.5 md:text-[9px] md:tracking-[0.3em]">
            Agotado
          </span>
        )}
      </div>

      <div
        className={`mt-3 flex gap-1 md:mt-5 md:items-baseline md:justify-between md:gap-4 ${
          featured
            ? "flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
            : "flex-col"
        }`}
      >
        <h3
          className={`font-display uppercase leading-snug transition-colors duration-500 group-hover/card:text-caramel ${
            featured
              ? "text-2xl tracking-[0.1em] md:text-5xl"
              : "text-[13px] tracking-[0.08em] sm:text-xl sm:tracking-[0.12em] md:text-2xl"
          }`}
        >
          {product.name}
        </h3>
        <span className="shrink-0 text-[11px] uppercase tracking-[0.12em] text-caramel md:tracking-[0.15em]">
          {priceFormatter.format(product.price)}
        </span>
      </div>

      {product.description && (
        <p
          className={`mt-2 leading-relaxed text-ink/55 ${
            featured
              ? "line-clamp-2 max-w-xl text-sm md:line-clamp-none md:text-base"
              : "hidden line-clamp-2 text-sm sm:block"
          }`}
        >
          {product.description}
        </p>
      )}

      <p className="mt-2 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-ink/45 md:mt-4 md:text-[10px] md:tracking-[0.2em]">
        <span
          aria-hidden="true"
          className={`h-1 w-1 rounded-full ${
            soldOut ? "bg-ink/30" : "bg-caramel"
          }`}
        />
        {soldOut ? (
          "Agotado"
        ) : (
          <>
            <span className="sm:hidden">
              {product.quantity} {product.quantity === 1 ? "disp." : "disp."}
            </span>
            <span className="hidden sm:inline">
              {product.quantity}{" "}
              {product.quantity === 1
                ? "pieza disponible"
                : "piezas disponibles"}
            </span>
          </>
        )}
      </p>
    </article>
  );
}
