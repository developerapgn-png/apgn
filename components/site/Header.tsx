"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { SiteSettings } from "@/lib/types";

const FARIDABAD_SITE = "https://anupamproperties.com";

export default function Header({
  settings,
  navItems,
}: {
  settings: SiteSettings;
  navItems: { href: string; label: string }[];
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [officeOpen, setOfficeOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [pathForState, setPathForState] = useState(pathname);
  const officeMenuRef = useRef<HTMLDivElement>(null);

  if (pathname !== pathForState) {
    setPathForState(pathname);
    setOpen(false);
    setOfficeOpen(false);
    setScrolled(false);
    setAtTop(true);
  }

  useEffect(() => {
    if (!isHome) return;

    const update = () => {
      setAtTop(window.scrollY < 8);
      const hero = document.querySelector("main section");
      if (hero) {
        const header = document.querySelector("header");
        const threshold = (header?.getBoundingClientRect().height ?? 80) + 8;
        setScrolled(hero.getBoundingClientRect().bottom <= threshold);
        return;
      }
      setScrolled(window.scrollY > 16);
    };

    const frame = window.requestAnimationFrame(update);
    const observer = new IntersectionObserver(update, { threshold: [0, 0.01, 0.25, 1] });
    const hero = document.querySelector("main section");
    if (hero) observer.observe(hero);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isHome, pathname]);

  useEffect(() => {
    if (!officeOpen) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target;
      if (target instanceof Node && !officeMenuRef.current?.contains(target)) {
        setOfficeOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOfficeOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [officeOpen]);

  const overlay = isHome && !scrolled && !open;
  const light = overlay;
  const blend = light && atTop;

  return (
    <header
      className={`sticky top-0 z-40 ${
        light
          ? blend
            ? "bg-transparent text-ink"
            : "text-ink"
          : "border-b border-white/10 bg-black text-white"
      }`}
    >
      {light && !blend ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-0 top-0 h-[100dvh] w-full bg-white">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(196,163,90,0.16),transparent_42%),radial-gradient(circle_at_85%_20%,rgba(196,163,90,0.12),transparent_36%)]" />
          </div>
        </div>
      ) : null}
      <div className="container-wide relative flex items-center justify-between gap-2 py-3 sm:gap-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="shrink-0"
            aria-label={`${settings.business_name} home`}
            onClick={() => {
              setOpen(false);
              setOfficeOpen(false);
            }}
          >
            <Image
              src={light ? "/brand-logo-black.png" : "/brand-logo-white.png"}
              alt="Anupam Properties"
              width={96}
              height={64}
              className="h-[2.8rem] w-auto object-contain lg:h-14"
              priority
            />
          </Link>
          <div className="relative min-w-0" ref={officeMenuRef}>
            <Link
              href="/"
              className="brand-wordmark block whitespace-nowrap text-[0.8rem] leading-none min-[390px]:text-[0.95rem] sm:text-[1.2rem]"
              onClick={() => {
                setOpen(false);
                setOfficeOpen(false);
              }}
            >
              Anupam Properties
            </Link>
            <button
              type="button"
              className={`mt-1 inline-flex items-center gap-1 text-[0.68rem] leading-none sm:text-xs ${
                light ? "text-ink/80 hover:text-gold-deep" : "text-white/80 hover:text-gold"
              }`}
              aria-expanded={officeOpen}
              aria-haspopup="listbox"
              aria-controls="office-switcher"
              onClick={() => {
                setOpen(false);
                setOfficeOpen((value) => !value);
              }}
            >
              Greater Noida
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${officeOpen ? "rotate-180" : ""}`} />
            </button>
            {officeOpen ? (
              <div
                id="office-switcher"
                role="listbox"
                aria-label="Choose office"
                className={`absolute left-0 top-[calc(100%+0.55rem)] z-50 w-[min(18.75rem,calc(100vw-1.25rem))] border py-1 shadow-lg ${
                  light ? "border-line bg-white text-ink" : "border-white/10 bg-black text-white"
                }`}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected="true"
                  className={`flex w-full items-center justify-between gap-3 whitespace-nowrap px-3 py-2.5 text-left text-sm ${
                    light ? "bg-soft text-ink" : "bg-white/10 text-gold"
                  }`}
                  onClick={() => setOfficeOpen(false)}
                >
                  Anupam Properties Greater Noida
                  <Check className="h-4 w-4 shrink-0" />
                </button>
                <a
                  href={FARIDABAD_SITE}
                  role="option"
                  aria-selected="false"
                  className={`flex w-full items-center whitespace-nowrap px-3 py-2.5 text-sm ${
                    light ? "hover:bg-soft" : "hover:bg-white/10 hover:text-gold"
                  }`}
                >
                  Anupam Properties Faridabad
                </a>
              </div>
            ) : null}
          </div>
        </div>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-sm transition-colors ${
                  active
                    ? light
                      ? "text-gold-deep"
                      : "text-gold"
                    : light
                      ? "text-ink hover:text-gold-deep"
                      : "text-white hover:text-gold"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-300 ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/contact" className="inline-flex">
            <span className="btn btn-gold header-enquire">Enquire</span>
          </Link>
          <button
            type="button"
            className={`inline-flex h-10 w-10 items-center justify-center sm:h-11 sm:w-11 lg:hidden ${
              light ? "text-ink" : "text-white"
            }`}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => {
              setOfficeOpen(false);
              setOpen((value) => !value);
            }}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav id="mobile-nav" className="border-t border-white/10 lg:hidden" aria-label="Mobile">
          <div className="container-wide flex flex-col py-3">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`border-b border-white/10 py-3 text-sm ${active ? "text-gold" : "text-white"}`}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link href="/contact" className="btn btn-gold mt-4" onClick={() => setOpen(false)}>
              Enquire
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
