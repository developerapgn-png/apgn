"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Download, ImageOff, Minus, Plus, X, ZoomIn } from "lucide-react";
import { slugify } from "@/lib/format";

export function NoMapImage() {
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1.5 bg-[#f6f3ec] px-2 text-center sm:gap-2 sm:px-3">
      <ImageOff className="h-5 w-5 text-gold/80 sm:h-7 sm:w-7" />
      <p className="text-xs font-medium text-muted sm:text-sm">No image found</p>
    </div>
  );
}

export function MapCardImage({
  src,
  alt,
  sizes,
}: {
  src: string;
  alt: string;
  sizes: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <NoMapImage />;
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f6f3ec]">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-contain"
        sizes={sizes}
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export default function MapPhotoViewer({
  src,
  alt,
  heading,
  variant = "card",
  framed = false,
}: {
  src: string;
  alt: string;
  heading: string;
  variant?: "card" | "banner";
  framed?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const filename = `${slugify(heading) || "site-map"}-map.jpg`;

  function resetView() {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }

  function close() {
    setOpen(false);
    resetView();
  }

  function zoomBy(delta: number) {
    setScale((current) => {
      const next = Math.min(5, Math.max(1, Number((current + delta).toFixed(2))));
      if (next === 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  }

  async function downloadMap() {
    try {
      const response = await fetch(src);
      if (!response.ok) throw new Error("download failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.open(src, "_blank", "noopener,noreferrer");
    }
  }

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setScale(1);
        setOffset({ x: 0, y: 0 });
      }
      if (event.key === "+" || event.key === "=") zoomBy(0.25);
      if (event.key === "-" || event.key === "_") zoomBy(-0.25);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const card = variant === "card";
  const missing = failed || !src;
  const frameClass = framed ? "overflow-hidden rounded-lg border-2 border-gold bg-white sm:rounded-xl sm:border-[3px]" : "";

  const imageButton = card ? (
    <button
      type="button"
      className="relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-[#f6f3ec] text-left"
      onClick={() => setOpen(true)}
      aria-label={`Zoom ${heading} map`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        className="object-contain"
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        onError={() => setFailed(true)}
      />
    </button>
  ) : (
    <button
      type="button"
      className="block w-full cursor-zoom-in overflow-hidden bg-[#f6f3ec] text-left"
      onClick={() => setOpen(true)}
      aria-label={`Zoom ${heading} map`}
    >
      <Image
        src={src}
        alt={alt}
        width={1600}
        height={1000}
        className="h-auto w-full object-contain"
        sizes="(max-width: 1024px) 100vw, 1100px"
        onError={() => setFailed(true)}
      />
    </button>
  );

  return (
    <>
      <div className="flex w-full flex-col">
        {missing ? (
          <NoMapImage />
        ) : frameClass ? (
          <div className={frameClass}>{imageButton}</div>
        ) : (
          imageButton
        )}
        {missing ? null : (
          <div
            className={
              framed
                ? "mt-3 grid grid-cols-2 divide-x divide-line overflow-hidden rounded-xl border border-line bg-[#fbfaf7]"
                : "grid grid-cols-2 divide-x divide-line border-t border-line bg-[#fbfaf7]"
            }
          >
            <button
              type="button"
              className="inline-flex min-w-0 items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-gold/12 hover:text-gold-deep sm:gap-2 sm:px-2 sm:py-2.5 sm:text-xs"
              onClick={() => setOpen(true)}
            >
              <ZoomIn className="h-3.5 w-3.5 shrink-0 text-gold-deep sm:h-4 sm:w-4" />
              Zoom
            </button>
            <button
              type="button"
              className="inline-flex min-w-0 items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-gold/12 hover:text-gold-deep sm:gap-2 sm:px-2 sm:py-2.5 sm:text-xs"
              onClick={downloadMap}
            >
              <Download className="h-3.5 w-3.5 shrink-0 text-gold-deep sm:h-4 sm:w-4" />
              Download
            </button>
          </div>
        )}
      </div>

      {open ? (
        <div className="fixed inset-0 z-[80] flex flex-col bg-black/92 pb-[3.75rem] text-white xl:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-4">
            <p className="min-w-0 flex-1 truncate text-sm font-medium">{heading}</p>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button type="button" className="btn btn-ghost min-h-9 px-2.5 py-1 text-xs sm:px-3" onClick={() => zoomBy(-0.25)}>
                <Minus className="h-4 w-4" />
                Zoom out
              </button>
              <button type="button" className="btn btn-ghost min-h-9 px-2.5 py-1 text-xs sm:px-3" onClick={() => zoomBy(0.25)}>
                <Plus className="h-4 w-4" />
                Zoom in
              </button>
              <button type="button" className="btn btn-ghost min-h-9 px-2.5 py-1 text-xs sm:px-3" onClick={resetView}>
                Reset
              </button>
              <button type="button" className="btn btn-gold min-h-9 px-2.5 py-1 text-xs sm:px-3" onClick={downloadMap}>
                <Download className="h-4 w-4" />
                Download
              </button>
              <button type="button" className="btn btn-ghost min-h-9 px-2.5 py-1 text-xs sm:px-3" onClick={close}>
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
          </div>
          <div
            className="relative min-h-0 flex-1 cursor-grab overflow-hidden active:cursor-grabbing"
            onWheel={(event) => {
              event.preventDefault();
              zoomBy(event.deltaY > 0 ? -0.2 : 0.2);
            }}
            onPointerDown={(event) => {
              if (scale <= 1) return;
              drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (!drag.current) return;
              setOffset({
                x: drag.current.ox + (event.clientX - drag.current.x),
                y: drag.current.oy + (event.clientY - drag.current.y),
              });
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              draggable={false}
              className="mx-auto h-full max-h-full w-auto max-w-none select-none object-contain"
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                transformOrigin: "center center",
              }}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
