"use client";

import { useState } from "react";

export default function SellerPhotoUploader() {
  const [urls, setUrls] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []).slice(0, 6);
    if (!files.length) return;
    setStatus("Uploading photographs...");

    try {
      const uploaded: string[] = [];
      for (const file of files) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error("Use JPG, PNG or WebP photographs.");
        }
        if (file.size > 8 * 1024 * 1024) {
          throw new Error("Each photograph must be 8MB or smaller.");
        }

        const signResponse = await fetch("/api/seller/cloudinary-sign", { method: "POST" });
        const signed = await signResponse.json();
        if (!signResponse.ok) {
          throw new Error(signed.error || "Unable to start photograph upload.");
        }

        const upload = new FormData();
        upload.append("file", file);
        upload.append("api_key", signed.apiKey);
        upload.append("timestamp", String(signed.timestamp));
        upload.append("signature", signed.signature);
        upload.append("folder", signed.folder);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
          { method: "POST", body: upload },
        );
        const result = await response.json();
        if (!response.ok) throw new Error("Photograph upload failed.");
        uploaded.push(result.secure_url);
      }
      setUrls((current) => [...current, ...uploaded].slice(0, 6));
      setStatus("Photographs uploaded.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Photograph upload failed.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <div>
      <input type="hidden" name="photoUrls" value={urls.join("\n")} />
      <input
        id="seller-photographs"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        aria-label="Upload property photographs"
        onChange={onChange}
      />
      {urls.length ? (
        <p className="mt-2 text-sm text-muted">
          {urls.length} photograph{urls.length === 1 ? "" : "s"} ready to submit.
        </p>
      ) : null}
      {status ? <p className="mt-2 text-sm text-muted">{status}</p> : null}
    </div>
  );
}
