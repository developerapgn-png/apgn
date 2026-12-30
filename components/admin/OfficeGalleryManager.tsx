"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  addGalleryCategory,
  addOfficeGalleryPhoto,
  deleteGalleryCategory,
  deleteOfficeGalleryPhoto,
  updateGalleryCategory,
  updateOfficeGalleryPhoto,
} from "@/app/actions/admin";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import ImageUploader from "@/components/admin/ImageUploader";
import type { GalleryCategory, OfficePhoto } from "@/lib/office-gallery";

export default function OfficeGalleryManager({
  photos,
  categories,
}: {
  photos: OfficePhoto[];
  categories: GalleryCategory[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [uploadCategoryId, setUploadCategoryId] = useState("");
  const [filter, setFilter] = useState("all");

  const visible = useMemo(() => {
    if (filter === "all") return photos;
    if (filter === "uncategorized") return photos.filter((photo) => !photo.category_id);
    return photos.filter((photo) => photo.category_id === filter);
  }, [filter, photos]);

  return (
    <div className="mt-6 grid gap-6">
      <div className="border border-line bg-white p-5">
        <p className="font-medium">Photo categories</p>
        <p className="mt-1 text-sm text-muted">
          Create categories such as Office photos or Site visits. Assign photographs to them now or later.
          The public Gallery page still shows every photograph together.
        </p>
        <form action={addGalleryCategory} className="mt-4 flex flex-wrap items-end gap-2">
          <label className="min-w-56 flex-1">
            <span className="mb-1 block text-sm font-medium">New category</span>
            <input className="field" name="name" required placeholder="Office photos" />
          </label>
          <button className="btn btn-dark" type="submit">
            Add category
          </button>
        </form>
        {categories.length ? (
          <ul className="mt-4 grid gap-3">
            {categories.map((category) => {
              const count = photos.filter((photo) => photo.category_id === category.id).length;
              return (
                <li key={category.id} className="flex flex-wrap items-end gap-2 border border-line p-3">
                  <form action={updateGalleryCategory} className="flex min-w-56 flex-1 flex-wrap items-end gap-2">
                    <input type="hidden" name="id" value={category.id} />
                    <label className="min-w-48 flex-1">
                      <span className="mb-1 block text-sm font-medium">Name</span>
                      <input className="field" name="name" required defaultValue={category.name} />
                    </label>
                    <button className="btn btn-outline" type="submit">
                      Save
                    </button>
                  </form>
                  <p className="pb-2 text-sm text-muted">
                    {count} {count === 1 ? "photo" : "photos"}
                  </p>
                  <form action={deleteGalleryCategory}>
                    <input type="hidden" name="id" value={category.id} />
                    <ConfirmSubmit
                      className="btn btn-outline"
                      message="Delete this category? Photographs stay in the gallery and become uncategorized."
                    >
                      Delete
                    </ConfirmSubmit>
                  </form>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted">No categories yet. Photographs can be uploaded without one.</p>
        )}
      </div>

      <div className="border border-line bg-white p-5">
        <p className="font-medium">Upload photographs</p>
        <p className="mt-1 text-sm text-muted">
          Choose photographs from the computer. They appear on the website Gallery page.
        </p>
        {categories.length ? (
          <label className="mt-4 block max-w-sm">
            <span className="mb-1 block text-sm font-medium">Add new photos to</span>
            <select
              className="field"
              value={uploadCategoryId}
              onChange={(event) => setUploadCategoryId(event.target.value)}
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <div className="mt-4">
          <ImageUploader
            folder="gallery"
            onUploaded={async ({ url, publicId }) => {
              try {
                setError("");
                await addOfficeGalleryPhoto({
                  url,
                  publicId,
                  categoryId: uploadCategoryId || null,
                });
                router.refresh();
              } catch (uploadError) {
                setError(uploadError instanceof Error ? uploadError.message : "Unable to save the photograph.");
              }
            }}
          />
        </div>
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      </div>

      {photos.length ? (
        <div>
          {categories.length ? (
            <label className="mb-4 block max-w-sm">
              <span className="mb-1 block text-sm font-medium">Show photographs</span>
              <select className="field" value={filter} onChange={(event) => setFilter(event.target.value)}>
                <option value="all">All photographs</option>
                <option value="uncategorized">Uncategorized</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {visible.length ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {visible.map((photo) => (
                <li key={photo.id} className="overflow-hidden border border-line bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt={photo.alt} className="aspect-[4/3] w-full object-cover" />
                  <form action={updateOfficeGalleryPhoto} className="grid gap-3 p-4">
                    <input type="hidden" name="id" value={photo.id} />
                    <label>
                      <span className="mb-1 block text-sm font-medium">Caption</span>
                      <input className="field" name="title" defaultValue={photo.title} />
                    </label>
                    <label>
                      <span className="mb-1 block text-sm font-medium">Category</span>
                      <select className="field" name="category_id" defaultValue={photo.category_id || ""}>
                        <option value="">No category</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button className="btn btn-dark" type="submit">
                        Save
                      </button>
                      <button
                        className="btn btn-outline"
                        formAction={deleteOfficeGalleryPhoto}
                        type="submit"
                        onClick={(event) => {
                          if (!window.confirm("Delete this photograph?")) event.preventDefault();
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </form>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No photographs in this category yet.</p>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted">No photographs uploaded yet.</p>
      )}
    </div>
  );
}
