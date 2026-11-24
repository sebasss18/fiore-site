"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type NavLink = { label: string; href: string };

const links: NavLink[] = [
  { label: "Colecciones", href: "/colecciones" },
  { label: "Historia", href: "/historia" },
  { label: "Info", href: "/info" },
];

const numerals: string[] = ["I", "II", "III"];

const ease = "ease-[cubic-bezier(0.76,0,0.24,1)]";
const soft = "ease-[cubic-bezier(0.16,1,0.3,1)]";

const SCROLLED_ON = 48;
const SCROLLED_OFF = 8;
const HIDE_AFTER = 160;
const DIRECTION_TRIGGER = 12;

export default function Header() {
  const [open, setOpen] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [hidden, setHidden] = useState<boolean>(false);
  const pathname = usePathname();

  useEffect(() => {
    let lastY = window.scrollY;
    let acc = 0;
    let isScrolled = false;
    let isHidden = false;
    let ticking = false;

    const update = () => {
      ticking = false;

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(max, 0));

      if (!isScrolled && y > SCROLLED_ON) {
        isScrolled = true;
        setScrolled(true);
      } else if (isScrolled && y < SCROLLED_OFF) {
        isScrolled = false;
        setScrolled(false);
      }

      const delta = y - lastY;
      lastY = y;

      if (y <= HIDE_AFTER) {
        acc = 0;
        if (isHidden) {
          isHidden = false;
          setHidden(false);
        }
        return;
      }

      acc = Math.sign(acc) === Math.sign(delta) ? acc + delta : delta;

      if (acc > DIRECTION_TRIGGER && !isHidden) {
        isHidden = true;
        setHidden(true);
      } else if (acc < -DIRECTION_TRIGGER && isHidden) {
        isHidden = false;
        setHidden(false);
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const tone = open ? "text-cream" : "text-ink";
  const enter = (ms: number) => ({ transitionDelay: open ? `${ms}ms` : "0ms" });

  return (
    <header
      className={`sticky top-0 z-50 h-24 w-full transition-transform duration-500 ${ease} ${
        hidden && !open ? "-translate-y-full" : ""
      }`}
    >
      <div
        className={`absolute inset-x-0 top-0 z-0 border-b transition-[height,background-color,border-color,backdrop-filter] duration-500 ${ease} ${
          scrolled
            ? "h-16 border-caramel/30 bg-cream/80 backdrop-blur-md"
            : "h-24 border-transparent bg-cream"
        }`}
      />

      <div
        inert={!open}
        aria-hidden={!open}
        className={`fixed inset-0 z-10 flex flex-col justify-between bg-caramel px-6 pb-10 pt-32 text-cream transition-[clip-path,visibility] duration-700 will-change-[clip-path] ${ease} md:hidden ${
          open
            ? "visible [clip-path:inset(0_0_0_0)]"
            : "pointer-events-none invisible [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <ul className="flex flex-col">
          {links.map((link, i) => (
            <li key={link.href} className="relative">
              <span
                className={`absolute bottom-0 left-0 h-px w-full origin-left bg-cream/25 ${
                  open
                    ? `scale-x-100 transition-transform duration-1000 ${ease}`
                    : "scale-x-0 transition-none"
                }`}
                style={enter(350 + i * 120)}
              />
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 py-5"
              >
                <span
                  className={`w-8 shrink-0 font-display text-lg text-cream/60 ${
                    open
                      ? "opacity-100 transition-opacity duration-1000"
                      : "opacity-0 transition-none"
                  }`}
                  style={enter(450 + i * 120)}
                >
                  {numerals[i]}
                </span>
                <span
                  className={`block min-w-0 font-display text-[10vw] uppercase leading-none ${
                    open
                      ? `translate-y-0 opacity-100 transition-[transform,opacity] duration-1000 ${soft}`
                      : "translate-y-6 opacity-0 transition-none"
                  }`}
                  style={enter(400 + i * 120)}
                >
                  {link.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div
          className={`flex items-end justify-between ${
            open
              ? `translate-y-0 opacity-100 transition-[transform,opacity] duration-1000 ${soft}`
              : "translate-y-4 opacity-0 transition-none"
          }`}
          style={enter(850)}
        >
          <p className="max-w-[12rem] font-display text-2xl leading-tight">
            Joyas para hacer una entrada.
          </p>
          <div className="flex flex-col items-end gap-4">
            <a
              href="https://www.instagram.com/fiorejoyeriaa"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-medium uppercase tracking-[0.3em]"
            >
              Instagram
            </a>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="text-[10px] uppercase tracking-[0.25em] text-cream/60"
            >
              Acceso privado
            </Link>
          </div>
        </div>
      </div>

      <div
        className={`absolute inset-x-0 top-0 z-20 mx-auto flex w-full max-w-[1600px] items-center justify-between px-6 transition-[height] duration-500 ${ease} md:px-12 ${
          scrolled ? "h-16" : "h-24"
        }`}
      >
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className={`relative block size-16 shrink-0 origin-left transition-transform duration-700 ${ease} ${
            scrolled ? "scale-75" : "scale-100"
          }`}
        >
          <span
            aria-hidden
            className={`pointer-events-none absolute -inset-[2px] rounded-full border transition-colors duration-700 ${
              open ? "border-cream/50" : "border-gold/60"
            }`}
          />
          <span className="block size-full overflow-hidden rounded-full">
            <Image
              src="/fiore-logo.png"
              alt="Fioré Joyería"
              width={1563}
              height={1563}
              loading="eager"
              className="h-full w-full translate-y-1 scale-[1.8] object-cover"
            />
          </span>
        </Link>

        <div className="hidden items-center gap-14 md:flex">
          <nav className="flex items-center gap-12">
            {links.map((link) => {
              const active = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`group relative py-2 pl-4 text-[11px] font-medium uppercase tracking-[0.3em] transition-colors duration-700 hover:text-caramel ${
                    active ? "text-caramel" : "text-ink"
                  }`}
                >
                  <span
                    className={`absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 bg-gold transition-all duration-700 ${ease} ${
                      active
                        ? "scale-100 opacity-100"
                        : "scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100"
                    }`}
                  />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <a
            href="https://www.instagram.com/fiorejoyeriaa"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-ink/80 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.3em] text-ink transition-colors duration-700 hover:bg-ink hover:text-cream"
          >
            Instagram
          </a>
          <Link
            href="/login"
            className="text-[10px] font-medium uppercase tracking-[0.25em] text-ink/50 transition-colors hover:text-caramel"
          >
            Acceso
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className={`flex items-center gap-3 transition-colors duration-700 md:hidden ${tone}`}
          aria-expanded={open}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors duration-700 ${
              open ? "bg-cream" : "bg-gold"
            }`}
          />
          <span className="grid text-[11px] font-medium uppercase tracking-[0.3em]">
            <span
              className={`col-start-1 row-start-1 transition-opacity duration-500 ${ease} ${
                open ? "opacity-0" : "opacity-100"
              }`}
            >
              Menú
            </span>
            <span
              className={`col-start-1 row-start-1 transition-opacity duration-500 ${ease} ${
                open ? "opacity-100" : "opacity-0"
              }`}
            >
              Cerrar
            </span>
          </span>
        </button>
      </div>
    </header>
  );
}
