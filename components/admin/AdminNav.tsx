"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/app/actions/auth";

const GROUPS = [
  {
    label: "Daily work",
    links: [
      { href: "/admin", label: "Dashboard", hint: "See what needs attention" },
      { href: "/admin/properties", label: "Properties", hint: "Add and update listings" },
      { href: "/admin/projects", label: "Projects", hint: "Manage project pages" },
      { href: "/admin/blogs", label: "Blogs", hint: "Write news and articles" },
      { href: "/admin/enquiries", label: "Enquiries", hint: "Call and follow up leads" },
    ],
  },
  {
    label: "Website setup",
    links: [
      { href: "/admin/pages", label: "Pages", hint: "Edit website page text" },
      { href: "/admin/locations", label: "Locations", hint: "Markets, cities and sectors" },
      { href: "/admin/categories", label: "Categories", hint: "Property and blog types" },
      { href: "/admin/settings", label: "Settings", hint: "Phone, office and branding" },
      { href: "/admin/account", label: "Account", hint: "Change the admin password" },
      { href: "/admin/tools", label: "Tools", hint: "Cleanup and extra controls" },
    ],
  },
];

export default function AdminNav({
  newEnquiries,
  showTools,
}: {
  newEnquiries: number;
  showTools: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <aside className="bg-black text-white lg:sticky lg:top-0 lg:h-dvh">
      <div className="flex items-center justify-between px-4 py-4 lg:block lg:px-5 lg:py-6">
        <div>
          <p className="text-lg font-semibold">Anupam Properties Admin</p>
          <p className="mt-1 text-xs text-silver">Manage the website from here</p>
        </div>
        <button
          type="button"
          className="border border-white/20 px-3 py-2 text-sm lg:hidden"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <div className={`${open ? "block" : "hidden"} px-4 pb-5 lg:block lg:px-5`}>
        <nav className="flex flex-col gap-5">
          {GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-xs font-semibold text-gold">{group.label}</p>
              <div className="flex flex-col gap-1">
                {group.links
                  .filter((link) => showTools || link.href !== "/admin/tools")
                  .map((link) => {
                  const active =
                    link.href === "/admin" ? pathname === "/admin" : pathname === link.href || pathname.startsWith(`${link.href}/`);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={`px-3 py-2 ${active ? "bg-gold text-black" : "hover:bg-[#1c1c1c]"}`}
                    >
                      <span className="flex items-center justify-between text-sm">
                        <span>{link.label}</span>
                        {link.href === "/admin/enquiries" && newEnquiries ? (
                          <span className={`px-1.5 text-xs ${active ? "bg-black text-gold" : "bg-gold text-black"}`}>
                            {newEnquiries}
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
        </nav>
        <form action={logoutAction} className="mt-6">
          <button className="btn btn-outline w-full border-gold text-white" type="submit">
            Sign out
          </button>
        </form>
        <Link href="/" className="mt-4 block text-sm text-silver hover:text-gold">
          View website
        </Link>
      </div>
    </aside>
  );
}
