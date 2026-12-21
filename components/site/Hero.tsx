"use client";

import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import TypewriterWord from "@/components/site/TypewriterWord";

function splitPropertyHeadline(headline: string) {
  const match = headline.match(/^(.*?\b)property(\b.*)$/i);
  if (!match) return null;
  return { before: match[1], after: match[2] };
}

export default function Hero({
  year,
  headline,
  intro,
  phone,
  whatsappHref,
  propertyTypes,
}: {
  year: number;
  headline: string;
  intro: string;
  phone: string;
  whatsappHref: string;
  propertyTypes: string[];
}) {
  const reduce = useReducedMotion();
  const split = splitPropertyHeadline(headline);
  const showTypewriter = Boolean(split && propertyTypes.length > 0);

  return (
    <section className="relative -mt-20 overflow-hidden bg-white text-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(196,163,90,0.16),transparent_42%),radial-gradient(circle_at_85%_20%,rgba(196,163,90,0.12),transparent_36%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

      <div className="container-wide relative grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2 pb-8 pt-24 sm:gap-x-3 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-x-12 lg:pb-12 lg:pt-28">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="hero-copy min-w-0"
        >
          <p className="text-sm font-medium text-gold-deep">Trusted since {year}</p>
          <h1 className="hero-heading mt-3 max-w-3xl font-medium text-ink lg:mt-5" aria-label={headline}>
            {showTypewriter && split ? (
              <span aria-hidden="true">
                <span className="hero-heading-before">{split.before.trim()}</span>
                <TypewriterWord words={propertyTypes} className="hero-typeword" />
                <span className="hero-heading-after hero-heading-after-desktop">{split.after.trim()}</span>
              </span>
            ) : (
              headline
            )}
          </h1>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="hero-visual relative w-[8.55rem] shrink-0 self-end sm:w-[11.55rem] lg:row-span-2 lg:mx-auto lg:w-full lg:self-center"
        >
          <Image
            src="/ownership-journey.gif"
            alt=""
            width={382}
            height={339}
            unoptimized
            className="h-auto w-full object-contain lg:mx-auto lg:max-w-[28rem]"
          />
        </motion.div>

        {showTypewriter && split ? (
          <p className="hero-heading-after hero-heading-after-mobile col-span-2 mt-1 font-medium text-ink lg:hidden" aria-hidden="true">
            {split.after.trim()}
          </p>
        ) : null}

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="col-span-2 mt-4 lg:col-span-1 lg:mt-5"
        >
          <p className="max-w-2xl text-sm leading-6 text-muted sm:text-base sm:leading-7 lg:text-lg">{intro}</p>
          <div className="mt-5 flex flex-wrap gap-3 lg:mt-8">
            <Link href="/properties" className="btn btn-gold">
              Buy Property
            </Link>
            <Link href="/sell" className="btn btn-outline text-ink">
              Sell Property
            </Link>
            <div className="hidden lg:contents">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp
              </a>
              <a href={`tel:${phone.replace(/\s+/g, "")}`} className="btn btn-call">
                <Phone className="h-4 w-4" />
                Call now
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
