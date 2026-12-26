"use client";

import { useState } from "react";
import PhotoPickControl from "@/components/forms/PhotoPickControl";
import { IMAGE_ACCEPT, prepareUploadImage } from "@/lib/prepare-upload-image";

export default function SellerPhotoUploader() {
  const [urls, setUrls] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []).slice(0, 6);
    if (!files.length) return;
    setBusy(true);
    setStatus("Uploading photographs...");

    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const prepared = await prepareUploadImage(file);

        const signResponse = await fetch("/api/seller/cloudinary-sign", { method: "POST" });
        const signed = await signResponse.json();
        if (!signResponse.ok) {
          throw new Error(signed.error || "Unable to start photograph upload.");
        }

        const upload = new FormData();
        upload.append("file", prepared);
        upload.append("api_key", signed.apiKey);
        upload.append("timestamp", String(signed.timestamp));
        upload.append("signature", signed.signature);
        upload.append("folder", signed.folder);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
          { method: "POST", body: upload },
        );
        const result = await response.json();
        if (!response.ok || !result.secure_url) {
          throw new Error(result?.error?.message || "Photograph upload failed.");
        }
        uploaded.push(result.secure_url);
      }
      setUrls((current) => [...current, ...uploaded].slice(0, 6));
      setStatus("Photographs uploaded.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Photograph upload failed.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  return (
    <div>
      <input type="hidden" name="photoUrls" value={urls.join("\n")} />
      <PhotoPickControl
        id="seller-photographs"
        accept={IMAGE_ACCEPT}
        multiple
        disabled={busy}
        onChange={onChange}
      />
      <p className="mt-2 text-sm text-muted">
        Click the button to pick photographs from this computer. JPG, PNG, WebP or iPhone HEIC. Large photographs are resized automatically.
      </p>
      {urls.length ? (
        <p className="mt-2 text-sm text-muted">
          {urls.length} photograph{urls.length === 1 ? "" : "s"} ready to submit.
        </p>
      ) : null}
      {status ? <p className="mt-2 text-sm text-muted">{status}</p> : null}
    </div>
  );
}
