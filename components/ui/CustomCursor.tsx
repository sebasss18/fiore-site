"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const INTERACTIVE =
  "a, button, [role='button'], input, textarea, select, summary, label";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeToFinePointer(callback: () => void) {
  const media = window.matchMedia(FINE_POINTER_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getFinePointerSnapshot() {
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const enabled = useSyncExternalStore(
    subscribeToFinePointer,
    getFinePointerSnapshot,
    () => false,
  );
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("custom-cursor");

    const onMove = (e: PointerEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      setVisible(true);
      const target = e.target as Element | null;
      setHovering(!!target?.closest(INTERACTIVE));
      setLabel(
        target?.closest("[data-cursor]")?.getAttribute("data-cursor") ?? "",
      );
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("mouseleave", onLeave);

    return () => {
      document.documentElement.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <style>{`html.custom-cursor, html.custom-cursor * { cursor: none !important; }`}</style>

      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100]"
      >
        <div
          className={`flex -translate-x-1/2 -translate-y-1/2 rotate-45 items-center justify-center border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            visible ? "opacity-100" : "opacity-0"
          } ${
            hovering
              ? label
                ? "h-12 w-12 border-gold bg-gold/15 backdrop-blur-[2px]"
                : "h-5 w-5 border-gold bg-gold/15 backdrop-blur-[2px]"
              : "h-2.5 w-2.5 border-transparent bg-gold"
          } ${pressed ? "scale-90" : "scale-100"}`}
        >
          <span
            className={`-rotate-45 text-[9px] font-medium uppercase tracking-[0.3em] text-gold transition-opacity duration-300 ${
              hovering && label ? "opacity-100" : "opacity-0"
            }`}
          >
            {label}
          </span>
        </div>
      </div>
    </>
  );
}
