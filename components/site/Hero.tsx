"use client";

import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, type MouseEvent } from "react";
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
  imageUrl,
  imageAlt = "Suburban home with a lawn and driveway",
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
  const reduce = useReducedMotion();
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

  function handlePointerMove(event: MouseEvent<HTMLElement>) {
    if (reduce) return;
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
      className="relative -mt-20 min-h-[72svh] overflow-hidden bg-black text-white lg:min-h-[88svh]"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
    >
      <motion.div
        className="absolute inset-[-10%] will-change-transform"
        style={
          reduce
            ? undefined
            : {
                x: imageX,
                y: scrollY,
                scale: scrollScale,
              }
        }
      >
        <motion.div className="absolute inset-0" style={reduce ? undefined : { y: imageY }}>
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            preload
            fetchPriority="high"
            className={`object-cover ${reduce ? "" : "hero-kenburns"}`}
            sizes="100vw"
          />
        </motion.div>
      </motion.div>

      <div className="hero-shade absolute inset-0" />
      {reduce ? null : (
        <>
          <motion.div
            className="hero-glow pointer-events-none absolute inset-0"
            style={{ background: glow }}
          />
          <div className="hero-light pointer-events-none absolute inset-0" />
        </>
      )}

      <div className="container-wide relative flex min-h-[72svh] flex-col justify-end pb-10 pt-24 lg:min-h-[88svh] lg:justify-center lg:pb-16 lg:pt-32">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28 }}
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
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 max-w-2xl lg:mt-6"
        >
          <p className="text-sm leading-6 text-white sm:text-base sm:leading-7 lg:text-lg">{intro}</p>
          <div className="mt-5 flex flex-wrap gap-3 lg:mt-8">
            <Link href="/properties" className="btn btn-gold">
              Buy Property
            </Link>
            <Link href="/sell" className="btn btn-ghost">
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
