"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/types/product";

const ease = "ease-[cubic-bezier(0.76,0,0.24,1)]";
const soft = "ease-[cubic-bezier(0.16,1,0.3,1)]";

const SMOOTHING_MS = 45;

const heroCss = `
@keyframes hero-slide {
  to { transform: translate3d(calc(var(--hero-d) * -1px), 0, 0); }
}
@keyframes hero-bar {
  to { transform: scaleX(1); }
}
.hero-native {
  view-timeline-name: --hero;
  view-timeline-axis: block;
}
.hero-native .hero-track {
  animation: hero-slide linear both;
  animation-timeline: --hero;
  animation-range: contain 0% contain 100%;
}
.hero-native .hero-bar {
  animation: hero-bar linear both;
  animation-timeline: --hero;
  animation-range: contain 0% contain 100%;
}
`;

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
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState<boolean>(false);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    if (!section || !sticky || !track || !bar) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const native =
      !reduce &&
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline: view()");

    let target = 0;
    let current = 0;
    let distance = 0;
    let sectionTop = 0;
    let raf = 0;
    let running = false;
    let lastFrame = 0;
    let lastWidth = window.innerWidth;
    let readyRaf = 0;

    const measure = () => {
      distance = Math.max(
        0,
        Math.ceil(track.getBoundingClientRect().width - sticky.clientWidth) + 1,
      );
      sectionTop = section.getBoundingClientRect().top + window.scrollY;
      section.style.height = `${distance + sticky.offsetHeight}px`;
      section.style.setProperty("--hero-d", String(distance));
    };

    const readTarget = () => {
      target =
        distance > 0
          ? Math.min(Math.max((window.scrollY - sectionTop) / distance, 0), 1)
          : 0;
    };

    const apply = () => {
      track.style.transform = `translate3d(${-current * distance}px, 0, 0)`;
      bar.style.transform = `scaleX(${current})`;
    };

    const tick = (timestamp: number) => {
      const delta = lastFrame ? Math.min(timestamp - lastFrame, 50) : 16;
      lastFrame = timestamp;
      const factor = reduce || coarse ? 1 : 1 - Math.exp(-delta / SMOOTHING_MS);
      current += (target - current) * factor;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
        lastFrame = 0;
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
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      measure();
      if (!native) onScroll();
    };

    if (native) section.classList.add("hero-native");

    measure();
    if (!native) {
      readTarget();
      current = target;
      apply();
    }

    readyRaf = requestAnimationFrame(() => {
      readyRaf = requestAnimationFrame(() => setReady(true));
    });

    if (!native) window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(readyRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      section.classList.remove("hero-native");
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full bg-cream text-ink">
      <style>{heroCss}</style>
      <div
        ref={stickyRef}
        className="sticky top-0 h-lvh w-full overflow-hidden"
      >
        <div
          ref={trackRef}
          className="hero-track flex h-svh w-max items-stretch will-change-transform [backface-visibility:hidden]"
        >
          <div className="relative flex h-full w-screen shrink-0 flex-col justify-between overflow-hidden px-6 pb-16 pt-28 md:px-12 [@media(max-aspect-ratio:2/3)]:h-svh [@media(max-aspect-ratio:2/3)]:pb-[calc(env(safe-area-inset-bottom)+4rem)]">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.4em] text-ink/60 [@media(max-aspect-ratio:2/3)]:absolute [@media(max-aspect-ratio:2/3)]:right-5 [@media(max-aspect-ratio:2/3)]:top-1/2 [@media(max-aspect-ratio:2/3)]:-translate-y-1/2 [@media(max-aspect-ratio:2/3)]:rotate-180 [@media(max-aspect-ratio:2/3)]:font-light [@media(max-aspect-ratio:2/3)]:tracking-[0.55em] [@media(max-aspect-ratio:2/3)]:[writing-mode:vertical-rl]">
              <span>Colección 2026</span>
            </div>
            <h1
              aria-label="Fioré"
              className="flex select-none justify-center whitespace-nowrap font-display text-[29vw] uppercase leading-none tracking-[0.02em] [@media(max-aspect-ratio:2/3)]:pointer-events-none [@media(max-aspect-ratio:2/3)]:absolute [@media(max-aspect-ratio:2/3)]:left-[18svh] [@media(max-aspect-ratio:2/3)]:top-1/2 [@media(max-aspect-ratio:2/3)]:-translate-x-1/2 [@media(max-aspect-ratio:2/3)]:-translate-y-1/2 [@media(max-aspect-ratio:2/3)]:-rotate-90 [@media(max-aspect-ratio:2/3)]:text-[28svh] [@media(max-aspect-ratio:2/3)]:font-light [@media(max-aspect-ratio:2/3)]:tracking-[0.02em]"
            >
              {"Fioré".split("").map((char, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="block overflow-hidden pb-[0.05em] pt-[0.15em]"
                >
                  <span
                    className={`block will-change-transform transition-transform duration-[1500ms] ${soft} ${
                      ready ? "translate-y-0" : "translate-y-[115%]"
                    }`}
                    style={{ transitionDelay: ready ? `${i * 110}ms` : "0ms" }}
                  >
                    {char}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          <div className="flex h-full w-[90vw] shrink-0 items-center px-3 md:w-[60vw] md:px-12">
            <p className="font-display text-5xl leading-[0.95] md:text-9xl">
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
                className={`group relative h-[52svh] w-full overflow-hidden ${product.tone}`}
              >
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 78vw, 30vw"
                    quality={85}
                    loading="eager"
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

          <div className="relative flex h-full w-screen shrink-0 items-center justify-center bg-caramel px-6 text-cream md:px-12">
            <span
              aria-hidden
              className="absolute inset-y-0 left-full w-2 bg-caramel"
            />

            <Link
              href="/colecciones"
              className="group relative flex flex-col items-center gap-6 outline-none [@media(max-aspect-ratio:2/3)]:absolute [@media(max-aspect-ratio:2/3)]:inset-0 [@media(max-aspect-ratio:2/3)]:overflow-hidden"
            >
              <span className="text-[10px] uppercase tracking-[0.5em] text-cream/70 [@media(max-aspect-ratio:2/3)]:absolute [@media(max-aspect-ratio:2/3)]:right-5 [@media(max-aspect-ratio:2/3)]:top-1/2 [@media(max-aspect-ratio:2/3)]:-translate-y-1/2 [@media(max-aspect-ratio:2/3)]:rotate-180 [@media(max-aspect-ratio:2/3)]:font-light [@media(max-aspect-ratio:2/3)]:tracking-[0.55em] [@media(max-aspect-ratio:2/3)]:[writing-mode:vertical-rl]">
                Descubre todo
              </span>

              <span
                className={`relative inline-block font-display text-[16vw] uppercase leading-none tracking-normal transition-[letter-spacing] duration-1000 ${ease} md:text-[12vw] group-hover:tracking-[0.01em] group-focus-visible:tracking-[0.01em] group-active:tracking-[0.01em] [@media(max-aspect-ratio:2/3)]:absolute [@media(max-aspect-ratio:2/3)]:left-[9svh] [@media(max-aspect-ratio:2/3)]:top-1/2 [@media(max-aspect-ratio:2/3)]:-translate-x-1/2 [@media(max-aspect-ratio:2/3)]:-translate-y-1/2 [@media(max-aspect-ratio:2/3)]:-rotate-90 [@media(max-aspect-ratio:2/3)]:whitespace-nowrap [@media(max-aspect-ratio:2/3)]:text-[13svh] [@media(max-aspect-ratio:2/3)]:font-light`}
              >
                Colecciones
              </span>
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-6 top-[calc(100svh-1.5rem)] h-px bg-ink/15 md:inset-x-12">
          <span
            ref={barRef}
            className="hero-bar block h-full w-full origin-left scale-x-0 bg-ink"
          />
        </div>
      </div>
    </section>
  );
}
