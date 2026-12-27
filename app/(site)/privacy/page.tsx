import PageHero from "@/components/site/PageHero";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy | Anupam Properties",
  description: "How Anupam Properties collects and uses enquiry, contact and website information.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="This page explains what information the website collects and how it is used."
        crumbs={[{ href: "/", label: "Home" }, { label: "Privacy Policy" }]}
      />
      <article className="container-wide max-w-3xl py-12 leading-8 text-muted">
        <p>Last updated: 27 December 2026.</p>
        <h2 className="mt-8 text-2xl font-medium text-ink">Information we collect</h2>
        <p className="mt-3">
          When you send an enquiry, seller request or contact form, we collect the details you submit, such as your name, phone number, email, message and the property or project you asked about. To view Buy Property and property pages, the website also asks for your name, email and phone number, and records the page where those details were submitted. The website also stores basic technical information needed to operate the site.
        </p>
        <h2 className="mt-8 text-2xl font-medium text-ink">How the information is used</h2>
        <p className="mt-3">
          Enquiry and listing-access details are used to respond to your request, arrange a call or visit, and keep a record of the conversation. We do not sell enquiry information.
        </p>
        <h2 className="mt-8 text-2xl font-medium text-ink">Sharing</h2>
        <p className="mt-3">
          Information may be processed by service providers that host the website, store photographs, or deliver email and messaging. It may also be shared when required by law.
        </p>
        <h2 className="mt-8 text-2xl font-medium text-ink">Retention</h2>
        <p className="mt-3">
          Enquiry records are kept for as long as needed to handle the request and meet ordinary business record requirements.
        </p>
        <h2 className="mt-8 text-2xl font-medium text-ink">Your choices</h2>
        <p className="mt-3">
          You can ask the office to update or delete enquiry details that are no longer required, subject to legal and record-keeping needs. Contact details are published on the Contact page.
        </p>
      </article>
    </>
  );
}
