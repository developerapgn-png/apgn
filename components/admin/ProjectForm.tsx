"use client";

import { useState } from "react";
import { addProjectImage, saveProject, saveProjectMedia } from "@/app/actions/admin";
import FormSaveBar from "@/components/admin/FormSaveBar";
import FormSection from "@/components/admin/FormSection";
import ImageUploader from "@/components/admin/ImageUploader";
import RichTextEditor from "@/components/admin/RichTextEditor";
import SlugField from "@/components/admin/SlugField";
import type { LocationRecord, Market, ProjectRecord } from "@/lib/types";

export default function ProjectForm({
  project,
  markets,
  locations,
}: {
  project?: ProjectRecord | null;
  markets: Market[];
  locations: LocationRecord[];
}) {
  const [logoUrl, setLogoUrl] = useState(project?.logo_url || "");
  const [logoId, setLogoId] = useState(project?.logo_public_id || "");
  const [coverUrl, setCoverUrl] = useState(project?.cover_image_url || "");
  const [coverId, setCoverId] = useState(project?.cover_image_public_id || "");
  const [marketId, setMarketId] = useState(project?.market_id || markets[0]?.id || "");
  const marketLocations = locations.filter((location) => location.market_id === marketId);

  return (
    <form action={saveProject} className="grid gap-4 pb-4 md:pb-8">
      {project ? <input type="hidden" name="id" value={project.id} /> : null}
      <input type="hidden" name="logo_url" value={logoUrl} />
      <input type="hidden" name="logo_public_id" value={logoId} />
      <input type="hidden" name="cover_image_url" value={coverUrl} />
      <input type="hidden" name="cover_image_public_id" value={coverId} />
      <FormSaveBar publishLabel="Show project on website" />

      <FormSection step={1} title="Project details" help="Add the project name first. The website address is created for you.">
        <label>
          <span className="mb-1 block text-sm font-medium">Project name</span>
          <input className="field" name="name" required defaultValue={project?.name} />
        </label>
        <SlugField sourceName="name" defaultValue={project?.slug} prefix="/projects/" />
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
            <span className="mb-1 block text-sm font-medium">Location</span>
            <select
              className="field"
              name="location_id"
              key={`project-location-${marketId}`}
              defaultValue={project?.market_id === marketId ? project?.location_id || "" : ""}
            >
              <option value="">Select location</option>
              {marketLocations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          <span className="mb-1 block text-sm font-medium">Developer name</span>
          <input className="field" name="developer_name" defaultValue={project?.developer_name || ""} />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Project status</span>
          <input className="field" name="status" defaultValue={project?.status || ""} placeholder="Example: Under construction" />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">RERA number, only if verified</span>
          <input className="field" name="rera_number" defaultValue={project?.rera_number || ""} />
        </label>
      </FormSection>

      <FormSection step={2} title="Project description" help="Explain the project in simple language. Use the helper buttons if you need a starting draft.">
        <RichTextEditor name="description" defaultValue={project?.description} helpKind="project" />
      </FormSection>

      <FormSection
        step={3}
        title="Images"
        help={
          project
            ? "The logo and main image save as soon as the upload finishes. Extra photographs can be added below."
            : "The main image is shown on the project page. Save the project after uploading. You can add more photos after saving."
        }
      >
        <div>
          <p className="mb-2 text-sm font-medium">Logo</p>
          <ImageUploader
            folder="projects"
            multiple={false}
            onUploaded={async ({ url, publicId }) => {
              setLogoUrl(url);
              setLogoId(publicId);
              if (!project?.id) return;
              const formData = new FormData();
              formData.set("id", project.id);
              formData.set("kind", "logo");
              formData.set("url", url);
              formData.set("public_id", publicId);
              await saveProjectMedia(formData);
            }}
          />
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" className="mt-2 h-16 w-16 object-cover" />
          ) : null}
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">Main image</p>
          <ImageUploader
            folder="projects"
            multiple={false}
            onUploaded={async ({ url, publicId }) => {
              setCoverUrl(url);
              setCoverId(publicId);
              if (!project?.id) return;
              const formData = new FormData();
              formData.set("id", project.id);
              formData.set("kind", "cover");
              formData.set("url", url);
              formData.set("public_id", publicId);
              await saveProjectMedia(formData);
            }}
          />
          {coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverUrl} alt="" className="mt-2 h-24 w-36 object-cover" />
          ) : null}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" defaultChecked={project?.featured} />
          Show as featured
        </label>
      </FormSection>

      <details className="border border-line bg-white p-4">
        <summary className="cursor-pointer text-sm font-medium">Search engine text (optional)</summary>
        <div className="mt-3 grid gap-3">
          <label>
            <span className="mb-1 block text-sm font-medium">Search title</span>
            <input className="field" name="seo_title" defaultValue={project?.seo_title || ""} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-medium">Search description</span>
            <textarea className="field min-h-20" name="seo_description" defaultValue={project?.seo_description || ""} />
          </label>
        </div>
      </details>

      <FormSaveBar publishLabel="Show project on website" />
    </form>
  );
}

export function ProjectGalleryManager({ projectId }: { projectId: string }) {
  return (
    <div className="mt-6">
      <h2 className="text-xl font-semibold">More photographs</h2>
      <p className="mt-1 text-sm text-muted">Upload extra project photos after the project is saved.</p>
      <div className="mt-3">
        <ImageUploader
          folder="projects"
          onUploaded={async ({ url, publicId }) => {
            const formData = new FormData();
            formData.set("project_id", projectId);
            formData.set("url", url);
            formData.set("public_id", publicId);
            formData.set("no_redirect", "1");
            await addProjectImage(formData);
          }}
        />
      </div>
    </div>
  );
}
