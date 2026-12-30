"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useRouter } from "next/navigation";
import { deleteHomepageHero, saveHomepageHero } from "@/app/actions/admin";
import { useAdminToast } from "@/components/admin/AdminFeedback";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import PhotoPickControl from "@/components/forms/PhotoPickControl";
import { HOME_HERO } from "@/lib/media";
import { IMAGE_ACCEPT, prepareUploadImage } from "@/lib/prepare-upload-image";

const OUTPUT_WIDTH = 1920;
const OUTPUT_HEIGHT = 1080;

type CropState = {
  zoom: number;
  offsetX: number;
  offsetY: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

async function uploadCroppedPhoto(file: File) {
  const signResponse = await fetch("/api/admin/cloudinary-sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder: "pages" }),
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

  const response = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, {
    method: "POST",
    body: upload,
  });
  const result = await response.json();
  if (!response.ok || !result.secure_url || !result.public_id) {
    throw new Error(result?.error?.message || "Upload failed.");
  }
  return { url: result.secure_url as string, publicId: result.public_id as string };
}

export default function HomepageHeroManager({ currentUrl }: { currentUrl: string }) {
  const router = useRouter();
  const notify = useAdminToast();
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [crop, setCrop] = useState<CropState>({ zoom: 1, offsetX: 0, offsetY: 0 });
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const [frameSize, setFrameSize] = useState({ width: 0, height: 0 });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const showingDefault = currentUrl === HOME_HERO;

  useEffect(() => {
    return () => {
      if (sourceUrl.startsWith("blob:")) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  function coverScale(width: number, height: number, frameWidth: number, frameHeight: number, zoom: number) {
    if (!width || !height || !frameWidth || !frameHeight) return 1;
    return Math.max(frameWidth / width, frameHeight / height) * zoom;
  }

  function clampOffsets(
    next: CropState,
    width: number,
    height: number,
    frameWidth: number,
    frameHeight: number,
  ) {
    const scale = coverScale(width, height, frameWidth, frameHeight, next.zoom);
    const drawWidth = width * scale;
    const drawHeight = height * scale;
    return {
      zoom: next.zoom,
      offsetX: clamp(next.offsetX, frameWidth - drawWidth, 0),
      offsetY: clamp(next.offsetY, frameHeight - drawHeight, 0),
    };
  }

  function resetCrop(width = natural.width, height = natural.height) {
    const frame = frameRef.current;
    const frameWidth = frame?.clientWidth || frameSize.width;
    const frameHeight = frame?.clientHeight || frameSize.height;
    if (!width || !height || !frameWidth || !frameHeight) {
      setCrop({ zoom: 1, offsetX: 0, offsetY: 0 });
      return;
    }
    setFrameSize({ width: frameWidth, height: frameHeight });
    const scale = coverScale(width, height, frameWidth, frameHeight, 1);
    setCrop({
      zoom: 1,
      offsetX: (frameWidth - width * scale) / 2,
      offsetY: (frameHeight - height * scale) / 2,
    });
  }

  async function openSource(url: string) {
    if (sourceUrl.startsWith("blob:")) URL.revokeObjectURL(sourceUrl);
    setSourceUrl(url);
    setNatural({ width: 0, height: 0 });
    setCrop({ zoom: 1, offsetX: 0, offsetY: 0 });
    setStatus("Drag the photograph to choose the crop, then save.");
  }

  async function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setStatus("Preparing photograph...");
    try {
      const prepared = await prepareUploadImage(file);
      await openSource(URL.createObjectURL(prepared));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to open this photograph.");
    } finally {
      setBusy(false);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!sourceUrl) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      offsetX: crop.offsetX,
      offsetY: crop.offsetY,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    setCrop((current) =>
      clampOffsets(
        {
          zoom: current.zoom,
          offsetX: drag.offsetX + (event.clientX - drag.x),
          offsetY: drag.offsetY + (event.clientY - drag.y),
        },
        natural.width,
        natural.height,
        frameSize.width,
        frameSize.height,
      ),
    );
  }

  function onPointerUp() {
    dragRef.current = null;
  }

  function onZoom(value: number) {
    setCrop((current) =>
      clampOffsets(
        { ...current, zoom: value },
        natural.width,
        natural.height,
        frameSize.width,
        frameSize.height,
      ),
    );
  }

  async function croppedFile() {
    const image = imageRef.current;
    if (!image || !natural.width || !frameSize.width) throw new Error("Open a photograph before saving.");
    const scale = coverScale(natural.width, natural.height, frameSize.width, frameSize.height, crop.zoom);
    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_WIDTH;
    canvas.height = OUTPUT_HEIGHT;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to crop this photograph.");
    context.drawImage(
      image,
      -crop.offsetX / scale,
      -crop.offsetY / scale,
      frameSize.width / scale,
      frameSize.height / scale,
      0,
      0,
      OUTPUT_WIDTH,
      OUTPUT_HEIGHT,
    );
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.88);
    });
    if (!blob) throw new Error("Unable to crop this photograph.");
    return new File([blob], "homepage-hero.jpg", { type: "image/jpeg" });
  }

  async function saveCrop() {
    setBusy(true);
    setStatus("Saving homepage photograph...");
    try {
      const file = await croppedFile();
      const uploaded = await uploadCroppedPhoto(file);
      await saveHomepageHero(uploaded);
      if (sourceUrl.startsWith("blob:")) URL.revokeObjectURL(sourceUrl);
      setSourceUrl("");
      setStatus("Homepage photograph updated.");
      notify("Homepage photograph updated.");
      router.refresh();
    } catch (error) {
      const text = error instanceof Error ? error.message : "Unable to save the homepage photograph.";
      setStatus(text);
      notify(text, "error");
    } finally {
      setBusy(false);
    }
  }

  async function removePhoto() {
    if (!window.confirm("Remove the current homepage photograph and restore the default picture?")) return;
    setBusy(true);
    setStatus("Removing homepage photograph...");
    try {
      await deleteHomepageHero();
      if (sourceUrl.startsWith("blob:")) URL.revokeObjectURL(sourceUrl);
      setSourceUrl("");
      setStatus("Default homepage photograph restored.");
      notify("Default homepage photograph restored.");
      router.refresh();
    } catch (error) {
      const text = error instanceof Error ? error.message : "Unable to remove the homepage photograph.";
      setStatus(text);
      notify(text, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-6 border border-line bg-white p-5">
      <p className="font-medium">Homepage photograph</p>
      <p className="mt-1 text-sm text-muted">
        This picture appears at the top of the homepage. Choose a new photograph, crop it, then save.
      </p>

      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-soft">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={currentUrl} alt="Current homepage photograph" className="aspect-[16/9] w-full object-cover" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <PhotoPickControl
          accept={IMAGE_ACCEPT}
          multiple={false}
          disabled={busy}
          label="Choose photograph"
          onChange={onPick}
        />
        <AdminSubmitButton
          className="btn btn-outline"
          type="button"
          busy={busy}
          onClick={() => openSource(currentUrl)}
        >
          Crop current photo
        </AdminSubmitButton>
        <AdminSubmitButton
          className="btn btn-outline"
          type="button"
          busy={busy}
          disabled={showingDefault}
          onClick={removePhoto}
        >
          Delete photo
        </AdminSubmitButton>
      </div>

      {sourceUrl ? (
        <div className="mt-5 grid gap-3">
          <div
            ref={frameRef}
            className="relative aspect-[16/9] cursor-grab overflow-hidden rounded-xl border border-line bg-black active:cursor-grabbing"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imageRef}
              src={sourceUrl}
              alt="Photograph to crop"
              crossOrigin={sourceUrl.startsWith("http") ? "anonymous" : undefined}
              className="absolute max-w-none select-none"
              draggable={false}
              onLoad={(event) => {
                const image = event.currentTarget;
                setNatural({ width: image.naturalWidth, height: image.naturalHeight });
                resetCrop(image.naturalWidth, image.naturalHeight);
              }}
              style={{
                width: natural.width
                  ? natural.width * coverScale(natural.width, natural.height, frameSize.width, frameSize.height, crop.zoom)
                  : undefined,
                height: natural.height
                  ? natural.height * coverScale(natural.width, natural.height, frameSize.width, frameSize.height, crop.zoom)
                  : undefined,
                transform: `translate(${crop.offsetX}px, ${crop.offsetY}px)`,
              }}
            />
          </div>
          <label>
            <span className="mb-1 block text-sm font-medium">Zoom</span>
            <input
              className="w-full"
              type="range"
              min="1"
              max="3"
              step="0.01"
              value={crop.zoom}
              onChange={(event) => onZoom(Number(event.target.value))}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <AdminSubmitButton className="btn btn-gold" type="button" busy={busy} onClick={saveCrop}>
              Save cropped photo
            </AdminSubmitButton>
            <AdminSubmitButton
              className="btn btn-outline"
              type="button"
              busy={busy}
              onClick={() => {
                if (sourceUrl.startsWith("blob:")) URL.revokeObjectURL(sourceUrl);
                setSourceUrl("");
                setStatus("");
              }}
            >
              Cancel crop
            </AdminSubmitButton>
          </div>
        </div>
      ) : null}

      {status ? <p className="mt-3 text-sm text-muted">{status}</p> : null}
    </div>
  );
}
