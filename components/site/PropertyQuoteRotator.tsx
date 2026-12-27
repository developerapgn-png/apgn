"use client";

import { useEffect, useState } from "react";

const QUOTES = ["The Future is Landing in Jewar. Is Your Investment Ready?"];

export default function PropertyQuoteRotator() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (QUOTES.length < 2) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setInterval(() => {
      if (reduceMotion) {
        setIndex((value) => (value + 1) % QUOTES.length);
        return;
      }
      setVisible(false);
      window.setTimeout(() => {
        setIndex((value) => (value + 1) % QUOTES.length);
        setVisible(true);
      }, 280);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="border-y border-line bg-card">
      <div className="container-wide py-6 md:py-7">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold-deep">Jewar</p>
        <p
          className={`mt-2 max-w-4xl text-xl font-medium leading-8 text-ink transition-opacity duration-300 md:text-2xl ${
            visible ? "opacity-100" : "opacity-0"
          }`}
        >
          {QUOTES[index]}
        </p>
      </div>
    </div>
  );
}
