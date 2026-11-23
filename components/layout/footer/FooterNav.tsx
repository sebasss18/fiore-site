import Link from "next/link";
import type { ReactNode } from "react";

const menu = [
  { label: "Colecciones", href: "/colecciones", numeral: "I" },
  { label: "Historia", href: "/historia", numeral: "II" },
  { label: "Info", href: "/info", numeral: "III" },
  { label: "Contacto", href: "#", numeral: "IV" },
];

const social = [
  { label: "Instagram", href: "https://www.instagram.com/fiorejoyeriaa" },
  { label: "TikTok", href: "#" },
];

const ease = "ease-[cubic-bezier(0.76,0,0.24,1)]";

const fill = `pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-cream transition-transform duration-700 ${ease} group-hover:scale-y-100 group-focus-visible:scale-y-100 motion-reduce:transition-none`;

function Label({ children }: { children: ReactNode }) {
  return (
    <p className="mb-6 text-[10px] uppercase tracking-[0.4em] text-cream/60">
      {children}
    </p>
  );
}

function Roll({ children }: { children: string }) {
  return (
    <span className="relative block overflow-hidden pb-[0.05em]">
      <span
        className={`block transition-transform duration-700 ${ease} group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none`}
      >
        {children}
      </span>
      <span
        aria-hidden
        className={`absolute inset-x-0 top-0 block translate-y-full transition-transform duration-700 ${ease} group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none`}
      >
        {children}
      </span>
    </span>
  );
}

export default function FooterNav() {
  return (
    <>
      <Label>Menú</Label>
      <ul className="flex flex-col border-t border-cream/20">
        {menu.map((item) => (
          <li key={item.label} className="border-b border-cream/20">
            <Link
              href={item.href}
              className={`group relative -mx-4 flex items-center gap-6 overflow-hidden px-4 py-4 outline-none transition-colors duration-700 ${ease} hover:text-caramel focus-visible:text-caramel motion-reduce:transition-none`}
            >
              <span aria-hidden className={fill} />
              <span
                className={`relative z-10 w-10 shrink-0 font-display text-base text-cream/50 transition-colors duration-700 ${ease} group-hover:text-caramel/60 group-focus-visible:text-caramel/60 motion-reduce:transition-none`}
              >
                {item.numeral}
              </span>
              <span className="relative z-10 flex-1 font-display text-4xl leading-[1.15] md:text-5xl">
                <Roll>{item.label}</Roll>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-12">
        <Label>Redes</Label>
        <ul className="grid grid-cols-2 gap-x-8 border-t border-cream/20">
          {social.map((item) => {
            const external = item.href.startsWith("http");
            return (
              <li key={item.label} className="border-b border-cream/20">
                <a
                  href={item.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className={`group relative -mx-4 block overflow-hidden px-4 py-4 text-[11px] font-medium uppercase tracking-[0.3em] outline-none transition-colors duration-700 ${ease} hover:text-caramel focus-visible:text-caramel motion-reduce:transition-none`}
                >
                  <span aria-hidden className={fill} />
                  <span className="relative z-10 block">
                    <Roll>{item.label}</Roll>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
