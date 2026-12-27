"use client";

import Link from "next/link";
import { User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { signOutVisitor } from "@/app/actions/visitor-session";
import type { VisitorProfile } from "@/lib/visitor-profile";

export default function VisitorProfileMenu({
  visitor,
  nextPath,
}: {
  visitor: VisitorProfile;
  nextPath: string;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(false);

  function closeMenu() {
    pinnedRef.current = false;
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!(event.target instanceof Node)) return;
      if (!menuRef.current?.contains(event.target)) closeMenu();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      className="relative"
      ref={menuRef}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        if (!pinnedRef.current) setOpen(false);
      }}
    >
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-gold hover:text-gold"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Your details"
        onClick={() => {
          if (open && pinnedRef.current) {
            closeMenu();
            return;
          }
          pinnedRef.current = true;
          setOpen(true);
        }}
      >
        <User className="h-4 w-4" />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label="Your account"
          className="absolute right-0 top-[calc(100%+0.55rem)] z-50 w-[min(20.5rem,calc(100vw-1.5rem))] rounded-xl border border-line bg-white p-4 shadow-lg max-sm:fixed max-sm:left-3 max-sm:right-3 max-sm:top-[4.75rem] max-sm:w-auto"
          style={{ color: "#333333" }}
        >
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-gold-deep">Your details</p>
          <p className="mt-2 text-base font-medium" style={{ color: "#333333" }}>{visitor.name}</p>
          <p className="mt-1 text-sm text-muted">{visitor.email || "Email not added"}</p>
          <p className="text-sm text-muted">{visitor.phone}</p>
          <div className="mt-4 border-t border-line pt-3">
              <p className="text-sm font-medium" style={{ color: "#333333" }}>Favorite properties</p>
            {visitor.favorites.length ? (
              <ul className="mt-2 grid gap-2">
                {visitor.favorites.map((property) => (
                  <li key={property.slug}>
                    <Link
                      href={`/properties/${property.slug}`}
                      className="block rounded-lg border border-line px-3 py-2 hover:border-gold"
                      style={{ color: "#333333" }}
                      onClick={closeMenu}
                    >
                      <span className="block text-sm font-medium" style={{ color: "#333333" }}>{property.title}</span>
                      {property.location ? <span className="text-xs text-muted">{property.location}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm leading-6 text-muted">
                Properties you open, save or enquire about will appear here.
              </p>
            )}
          </div>
          <form action={signOutVisitor} className="mt-4">
            <input type="hidden" name="next" value={nextPath} />
            <button className="btn btn-outline w-full" type="submit">
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
