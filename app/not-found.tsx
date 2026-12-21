import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="border-b border-white/10 bg-black text-white">
        <div className="container-wide flex items-center gap-3 py-3">
          <Link href="/" className="flex items-center gap-3" aria-label="Anupam Properties home">
            <Image
              src="/brand-logo-white.png"
              alt="Anupam Properties"
              width={96}
              height={64}
              className="h-14 w-auto shrink-0 object-contain"
            />
            <span className="brand-wordmark text-[0.8rem] leading-none min-[390px]:text-[0.95rem] sm:text-[1.2rem]">Anupam Properties</span>
          </Link>
        </div>
      </header>
      <main className="container-wide py-20">
        <p className="eyebrow">404</p>
        <h1 className="headline mt-3">Page not found</h1>
        <p className="mt-4 max-w-2xl text-muted">The page you requested is not available.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-gold">
            Back to home
          </Link>
          <Link href="/contact" className="btn btn-outline">
            Contact
          </Link>
        </div>
      </main>
    </div>
  );
}
