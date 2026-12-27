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
      <figure className="container-wide py-4 md:py-5">
        <blockquote
          className={`relative max-w-4xl pl-8 text-xl font-medium italic leading-8 text-ink transition-opacity duration-300 md:pl-10 md:text-2xl ${
            visible ? "opacity-100" : "opacity-0"
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute left-0 top-[-0.35rem] font-serif text-5xl leading-none text-gold-deep md:text-6xl"
          >
            “
          </span>
          {QUOTES[index]}
        </blockquote>
      </figure>
    </div>
  );
}
