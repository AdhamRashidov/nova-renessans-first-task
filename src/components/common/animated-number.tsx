"use client";

import { useEffect, useRef } from "react";

const DURATION = 550;

interface AnimatedNumberProps {
  value: number;
  format: (value: number) => string;
}

/** Counts from the previous value to the new one. Writes to the DOM directly, so React does not re-render per frame. */
export function AnimatedNumber({ value, format }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const from = shown.current;
    const isInteger = Number.isInteger(value);
    const render = (next: number) => {
      shown.current = next;
      element.textContent = format(isInteger ? Math.round(next) : next);
    };
    if (from === value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      render(value);
      return;
    }
    let frame = 0;
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / DURATION);
      render(progress === 1 ? value : from + (value - from) * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, format]);

  return (
    <span ref={ref} className="tabular">
      {format(value)}
    </span>
  );
}
