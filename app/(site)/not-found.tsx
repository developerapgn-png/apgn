import Link from "next/link";

export default function SiteNotFound() {
  return (
    <div className="container-wide py-20">
      <p className="eyebrow">404</p>
      <h1 className="headline mt-3">Page not found</h1>
      <p className="mt-4 max-w-2xl text-muted">
        The page you requested is not available. Use the links below to continue browsing YEIDA
        property.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-gold">
          Back to home
        </Link>
        <Link href="/properties" className="btn btn-outline">
          Buy Property
        </Link>
        <Link href="/contact" className="btn btn-outline">
          Contact
        </Link>
      </div>
    </div>
  );
}
