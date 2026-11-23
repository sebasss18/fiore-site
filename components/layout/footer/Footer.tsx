import { Suspense } from "react";
import Link from "next/link";
import Year from "../../ui/Year";
import FooterNav from "./FooterNav";
import { Reveal, Rule, Words, Wordmark } from "./FooterMotion";

const underline =
  "absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100 motion-reduce:transition-none";

export default function Footer() {
  return (
    <footer className="w-full bg-caramel text-cream">
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-16 px-6 py-20 md:grid-cols-12 md:px-12 md:py-28">
        <div className="md:col-span-7">
          <p className="mb-8 text-[10px] uppercase tracking-[0.4em] text-cream/60">
            Fioré — Joyería
          </p>
          <Words
            text="Joyas para hacer una entrada."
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
        <Link
          href="#"
          className="group relative inline-flex w-fit items-center gap-3 pb-1 outline-none"
        >
          <span
            aria-hidden
            className="h-1.5 w-1.5 rotate-45 bg-gold transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:rotate-[225deg] group-hover:scale-150 group-focus-visible:rotate-[225deg] group-focus-visible:scale-150 motion-reduce:transition-none"
          />
          Volver arriba
          <span aria-hidden className={underline} />
        </Link>
      </Reveal>
    </footer>
  );
}
