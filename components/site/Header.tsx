"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import VisitorProfileMenu from "@/components/site/VisitorProfileMenu";
import { signOutVisitor } from "@/app/actions/visitor-session";
import { buildPublicNav, isNavActive, type PublicNavItem } from "@/lib/navigation";
import type { SiteSettings } from "@/lib/types";
import type { VisitorProfile } from "@/lib/visitor-profile";

const FARIDABAD_SITE = "https://anupamproperties.com";

function pathHasHero(pathname: string) {
  if (pathname.startsWith("/properties/") && pathname !== "/properties") return false;
  if (pathname.startsWith("/blog/") && pathname !== "/blog") return false;
  if (pathname.startsWith("/projects/") && pathname !== "/projects") return false;
  if (pathname.startsWith("/dholera/projects/")) return false;
  return true;
}

export default function Header({
  settings,
  navItems,
  visitor,
}: {
  settings: SiteSettings;
  navItems: { href: string; label: string }[];
  visitor?: VisitorProfile | null;
}) {
  const pathname = usePathname();
  const items = buildPublicNav(navItems);
  const [hasHero, setHasHero] = useState(() => pathHasHero(pathname));
  const [open, setOpen] = useState(false);
  const [officeOpen, setOfficeOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [pathForState, setPathForState] = useState(pathname);
  const headerRef = useRef<HTMLElement>(null);
  const officeMenuRef = useRef<HTMLDivElement>(null);
  const servicesMenuRef = useRef<HTMLDivElement>(null);

  if (pathname !== pathForState) {
    setPathForState(pathname);
    setOpen(false);
    setOfficeOpen(false);
    setServicesOpen(false);
    setMobileServicesOpen(false);
    setScrolled(false);
    setAtTop(true);
    setHasHero(pathHasHero(pathname));
  }

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const applyHeight = () => {
      document.documentElement.style.setProperty("--header-height", `${header.getBoundingClientRect().height}px`);
    };

    applyHeight();
    const observer = new ResizeObserver(applyHeight);
    observer.observe(header);
    window.addEventListener("resize", applyHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", applyHeight);
    };
  }, []);

  useEffect(() => {
    const update = () => {
      setAtTop(window.scrollY < 8);
      const hero = document.querySelector("main section");
      setHasHero(Boolean(hero));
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
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setMobileServicesOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!officeOpen && !servicesOpen) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (officeOpen && !officeMenuRef.current?.contains(target)) setOfficeOpen(false);
      if (servicesOpen && !servicesMenuRef.current?.contains(target)) setServicesOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOfficeOpen(false);
        setServicesOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [officeOpen, servicesOpen]);

  const overlay = hasHero && !scrolled;
  const light = false;
  const blend = overlay && atTop;

  function closeMenus() {
    setOpen(false);
    setOfficeOpen(false);
    setServicesOpen(false);
    setMobileServicesOpen(false);
  }

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 ${
        overlay
          ? blend && !open
            ? "bg-transparent text-white"
            : "bg-black/55 text-white"
          : "border-b border-white/10 bg-black text-white"
      }`}
    >
      <div className="container-wide relative flex items-center justify-between gap-2 py-3 sm:gap-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="shrink-0"
            aria-label={`${settings.business_name} home`}
            onClick={closeMenus}
          >
            <Image
              src={light ? "/brand-logo-black.png" : "/brand-logo-white.png"}
              alt="Anupam Properties"
              width={96}
              height={64}
              className="h-[2.8rem] w-auto object-contain lg:h-14"
              preload
            />
          </Link>
          <div className="relative min-w-0" ref={officeMenuRef}>
            <Link
              href="/"
              className="brand-wordmark block whitespace-nowrap text-[0.8rem] leading-none min-[390px]:text-[0.95rem] sm:text-[1.2rem]"
              onClick={closeMenus}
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
                setServicesOpen(false);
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

        <nav className="hidden items-center gap-4 xl:gap-5 lg:flex" aria-label="Primary">
          {items.map((item) => (
            <DesktopNavItem
              key={item.label}
              item={item}
              pathname={pathname}
              light={light}
              servicesOpen={servicesOpen}
              servicesMenuRef={servicesMenuRef}
              onToggleServices={() => {
                setOfficeOpen(false);
                setServicesOpen((value) => !value);
              }}
              onNavigate={closeMenus}
            />
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {visitor ? <VisitorProfileMenu visitor={visitor} nextPath={pathname} /> : null}
          <Link href="/contact" className="inline-flex" onClick={closeMenus}>
            <span className="btn btn-gold header-enquire">
              <span className="lg:hidden">Enquire</span>
              <span className="hidden lg:inline">Enquire Now</span>
            </span>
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
              setServicesOpen(false);
              setOpen((value) => !value);
            }}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          className="absolute inset-x-0 top-full z-50 max-h-[calc(100svh-7.75rem)] overflow-y-auto border-t border-white/10 bg-black shadow-lg lg:hidden"
          aria-label="Mobile"
        >
          <div className="container-wide flex flex-col py-3">
            {items.map((item) => {
              if (item.children?.length) {
                const childActive = item.children.some((child) => isNavActive(pathname, child.href));
                return (
                  <div key={item.label} className="border-b border-white/10">
                    <button
                      type="button"
                      className={`flex w-full items-center justify-between py-3 text-left text-sm ${
                        childActive ? "text-gold" : "text-white"
                      }`}
                      aria-expanded={mobileServicesOpen}
                      onClick={() => setMobileServicesOpen((value) => !value)}
                    >
                      {item.label}
                      <ChevronDown className={`h-4 w-4 transition-transform ${mobileServicesOpen ? "rotate-180" : ""}`} />
                    </button>
                    {mobileServicesOpen ? (
                      <div className="pb-3 pl-3">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={`block py-2 text-sm ${
                              isNavActive(pathname, child.href) ? "text-gold" : "text-white/85"
                            }`}
                            onClick={closeMenus}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              }

              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`border-b border-white/10 py-3 text-sm ${active ? "text-gold" : "text-white"}`}
                  onClick={closeMenus}
                >
                  {item.label}
                </Link>
              );
            })}
            {visitor ? (
              <div className="mt-4 rounded-xl border border-white/10 p-4">
                <p className="text-sm font-medium">{visitor.name}</p>
                <p className="mt-1 text-xs text-white/70">{visitor.email}</p>
                <p className="text-xs text-white/70">{visitor.phone}</p>
                <p className="mt-3 text-xs font-medium text-gold">Favorite properties</p>
                {visitor.favorites.length ? (
                  <ul className="mt-2 grid gap-2">
                    {visitor.favorites.map((property) => (
                      <li key={property.slug}>
                        <Link href={`/properties/${property.slug}`} className="text-sm text-white/90" onClick={closeMenus}>
                          {property.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-white/70">Properties you open, save or enquire about will appear here.</p>
                )}
                <form action={signOutVisitor} className="mt-3">
                  <input type="hidden" name="next" value={pathname} />
                  <button className="btn btn-outline w-full text-white" type="submit">
                    Sign out
                  </button>
                </form>
              </div>
            ) : null}
            <Link href="/contact" className="btn btn-gold header-enquire mt-4" onClick={closeMenus}>
              Enquire Now
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function DesktopNavItem({
  item,
  pathname,
  light,
  servicesOpen,
  servicesMenuRef,
  onToggleServices,
  onNavigate,
}: {
  item: PublicNavItem;
  pathname: string;
  light: boolean;
  servicesOpen: boolean;
  servicesMenuRef: RefObject<HTMLDivElement | null>;
  onToggleServices: () => void;
  onNavigate: () => void;
}) {
  const active = item.children?.length
    ? item.children.some((child) => isNavActive(pathname, child.href))
    : isNavActive(pathname, item.href);
  const tone = active
    ? light
      ? "text-gold-deep"
      : "text-gold"
    : light
      ? "text-ink hover:text-gold-deep"
      : "text-white hover:text-gold";

  if (item.children?.length) {
    return (
      <div className="relative" ref={servicesMenuRef}>
        <button
          type="button"
          className={`relative inline-flex items-center gap-1 py-2 text-[0.82rem] transition-colors xl:text-sm ${tone}`}
          aria-expanded={servicesOpen}
          aria-haspopup="menu"
          aria-controls="services-menu"
          onClick={onToggleServices}
        >
          {item.label}
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${servicesOpen ? "rotate-180" : ""}`} />
          <span
            className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-300 ${
              active ? "scale-x-100" : "scale-x-0"
            }`}
          />
        </button>
        {servicesOpen ? (
          <div
            id="services-menu"
            role="menu"
            aria-label="Services"
            className={`absolute left-0 top-[calc(100%+0.45rem)] z-50 min-w-[17.5rem] border py-1 shadow-lg ${
              light ? "border-line bg-white text-ink" : "border-white/10 bg-black text-white"
            }`}
          >
            {item.children.map((child) => {
              const childActive = isNavActive(pathname, child.href);
              return (
                <Link
                  key={child.href}
                  href={child.href}
                  role="menuitem"
                  className={`block whitespace-nowrap px-4 py-2.5 text-sm ${
                    childActive
                      ? light
                        ? "bg-soft text-gold-deep"
                        : "bg-white/10 text-gold"
                      : light
                        ? "hover:bg-soft"
                        : "hover:bg-white/10 hover:text-gold"
                  }`}
                  onClick={onNavigate}
                >
                  {child.label}
                </Link>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      className={`relative py-2 text-[0.82rem] transition-colors xl:text-sm ${tone}`}
      onClick={onNavigate}
    >
      {item.label}
      <span
        className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-300 ${
          active ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </Link>
  );
}
