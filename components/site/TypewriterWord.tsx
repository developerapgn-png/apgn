"use client";

import { useEffect, useMemo, useState } from "react";

export default function TypewriterWord({
  words,
  className = "",
}: {
  words: string[];
  className?: string;
}) {
  const safeWords = useMemo(() => words.filter((word) => word.trim().length > 0), [words]);
  const [text, setText] = useState(safeWords[0] || "");

  useEffect(() => {
    if (safeWords.length === 0) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || safeWords.length === 1) {
      return;
    }

    let wordIndex = 0;
    let charIndex = safeWords[0].length;
    let deleting = false;
    let timer = 0;

    const tick = () => {
      const current = safeWords[wordIndex];

      if (!deleting) {
        if (charIndex < current.length) {
          charIndex += 1;
          setText(current.slice(0, charIndex));
          timer = window.setTimeout(tick, 78);
          return;
        }
        timer = window.setTimeout(() => {
          deleting = true;
          tick();
        }, 1600);
        return;
      }

      if (charIndex > 0) {
        charIndex -= 1;
        setText(current.slice(0, charIndex));
        timer = window.setTimeout(tick, 42);
        return;
      }

      wordIndex = (wordIndex + 1) % safeWords.length;
      deleting = false;
      timer = window.setTimeout(tick, 280);
    };

    timer = window.setTimeout(() => {
      deleting = true;
      tick();
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [safeWords]);

  if (!safeWords.length) return null;

  return (
    <span className={`whitespace-nowrap align-baseline text-gold-deep ${className}`.trim()}>
      {text}
      <span className="typewriter-caret" aria-hidden="true" />
    </span>
  );
}
