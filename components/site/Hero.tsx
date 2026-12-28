"use client";

import Image from "next/image";
import Link from "next/link";
import { PhoneAppIcon, WhatsAppAppIcon } from "@/components/site/BrandIcons";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, type MouseEvent } from "react";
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
  imageUrl,
  imageAlt = "Anupam Properties home in the Greater Noida and YEIDA market",
}: {
  year: number;
  headline: string;
  intro: string;
  phone: string;
  whatsappHref: string;
  propertyTypes: string[];
  imageUrl: string;
  imageAlt?: string;
}) {
  const split = splitPropertyHeadline(headline);
  const showTypewriter = Boolean(split && propertyTypes.length > 0);
  const sectionRef = useRef<HTMLElement>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 50, damping: 18, mass: 0.4 });
  const smoothY = useSpring(pointerY, { stiffness: 50, damping: 18, mass: 0.4 });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const scrollY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scrollScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.2]);
  const imageX = useTransform(smoothX, [-1, 1], [-28, 28]);
  const imageY = useTransform(smoothY, [-1, 1], [-18, 18]);
  const glowX = useTransform(smoothX, [-1, 1], ["38%", "62%"]);
  const glowY = useTransform(smoothY, [-1, 1], ["28%", "52%"]);
  const glow = useMotionTemplate`radial-gradient(circle at ${glowX} ${glowY}, rgba(216,184,106,0.14), transparent 34%)`;

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function handlePointerMove(event: MouseEvent<HTMLElement>) {
    if (prefersReducedMotion()) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    const y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
    pointerX.set(x);
    pointerY.set(y);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <section
      ref={sectionRef}
      className="relative -mt-20 min-h-[68svh] overflow-hidden bg-black text-white sm:min-h-[72svh] xl:min-h-[88svh]"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
    >
      <motion.div
        className="absolute inset-[-10%] will-change-transform"
        style={{
          x: imageX,
          y: scrollY,
          scale: scrollScale,
        }}
      >
        <motion.div className="absolute inset-0" style={{ y: imageY }}>
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            preload
            fetchPriority="high"
            className="hero-kenburns object-cover"
            sizes="100vw"
          />
        </motion.div>
      </motion.div>

      <div className="hero-shade absolute inset-0" />
      <motion.div
        className="hero-glow pointer-events-none absolute inset-0"
        style={{ background: glow }}
      />
      <div className="hero-light pointer-events-none absolute inset-0" />

      <div className="container-wide relative flex min-h-[68svh] flex-col justify-end pb-10 pt-24 sm:min-h-[72svh] xl:min-h-[88svh] xl:justify-center xl:pb-16 xl:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="hero-copy max-w-3xl"
        >
          <p className="text-sm font-medium text-gold">Trusted since {year}</p>
          <h1 className="hero-heading mt-3 font-medium text-white lg:mt-5" aria-label={headline}>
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
          {showTypewriter && split ? (
            <p className="hero-heading-after hero-heading-after-mobile mt-1 font-medium text-white lg:hidden" aria-hidden="true">
              {split.after.trim()}
            </p>
          ) : null}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 max-w-2xl lg:mt-6"
        >
          <p className="text-sm leading-6 text-white sm:text-base sm:leading-7 lg:text-lg">{intro}</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap xl:mt-8">
            <Link href="/properties" className="btn btn-gold w-full sm:w-auto">
              Buy Property
            </Link>
            <Link href="/sell" className="btn btn-ghost w-full sm:w-auto">
              Sell Property
            </Link>
            <div className="hidden xl:contents">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                <WhatsAppAppIcon size={22} />
                WhatsApp
              </a>
              <a href={`tel:${phone.replace(/\s+/g, "")}`} className="btn btn-call">
                <PhoneAppIcon size={22} />
                Call now
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
