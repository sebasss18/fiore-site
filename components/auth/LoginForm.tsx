"use client";

import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  const inputBase =
    "block w-full border bg-white/60 px-4 py-3.5 text-base text-ink placeholder:text-ink/30 outline-none transition-all duration-200 hover:border-ink/40 focus:border-caramel focus:bg-white focus:ring-4 focus:ring-caramel/15 disabled:opacity-60";
  const inputBorder = error ? "border-red-800/50" : "border-ink/20";

  return (
    <main className="flex min-h-[65vh] items-center justify-center px-6 py-20">
      <section className="w-full max-w-md border border-ink/10 bg-white/40 p-8 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.25)] backdrop-blur-sm sm:p-12">
        <div className="mb-10 text-center">
          <p className="mb-4 text-[10px] uppercase tracking-[0.4em] text-caramel">
            Acceso privado
          </p>
          <h1 className="font-display text-5xl leading-none">Bienvenida</h1>
          <div className="mx-auto mt-6 h-px w-12 bg-caramel/60" />
        </div>

        <form onSubmit={submit} className="space-y-6" noValidate={false}>
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink/70"
            >
              Correo electrónico
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="tucorreo@ejemplo.com"
              required
              disabled={pending}
              aria-invalid={!!error}
              className={`${inputBase} ${inputBorder}`}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink/70"
            >
              Contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                required
                disabled={pending}
                aria-invalid={!!error}
                className={`${inputBase} ${inputBorder} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-ink/40 transition-colors hover:text-caramel"
              >
                {showPassword ? (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.1A9.8 9.8 0 0112 5c5 0 8.5 4 9.5 7a13 13 0 01-2.6 4M6.2 6.2A13 13 0 002.5 12c1 3 4.5 7 9.5 7a9.7 9.7 0 004-.9" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2.5 12C3.5 9 7 5 12 5s8.5 4 9.5 7c-1 3-4.5 7-9.5 7s-8.5-4-9.5-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              aria-live="polite"
              role="alert"
              className="flex items-start gap-3 border border-red-800/20 bg-red-800/5 px-4 py-3 text-sm text-red-900"
            >
              <svg
                viewBox="0 0 24 24"
                className="mt-0.5 h-4 w-4 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4M12 16h.01" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={pending}
            className="group relative flex w-full items-center justify-center gap-3 bg-ink px-6 py-4 text-[11px] font-medium uppercase tracking-[0.3em] text-cream transition-all duration-300 hover:bg-caramel focus:outline-none focus-visible:ring-4 focus-visible:ring-caramel/30 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
          >
            {pending && (
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 animate-spin"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  stroke="currentColor"
                  strokeWidth="2"
                  opacity="0.25"
                />
                <path
                  d="M21 12a9 9 0 00-9-9"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
            {pending ? "Entrando" : "Iniciar sesión"}
          </button>
        </form>
      </section>
    </main>
  );
}
