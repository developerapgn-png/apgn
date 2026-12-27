"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

function headerOffset() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--header-height");
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 72;
}

function isVisible(element: HTMLElement) {
  return element.getClientRects().length > 0;
}

function visibleHashTarget() {
  const hash = window.location.hash;
  if (!hash || hash === "#") return null;
  const id = decodeURIComponent(hash.slice(1));
  if (!id) return null;

  const matches = document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(id)}"]`);
  for (const element of matches) {
    if (isVisible(element)) return element;
  }
  return null;
}

function scrollToHashTarget() {
  const target = visibleHashTarget();
  if (!target) return false;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset());
  window.scrollTo({ top, left: 0, behavior: "auto" });
  return true;
}

function scrollPageToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

export default function ScrollToTop() {
  const pathname = usePathname();
  const navigatingBack = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      navigatingBack.current = true;
    };
    const onHashChange = () => {
      if (window.location.hash) scrollToHashTarget();
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  useLayoutEffect(() => {
    if (navigatingBack.current) {
      navigatingBack.current = false;
      if (window.location.hash) scrollToHashTarget();
      return;
    }

    let cancelled = false;
    let observer: MutationObserver | null = null;
    let timeout = 0;
    let frame = 0;
    const timers: number[] = [];

    const stopWatching = () => {
      observer?.disconnect();
      observer = null;
      if (timeout) window.clearTimeout(timeout);
    };

    const applyScroll = () => {
      if (cancelled) return;
      if (window.location.hash) {
        scrollToHashTarget();
        return;
      }
      scrollPageToTop();
    };

    if (window.location.hash) {
      if (!scrollToHashTarget()) {
        observer = new MutationObserver(() => {
          if (scrollToHashTarget()) stopWatching();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        timeout = window.setTimeout(stopWatching, 2500);
      }
      frame = window.requestAnimationFrame(applyScroll);
      timers.push(window.setTimeout(applyScroll, 80), window.setTimeout(applyScroll, 320));
    } else {
      applyScroll();
      frame = window.requestAnimationFrame(applyScroll);
      timers.push(window.setTimeout(applyScroll, 50), window.setTimeout(applyScroll, 200));
    }

    return () => {
      cancelled = true;
      stopWatching();
      window.cancelAnimationFrame(frame);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [pathname]);

  return null;
}
