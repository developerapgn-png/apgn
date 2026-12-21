import PageHero from "@/components/site/PageHero";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms and Conditions | Anupam Properties",
  description: "Terms for using the Anupam Properties website, listings and enquiry forms.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms and Conditions"
        description="These terms apply when you use this website or send an enquiry."
        crumbs={[{ href: "/", label: "Home" }, { label: "Terms and Conditions" }]}
      />
      <article className="container-wide max-w-3xl py-12 leading-8 text-muted">
        <p>Last updated: 21 December 2026.</p>
        <h2 className="mt-8 text-2xl font-medium text-ink">Website information</h2>
        <p className="mt-3">
          Listing text, photographs, prices and availability are published for general information. Details can change. Confirm the current position with Anupam Properties before making a decision, payment or site visit.
        </p>
        <h2 className="mt-8 text-2xl font-medium text-ink">No automatic booking</h2>
        <p className="mt-3">
          Sending an enquiry, calling or messaging the team does not reserve a property or create a sale agreement. Any transaction depends on separate confirmation and the documents that apply to that property.
        </p>
        <h2 className="mt-8 text-2xl font-medium text-ink">Your submissions</h2>
        <p className="mt-3">
          Please submit accurate contact details and only information you are allowed to share. Seller photographs and descriptions may be reviewed before publication.
        </p>
        <h2 className="mt-8 text-2xl font-medium text-ink">Third-party services</h2>
        <p className="mt-3">
          Maps, messaging, loan conversations and external links are provided by third parties. Their own terms apply when you use those services.
        </p>
        <h2 className="mt-8 text-2xl font-medium text-ink">Acceptable use</h2>
        <p className="mt-3">
          Do not misuse the website, attempt to access the admin area without authorisation, or submit false or harmful enquiries.
        </p>
        <h2 className="mt-8 text-2xl font-medium text-ink">Contact</h2>
        <p className="mt-3">
          Questions about these terms can be sent through the Contact page or the published office phone numbers.
        </p>
      </article>
    </>
  );
}
