import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { optimizedImageUrl } from "@/lib/image-url";
import { blogCoverUrl } from "@/lib/media";
import type { BlogRecord } from "@/lib/types";

export default function BlogCard({
  post,
  tone = "light",
}: {
  post: BlogRecord;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-xl border ${
        dark ? "border-white/10 bg-black-raised text-white" : "border-line bg-card text-foreground"
      }`}
    >
      <span className="image-reveal relative block aspect-[4/3] bg-soft">
        <Image
          src={optimizedImageUrl(blogCoverUrl(post.featured_image_url), 900)}
          alt={post.title}
          fill
          className="image-zoom object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
        />
      </span>
      <span className="flex flex-1 flex-col p-5">
        <span className={`text-sm ${dark ? "text-gold" : "text-gold-deep"}`}>
          {post.blog_categories?.name || "Update"} · {formatDate(post.published_at)}
        </span>
        <span className="mt-2 line-clamp-2 text-xl font-medium leading-7">{post.title}</span>
        {post.excerpt ? (
          <span className={`mt-3 line-clamp-3 text-sm leading-6 ${dark ? "text-silver" : "text-muted"}`}>
            {post.excerpt}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
