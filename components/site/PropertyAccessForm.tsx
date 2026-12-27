"use client";

import { useActionState } from "react";
import { submitVisitorLead, type VisitorLeadState } from "@/app/actions/visitor-leads";

const initial: VisitorLeadState = { ok: false, message: "" };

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
  const heading = propertyTitle ? "View this property" : "View property listings";
  const intro = propertyTitle
    ? `Share your name, email and phone number to open ${propertyTitle}. The Greater Noida team can then help if you have a question.`
    : "Share your name, email and phone number to open Buy Property and the listing pages. The Greater Noida team can then help if you have a question.";

  return (
    <div className="px-4 py-8 pb-24 md:px-0 md:py-12 md:pb-12">
      <div className="mx-auto max-w-lg rounded-xl border border-line bg-card p-6 shadow-none md:p-8">
        <p className="text-sm font-medium text-gold-deep">Anupam Properties</p>
        <h2 className="mt-2 text-2xl font-medium text-ink">{heading}</h2>
        <p className="mt-3 text-sm leading-7 text-muted">{intro}</p>
        <form action={action} className="mt-6 grid gap-4" noValidate>
          <input type="hidden" name="sourcePath" value={sourcePath} />
          <input type="hidden" name="sourceLabel" value={sourceLabel} />
          {propertySlug ? <input type="hidden" name="propertySlug" value={propertySlug} /> : null}
          {propertyTitle ? <input type="hidden" name="propertyTitle" value={propertyTitle} /> : null}
          <input className="hidden" tabIndex={-1} autoComplete="off" name="website" />
          <label>
            <span className="mb-1 block text-sm font-medium">Name</span>
            <input className="field" name="name" autoComplete="name" required minLength={2} maxLength={80} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Email</span>
            <input className="field" type="email" name="email" autoComplete="email" required maxLength={120} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Phone number</span>
            <input
              className="field"
              name="phone"
              autoComplete="tel"
              inputMode="tel"
              required
              placeholder="10-digit mobile number"
            />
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
