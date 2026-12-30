"use client";

import { useMemo, useState } from "react";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ImageUploader from "@/components/admin/ImageUploader";
import { googleMapsEmbedFromLocation, type SiteMapItem } from "@/lib/site-map-display";

export default function SiteMapForm({
  action,
  item,
  parents = [],
  defaultParentId = "",
  hasChildren = false,
  publicPath,
}: {
  action: (formData: FormData) => void | Promise<void>;
  item?: SiteMapItem | null;
  parents?: { id: string; heading: string }[];
  defaultParentId?: string;
  hasChildren?: boolean;
  publicPath?: string;
}) {
  const [imageUrl, setImageUrl] = useState(item?.image_url || "");
  const [imagePublicId, setImagePublicId] = useState(item?.image_public_id || "");
  const [mapsLocation, setMapsLocation] = useState(item?.google_map_location || "");
  const selectedParent = item?.parent_id || defaultParentId || "";
  const parentOptions = parents.filter((parent) => parent.id !== item?.id);
  const lockedParent = hasChildren ? "" : selectedParent;
  const [parentId, setParentId] = useState(lockedParent);
  const isSector = Boolean(parentId) && !hasChildren;
  const embedSrc = useMemo(() => googleMapsEmbedFromLocation(mapsLocation), [mapsLocation]);
  const shortShareLink = /maps\.app\.goo\.gl|goo\.gl\/maps/i.test(mapsLocation);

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
        <div>
          <label>
            <span className="mb-1 block text-sm font-medium">Google Map location</span>
            <textarea
              className="field min-h-24"
              name="google_map_location"
              value={mapsLocation}
              onChange={(event) => setMapsLocation(event.target.value)}
              placeholder="Sector 18, YEIDA, Greater Noida — or paste a Google Maps link / embed code"
            />
          </label>
          <p className="mt-1 text-xs text-muted">
            This appears as a live Google Map on the sector details page. Best: place name or the full Google Maps URL
            from the address bar. You can also paste Google&apos;s embed iframe code.
          </p>
          {shortShareLink ? (
            <p className="mt-2 text-xs text-amber-800">
              Short share links such as maps.app.goo.gl often do not pin the exact place. Open the map, copy the full
              URL from the browser address bar, or type the sector name instead.
            </p>
          ) : null}
          {publicPath ? (
            <p className="mt-2 text-xs text-muted">
              Public page:{" "}
              <a href={publicPath} className="text-gold-deep hover:underline" target="_blank" rel="noopener noreferrer">
                {publicPath}
              </a>
            </p>
          ) : null}
          {embedSrc ? (
            <iframe
              title="Google Map preview"
              src={embedSrc}
              className="mt-3 h-56 w-full rounded-xl border border-line bg-soft"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : null}
        </div>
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
      <AdminSubmitButton className="btn btn-gold w-fit">{item ? "Save map" : "Add map"}</AdminSubmitButton>
    </form>
  );
}
