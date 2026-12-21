import SeoLanding from "@/components/site/SeoLanding";
import { MEDIA } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import type { PropertySearchParams } from "@/lib/types";

export const metadata = pageMetadata({
  title: "Greater Noida Property Dealer | Greater Noida Real Estate | Anupam Properties",
  description:
    "Anupam Properties is a Greater Noida property dealer for homes, plots and Yamuna Expressway real estate. Search listings or contact the Alpha-1 office.",
  path: "/greater-noida-property",
  image: MEDIA.hero,
});

export default function GreaterNoidaPropertyPage({
  searchParams,
}: {
  searchParams: Promise<PropertySearchParams>;
}) {
  return (
    <SeoLanding
      eyebrow="Greater Noida property"
      title="Greater Noida property dealer and real estate support"
      description="Search published Greater Noida listings and speak with Anupam Properties about buying or selling in Greater Noida, YEIDA and the Yamuna Expressway."
      image={MEDIA.hero}
      path="/greater-noida-property"
      crumbs={[
        { href: "/", label: "Home" },
        { label: "Greater Noida property" },
      ]}
      intro={[
        "Anupam Properties is a Greater Noida real estate firm established in 2005. The Greater Noida office is at 3rd Floor, 305, Harsha Mall, Alpha-1 Commercial Belt, Near Alpha-1 Metro Station.",
        "Buyers usually compare Greater Noida property with YEIDA plots and Yamuna Expressway locations because these markets sit in the same corridor. Each listing should be reviewed on the details stored for that property.",
      ]}
      points={[
        {
          title: "Greater Noida property listings",
          text: "Open a published Greater Noida listing to review photographs, location, price or price-on-request status, then call, WhatsApp or send an enquiry.",
        },
        {
          title: "Buying and selling support",
          text: "The team helps with property search, seller submissions, site-visit requests and home-loan documentation guidance. Loan approval remains with the lender.",
        },
        {
          title: "YEIDA and Yamuna Expressway links",
          text: "If you are comparing Greater Noida with YEIDA plots, use the YEIDA pages to review sector listings before you enquire.",
        },
      ]}
      faqs={[
        {
          question: "Is Anupam Properties a Greater Noida property dealer?",
          answer:
            "Yes. Anupam Properties works from Greater Noida and helps buyers and sellers with Greater Noida property and nearby YEIDA and Yamuna Expressway listings.",
        },
        {
          question: "Where is the Greater Noida office?",
          answer:
            "The published office address is 3rd Floor, 305, Harsha Mall, Alpha-1 Commercial Belt, Near Alpha-1 Metro Station, Greater Noida, Uttar Pradesh – 201308.",
        },
        {
          question: "Can I search Greater Noida real estate listings online?",
          answer:
            "Yes. Use this page or Buy Property to filter published listings, then enquire on the property you want to discuss.",
        },
      ]}
      searchParams={searchParams}
      lockMarket="yeida"
      listingParams={{ location: "greater-noida" }}
      action="/greater-noida-property"
      ctaHref="/yeida/greater-noida"
      ctaLabel="Open Greater Noida location page"
    />
  );
}
