"use client";

import { useState } from "react";
import { addPropertyImage, saveProperty } from "@/app/actions/admin";
import ExtraPropertyFields from "@/components/admin/ExtraPropertyFields";
import { useAdminToast } from "@/components/admin/AdminFeedback";
import FormSaveBar from "@/components/admin/FormSaveBar";
import FormSection from "@/components/admin/FormSection";
import ImageUploader from "@/components/admin/ImageUploader";
import { propertyExtraFields } from "@/lib/property-info";
import RichTextEditor from "@/components/admin/RichTextEditor";
import SlugField from "@/components/admin/SlugField";
import type { Category, LocationRecord, Market, ProjectRecord, PropertyRecord } from "@/lib/types";

export default function PropertyForm({
  property,
  markets,
  categories,
  locations,
  projects,
}: {
  property?: PropertyRecord | null;
  markets: Market[];
  categories: Category[];
  locations: LocationRecord[];
  projects: Pick<ProjectRecord, "id" | "name" | "market_id">[];
}) {
  const [categoryId, setCategoryId] = useState(property?.category_id || categories[0]?.id || "");
  const [marketId, setMarketId] = useState(property?.market_id || markets[0]?.id || "");
  const categorySlug = categories.find((item) => item.id === categoryId)?.slug;
  const specs = property?.specs || {};
  const marketLocations = locations.filter((location) => location.market_id === marketId);
  const marketProjects = projects.filter((project) => project.market_id === marketId);

  return (
    <form action={saveProperty} className="grid gap-4 pb-4 md:pb-8">
      {property ? <input type="hidden" name="id" value={property.id} /> : null}
      <FormSaveBar />

      <FormSection step={1} title="Basic details" help="Start with the listing name and where it belongs. The website address is created for you.">
        <label>
          <span className="mb-1 block text-sm font-medium">Property title</span>
          <input className="field" name="title" required defaultValue={property?.title} placeholder="Example: YEIDA Sector 18 residential plot" />
        </label>
        <SlugField sourceName="title" defaultValue={property?.slug} prefix="/properties/" />
        <div className="grid gap-4 md:grid-cols-2">
          <label>
            <span className="mb-1 block text-sm font-medium">Market</span>
            <select
              className="field"
              name="market_id"
              value={marketId}
              onChange={(event) => setMarketId(event.target.value)}
              required
            >
              {markets.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Property type</span>
            <select
              className="field"
              name="category_id"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              required
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Location</span>
            <select
              className="field"
              name="location_id"
              key={`location-${marketId}`}
              defaultValue={property?.market_id === marketId ? property?.location_id || "" : ""}
            >
              <option value="">Select location</option>
              {marketLocations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Linked project</span>
            <select
              className="field"
              name="project_id"
              key={`project-${marketId}`}
              defaultValue={property?.market_id === marketId ? property?.project_id || "" : ""}
            >
              <option value="">No project</option>
              {marketProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </FormSection>

      {property ? null : <NewPropertyPhotographs />}

      <FormSection step={3} title="Description" help="Write in simple language. Use the buttons if you want a heading, list or starting draft.">
        <label>
          <span className="mb-1 block text-sm font-medium">Short summary</span>
          <textarea
            className="field min-h-20"
            name="short_description"
            defaultValue={property?.short_description || ""}
            placeholder="One or two lines for listing cards"
          />
        </label>
        <div>
          <span className="mb-1 block text-sm font-medium">Full description</span>
          <RichTextEditor name="description" defaultValue={property?.description} helpKind="property" />
        </div>
      </FormSection>

      <FormSection step={4} title="Price and size" help="Leave the price empty if you want buyers to enquire first.">
        <div className="grid gap-4 md:grid-cols-3">
          <label>
            <span className="mb-1 block text-sm font-medium">Price in rupees</span>
            <input className="field" type="number" name="price" defaultValue={property?.price ?? ""} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Area</span>
            <input className="field" type="number" name="area_value" defaultValue={property?.area_value ?? ""} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Area unit</span>
            <input className="field" name="area_unit" defaultValue={property?.area_unit || "sq. yd."} />
          </label>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="price_on_request" defaultChecked={property?.price_on_request} />
            Price on request
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="price_visible" defaultChecked={property?.price_visible ?? true} />
            Show price on website
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="featured" defaultChecked={property?.featured} />
            Show as featured
          </label>
        </div>
      </FormSection>

      <FormSection step={5} title="Availability" help="Choose whether this listing is available, reserved or sold.">
        <label>
          <span className="mb-1 block text-sm font-medium">Property status</span>
          <select className="field" name="property_status" defaultValue={property?.property_status || "available"}>
            <option value="available">Available</option>
            <option value="upcoming">Upcoming</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
          </select>
        </label>
        <p className="text-sm text-muted">
          Use the buttons below to keep this as a draft or show it on the website.
        </p>
      </FormSection>

      {(categorySlug === "residential-plots" || categorySlug === "commercial-plots") && (
        <FormSection title="Plot details" help="Add only the details you have verified.">
          <div className="grid gap-4 md:grid-cols-3">
            <label>
              <span className="mb-1 block text-sm font-medium">Dimensions</span>
              <input className="field" name="dimensions" defaultValue={String(specs.dimensions || "")} />
            </label>
            <label>
              <span className="mb-1 block text-sm font-medium">Facing</span>
              <input className="field" name="facing" defaultValue={String(specs.facing || "")} />
            </label>
            <label>
              <span className="mb-1 block text-sm font-medium">Road width</span>
              <input className="field" name="road_width" defaultValue={String(specs.road_width || "")} />
            </label>
          </div>
        </FormSection>
      )}
      {categorySlug === "flats" && (
        <FormSection title="Flat details" help="Fill only the fields that apply to this flat.">
          <div className="grid gap-4 md:grid-cols-3">
            <label>
              <span className="mb-1 block text-sm font-medium">Bedrooms</span>
              <input className="field" name="bedrooms" defaultValue={property?.bedrooms ?? ""} />
            </label>
            <label>
              <span className="mb-1 block text-sm font-medium">Bathrooms</span>
              <input className="field" name="bathrooms" defaultValue={String(specs.bathrooms || "")} />
            </label>
            <label>
              <span className="mb-1 block text-sm font-medium">Floor</span>
              <input className="field" name="floor" defaultValue={String(specs.floor || "")} />
            </label>
            <label>
              <span className="mb-1 block text-sm font-medium">Total floors</span>
              <input className="field" name="total_floors" defaultValue={String(specs.total_floors || "")} />
            </label>
            <label>
              <span className="mb-1 block text-sm font-medium">Furnishing</span>
              <input className="field" name="furnishing" defaultValue={String(specs.furnishing || "")} />
            </label>
            <label>
              <span className="mb-1 block text-sm font-medium">Built-up area</span>
              <input className="field" name="built_up_area" defaultValue={String(specs.built_up_area || "")} />
            </label>
            <label>
              <span className="mb-1 block text-sm font-medium">Carpet area</span>
              <input className="field" name="carpet_area" defaultValue={String(specs.carpet_area || "")} />
            </label>
          </div>
        </FormSection>
      )}
      {categorySlug === "industrial-plots" && (
        <FormSection title="Industrial details">
          <div className="grid gap-4 md:grid-cols-2">
            <label>
              <span className="mb-1 block text-sm font-medium">Permitted usage</span>
              <input className="field" name="permitted_usage" defaultValue={String(specs.permitted_usage || "")} />
            </label>
            <label>
              <span className="mb-1 block text-sm font-medium">Infrastructure details</span>
              <input className="field" name="infrastructure" defaultValue={String(specs.infrastructure || "")} />
            </label>
          </div>
        </FormSection>
      )}
      {categorySlug === "agricultural-land" && (
        <FormSection title="Land details">
          <label>
            <span className="mb-1 block text-sm font-medium">Land classification</span>
            <input className="field" name="land_classification" defaultValue={String(specs.land_classification || "")} />
          </label>
        </FormSection>
      )}

      <FormSection title="Extra details" help="These are optional. Separate amenities with commas. Highlights and considerations also appear in property comparison.">
        <label>
          <span className="mb-1 block text-sm font-medium">Amenities</span>
          <input className="field" name="amenities" defaultValue={property?.amenities?.join(", ") || ""} placeholder="Park, wide road, electricity" />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Highlights</span>
          <textarea
            className="field min-h-24"
            name="highlights"
            defaultValue={String(specs.highlights || "")}
            placeholder="One point per line. Example: Corner plot"
          />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Considerations</span>
          <textarea
            className="field min-h-24"
            name="considerations"
            defaultValue={String(specs.considerations || "")}
            placeholder="One point per line. Example: Price shared on request"
          />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label>
            <span className="mb-1 block text-sm font-medium">Nearby</span>
            <input className="field" name="nearby" defaultValue={String(specs.nearby || "")} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Possession</span>
            <input className="field" name="possession" defaultValue={String(specs.possession || "")} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Ownership</span>
            <input className="field" name="ownership" defaultValue={String(specs.ownership || "")} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Documentation</span>
            <input className="field" name="documentation" defaultValue={String(specs.documentation || "")} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Parking</span>
            <input className="field" name="parking" defaultValue={String(specs.parking || "")} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Google Maps link</span>
            <input className="field" name="map_url" defaultValue={property?.map_url || ""} />
          </label>
        </div>
        <div>
          <span className="mb-1 block text-sm font-medium">Additional information</span>
          <p className="mb-3 text-sm text-muted">Add any other verified detail with a label. These appear on the public listing.</p>
          <ExtraPropertyFields defaultValue={property ? propertyExtraFields(property) : []} />
        </div>
      </FormSection>

      <details className="border border-line bg-white p-4">
        <summary className="cursor-pointer text-sm font-medium">Search engine text (optional)</summary>
        <div className="mt-3 grid gap-3">
          <label>
            <span className="mb-1 block text-sm font-medium">Search title</span>
            <input className="field" name="seo_title" defaultValue={property?.seo_title || ""} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Search description</span>
            <textarea className="field min-h-20" name="seo_description" defaultValue={property?.seo_description || ""} />
          </label>
        </div>
      </details>

      <FormSaveBar />
    </form>
  );
}

function NewPropertyPhotographs() {
  const notify = useAdminToast();
  const [images, setImages] = useState<{ url: string; publicId: string }[]>([]);
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");

  function addImage(next: { url: string; publicId: string }) {
    setImages((current) => (current.some((image) => image.url === next.url) ? current : [...current, next]));
    setMessage("");
  }

  function addPastedUrl() {
    const value = url.trim();
    const relative = value.startsWith("/") && !value.startsWith("//");
    if (!relative) {
      try {
        const parsed = new URL(value);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          setMessage("Enter a full image URL starting with https://");
          notify("Enter a full image URL starting with https://", "error");
          return;
        }
      } catch {
        setMessage("Enter a full image URL starting with https://");
        notify("Enter a full image URL starting with https://", "error");
        return;
      }
    }
    addImage({ url: value, publicId: "" });
    setUrl("");
    notify("Photograph added. Save the listing to keep it.");
  }

  return (
    <FormSection
      step={2}
      title="Photographs"
      help="Upload photos or paste an image URL now. They are saved with the listing. The first photograph becomes the cover image."
    >
      <ImageUploader
        folder="properties"
        onUploaded={({ url: uploadedUrl, publicId }) => addImage({ url: uploadedUrl, publicId })}
      />
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <input
          className="field"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="Or paste an image URL"
        />
        <button className="btn btn-outline" type="button" onClick={addPastedUrl}>
          Add image URL
        </button>
      </div>
      {message ? <p className="text-sm text-red-700">{message}</p> : null}
      {images.length ? (
        <ul className="space-y-3">
          {images.map((image, index) => (
            <li key={`${image.url}-${index}`} className="flex flex-wrap items-center gap-3 border border-line p-3 text-sm">
              <input type="hidden" name="image_url" value={image.url} />
              <input type="hidden" name="image_public_id" value={image.publicId} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="h-16 w-24 object-cover" />
              <span className="min-w-0 flex-1 break-all">{image.url}</span>
              {index === 0 ? <span className="text-xs font-medium text-gold-deep">Cover</span> : null}
              <button
                className="btn btn-outline min-h-9 px-3 py-1 text-xs"
                type="button"
                onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">No photographs yet. You can add them now or after saving.</p>
      )}
    </FormSection>
  );
}

export function PropertyImageManager({
  propertyId,
  images,
}: {
  propertyId: string;
  images: { id: string; url: string }[];
}) {
  return (
    <div className="mt-8">
      <h2 className="text-xl font-semibold">Photographs</h2>
      <p className="mt-1 text-sm text-muted">Upload photos, then set the cover image and order below.</p>
      <div className="mt-3">
        <ImageUploader
          folder="properties"
          onUploaded={async ({ url, publicId }) => {
            const formData = new FormData();
            formData.set("property_id", propertyId);
            formData.set("url", url);
            formData.set("public_id", publicId);
            formData.set("no_redirect", "1");
            await addPropertyImage(formData);
          }}
        />
      </div>
      {images.length ? (
        <p className="mt-3 text-sm text-muted">{images.length} {images.length === 1 ? "photograph" : "photographs"} attached.</p>
      ) : (
        <p className="mt-3 text-sm text-muted">No photographs yet. Upload files or paste an image URL.</p>
      )}
    </div>
  );
}
