import Link from "next/link";
import EmptyState from "@/components/site/EmptyState";
import PageHero from "@/components/site/PageHero";
import { MEDIA } from "@/lib/media";
import { notFound } from "next/navigation";
import { getProjects, getSitePage, isDholeraEnabled } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  if (!(await isDholeraEnabled())) notFound();
  const page = await getSitePage("dholera-projects");
  return pageMetadata({
    title: page.seo_title || page.title,
    description: page.seo_description || page.description || "",
    path: "/dholera/projects",
    image: page.hero_image_url,
  });
}

export default async function DholeraProjectsPage() {
  if (!(await isDholeraEnabled())) notFound();
  const [page, projects] = await Promise.all([getSitePage("dholera-projects"), getProjects("dholera")]);
  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={page.title}
        description={page.description || undefined}
        image={page.hero_image_url || MEDIA.dholera}
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/dholera", label: "Dholera" },
          { label: "Projects" },
        ]}
      />
      <div className="container-wide py-12 md:py-16">
        <div className="grid gap-4 md:grid-cols-2">
          {projects.length ? (
            projects.map((project) => (
              <Link key={project.id} href={`/projects/${project.slug}`} className="border-t border-line py-5">
                <p className="text-xl font-medium">{project.name}</p>
                <p className="mt-2 text-sm text-muted">{project.locations?.name || "Dholera"}</p>
              </Link>
            ))
          ) : (
            <div className="md:col-span-2">
              <EmptyState
                title="No published Dholera projects"
                description="Projects assigned to the Dholera market will appear here after publication."
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
