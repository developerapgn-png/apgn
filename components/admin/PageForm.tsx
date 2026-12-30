"use client";

import { useState } from "react";
import { saveSitePage } from "@/app/actions/admin";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ImageUploader from "@/components/admin/ImageUploader";
import { PAGE_EXTRA_FIELDS, type SitePage } from "@/lib/pages";

const BODY_PAGES = new Set(["sell", "yeida", "dholera", "about"]);

export default function PageForm({ page, hideHero = false }: { page: SitePage; hideHero?: boolean }) {
  const [heroUrl, setHeroUrl] = useState(page.hero_image_url || "");
  const [image1, setImage1] = useState(page.extras.image_1_url || "");
  const [image2, setImage2] = useState(page.extras.image_2_url || "");
  const extras = PAGE_EXTRA_FIELDS[page.slug] || [];
  const showBody = BODY_PAGES.has(page.slug);

  return (
    <form action={saveSitePage} className="card mt-6 grid gap-3 p-5">
      <input type="hidden" name="slug" value={page.slug} />
      <label>
        <span className="mb-1 block text-sm font-medium">Name in admin</span>
        <input className="field" name="name" defaultValue={page.name} required />
      </label>
      <div className="grid gap-3 md:grid-cols-3">
        <label>
          <span className="mb-1 block text-sm font-medium">Menu name</span>
          <input className="field" name="nav_label" defaultValue={page.nav_label || ""} />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Menu order</span>
          <input className="field" type="number" name="nav_order" defaultValue={page.nav_order} />
        </label>
        <label className="flex items-end gap-2 pb-2">
          <input type="checkbox" name="show_in_nav" defaultChecked={page.show_in_nav} />
          <span className="text-sm font-medium">Show in website navigation</span>
        </label>
      </div>
      <label>
        <span className="mb-1 block text-sm font-medium">Small label above the heading</span>
        <input className="field" name="eyebrow" defaultValue={page.eyebrow || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Page heading</span>
        <input className="field" name="title" defaultValue={page.title} required />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Short intro</span>
        <textarea className="field min-h-28" name="description" defaultValue={page.description || ""} />
      </label>
      {showBody ? (
        <label>
          <span className="mb-1 block text-sm font-medium">Page text</span>
          <textarea
            className="field min-h-40"
            name="body"
            defaultValue={page.body || ""}
            placeholder={page.slug === "about" ? "Separate paragraphs with a blank line." : undefined}
          />
        </label>
      ) : (
        <input type="hidden" name="body" value={page.body || ""} />
      )}
      {hideHero ? (
        <input type="hidden" name="hero_image_url" value={heroUrl} />
      ) : (
        <div>
          <span className="mb-1 block text-sm font-medium">Hero image</span>
          <input type="hidden" name="hero_image_url" value={heroUrl} />
          <ImageUploader folder="pages" multiple={false} onUploaded={({ url }) => setHeroUrl(url)} />
          <input
            className="field mt-2"
            value={heroUrl}
            onChange={(event) => setHeroUrl(event.target.value)}
            aria-label="Hero image URL"
            placeholder="/media/hero-day.jpg"
          />
          <p className="mt-1 text-xs text-muted">Use a local /media path or a Cloudinary URL.</p>
        </div>
      )}
      {page.slug === "about" ? (
        <div className="grid gap-4 border-t border-line pt-4">
          <h2 className="text-xl font-semibold">About page photographs</h2>
          <p className="text-sm text-muted">Add one or two photographs. Leave a field empty if you do not want that image.</p>
          <AboutPhotoField
            label="Photograph 1"
            name="extra_image_1_url"
            value={image1}
            onChange={setImage1}
          />
          <AboutPhotoField
            label="Photograph 2"
            name="extra_image_2_url"
            value={image2}
            onChange={setImage2}
          />
        </div>
      ) : null}
      <label>
        <span className="mb-1 block text-sm font-medium">Search title (optional)</span>
        <input className="field" name="seo_title" defaultValue={page.seo_title || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Search description (optional)</span>
        <textarea className="field min-h-20" name="seo_description" defaultValue={page.seo_description || ""} />
      </label>
      {extras.length ? (
        <div className="grid gap-3 border-t border-line pt-4">
          <h2 className="text-xl font-semibold">Section copy</h2>
          {extras.map((field) => (
            <label key={field.key}>
              <span className="mb-1 block text-sm font-medium">{field.label}</span>
              {field.multiline ? (
                <textarea className="field min-h-24" name={`extra_${field.key}`} defaultValue={page.extras[field.key] || ""} />
              ) : (
                <input className="field" name={`extra_${field.key}`} defaultValue={page.extras[field.key] || ""} />
              )}
            </label>
          ))}
        </div>
      ) : null}
      <AdminSubmitButton className="btn btn-gold">Save page</AdminSubmitButton>
    </form>
  );
}

function AboutPhotoField({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input type="hidden" name={name} value={value} />
      <ImageUploader folder="pages" multiple={false} onUploaded={({ url }) => onChange(url)} />
      <input
        className="field mt-2"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={`${label} URL`}
        placeholder="/media/contact.jpg"
      />
      {value ? (
        <div className="mt-2 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-16 w-24 rounded-lg object-cover" />
          <button type="button" className="text-sm text-muted hover:text-ink" onClick={() => onChange("")}>
            Remove
          </button>
        </div>
      ) : null}
    </div>
  );
}
