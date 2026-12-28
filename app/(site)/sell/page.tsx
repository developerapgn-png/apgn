import { SellerEnquiryForm } from "@/components/forms/EnquiryForms";
import PageHero from "@/components/site/PageHero";
import { MEDIA } from "@/lib/media";
import { pageExtra, publicPageText } from "@/lib/pages";
import { getSitePage, isDholeraEnabled } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const [page, dholeraEnabled] = await Promise.all([getSitePage("sell"), isDholeraEnabled()]);
  return pageMetadata({
    title: publicPageText("sell", page.seo_title || page.title, "seo_title", dholeraEnabled),
    description: publicPageText("sell", page.seo_description || page.description, "seo_description", dholeraEnabled),
    path: "/sell",
    image: page.hero_image_url,
  });
}

export default async function SellPage() {
  const page = await getSitePage("sell");
  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={page.title}
        description={page.description || undefined}
        image={page.hero_image_url || MEDIA.sell}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || page.name }]}
      />
      <div className="container-wide grid gap-8 py-8 sm:gap-10 sm:py-12 lg:grid-cols-[0.8fr_1.2fr] lg:py-16">
        <div>
          <p className="eyebrow">{pageExtra(page, "body_eyebrow")}</p>
          <h2 className="headline mt-3">{pageExtra(page, "body_heading")}</h2>
          <p className="mt-4 text-sm leading-7 text-muted">{page.body}</p>
        </div>
        <div className="rounded-xl bg-card p-5 sm:p-6 md:p-8">
          <SellerEnquiryForm />
        </div>
      </div>
    </>
  );
}
