"use client";

import { useState } from "react";
import ImageUploader from "@/components/admin/ImageUploader";
import type { SiteMapItem } from "@/lib/site-map-display";

export default function SiteMapForm({
  action,
  item,
  parents = [],
  defaultParentId = "",
  hasChildren = false,
}: {
  action: (formData: FormData) => void | Promise<void>;
  item?: SiteMapItem | null;
  parents?: { id: string; heading: string }[];
  defaultParentId?: string;
  hasChildren?: boolean;
}) {
  const [imageUrl, setImageUrl] = useState(item?.image_url || "");
  const [imagePublicId, setImagePublicId] = useState(item?.image_public_id || "");
  const selectedParent = item?.parent_id || defaultParentId || "";
  const parentOptions = parents.filter((parent) => parent.id !== item?.id);
  const lockedParent = hasChildren ? "" : selectedParent;
  const [parentId, setParentId] = useState(lockedParent);
  const isSector = Boolean(parentId) && !hasChildren;

  return (
    <form action={action} className="mt-6 grid gap-4 border border-line bg-white p-5">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <input type="hidden" name="image_url" value={imageUrl} />
      <input type="hidden" name="image_public_id" value={imagePublicId} />
      {hasChildren ? (
        <p className="rounded-xl border border-line bg-soft px-4 py-3 text-sm text-muted">
          This is a parent category because it already has sector cards under it. Move or delete those sectors first if you want to nest this card somewhere else.
        </p>
      ) : (
        <label>
          <span className="mb-1 block text-sm font-medium">Show under</span>
          <select
            className="field"
            name="parent_id"
            value={parentId}
            onChange={(event) => setParentId(event.target.value)}
          >
            <option value="">Parent category (top level)</option>
            {parentOptions.map((parent) => (
              <option key={parent.id} value={parent.id}>
                {parent.heading}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-muted">
            Choose a parent category to add this as a sector card inside it.
          </span>
        </label>
      )}
      <label>
        <span className="mb-1 block text-sm font-medium">Heading</span>
        <input className="field" name="heading" required minLength={2} maxLength={120} defaultValue={item?.heading} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Description</span>
        <textarea className="field min-h-28" name="description" maxLength={800} defaultValue={item?.description} />
      </label>
      <div>
        <p className="mb-1 text-sm font-medium">Map photograph</p>
        <p className="mb-3 text-sm text-muted">Upload the site map image buyers should see on this card.</p>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="mb-3 max-h-64 w-full rounded-xl border border-line object-contain bg-soft" />
        ) : null}
        <ImageUploader
          folder="maps"
          multiple={false}
          onUploaded={({ url, publicId }) => {
            setImageUrl(url);
            setImagePublicId(publicId);
          }}
        />
        {imageUrl ? (
          <button
            className="btn btn-outline mt-3"
            type="button"
            onClick={() => {
              setImageUrl("");
              setImagePublicId("");
            }}
          >
            Remove photograph
          </button>
        ) : null}
      </div>
      {isSector ? (
        <label>
          <span className="mb-1 block text-sm font-medium">Google Map location</span>
          <input
            className="field"
            name="google_map_location"
            placeholder="Place name, address, or Google Maps link"
            defaultValue={item?.google_map_location || ""}
          />
          <span className="mt-1 block text-xs text-muted">Leave empty if this card should not show a Google Map.</span>
        </label>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <label>
          <span className="mb-1 block text-sm font-medium">Button text</span>
          <input className="field" name="cta_text" maxLength={60} defaultValue={item?.cta_text || ""} placeholder="Enquire now" />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Button link</span>
          <input className="field" name="cta_url" defaultValue={item?.cta_url || ""} placeholder="/contact" />
        </label>
      </div>
      <p className="text-xs text-muted">The button appears only when both the text and the link are filled.</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_published" value="true" defaultChecked={item?.is_published !== false} />
        Show this map on the website
      </label>
      <button className="btn btn-gold w-fit" type="submit">
        {item ? "Save map" : "Add map"}
      </button>
    </form>
  );
}
