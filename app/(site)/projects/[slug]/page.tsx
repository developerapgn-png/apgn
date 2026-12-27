import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GeneralEnquiryForm } from "@/components/forms/EnquiryForms";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import Gallery from "@/components/site/Gallery";
import JsonLd from "@/components/site/JsonLd";
import PropertyCard from "@/components/site/PropertyCard";
import RichContent from "@/components/site/RichContent";
import { optimizedImageUrl } from "@/lib/image-url";
import { getSiteUrl } from "@/lib/env";
import { getProjectBySlug, getPropertiesForProject } from "@/lib/queries";
import { stripHtml } from "@/lib/sanitize-html";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  return pageMetadata({
    title: project.seo_title || `${project.name} | Anupam Properties`,
    description: project.seo_description || stripHtml(project.description) || project.name,
    path: `/projects/${project.slug}`,
    image: project.cover_image_url,
  });
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="container-wide py-16">Loading project...</div>}>
      <ProjectDetail params={params} />
    </Suspense>
  );
}

async function ProjectDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const associated = await getPropertiesForProject(project.id);
  const images = [
    ...(project.cover_image_url ? [{ url: project.cover_image_url, alt: project.name }] : []),
    ...(project.project_images || []).map((image) => ({ url: image.url, alt: image.alt })),
  ];

  return (
    <div>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: project.name, path: `/projects/${project.slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Residence",
          name: project.name,
          description: project.description,
          url: `${getSiteUrl()}/projects/${project.slug}`,
          image: project.cover_image_url,
        }}
      />
      <div className="bg-black py-8 text-white">
        <div className="container-wide">
          <Breadcrumbs
            tone="dark"
            items={[
              { href: "/", label: "Home" },
              { href: "/projects", label: "Projects" },
              { label: project.name },
            ]}
          />
        </div>
      </div>
      <div className="container-wide grid gap-10 py-10 lg:grid-cols-[1.35fr_0.75fr]">
        <div>
          <Gallery images={images} title={project.name} />
          {project.logo_url ? (
            <div className="relative mt-6 h-16 w-16 overflow-hidden rounded-xl bg-soft">
              <Image
                src={optimizedImageUrl(project.logo_url, 160)}
                alt={`${project.name} logo`}
                fill
                className="object-contain"
                sizes="64px"
              />
            </div>
          ) : null}
          <p className="mt-8 text-sm text-gold-deep">
            {project.markets?.name}
            {project.locations?.name ? ` · ${project.locations.name}` : ""}
          </p>
          <h1 className="headline mt-3">{project.name}</h1>
          {project.developer_name ? <p className="mt-3">Developer: {project.developer_name}</p> : null}
          {project.status ? <p className="mt-1">Status: {project.status}</p> : null}
          {project.rera_number ? <p className="mt-1">RERA: {project.rera_number}</p> : null}
          {project.description ? (
            <RichContent value={project.description} className="mt-6 leading-7 text-muted" />
          ) : null}
        </div>
        <aside className="h-fit rounded-xl border border-line bg-card p-6 text-foreground">
          <h2 className="text-2xl font-medium">Project enquiry</h2>
          <div className="mt-4">
            <GeneralEnquiryForm market={project.markets?.slug} />
          </div>
        </aside>
      </div>
      {associated.length ? (
        <div className="container-wide pb-16">
          <h2 className="headline">Associated properties</h2>
          <div className="mt-6 grid gap-4">
            {associated.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      ) : null}
      <p className="container-wide pb-16">
        <Link href="/projects" className="text-gold-deep">
          Back to projects
        </Link>
      </p>
    </div>
  );
}
