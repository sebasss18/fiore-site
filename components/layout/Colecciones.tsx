"use client";

import Reveal from "@/components/Reveal";

const ease = "ease-[cubic-bezier(0.76,0,0.24,1)]";
const soft = "ease-[cubic-bezier(0.16,1,0.3,1)]";

type Coleccion = {
  slug: string;
  nombre: string;
  roman: string;
  descripcion: string;
  tone: string;
};

const colecciones: Coleccion[] = [
  {
    slug: "primavera",
    nombre: "Primavera",
    roman: "I",
    descripcion: "Piezas ligeras que se abren como flores.",
    tone: "bg-caramel/25 text-ink",
  },
  {
    slug: "verano",
    nombre: "Verano",
    roman: "II",
    descripcion: "Brillo cálido para los días más largos.",
    tone: "bg-caramel text-cream",
  },
  {
    slug: "otono",
    nombre: "Otoño",
    roman: "III",
    descripcion: "Tonos dorados y formas con carácter.",
    tone: "bg-ink/10 text-ink",
  },
  {
    slug: "invierno",
    nombre: "Invierno",
    roman: "IV",
    descripcion: "Joyas serenas para las noches frías.",
    tone: "bg-ink text-cream",
  },
];

export default function Colecciones() {
  return (
    <section
      aria-labelledby="colecciones-titulo"
      className="relative w-full bg-cream px-6 pb-24 pt-28 text-ink md:px-12 md:pb-40 md:pt-44"
    >
      <Reveal>
        <div className="mb-12 flex flex-col gap-6 md:mb-24 md:flex-row md:items-end md:justify-between">
          <h2
            id="colecciones-titulo"
            className="font-display text-5xl leading-[0.95] md:text-8xl"
          >
            Una joya para{" "}
            <span className="italic text-caramel">cada estación.</span>
          </h2>
          <p className="max-w-[14rem] text-[10px] uppercase leading-relaxed tracking-[0.35em] text-caramel">
            Cuatro colecciones
          </p>
        </div>
      </Reveal>

      {/* vista de movil */}
      <div className="md:hidden">
        <div className="-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {colecciones.map((c, i) => (
            <Reveal
              key={c.slug}
              as="div"
              delay={i * 120}
              className="h-[56dvh] min-h-[24rem] w-[72vw] shrink-0 snap-center"
            >
              <a
                href={`/colecciones#${c.slug}`}
                className={`group relative flex h-full w-full overflow-hidden p-5 outline-none transition-transform duration-[1400ms] ${soft} active:scale-[0.98] ${c.tone}`}
              >
                <span
                  className="rotate-180 font-display text-[12vw] uppercase leading-[0.9] tracking-[0.04em] [writing-mode:vertical-rl]"
                  aria-label={c.nombre}
                >
                  {c.nombre}
                </span>

                <div className="ml-auto flex min-w-0 flex-col items-end justify-between text-right">
                  <span className="font-display text-base tracking-[0.2em] opacity-60">
                    {c.roman}
                  </span>

                  <div className="flex flex-col items-end gap-4">
                    <p className="max-w-[9rem] text-xs leading-relaxed opacity-80">
                      {c.descripcion}
                    </p>
                    <span className="flex items-center gap-3 text-[10px] uppercase tracking-[0.3em]">
                      Ver
                      <span
                        aria-hidden
                        className={`block h-2.5 w-2.5 rotate-45 border border-current transition-transform duration-700 ${ease} group-active:rotate-[225deg]`}
                      />
                    </span>
                  </div>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>

      {/* vista de escritorio */}
      <ul className="hidden border-t border-ink/15 md:block">
        {colecciones.map((c, i) => (
          <Reveal
            key={c.slug}
            as="li"
            delay={i * 130}
            className="border-b border-ink/15"
          >
            <a
              href={`/colecciones#${c.slug}`}
              className="group relative block overflow-hidden outline-none"
            >
              <span
                aria-hidden
                className={`absolute inset-0 origin-bottom scale-y-0 bg-caramel transition-transform duration-700 ${ease} group-hover:scale-y-100 group-focus-visible:scale-y-100`}
              />

              <div
                className={`relative flex items-center justify-between px-0 py-10 transition-[padding,color] duration-700 ${ease} group-hover:px-6 group-hover:text-cream group-focus-visible:px-6 group-focus-visible:text-cream`}
              >
                <div className="flex items-baseline gap-10">
                  <span className="w-12 font-display text-base tracking-[0.2em] opacity-60">
                    {c.roman}
                  </span>

                  <span className="block overflow-hidden pb-[0.05em] pt-[0.15em]">
                    <span
                      className={`block font-display text-[8vw] uppercase leading-none tracking-[0.02em] ${soft}`}
                    >
                      {c.nombre}
                    </span>
                  </span>
                </div>

                <div className="flex w-[22rem] flex-col items-end gap-3">
                  <p className="max-w-[14rem] text-right text-xs opacity-70">
                    {c.descripcion}
                  </p>
                  <span className="text-[10px] uppercase tracking-[0.35em] opacity-60 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                    Ver colección
                  </span>
                </div>
              </div>
            </a>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
