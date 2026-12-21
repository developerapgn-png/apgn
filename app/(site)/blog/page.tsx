import Image from "next/image";
import Link from "next/link";
import EmptyState from "@/components/site/EmptyState";
import PageHero from "@/components/site/PageHero";
import { formatDate } from "@/lib/format";
import { optimizedImageUrl } from "@/lib/image-url";
import { MEDIA } from "@/lib/media";
import { getBlogs, getSitePage } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const page = await getSitePage("blog");
  return pageMetadata({
    title: page.seo_title || page.title,
    description: page.seo_description || page.description || "",
    path: "/blog",
    image: page.hero_image_url,
  });
}

export default async function BlogPage() {
  const [page, posts] = await Promise.all([getSitePage("blog"), getBlogs()]);
  const [lead, ...rest] = posts;

  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={page.title}
        description={page.description || undefined}
        image={page.hero_image_url || MEDIA.contact}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || page.name }]}
      />
      <div className="container-wide py-12 md:py-16">
        {lead ? (
          <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
            <Link href={`/blog/${lead.slug}`} className="group block">
              <div className="image-reveal relative min-h-[300px] bg-black">
                {lead.featured_image_url ? (
                  <Image
                    src={optimizedImageUrl(lead.featured_image_url, 1400)}
                    alt={lead.title}
                    fill
                    className="image-zoom object-cover"
                    sizes="70vw"
                  />
                ) : null}
              </div>
              <p className="mt-5 text-sm text-gold-deep">
                {lead.blog_categories?.name || "Update"} · {formatDate(lead.published_at)}
              </p>
              <h2 className="mt-2 text-3xl font-medium">{lead.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted">{lead.excerpt}</p>
            </Link>
            <div className="divide-y divide-line border-y border-line">
              {rest.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="block py-5">
                  <p className="text-sm text-muted">
                    {post.blog_categories?.name || "Update"} · {formatDate(post.published_at)}
                  </p>
                  <h2 className="mt-2 text-xl font-medium">{post.title}</h2>
                  <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            title="No published articles"
            description="Articles will appear here after they are published from admin."
          />
        )}
      </div>
    </>
  );
}
