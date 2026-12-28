"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useActionState } from "react";
import {
  submitGeneralEnquiry,
  submitPropertyEnquiry,
  submitSellerEnquiry,
  type ActionState,
} from "@/app/actions/enquiries";
import SellerPhotoUploader from "@/components/forms/SellerPhotoUploader";

const initial: ActionState = { ok: false, message: "" };

function Status({ state }: { state: ActionState }) {
  const params = useSearchParams();
  const message = params.get("message") || state.message;
  const ok = params.get("enquiry") ? params.get("enquiry") === "success" : state.ok;
  if (!message) return null;
  return (
    <p className={`text-sm ${ok ? "text-green-800" : "text-red-700"}`} role="status">
      {message}
    </p>
  );
}

function NextField() {
  const pathname = usePathname();
  return <input type="hidden" name="next" value={pathname} />;
}

export function PropertyEnquiryForm({ propertyId }: { propertyId: string }) {
  return (
    <Suspense fallback={<p>Loading form...</p>}>
      <PropertyEnquiryFormInner propertyId={propertyId} />
    </Suspense>
  );
}

function PropertyEnquiryFormInner({ propertyId }: { propertyId: string }) {
  const [state, action, pending] = useActionState(submitPropertyEnquiry, initial);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="propertyId" value={propertyId} />
      <NextField />
      <input className="hidden" tabIndex={-1} autoComplete="off" name="website" />
      <label>
        <span className="mb-1 block text-sm font-medium">Name</span>
        <input className="field" name="name" required />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Phone number</span>
        <input className="field" name="phone" required />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Email</span>
        <input className="field" type="email" name="email" />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Budget</span>
        <input className="field" name="budget" />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Message</span>
        <textarea className="field min-h-28" name="message" />
      </label>
      <button className="btn btn-gold w-full" disabled={pending} type="submit">
        {pending ? "Sending..." : "Send enquiry"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function GeneralEnquiryForm({ market }: { market?: string }) {
  return (
    <Suspense fallback={<p>Loading form...</p>}>
      <GeneralEnquiryFormInner market={market} />
    </Suspense>
  );
}

function GeneralEnquiryFormInner({ market }: { market?: string }) {
  const [state, action, pending] = useActionState(submitGeneralEnquiry, initial);
  return (
    <form action={action} className="grid gap-3">
      <input className="hidden" tabIndex={-1} autoComplete="off" name="website" />
      <NextField />
      {market ? <input type="hidden" name="market" value={market} /> : null}
      <label>
        <span className="mb-1 block text-sm font-medium">Name</span>
        <input className="field" name="name" required />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Phone number</span>
        <input className="field" name="phone" required />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Email</span>
        <input className="field" type="email" name="email" />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Subject</span>
        <input className="field" name="subject" />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Message</span>
        <textarea className="field min-h-28" name="message" required />
      </label>
      <button className="btn btn-gold w-full sm:w-auto" disabled={pending} type="submit">
        {pending ? "Sending..." : "Send message"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function SellerEnquiryForm() {
  return (
    <Suspense fallback={<p>Loading form...</p>}>
      <SellerEnquiryFormInner />
    </Suspense>
  );
}

function SellerEnquiryFormInner() {
  const [state, action, pending] = useActionState(submitSellerEnquiry, initial);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <input className="hidden" tabIndex={-1} autoComplete="off" name="website" />
      <NextField />
      <label>
        <span className="mb-1 block text-sm font-medium">Full name</span>
        <input className="field" name="name" required />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Mobile number</span>
        <input className="field" name="phone" required />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Email (optional)</span>
        <input className="field" type="email" name="email" />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Property type</span>
        <select className="field" name="propertyType" required defaultValue="">
          <option value="" disabled>
            Select type
          </option>
          <option>Residential plot</option>
          <option>Commercial plot</option>
          <option>Flat / apartment</option>
          <option>Industrial plot</option>
          <option>Agricultural land</option>
        </select>
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Location / sector</span>
        <input className="field" name="location" required />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Property area</span>
        <input className="field" name="area" />
      </label>
      <label className="md:col-span-2">
        <span className="mb-1 block text-sm font-medium">Expected selling price</span>
        <input className="field" name="expectedPrice" />
      </label>
      <label className="md:col-span-2">
        <span className="mb-1 block text-sm font-medium">Additional description</span>
        <textarea className="field min-h-28" name="description" />
      </label>
      <div className="md:col-span-2">
        <span className="mb-1 block text-sm font-medium">Photographs (optional)</span>
        <SellerPhotoUploader />
      </div>
      <div className="md:col-span-2">
        <button className="btn btn-gold w-full sm:w-auto" disabled={pending} type="submit">
          {pending ? "Submitting..." : "Submit property details"}
        </button>
        <div className="mt-3">
          <Status state={state} />
        </div>
      </div>
    </form>
  );
}
