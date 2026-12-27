"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { logoutAction } from "@/app/actions/auth";

const GROUPS = [
  {
    label: "Everyday work",
    links: [
      { href: "/admin", label: "Home", hint: "Start here. See new messages and drafts." },
      { href: "/admin/properties", label: "Property listings", hint: "Add, edit, show or hide properties." },
      { href: "/admin/projects", label: "Projects", hint: "Add project pages and project photos." },
      { href: "/admin/gallery", label: "Gallery photos", hint: "Upload office and site photographs." },
      { href: "/admin/site-maps", label: "Site maps", hint: "Add headings, map photos, Google Maps and buttons." },
      { href: "/admin/hero", label: "Homepage photo", hint: "Change, crop or remove the homepage picture." },
      { href: "/admin/blogs", label: "Articles", hint: "Write news and buyer guides." },
      { href: "/admin/enquiries", label: "Messages", hint: "Call or WhatsApp people who enquired." },
      { href: "/admin/leads", label: "Leads", hint: "People who shared details to view listings." },
    ],
  },
  {
    label: "Website setup",
    links: [
      { href: "/admin/pages", label: "Page text", hint: "Change headings and wording on the website." },
      { href: "/admin/locations", label: "Areas and sectors", hint: "Add cities, sectors and localities." },
      { href: "/admin/categories", label: "Property types", hint: "Residential plots, flats, and article types." },
      { href: "/admin/settings", label: "Phone and office", hint: "Update numbers, address, maps and logo." },
      { href: "/admin/account", label: "Password", hint: "Change the admin login password." },
      { href: "/admin/tools", label: "Remove sample content", hint: "Delete leftover sample records." },
    ],
  },
];

export default function AdminNav({
  newEnquiries,
  newLeads,
  showTools,
}: {
  newEnquiries: number;
  newLeads: number;
  showTools: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    function onChange() {
      if (media.matches) setOpen(false);
    }
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <aside className="sticky top-0 z-30 bg-black text-white lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden">
      <div className="flex items-center justify-between gap-3 bg-black px-4 py-3 lg:block lg:shrink-0 lg:px-5 lg:py-6">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">Anupam Properties Admin</p>
          <p className="mt-1 text-xs text-silver">Choose a menu item on the left</p>
        </div>
        <button
          type="button"
          className="shrink-0 border border-white/20 px-3 py-2 text-sm lg:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <div
        id={menuId}
        className={`${open ? "flex" : "hidden"} fixed inset-0 z-40 lg:static lg:flex lg:min-h-0 lg:flex-1 lg:flex-col`}
      >
        <button
          type="button"
          className="absolute inset-0 bg-black/55 lg:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
        <div className="relative z-10 flex h-dvh w-[min(20.5rem,88vw)] flex-col bg-black lg:h-auto lg:min-h-0 lg:w-auto lg:flex-1">
          <div className="flex items-center justify-between px-4 py-3 lg:hidden">
            <p className="text-sm font-semibold text-gold">Menu</p>
            <button
              type="button"
              className="border border-white/20 px-3 py-2 text-sm"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>
          <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 lg:px-5">
            <div className="flex flex-col gap-5">
              {GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="mb-2 px-3 text-xs font-semibold text-gold">{group.label}</p>
                  <div className="flex flex-col gap-1">
                    {group.links
                      .filter((link) => showTools || link.href !== "/admin/tools")
                      .map((link) => {
                        const active =
                          link.href === "/admin"
                            ? pathname === "/admin"
                            : pathname === link.href || pathname.startsWith(`${link.href}/`);
                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className={`px-3 py-2 ${active ? "bg-gold text-black" : "hover:bg-black-raised"}`}
                          >
                            <span className="flex items-center justify-between text-sm">
                              <span>{link.label}</span>
                              {link.href === "/admin/enquiries" && newEnquiries ? (
                                <span className={`px-1.5 text-xs ${active ? "bg-black text-gold" : "bg-gold text-black"}`}>
                                  {newEnquiries}
                                </span>
                              ) : null}
                              {link.href === "/admin/leads" && newLeads ? (
                                <span className={`px-1.5 text-xs ${active ? "bg-black text-gold" : "bg-gold text-black"}`}>
                                  {newLeads}
                                </span>
                              ) : null}
                            </span>
                            <span className={`mt-0.5 block text-[11px] ${active ? "text-black/70" : "text-silver"}`}>
                              {link.hint}
                            </span>
                          </Link>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          </nav>
          <div className="shrink-0 border-t border-white/10 px-4 py-4 lg:px-5">
            <form action={logoutAction}>
              <button className="btn btn-outline w-full border-gold text-white" type="submit">
                Sign out
              </button>
            </form>
            <Link href="/" className="mt-3 block text-sm text-silver hover:text-gold">
              View website
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
