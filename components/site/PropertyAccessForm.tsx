"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { submitVisitorLead, type VisitorLeadState } from "@/app/actions/visitor-leads";
import IndiaFlag from "@/components/site/IndiaFlag";
import { normalizeIndianMobile } from "@/lib/indian-mobile";

const initial: VisitorLeadState = { ok: false, message: "" };
const OPEN_DELAY_MS = 2500;

export default function PropertyAccessForm({
  sourcePath,
  sourceLabel,
  propertySlug,
  propertyTitle,
}: {
  sourcePath: string;
  sourceLabel: string;
  propertySlug?: string;
  propertyTitle?: string;
}) {
  const [state, action, pending] = useActionState(submitVisitorLead, initial);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const heading = propertyTitle ? "View this property" : "View property listings";
  const intro = propertyTitle
    ? `Share your name, email and phone number to open ${propertyTitle}. The Greater Noida team can then help if you have a question.`
    : "Share your name, email and phone number to open Buy Property and the listing pages. The Greater Noida team can then help if you have a question.";

  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(true), OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    nameRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const syncAutofill = () => {
      const raw = phoneRef.current?.value || "";
      const next = normalizeIndianMobile(raw);
      if (next !== phone) setPhone(next);
    };
    const timer = window.setInterval(syncAutofill, 350);
    return () => window.clearInterval(timer);
  }, [open, phone]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[35] flex items-end justify-center p-3 pb-[4.75rem] sm:items-center sm:p-6 xl:pb-6">
      <div className="absolute inset-0 bg-[#1f1f1f]/45" aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${nameId}-heading`}
        className="relative z-10 max-h-[min(88svh,44rem)] w-full max-w-lg overflow-y-auto rounded-xl border border-line bg-card p-5 shadow-lg sm:p-6 md:p-8"
      >
        <p className="text-sm font-medium text-gold-deep">Anupam Properties</p>
        <h2 id={`${nameId}-heading`} className="mt-2 text-2xl font-medium text-ink">
          {heading}
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted">{intro}</p>
        <form action={action} className="mt-6 grid gap-4" noValidate>
          <input type="hidden" name="sourcePath" value={sourcePath} />
          <input type="hidden" name="sourceLabel" value={sourceLabel} />
          {propertySlug ? <input type="hidden" name="propertySlug" value={propertySlug} /> : null}
          {propertyTitle ? <input type="hidden" name="propertyTitle" value={propertyTitle} /> : null}
          <input className="hidden" tabIndex={-1} autoComplete="off" name="website" />
          <label htmlFor={nameId}>
            <span className="mb-1 block text-sm font-medium">Name</span>
            <input
              ref={nameRef}
              id={nameId}
              className="field"
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
            />
          </label>
          <label htmlFor={emailId}>
            <span className="mb-1 block text-sm font-medium">Email</span>
            <input
              id={emailId}
              className="field"
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={120}
            />
          </label>
          <label htmlFor={phoneId}>
            <span className="mb-1 block text-sm font-medium">Phone number</span>
            <span className="flex items-end gap-3 border-b border-line focus-within:border-gold">
              <span className="mb-[0.7rem] inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-ink">
                <IndiaFlag />
                +91
              </span>
              <input
                ref={phoneRef}
                id={phoneId}
                className="field border-b-0"
                name="phone"
                autoComplete="tel"
                inputMode="numeric"
                required
                maxLength={18}
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(event) => setPhone(normalizeIndianMobile(event.target.value))}
                onInput={(event) => setPhone(normalizeIndianMobile(event.currentTarget.value))}
                onBlur={(event) => setPhone(normalizeIndianMobile(event.currentTarget.value))}
              />
            </span>
          </label>
          {state.message ? (
            <p className={`text-sm ${state.ok ? "text-green-800" : "text-red-700"}`} role="status">
              {state.message}
            </p>
          ) : null}
          <button className="btn btn-gold w-full" disabled={pending} type="submit">
            {pending ? "Saving..." : "Continue"}
          </button>
        </form>
        <p className="mt-4 text-xs leading-6 text-muted">
          These details are saved so the team can contact you. Read the{" "}
          <a href="/privacy" className="text-gold-deep">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </div>
  );
}
