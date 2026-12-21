"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, Share2 } from "lucide-react";

function subscribe() {
  return () => {};
}

export default function ShareArticle({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = useSyncExternalStore(
    subscribe,
    () => new URL(path, window.location.origin).toString(),
    () => path,
  );

  function articleUrl() {
    return new URL(path, window.location.origin).toString();
  }

  async function copyLink() {
    const url = articleUrl();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function shareNative() {
    const url = articleUrl();
    if (navigator.share) {
      await navigator.share({ title, url });
      return;
    }
    await copyLink();
  }

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="mt-8 border-y border-line py-4">
      <p className="text-sm font-medium">Share this article</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-outline text-ink" onClick={copyLink}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Link copied" : "Copy link"}
        </button>
        <button type="button" className="btn btn-outline text-ink" onClick={shareNative}>
          <Share2 className="h-4 w-4" />
          Share
        </button>
        <a
          className="btn btn-outline text-ink"
          href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          data-share="whatsapp"
        >
          WhatsApp
        </a>
        <a
          className="btn btn-outline text-ink"
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Facebook
        </a>
        <a
          className="btn btn-outline text-ink"
          href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          X
        </a>
        <a
          className="btn btn-outline text-ink"
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
      </div>
    </div>
  );
}
