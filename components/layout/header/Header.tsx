"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type NavLink = { label: string; href: string };

const links: NavLink[] = [
  { label: "Colecciones", href: "/colecciones" },
  { label: "Historia", href: "/historia" },
  { label: "Info", href: "/info" },
];

const socials: NavLink[] = [
  { label: "Instagram", href: "https://www.instagram.com/fiorejoyeriaa" },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@fiore.joyeria?is_from_webapp=1&sender_device=pc",
  },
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
  const [socialsOpen, setSocialsOpen] = useState<boolean>(false);
  const socialsRef = useRef<HTMLDivElement>(null);
  const socialsMobileRef = useRef<HTMLDivElement>(null);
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
      if (e.key === "Escape") {
        setOpen(false);
        setSocialsOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!socialsOpen) return;

    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (socialsRef.current?.contains(target)) return;
      if (socialsMobileRef.current?.contains(target)) return;
      setSocialsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSocialsOpen(false);
    };

    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [socialsOpen]);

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
            <div ref={socialsMobileRef} className="flex flex-col items-end">
              <button
                type="button"
                aria-expanded={socialsOpen}
                onClick={() => setSocialsOpen((prev) => !prev)}
                className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.3em]"
              >
                Redes
                <svg
                  aria-hidden="true"
                  className={`h-3 w-3 transition-transform duration-700 ${ease} ${
                    socialsOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 12 12"
                >
                  <path
                    d="M2 4.5 6 8l4-3.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1"
                  />
                </svg>
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-700 ${ease} ${
                  socialsOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <ul
                  inert={!socialsOpen}
                  className="flex min-h-0 flex-col items-end gap-3 overflow-hidden pt-4"
                >
                  {socials.map((social) => (
                    <li key={social.href}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] uppercase tracking-[0.3em] text-cream/70"
                      >
                        {social.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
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

          <div
            ref={socialsRef}
            className="relative h-9 w-32"
            onMouseEnter={() => setSocialsOpen(true)}
            onMouseLeave={() => setSocialsOpen(false)}
          >
            <div
              className={`absolute inset-x-0 top-0 overflow-hidden rounded-[18px] border transition-[background-color,border-color,color,box-shadow] ${soft} ${
                socialsOpen
                  ? "border-ink bg-ink text-cream shadow-[0_20px_50px_-20px_rgba(0,0,0,0.35)] duration-700"
                  : "border-ink/40 bg-transparent text-ink duration-700 delay-[450ms]"
              }`}
            >
              <button
                type="button"
                aria-expanded={socialsOpen}
                aria-haspopup="true"
                onClick={() => setSocialsOpen((prev) => !prev)}
                className="flex h-[34px] w-full items-center justify-center text-[10px] font-medium uppercase tracking-[0.3em] outline-none"
              >
                <span className="-mr-[0.3em]">Redes</span>
              </button>

              <div
                className={`grid transition-[grid-template-rows] duration-700 ${soft} ${
                  socialsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <ul inert={!socialsOpen} className="min-h-0 overflow-hidden">
                  {socials.map((social, i) => (
                    <li
                      key={social.href}
                      className={`transition-opacity ${
                        socialsOpen
                          ? `translate-y-0 opacity-100 duration-700 ${soft}`
                          : "opacity-0 duration-200 ease-out"
                      }`}
                      style={{
                        transitionDelay: socialsOpen
                          ? `${150 + i * 90}ms`
                          : "0ms",
                      }}
                    >
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block py-2.5 text-center text-[9px] uppercase tracking-[0.3em] text-cream/60 transition-colors duration-500 hover:text-cream"
                      >
                        <span className="-mr-[0.3em]">{social.label}</span>
                      </a>
                    </li>
                  ))}
                  <li className="h-1.5" />
                </ul>
              </div>
            </div>
          </div>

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
