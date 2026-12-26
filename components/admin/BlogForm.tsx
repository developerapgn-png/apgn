"use client";

import { useState } from "react";
import { saveBlog } from "@/app/actions/admin";
import FormSaveBar from "@/components/admin/FormSaveBar";
import FormSection from "@/components/admin/FormSection";
import ImageUploader from "@/components/admin/ImageUploader";
import RichTextEditor from "@/components/admin/RichTextEditor";
import SlugField from "@/components/admin/SlugField";
import type { BlogRecord, Market } from "@/lib/types";

export default function BlogForm({
  post,
  categories,
  markets,
}: {
  post?: BlogRecord | null;
  categories: { id: string; name: string }[];
  markets: Market[];
}) {
  const [imageUrl, setImageUrl] = useState(post?.featured_image_url || "");
  const [imageId, setImageId] = useState(post?.featured_image_public_id || "");

  return (
    <form action={saveBlog} className="grid gap-4 pb-4 md:pb-8">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <input type="hidden" name="featured_image_url" value={imageUrl} />
      <input type="hidden" name="featured_image_public_id" value={imageId} />
      <FormSaveBar publishLabel="Publish article" />

      <FormSection step={1} title="Article details" help="Write a clear title. The website address is created automatically.">
        <label>
          <span className="mb-1 block text-sm font-medium">Article title</span>
          <input className="field" name="title" required defaultValue={post?.title} placeholder="Example: How to check a plot before you visit" />
        </label>
        <SlugField sourceName="title" defaultValue={post?.slug} prefix="/blog/" />
        <div className="grid gap-4 md:grid-cols-2">
          <label>
            <span className="mb-1 block text-sm font-medium">Category</span>
            <select className="field" name="category_id" defaultValue={post?.category_id || ""}>
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Market</span>
            <select className="field" name="market_id" defaultValue={post?.market_id || ""}>
              <option value="">All markets</option>
              {markets.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          <span className="mb-1 block text-sm font-medium">Author name</span>
          <input className="field" name="author_name" defaultValue={post?.author_name || "Anupam Properties"} />
        </label>
      </FormSection>

      <FormSection step={2} title="Article text" help="Keep the language simple. Use the helper buttons if you want a starting draft.">
        <label>
          <span className="mb-1 block text-sm font-medium">Short intro</span>
          <textarea
            className="field min-h-20"
            name="excerpt"
            defaultValue={post?.excerpt || ""}
            placeholder="Two or three lines that appear on the blog list"
          />
        </label>
        <div>
          <span className="mb-1 block text-sm font-medium">Full article</span>
          <RichTextEditor name="content" defaultValue={post?.content} helpKind="blog" minHeight="280px" />
        </div>
      </FormSection>

      <FormSection step={3} title="Main photo" help="This photo appears at the top of the article.">
        <ImageUploader folder="blogs" multiple={false} onUploaded={({ url, publicId }) => { setImageUrl(url); setImageId(publicId); }} />
        {imageUrl ? <p className="break-all text-sm text-muted">{imageUrl}</p> : <p className="text-sm text-muted">No photo selected yet.</p>}
      </FormSection>

      <details className="border border-line bg-white p-4">
        <summary className="cursor-pointer text-sm font-medium">Search engine text (optional)</summary>
        <div className="mt-3 grid gap-3">
          <label>
            <span className="mb-1 block text-sm font-medium">Search title</span>
            <input className="field" name="seo_title" defaultValue={post?.seo_title || ""} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Search description</span>
            <textarea className="field min-h-20" name="seo_description" defaultValue={post?.seo_description || ""} />
          </label>
        </div>
      </details>

      <FormSaveBar publishLabel="Publish article" />
    </form>
  );
}
