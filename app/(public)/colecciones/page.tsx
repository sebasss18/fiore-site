import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getProducts } from "@/lib/products";
import type { Product } from "@/types/product";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Colecciones | Fioré",
  description:
    "Descubre las colecciones de primavera, verano, otoño e invierno de Fioré.",
};

const ease = "ease-[cubic-bezier(0.76,0,0.24,1)]";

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

export default function ColeccionesPage() {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-cream" />}>
      <ColeccionesContent />
    </Suspense>
  );
}

async function ColeccionesContent() {
  const products = await getProducts();
  const unassignedProducts = products.filter((product) => !product.collection);

  return (
    <main className="w-full bg-cream text-ink">
      {/* encabezado */}
      <header className="px-6 pb-20 pt-36 md:px-12 md:pb-32 md:pt-48">
        <p className="text-[10px] uppercase tracking-[0.4em] text-caramel">
          Colección 2026
        </p>
        <h1 className="mt-6 font-display text-6xl leading-[0.95] md:text-[10vw]">
          Cuatro estaciones,{" "}
          <span className="italic text-caramel">una sola firma.</span>
        </h1>

        {/* indice con enlaces a cada sección */}
        <nav
          aria-label="Colecciones"
          className="group/nav mt-12 flex flex-wrap gap-x-8 gap-y-3 md:mt-20"
        >
          <Reveal as="div" className="flex flex-wrap gap-x-8 gap-y-3">
            {colecciones.map((c) => (
              <Link
                key={c.slug}
                href={`/colecciones#${c.slug}`}
                className="text-[10px] uppercase tracking-[0.35em] text-ink opacity-60 outline-none transition-opacity duration-700 group-hover/nav:opacity-30 group-hover/nav:hover:opacity-100 hover:opacity-100 focus-visible:opacity-100 active:opacity-100"
              >
                {c.nombre}
              </Link>
            ))}
          </Reveal>
        </nav>
      </header>

      {colecciones.map((c) => (
        <section
          key={c.slug}
          id={c.slug}
          aria-labelledby={`${c.slug}-titulo`}
          className="scroll-mt-24 border-t border-ink/15 px-6 py-20 md:px-12 md:py-32"
        >
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex items-baseline gap-5 md:gap-10">
              <span className="w-8 font-display text-base tracking-[0.2em] text-ink/60 md:w-12">
                {c.roman}
              </span>
              <h2
                id={`${c.slug}-titulo`}
                className="font-display text-[13vw] uppercase leading-none tracking-[0.02em] md:text-[8vw]"
              >
                {c.nombre}
              </h2>
            </div>
            <p className="max-w-[16rem] pl-[3.25rem] text-xs text-ink/60 md:pl-0 md:text-right">
              {c.descripcion}
            </p>
          </Reveal>

          <div className="mt-12 md:mt-20">
            {products.some((product) => product.collection === c.slug) ? (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products
                  .filter((product) => product.collection === c.slug)
                  .map((product, i) => (
                    <Reveal key={product.id} as="li" delay={(i % 3) * 120}>
                      <ProductCard product={product} />
                    </Reveal>
                  ))}
              </ul>
            ) : (
              <p className="border border-dashed border-ink/20 px-6 py-12 text-center text-xs uppercase tracking-[0.2em] text-ink/50">
                Aún no hay piezas en esta colección
              </p>
            )}
          </div>
        </section>
      ))}

      {unassignedProducts.length > 0 && (
        <section
          aria-labelledby="sin-coleccion-titulo"
          className="border-t border-ink/15 px-6 py-20 md:px-12 md:py-32"
        >
          <Reveal>
            <h2
              id="sin-coleccion-titulo"
              className="font-display text-4xl uppercase leading-none md:text-6xl"
            >
              Otras piezas
            </h2>
            <p className="mt-4 text-xs text-ink/60">
              Piezas que todavía no forman parte de una colección.
            </p>
          </Reveal>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {unassignedProducts.map((product, i) => (
              <Reveal key={product.id} as="li" delay={(i % 3) * 120}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <article>
      <div className={`relative aspect-[4/3] overflow-hidden ${product.tone}`}>
        {product.image ? (
          <Image
            alt={product.name}
            className="object-cover"
            fill
            quality={90}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            src={product.image}
          />
        ) : (
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-ink/30"
          />
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl uppercase tracking-[0.12em]">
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
        <p className="mt-2 text-sm text-ink/60">{product.description}</p>
      )}
      <p className="mt-2 text-[10px] uppercase tracking-[0.15em] text-ink/45">
        {product.quantity > 0
          ? `${product.quantity} ${product.quantity === 1 ? "pieza disponible" : "piezas disponibles"}`
          : "Agotado"}
      </p>
    </article>
  );
}
