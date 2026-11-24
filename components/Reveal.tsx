"use client";

import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  variant?: "fade" | "mask";
  delay?: number;
  once?: boolean;
  className?: string;
};

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

export default function Reveal({
  children,
  as: Tag = "div",
  variant = "fade",
  delay = 0,
  once = true,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  const style = { transitionDelay: `${delay}ms` };

  if (variant === "mask") {
    return (
      <Tag ref={ref} className={`block overflow-hidden ${className}`}>
        <span
          style={style}
          className={`block transition-transform duration-1000 ${ease} ${
            visible ? "translate-y-0" : "translate-y-full"
          }`}
        >
          {children}
        </span>
      </Tag>
    );
  }

  return (
    <Tag
      ref={ref}
      style={style}
      className={`transition-[opacity,transform] duration-1000 ${ease} ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
    >
      {children}
    </Tag>
  );
}
