import Link from "next/link";
import {
  DIRECTOR_NAME,
  ESTABLISHED_YEAR,
  YAMUNA_EXPRESSWAY_SINCE,
} from "@/lib/company";
import AnimatedStats from "@/components/site/AnimatedStats";
import Reveal from "@/components/site/Reveal";
import { pageExtra } from "@/lib/pages";
import { getSitePage } from "@/lib/queries";

export default async function AboutCareer() {
  const page = await getSitePage("about");
  const heading =
    pageExtra(page, "homepage_heading") || "The Greater Noida team behind YEIDA.";
  const text =
    pageExtra(page, "homepage_text") ||
    `Director ${DIRECTOR_NAME} leads Anupam Properties. The firm has worked in real estate since ${ESTABLISHED_YEAR} and along Yamuna Expressway since ${YAMUNA_EXPRESSWAY_SINCE}.`;

  return (
    <section className="section">
      <div className="container-wide">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <Reveal>
            <p className="eyebrow">{page.eyebrow || "About Anupam Properties"}</p>
            <h2 className="headline mt-3 max-w-xl">{heading}</h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base sm:leading-8">{text}</p>
            <Link href="/about" className="btn btn-gold enquire-shine mt-6">
              Read more
            </Link>
          </Reveal>
          <Reveal delay={0.08}>
            <AnimatedStats interactive />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
