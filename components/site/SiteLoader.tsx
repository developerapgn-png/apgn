"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const LOADER_MS = 2000;

export default function SiteLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const remaining = Math.max(0, LOADER_MS - performance.now());
    const hide = window.setTimeout(() => setVisible(false), remaining);
    return () => window.clearTimeout(hide);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="site-loader" role="status" aria-live="polite" aria-label="Loading Anupam Properties">
      <div className="site-loader-mark">
        <Image
          src="/brand-logo-white.png"
          alt=""
          width={108}
          height={72}
          className="h-16 w-auto object-contain"
          preload
        />
        <p className="brand-wordmark mt-4 text-xl text-white">Anupam Properties</p>
        <span className="site-loader-ring" aria-hidden="true" />
      </div>
    </div>
  );
}
