"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/types/product";

const ease = "ease-[cubic-bezier(0.76,0,0.24,1)]";
const soft = "ease-[cubic-bezier(0.16,1,0.3,1)]";

const SMOOTHING = 0.075;

function toRoman(value: number): string {
  const map: [number, string][] = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let n = value;
  let result = "";
  for (const [num, sym] of map) {
    while (n >= num) {
      result += sym;
      n -= num;
    }
  }
  return result;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function Hero({ products }: { products: Product[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState<boolean>(false);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    if (!section || !track || !bar) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const factor = reduce ? 1 : SMOOTHING;

    let target = 0;
    let current = 0;
    let raf = 0;
    let running = false;

    const measure = () => {
      const distance = track.scrollWidth - window.innerWidth;
      section.style.height = `${distance + window.innerHeight}px`;
    };

    const readTarget = () => {
      const total = section.offsetHeight - window.innerHeight;
      const rect = section.getBoundingClientRect();
      target = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : 0;
    };

    const apply = () => {
      const distance = track.scrollWidth - window.innerWidth;
      track.style.transform = `translate3d(${-current * distance}px, 0, 0)`;
      bar.style.transform = `scaleX(${current})`;
    };

    const tick = () => {
      current += (target - current) * factor;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
        apply();
        return;
      }
      apply();
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      readTarget();
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    readTarget();
    current = target;
    apply();
    setReady(true);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full bg-cream text-ink">
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        <div
          ref={trackRef}
          className="flex h-full w-max items-stretch will-change-transform"
        >
          <div className="relative flex h-full w-screen shrink-0 flex-col justify-between px-6 pb-16 pt-28 md:px-12">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.4em] text-ink/60">
              <span>Colección 2026</span>
            </div>

            <h1
              aria-label="Fioré"
              className="flex select-none justify-center font-display text-[29vw] uppercase leading-none tracking-[0.02em]"
            >
              {"Fioré".split("").map((char, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="block overflow-hidden pb-[0.05em] pt-[0.15em]"
                >
                  <span
                    className={`block transition-transform duration-[1500ms] ${soft} ${
                      ready ? "translate-y-0" : "translate-y-[115%]"
                    }`}
                    style={{ transitionDelay: ready ? `${i * 110}ms` : "0ms" }}
                  >
                    {char}
                  </span>
                </span>
              ))}
            </h1>

            <div className="flex items-end justify-between">
              <p className="max-w-[14rem] text-[10px] uppercase leading-relaxed tracking-[0.35em] text-caramel">
                Joyería hecha para quedarse
              </p>
            </div>
          </div>

          <div className="flex h-full w-[90vw] shrink-0 items-center px-6 md:w-[60vw] md:px-12">
            <p className="font-display text-5xl leading-[0.95] md:text-8xl">
              Joyas para hacer{" "}
              <span className="italic text-caramel">una entrada.</span>
            </p>
          </div>

          {products.map((product, i) => (
            <article
              key={product.id}
              className={`flex h-full w-[78vw] shrink-0 flex-col justify-center px-3 md:w-[30vw] md:px-6 ${
                i % 2 === 0 ? "md:pb-24" : "md:pt-24"
              }`}
            >
              <div
                className={`group relative h-[52vh] w-full overflow-hidden ${product.tone}`}
              >
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 78vw, 30vw"
                    quality={90}
                    className={`object-cover transition-transform duration-[1400ms] ${ease} group-hover:scale-105`}
                  />
                ) : (
                  <span
                    aria-hidden
                    className={`absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-ink/30 transition-transform duration-[1400ms] ${ease} group-hover:rotate-[225deg] group-hover:scale-125`}
                  />
                )}
                <span className="absolute left-4 top-4 font-display text-base tracking-[0.2em] text-ink/60">
                  {toRoman(i + 1)}
                </span>
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-2xl uppercase tracking-[0.15em] md:text-3xl">
                  {product.name}
                </h2>
                <span className="text-[11px] uppercase tracking-[0.2em] text-caramel">
                  {formatPrice(product.price)} MXN
                </span>
              </div>
              <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-ink/45">
                {product.quantity > 0
                  ? `${product.quantity} ${product.quantity === 1 ? "pieza disponible" : "piezas disponibles"}`
                  : "Agotado"}
              </p>
              {product.description && (
                <p className="mt-2 line-clamp-2 text-xs text-ink/60">
                  {product.description}
                </p>
              )}
            </article>
          ))}

          <div className="flex h-full w-screen shrink-0 items-center justify-center bg-caramel px-6 text-cream md:px-12">
            <Link
              href="/colecciones"
              className="group relative flex flex-col items-center gap-6 outline-none"
            >
              <span className="text-[10px] uppercase tracking-[0.5em] text-cream/70">
                Descubre todo
              </span>
              <span className="relative font-display text-[16vw] uppercase leading-none md:text-[12vw]">
                Colecciones
                <span
                  aria-hidden
                  className={`absolute -bottom-2 left-0 h-px w-full origin-right scale-x-0 bg-cream transition-transform duration-700 ${ease} group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100`}
                />
              </span>
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-6 bottom-6 h-px bg-ink/15 md:inset-x-12">
          <span
            ref={barRef}
            className="block h-full w-full origin-left scale-x-0 bg-ink"
          />
        </div>
      </div>
    </section>
  );
}
