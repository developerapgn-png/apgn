"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addOfficeGalleryPhoto, deleteOfficeGalleryPhoto, updateOfficeGalleryPhoto } from "@/app/actions/admin";
import ImageUploader from "@/components/admin/ImageUploader";
import type { OfficePhoto } from "@/lib/office-gallery";

export default function OfficeGalleryManager({ photos }: { photos: OfficePhoto[] }) {
  const router = useRouter();
  const [error, setError] = useState("");

  return (
    <div className="mt-6 grid gap-6">
      <div className="border border-line bg-white p-5">
        <p className="font-medium">Upload photographs</p>
        <p className="mt-1 text-sm text-muted">
          Choose photographs from the computer. They appear on the website Gallery page.
        </p>
        <div className="mt-4">
          <ImageUploader
            folder="gallery"
            onUploaded={async ({ url, publicId }) => {
              try {
                setError("");
                await addOfficeGalleryPhoto({ url, publicId });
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
        <ul className="grid gap-4 md:grid-cols-2">
          {photos.map((photo) => (
            <li key={photo.id} className="overflow-hidden border border-line bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt={photo.alt} className="aspect-[4/3] w-full object-cover" />
              <form action={updateOfficeGalleryPhoto} className="grid gap-3 p-4">
                <input type="hidden" name="id" value={photo.id} />
                <label>
                  <span className="mb-1 block text-sm font-medium">Caption</span>
                  <input className="field" name="title" defaultValue={photo.title} />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button className="btn btn-dark" type="submit">
                    Save caption
                  </button>
                  <button
                    className="btn btn-outline"
                    formAction={deleteOfficeGalleryPhoto}
                    type="submit"
                    onClick={(event) => {
                      if (!window.confirm("Delete this office photograph?")) event.preventDefault();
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
        <p className="text-sm text-muted">No office photographs uploaded yet.</p>
      )}
    </div>
  );
}
