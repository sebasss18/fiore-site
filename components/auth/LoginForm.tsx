"use client";

import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    const formData = new FormData(event.currentTarget);
    try {
      const result = await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirect: false,
        redirectTo: "/admin",
      });

      if (result?.error) {
        setError("El correo o la contraseña no son correctos.");
        setPending(false);
        return;
      }

      window.location.assign(result?.url ?? "/admin");
    } catch {
      setError("No se pudo iniciar sesión. Inténtalo de nuevo.");
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-[65vh] items-center justify-center px-6 py-20">
      <section className="w-full max-w-md">
        <p className="mb-5 text-[10px] uppercase tracking-[0.4em] text-caramel">
          Acceso privado
        </p>
        <h1 className="mb-10 font-display text-5xl">Bienvenida</h1>
        <form onSubmit={submit} className="space-y-6">
          <label className="block text-xs uppercase tracking-[0.2em]">
            Correo electrónico
            <input
              autoComplete="username"
              className="mt-2 block w-full border-b border-ink/30 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none transition-colors focus:border-caramel"
              name="email"
              required
              type="email"
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.2em]">
            Contraseña
            <input
              autoComplete="current-password"
              className="mt-2 block w-full border-b border-ink/30 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none transition-colors focus:border-caramel"
              name="password"
              required
              type="password"
            />
          </label>
          {error && (
            <p aria-live="polite" className="text-sm text-red-800">
              {error}
            </p>
          )}
          <button
            className="w-full bg-ink px-6 py-4 text-[11px] uppercase tracking-[0.3em] text-cream transition-colors hover:bg-caramel disabled:cursor-wait disabled:opacity-60"
            disabled={pending}
            type="submit"
          >
            {pending ? "Entrando…" : "Iniciar sesión"}
          </button>
        </form>
      </section>
    </main>
  );
}
