import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import BlogCard from "@/components/site/BlogCard";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import JsonLd from "@/components/site/JsonLd";
import RichContent from "@/components/site/RichContent";
import ShareArticle from "@/components/site/ShareArticle";
import { optimizedImageUrl } from "@/lib/image-url";
import { formatDate } from "@/lib/format";
import { blogCoverUrl } from "@/lib/media";
import { getSiteUrl } from "@/lib/env";
import { getBlogBySlug, getBlogs } from "@/lib/queries";
import { stripHtml } from "@/lib/sanitize-html";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) notFound();
  return pageMetadata({
    title: post.seo_title || `${post.title} | Anupam Properties`,
    description: post.seo_description || post.excerpt || stripHtml(post.content) || post.title,
    path: `/blog/${post.slug}`,
    image: post.featured_image_url,
    type: "article",
  });
}

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="container-wide py-16">Loading article...</div>}>
      <BlogDetail params={params} />
    </Suspense>
  );
}

async function BlogDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) notFound();
  const related = (await getBlogs())
    .filter((item) => item.id !== post.id)
    .sort((a, b) => {
      const aMatch = a.blog_categories?.slug && a.blog_categories.slug === post.blog_categories?.slug ? 0 : 1;
      const bMatch = b.blog_categories?.slug && b.blog_categories.slug === post.blog_categories?.slug ? 0 : 1;
      return aMatch - bMatch;
    })
    .slice(0, 3);

  return (
    <article>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          datePublished: post.published_at,
          dateModified: post.updated_at || post.published_at,
          image: post.featured_image_url,
          mainEntityOfPage: `${getSiteUrl()}/blog/${post.slug}`,
          author: { "@type": "Organization", name: post.author_name || "Anupam Properties" },
          publisher: {
            "@type": "Organization",
            name: "Anupam Properties",
            logo: { "@type": "ImageObject", url: "/icon-512.png" },
          },
        }}
      />
      <div className="bg-black py-8 text-white">
        <div className="container-wide">
          <Breadcrumbs
            tone="dark"
            items={[
              { href: "/", label: "Home" },
              { href: "/blog", label: "Blog" },
              { label: post.title },
            ]}
          />
        </div>
      </div>
      <div className="container-wide max-w-4xl py-12">
        <p className="text-sm text-gold-deep">
          {post.blog_categories?.name || "Update"} · {formatDate(post.published_at)}
          {post.author_name ? ` · ${post.author_name}` : ""}
        </p>
        <h1 className="headline mt-3">{post.title}</h1>
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-xl bg-black">
          <Image
            src={optimizedImageUrl(blogCoverUrl(post.featured_image_url), 1400)}
            alt={post.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 80vw"
            preload
          />
        </div>
        {post.excerpt ? <p className="mt-6 text-lg leading-8 text-muted">{post.excerpt}</p> : null}
        <ShareArticle title={post.title} path={`/blog/${post.slug}`} />
        <RichContent value={post.content} className="mt-6 leading-8" />
        {related.length ? (
          <div className="mt-14">
            <h2 className="text-2xl font-medium">Related posts</h2>
            <div className="mt-5 grid gap-5">
              {related.map((item) => (
                <BlogCard key={item.id} post={item} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}
