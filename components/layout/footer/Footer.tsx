import { Suspense } from "react";
import Year from "../../ui/Year";
import FooterNav from "./FooterNav";
import { Reveal, Rule, Words, Wordmark } from "./FooterMotion";

export default function Footer() {
  return (
    <footer className="w-full bg-caramel text-cream">
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-16 px-6 py-20 md:grid-cols-12 md:px-12 md:py-28">
        <div className="md:col-span-7">
          <p className="mb-8 text-[10px] uppercase tracking-[0.4em] text-cream/60">
            Fioré — Joyería
          </p>
          <Words
            text="El primer destello es tuyo."
            className="max-w-3xl font-display text-5xl leading-[0.95] md:text-8xl"
          />
        </div>

        <div className="md:col-span-5 md:pl-12">
          <Reveal delay={200}>
            <FooterNav />
          </Reveal>
        </div>
      </div>

      <Rule />
      <Wordmark text="Fioré" />
      <Rule />

      <Reveal className="flex flex-col items-start justify-between gap-3 px-6 py-5 text-[10px] uppercase tracking-[0.3em] md:flex-row md:items-center md:px-12">
        <span>
          ©{" "}
          <Suspense fallback="2026">
            <Year />
          </Suspense>{" "}
          Fioré Joyería
        </span>
        <span className="text-cream/70">Todos los derechos reservados</span>
      </Reveal>
    </footer>
  );
}
