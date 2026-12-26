import Link from "next/link";
import { Suspense } from "react";
import EmptyState from "@/components/site/EmptyState";
import PageHero from "@/components/site/PageHero";
import ProjectCard from "@/components/site/ProjectCard";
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

        {projects.length ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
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
