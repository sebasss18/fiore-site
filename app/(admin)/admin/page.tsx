import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import ProductManager from "@/components/admin/ProductManager";
import { getHeroProductIds, getProducts } from "@/lib/products";
import { getCatalogSections } from "@/lib/catalog";
import { HERO_PRODUCT_LIMIT } from "@/types/product";

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <AdminDashboard />
    </Suspense>
  );
}

function AdminSkeleton() {
  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto w-full max-w-[1600px] px-6 md:px-12">
        <div className="h-20 border-b border-ink/10" />
        <div className="py-16">
          <div className="mb-4 h-3 w-40 animate-pulse bg-ink/10" />
          <div className="h-16 w-80 animate-pulse bg-ink/10 md:h-24" />
        </div>
      </div>
    </main>
  );
}

async function AdminDashboard() {
  const session = await auth();
  if (session?.user?.id !== "1") redirect("/login");

  const [products, catalogSections, storedHeroProductIds] = await Promise.all([
    getProducts(),
    getCatalogSections(),
    getHeroProductIds(),
  ]);
  const heroProductIds = storedHeroProductIds
    ? storedHeroProductIds.filter((id) =>
        products.some((product) => product.id === id),
      )
    : products.slice(0, HERO_PRODUCT_LIMIT).map((product) => product.id);

  return (
    <main className="min-h-screen bg-cream text-ink">
      <div className="mx-auto w-full max-w-[1600px] px-6 md:px-12">
        <nav className="flex items-center justify-between border-b border-ink/10 py-6">
          <Link
            href="/"
            className="font-display text-2xl tracking-[0.2em] transition-opacity hover:opacity-60"
          >
            FIORÉ
          </Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              className="group relative text-[10px] uppercase tracking-[0.3em] text-ink/70 transition-colors hover:text-ink"
            >
              Cerrar sesión
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-caramel transition-all duration-500 group-hover:w-full" />
            </button>
          </form>
        </nav>

        <header className="grid gap-10 py-16 md:grid-cols-[1fr_auto] md:items-end md:py-24">
          <div>
            <div className="mb-6 flex items-center gap-4">
              <span className="h-px w-10 bg-caramel" />
              <p className="text-[10px] uppercase tracking-[0.45em] text-caramel">
                Panel de administración
              </p>
            </div>
            <h1 className="font-display text-6xl leading-[0.95] md:text-8xl">
              Tus <em className="font-normal italic text-caramel">productos</em>
            </h1>
            <p className="mt-8 max-w-md text-sm leading-relaxed text-ink/60">
              Agrega joyas, cambia sus fotos y precios o actualiza las
              existencias que aparecen en tu página.
            </p>
          </div>

          <div className="flex items-end gap-4 border-t border-ink/15 pt-6 md:border-l md:border-t-0 md:pl-10 md:pt-0">
            <span className="font-display text-7xl leading-none md:text-8xl">
              {String(products.length).padStart(2, "0")}
            </span>
            <span className="pb-2 text-[10px] uppercase tracking-[0.3em] text-ink/50">
              {products.length === 1 ? "Joya" : "Joyas"}
              <br />
              en catálogo
            </span>
          </div>
        </header>

        <div className="border-t border-ink/15 pb-24 pt-12">
          <ProductManager
            products={products}
            catalogSections={catalogSections}
            heroProductIds={heroProductIds}
          />
        </div>
      </div>
    </main>
  );
}
