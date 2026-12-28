import EmptyState from "@/components/site/EmptyState";
import BlogCard from "@/components/site/BlogCard";
import PageHero from "@/components/site/PageHero";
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

  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={page.title}
        description={page.description || undefined}
        image={page.hero_image_url || MEDIA.contact}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || page.name }]}
      />
      <div className="container-wide py-8 sm:py-12 md:py-16">
        {posts.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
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
