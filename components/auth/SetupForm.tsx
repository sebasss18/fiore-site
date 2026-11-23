"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createAdminAccount,
} from "@/app/(public)/setup/actions";
import type { AdminSetupState } from "@/types/admin-setup";

const initialState: AdminSetupState = { message: "", success: false };

export default function SetupForm() {
  const [state, formAction, pending] = useActionState(
    createAdminAccount,
    initialState,
  );

  return (
    <main className="flex min-h-[65vh] items-center justify-center px-6 py-20">
      <section className="w-full max-w-md">
        <p className="mb-5 text-[10px] uppercase tracking-[0.4em] text-caramel">
          Configuración inicial
        </p>
        <h1 className="font-display text-5xl">Crea tu cuenta</h1>
        <p className="mb-9 mt-4 text-sm text-ink/65">
          Esta será la única cuenta que podrá administrar tu página.
        </p>

        {state.success ? (
          <div>
            <p aria-live="polite" className="text-sm text-green-800">
              {state.message}
            </p>
            <Link
              className="mt-6 inline-block bg-ink px-6 py-4 text-[10px] uppercase tracking-[0.3em] text-cream transition-colors hover:bg-caramel"
              href="/login"
            >
              Ir a iniciar sesión
            </Link>
          </div>
        ) : (
          <form action={formAction} className="space-y-6">
            <label className="block text-xs uppercase tracking-[0.2em]">
              Correo electrónico
              <input
                autoComplete="email"
                className="mt-2 block w-full border-b border-ink/30 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none transition-colors focus:border-caramel"
                maxLength={254}
                name="email"
                required
                type="email"
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.2em]">
              Contraseña
              <input
                autoComplete="new-password"
                className="mt-2 block w-full border-b border-ink/30 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none transition-colors focus:border-caramel"
                maxLength={128}
                minLength={12}
                name="password"
                required
                type="password"
              />
              <span className="mt-2 block text-[11px] normal-case tracking-normal text-ink/50">
                Usa al menos 12 caracteres.
              </span>
            </label>
            <label className="block text-xs uppercase tracking-[0.2em]">
              Repite tu contraseña
              <input
                autoComplete="new-password"
                className="mt-2 block w-full border-b border-ink/30 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none transition-colors focus:border-caramel"
                maxLength={128}
                minLength={12}
                name="confirmation"
                required
                type="password"
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.2em]">
              Clave de configuración de Vercel
              <input
                autoComplete="off"
                className="mt-2 block w-full border-b border-ink/30 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none transition-colors focus:border-caramel"
                name="setupKey"
                required
                type="password"
              />
            </label>
            {state.message && (
              <p aria-live="polite" className="text-sm text-red-800">
                {state.message}
              </p>
            )}
            <button
              className="w-full bg-ink px-6 py-4 text-[10px] uppercase tracking-[0.3em] text-cream transition-colors hover:bg-caramel disabled:cursor-wait disabled:opacity-60"
              disabled={pending}
              type="submit"
            >
              {pending ? "Creando cuenta…" : "Crear cuenta única"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
