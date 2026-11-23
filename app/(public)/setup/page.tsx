import { Suspense } from "react";
import Link from "next/link";
import { adminExists } from "@/lib/admin-users";
import SetupForm from "@/components/auth/SetupForm";

export default function SetupPage() {
  return (
    <Suspense fallback={<div className="min-h-[65vh] bg-cream" />}>
      <SetupContent />
    </Suspense>
  );
}

async function SetupContent() {
  if (await adminExists()) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center px-6 py-20">
        <section className="w-full max-w-md">
          <p className="mb-5 text-[10px] uppercase tracking-[0.4em] text-caramel">
            Configuración terminada
          </p>
          <h1 className="font-display text-5xl">La cuenta ya está lista</h1>
          <p className="mt-5 text-sm text-ink/65">
            Ya existe la cuenta única de administración. Inicia sesión para
            gestionar tus productos.
          </p>
          <Link
            className="mt-8 inline-block bg-ink px-6 py-4 text-[10px] uppercase tracking-[0.3em] text-cream transition-colors hover:bg-caramel"
            href="/login"
          >
            Ir a iniciar sesión
          </Link>
        </section>
      </main>
    );
  }

  if (!process.env.ADMIN_SETUP_KEY) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center px-6 py-20">
        <section className="w-full max-w-md">
          <p className="mb-5 text-[10px] uppercase tracking-[0.4em] text-caramel">
            Configuración inicial
          </p>
          <h1 className="font-display text-5xl">Falta un paso</h1>
          <p className="mt-5 text-sm text-ink/65">
            Agrega la variable ADMIN_SETUP_KEY en Vercel y vuelve a abrir esta
            página para crear tu cuenta única.
          </p>
        </section>
      </main>
    );
  }

  return <SetupForm />;
}
