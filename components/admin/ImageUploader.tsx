"use client";

import { useState } from "react";

export default function ImageUploader({
  folder,
  onUploaded,
}: {
  folder: "properties" | "projects" | "blogs" | "settings" | "pages";
  onUploaded: (result: { url: string; publicId: string }) => void | Promise<void>;
}) {
  const [status, setStatus] = useState("");

  async function uploadFile(file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Use a JPG, PNG or WebP image.");
    }
    if (file.size > 8 * 1024 * 1024) {
      throw new Error("Images must be 8MB or smaller.");
    }

    const signResponse = await fetch("/api/admin/cloudinary-sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder }),
    });
    const signed = await signResponse.json();
    if (!signResponse.ok) {
      throw new Error(signed.error || "Unable to start upload.");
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
    if (!response.ok) {
      throw new Error("Upload failed.");
    }
    await onUploaded({ url: result.secure_url, publicId: result.public_id });
  }

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setStatus(files.length > 1 ? `Uploading ${files.length} images...` : "Uploading...");
    try {
      for (const file of files) {
        await uploadFile(file);
      }
      setStatus(files.length > 1 ? "Images uploaded." : "Uploaded.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <div>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        aria-label="Upload images"
        onChange={onChange}
      />
      {status ? <p className="mt-2 text-sm text-muted">{status}</p> : null}
    </div>
  );
}
