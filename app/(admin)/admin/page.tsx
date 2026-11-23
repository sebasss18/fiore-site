import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import ProductManager from "@/components/admin/ProductManager";
import { getProducts } from "@/lib/products";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cream" />}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  const session = await auth();
  if (session?.user?.id !== "admin") redirect("/login");

  const products = await getProducts();

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1600px] px-6 pb-24 pt-12 md:px-12">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6 border-b border-ink/15 pb-8">
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-caramel">
            Panel de administración
          </p>
          <h1 className="font-display text-5xl md:text-7xl">Tus productos</h1>
          <p className="mt-4 max-w-xl text-sm text-ink/65">
            Agrega joyas, cambia sus fotos y precios o actualiza las existencias
            que aparecen en tu página.
          </p>
        </div>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button
            className="border border-ink/25 px-5 py-3 text-[10px] uppercase tracking-[0.25em] transition-colors hover:border-ink"
            type="submit"
          >
            Cerrar sesión
          </button>
        </form>
      </div>
      <ProductManager products={products} />
    </main>
  );
}
