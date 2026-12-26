import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GeneralEnquiryForm } from "@/components/forms/EnquiryForms";
import EmptyState from "@/components/site/EmptyState";
import FeaturedShowcase from "@/components/site/FeaturedShowcase";
import PageHero from "@/components/site/PageHero";
import ProjectCard from "@/components/site/ProjectCard";
import { pageExtra } from "@/lib/pages";
import { notFound } from "next/navigation";
import { getFeaturedProperties, getLocations, getProjects, getSitePage, isDholeraEnabled } from "@/lib/queries";
import { formatListNumber } from "@/lib/format";
import { MEDIA } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  if (!(await isDholeraEnabled())) notFound();
  const page = await getSitePage("dholera");
  return pageMetadata({
    title: page.seo_title || page.title,
    description: page.seo_description || page.description || "",
    path: "/dholera",
    image: page.hero_image_url,
  });
}

export default async function DholeraPage() {
  if (!(await isDholeraEnabled())) notFound();
  const [page, featured, projects, locations] = await Promise.all([
    getSitePage("dholera"),
    getFeaturedProperties("dholera", 12),
    getProjects("dholera"),
    getLocations("dholera"),
  ]);

  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={page.title}
        description={page.description || undefined}
        image={page.hero_image_url || MEDIA.dholera}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || page.name }]}
      />

      <section className="grid lg:grid-cols-2">
        <div className="relative min-h-[380px] overflow-hidden bg-black">
          <Image src={MEDIA.dholera} alt="" fill className="object-cover" sizes="50vw" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgb(22_22_22_/_0.45)_100%)]" />
        </div>
        <div className="bg-black px-6 py-12 text-white md:px-12">
          <p className="eyebrow text-gold">{page.eyebrow || "Dholera"}</p>
          <h2 className="headline mt-3">{pageExtra(page, "intro_heading")}</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-silver">
            {page.body}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dholera/properties" className="btn btn-gold">
              Dholera properties
            </Link>
            <Link href="/dholera/projects" className="btn btn-ghost">
              Dholera projects
            </Link>
          </div>
          <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {locations
              .filter((location) => location.kind !== "state")
              .map((location, index) => (
                <div key={location.id} className="py-5">
                  <p className="text-sm text-gold">{formatListNumber(index)}</p>
                  <p className="mt-2 text-lg font-medium">{location.name}</p>
                  <p className="mt-2 text-sm leading-6 text-silver">{location.summary}</p>
                </div>
              ))}
          </div>
          <Link href="/dholera/properties" className="mt-6 inline-flex items-center gap-1 text-sm text-gold">
            Search Dholera inventory <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="section bg-black text-white">
        <div className="container-wide">
          <h2 className="headline">{pageExtra(page, "featured_heading")}</h2>
          <div className="mt-8">
            <FeaturedShowcase
              properties={featured}
              emptyTitle="No published Dholera listings yet"
              emptyDescription="Send a Dholera requirement and the team will respond with current options."
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-wide">
          <h2 className="headline">{pageExtra(page, "projects_heading")}</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {projects.length ? (
              projects.map((project) => <ProjectCard key={project.id} project={project} />)
            ) : (
              <div className="md:col-span-2">
                <EmptyState
                  title="No published Dholera projects yet"
                  description="Projects assigned to Dholera will appear here after publication."
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-black py-16 text-white">
        <div className="container-wide grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-gold">{pageExtra(page, "enquiry_eyebrow")}</p>
            <h2 className="headline mt-3">{pageExtra(page, "enquiry_heading")}</h2>
            <p className="mt-3 text-sm leading-7 text-silver">{pageExtra(page, "enquiry_text")}</p>
          </div>
          <div className="form-dark rounded-xl bg-black-raised p-6 [&_span]:text-silver">
            <GeneralEnquiryForm market="dholera" />
          </div>
        </div>
      </section>
    </>
  );
}
