import SeoLanding from "@/components/site/SeoLanding";
import { MEDIA } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import type { PropertySearchParams } from "@/lib/types";

export const metadata = pageMetadata({
  title: "YEIDA Plots for Sale | Residential Plots in YEIDA | Anupam Properties",
  description:
    "Search YEIDA plots with Anupam Properties. Review published residential plots, sector details and enquiry options from the Greater Noida office.",
  path: "/yeida-plots",
  image: MEDIA.residentialPlots,
});

export default function YeidaPlotsPage({
  searchParams,
}: {
  searchParams: Promise<PropertySearchParams>;
}) {
  return (
    <SeoLanding
      eyebrow="YEIDA plots"
      title="YEIDA plots for sale and buyer guidance"
      description="Review published YEIDA residential plots, then call, WhatsApp or send an enquiry to the Greater Noida team."
      image={MEDIA.yeida}
      path="/yeida-plots"
      crumbs={[
        { href: "/", label: "Home" },
        { label: "YEIDA plots" },
      ]}
      intro={[
        "Anupam Properties helps buyers compare YEIDA plots along the Yamuna Expressway, including published residential plot listings and sector locations stored on this website.",
        "Plot conversations usually cover location, area, price or price-on-request status, photographs and the documents that apply to that listing. Availability is confirmed by the team before a visit.",
      ]}
      points={[
        {
          title: "YEIDA residential plots",
          text: "Use the listings below to open a published residential plot, check the assigned sector or location, and enquire with the same details.",
        },
        {
          title: "Sector and corridor context",
          text: "YEIDA sectors sit in the same broader market as Greater Noida, Yamuna Expressway and the Jewar Airport region. Each plot should still be reviewed on its own records.",
        },
        {
          title: "Greater Noida office support",
          text: "The Greater Noida office can discuss a YEIDA plot, arrange a callback and confirm whether a site visit can be planned.",
        },
      ]}
      faqs={[
        {
          question: "Where can I see YEIDA plots listed by Anupam Properties?",
          answer:
            "Published YEIDA residential plots appear on this page and on the YEIDA residential plots listing. If a plot is not published, send a requirement and the team will confirm current options.",
        },
        {
          question: "Do YEIDA plot prices always appear online?",
          answer:
            "A listing shows the price when it has been supplied. If the price is not published, the listing is marked price on request.",
        },
        {
          question: "Can I visit a YEIDA plot before deciding?",
          answer:
            "Yes. Share the listing or sector and your preferred time. The team will confirm whether a visit can be arranged.",
        },
      ]}
      searchParams={searchParams}
      lockMarket="yeida"
      listingParams={{ market: "yeida", category: "residential-plots" }}
      action="/yeida-plots"
      ctaHref="/yeida/residential-plots"
      ctaLabel="Open YEIDA residential plots"
    />
  );
}
