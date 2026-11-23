"use client";

// Animaciones de entrada y marca tipográfica del pie de página.
import { useEffect, useRef, useState, type ReactNode } from "react";

const soft = "ease-[cubic-bezier(0.16,1,0.3,1)]";
const ease = "ease-[cubic-bezier(0.76,0,0.24,1)]";

function useInView<T extends HTMLElement>(threshold: number) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, seen] as const;
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const [ref, seen] = useInView<HTMLDivElement>(0.15);

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-[1200ms] ${soft} motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        seen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      } ${className}`}
      style={{ transitionDelay: seen ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}

export function Rule() {
  const [ref, seen] = useInView<HTMLDivElement>(0.1);

  return (
    <div ref={ref} className="h-px w-full overflow-hidden">
      <div
        className={`h-full w-full origin-left bg-cream/20 transition-transform duration-[1600ms] ${ease} motion-reduce:scale-x-100 motion-reduce:transition-none ${
          seen ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </div>
  );
}

export function Words({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [ref, seen] = useInView<HTMLParagraphElement>(0.3);

  return (
    <p ref={ref} aria-label={text} className={className}>
      {text.split(" ").map((word, i) => (
        <span key={i}>
          <span
            aria-hidden
            className="inline-block overflow-hidden pb-[0.15em] align-top"
          >
            <span
              className={`inline-block origin-left transition-[transform,opacity] duration-[1300ms] ${soft} motion-reduce:translate-y-0 motion-reduce:rotate-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
                seen
                  ? "translate-y-0 rotate-0 opacity-100"
                  : "translate-y-[110%] rotate-[4deg] opacity-0"
              }`}
              style={{ transitionDelay: seen ? `${i * 80}ms` : "0ms" }}
            >
              {word}
            </span>
          </span>{" "}
        </span>
      ))}
    </p>
  );
}

export function Wordmark({ text }: { text: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const wrapper = ref.current;
    const p = textRef.current;
    if (!wrapper || !p) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = wrapper.getBoundingClientRect();
      const progress = Math.min(
        Math.max((window.innerHeight - rect.top) / rect.height, 0),
        1,
      );
      const value = `${0.01 + progress * 0.12}em`;
      p.style.letterSpacing = value;
      p.style.paddingLeft = value;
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
  }, [ref]);

  return (
    <div ref={ref} className="select-none overflow-hidden">
      <p
        ref={textRef}
        aria-label={text}
        className="flex justify-center font-display text-[24vw] uppercase leading-none text-cream/90"
      >
        {text.split("").map((char, i) => (
          <span
            key={i}
            aria-hidden
            className="block overflow-hidden pb-[0.05em] pt-[0.3em]"
          >
            <span
              className={`block transition-transform duration-[1500ms] ${soft} motion-reduce:translate-y-0 motion-reduce:transition-none ${
                seen ? "translate-y-0" : "translate-y-[115%]"
              }`}
              style={{ transitionDelay: seen ? `${i * 100}ms` : "0ms" }}
            >
              {char}
            </span>
          </span>
        ))}
      </p>
    </div>
  );
}
