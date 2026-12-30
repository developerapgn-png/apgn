"use client";

import { useState } from "react";
import { useAdminToast } from "@/components/admin/AdminFeedback";
import PhotoPickControl from "@/components/forms/PhotoPickControl";
import { IMAGE_ACCEPT, prepareUploadImage } from "@/lib/prepare-upload-image";

export default function ImageUploader({
  folder,
  onUploaded,
  multiple = true,
}: {
  folder: "properties" | "projects" | "blogs" | "settings" | "pages" | "gallery" | "maps";
  onUploaded: (result: { url: string; publicId: string }) => void | Promise<void>;
  multiple?: boolean;
}) {
  const notify = useAdminToast();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function uploadFile(file: File) {
    const prepared = await prepareUploadImage(file);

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
    if (!response.ok || !result.secure_url || !result.public_id) {
      throw new Error(result?.error?.message || "Upload failed.");
    }
    await onUploaded({ url: result.secure_url, publicId: result.public_id });
  }

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setBusy(true);
    setStatus(files.length > 1 ? `Uploading ${files.length} photographs...` : "Uploading photograph...");
    try {
      for (const file of files) {
        await uploadFile(file);
      }
      const text = files.length > 1 ? "Photographs uploaded." : "Photograph uploaded.";
      setStatus(text);
      notify(text);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Upload failed.";
      setStatus(text);
      notify(text, "error");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  return (
    <div>
      <PhotoPickControl
        accept={IMAGE_ACCEPT}
        multiple={multiple}
        disabled={busy}
        onChange={onChange}
      />
      <p className="mt-2 text-sm text-muted">
        Click the button to pick photographs from this computer. JPG, PNG, WebP or iPhone HEIC. Large photographs are resized automatically.
      </p>
      {status ? <p className="mt-2 text-sm text-muted">{status}</p> : null}
    </div>
  );
}
