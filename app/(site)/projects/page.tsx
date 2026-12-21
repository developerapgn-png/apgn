import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import EmptyState from "@/components/site/EmptyState";
import PageHero from "@/components/site/PageHero";
import { optimizedImageUrl } from "@/lib/image-url";
import { MEDIA } from "@/lib/media";
import { publicPageText } from "@/lib/pages";
import { getProjects, getSitePage, isDholeraEnabled } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const [page, dholeraEnabled] = await Promise.all([getSitePage("projects"), isDholeraEnabled()]);
  return pageMetadata({
    title: publicPageText("projects", page.seo_title || page.title, "seo_title", dholeraEnabled),
    description: publicPageText(
      "projects",
      page.seo_description || page.description,
      "seo_description",
      dholeraEnabled,
    ),
    path: "/projects",
    image: page.hero_image_url,
  });
}

export default function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ market?: string }>;
}) {
  return (
    <Suspense fallback={<div className="container-wide py-16">Loading projects...</div>}>
      <ProjectsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProjectsContent({
  searchParams,
}: {
  searchParams: Promise<{ market?: string }>;
}) {
  const { market } = await searchParams;
  const dholeraEnabled = await isDholeraEnabled();
  const [page, projects] = await Promise.all([
    getSitePage("projects"),
    getProjects(market === "dholera" && !dholeraEnabled ? "yeida" : market),
  ]);
  const [lead, ...rest] = projects;

  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={page.title}
        description={publicPageText("projects", page.description, "description", dholeraEnabled) || undefined}
        image={page.hero_image_url || MEDIA.hero}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || page.name }]}
      />
      <div className="container-wide py-12 md:py-16">
        <div className="flex flex-wrap gap-2">
          <Link href="/projects" className={`btn ${!market ? "btn-dark" : "btn-outline"}`}>
            All
          </Link>
          <Link href="/projects?market=yeida" className={`btn ${market === "yeida" ? "btn-dark" : "btn-outline"}`}>
            YEIDA
          </Link>
          {dholeraEnabled ? (
            <Link href="/projects?market=dholera" className={`btn ${market === "dholera" ? "btn-dark" : "btn-outline"}`}>
              Dholera
            </Link>
          ) : null}
        </div>

        {lead ? (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
            <Link href={`/projects/${lead.slug}`} className="group block">
              <div className="image-reveal relative min-h-[320px] bg-black">
                {lead.cover_image_url ? (
                  <Image
                    src={optimizedImageUrl(lead.cover_image_url, 1400)}
                    alt={lead.name}
                    fill
                    className="image-zoom object-cover"
                    sizes="70vw"
                  />
                ) : null}
              </div>
              <p className="mt-4 text-sm text-gold-deep">{lead.markets?.name}</p>
              <h2 className="mt-2 text-3xl font-medium">{lead.name}</h2>
              <p className="mt-2 text-sm text-muted">{lead.locations?.name}</p>
            </Link>
            <div className="divide-y divide-line border-y border-line">
              {rest.map((project) => (
                <Link key={project.id} href={`/projects/${project.slug}`} className="block py-5">
                  <p className="text-sm text-muted">{project.markets?.name}</p>
                  <h2 className="mt-1 text-xl font-medium">{project.name}</h2>
                  <p className="mt-1 text-sm text-muted">{project.locations?.name}</p>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState
              title="No published projects"
              description="Projects will appear here after they are published from admin."
            />
          </div>
        )}
      </div>
    </>
  );
}
