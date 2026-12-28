"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ExternalLink, Play, X } from "lucide-react";
import { YoutubeAppIcon } from "@/components/site/BrandIcons";
import type { InstagramPost, SocialFeed, SocialVideo } from "@/lib/social-feed";

type Tab = "all" | "instagram" | "youtube";
type FeedCard =
  | { kind: "instagram"; post: InstagramPost }
  | { kind: "youtube"; video: SocialVideo };

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "instagram", label: "Instagram" },
  { id: "youtube", label: "YouTube" },
];

function cardsForTab(feed: SocialFeed, tab: Tab): FeedCard[] {
  const instagram = (feed.instagram?.posts || []).map((post) => ({ kind: "instagram" as const, post }));
  const youtube = (feed.youtube?.videos || []).map((video) => ({ kind: "youtube" as const, video }));
  if (tab === "instagram") return instagram.slice(0, 3);
  if (tab === "youtube") return youtube.slice(0, 3);

  const mixed: FeedCard[] = [];
  let i = 0;
  let y = 0;
  while (mixed.length < 3 && (i < instagram.length || y < youtube.length)) {
    if (i < instagram.length) mixed.push(instagram[i++]);
    if (mixed.length >= 3) break;
    if (y < youtube.length) mixed.push(youtube[y++]);
  }
  return mixed;
}

export default function SocialFeed({ feed }: { feed: SocialFeed }) {
  const [tab, setTab] = useState<Tab>("all");
  const [playing, setPlaying] = useState<SocialVideo | null>(null);
  const cards = cardsForTab(feed, tab);

  useEffect(() => {
    if (!playing) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPlaying(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [playing]);

  return (
    <section className="social-media-section border-t border-white/10 pt-9 pb-10 text-white md:pt-10 md:pb-12">
      <div className="container-wide">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-gold">Social</p>
            <h2 className="headline mt-2">Anupam Properties on Social Media</h2>
            <span className="mt-4 block h-px w-16 bg-gold" aria-hidden="true" />
          </div>
          <div
            role="tablist"
            aria-label="Social feed"
            className="flex w-full max-w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/5 p-1 lg:w-auto"
          >
            {TABS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`min-h-10 flex-1 whitespace-nowrap rounded-full px-5 text-sm transition-colors lg:flex-none ${
                    active ? "bg-gold text-ink" : "text-silver hover:text-white"
                  }`}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {cards.length ? (
          <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {cards.map((card) =>
              card.kind === "instagram" ? (
                <li key={`ig-${card.post.id}`} className="min-h-0">
                  <InstagramCard post={card.post} />
                </li>
              ) : (
                <li key={`yt-${card.video.id}`} className="min-h-0">
                  <YoutubeCard video={card.video} onPlay={() => setPlaying(card.video)} />
                </li>
              ),
            )}
          </ul>
        ) : (
          <EmptyNetwork
            label={
              tab === "youtube"
                ? "Add the YouTube channel URL in admin settings to show videos here."
                : "Add the Instagram profile URL in admin settings to show reels here."
            }
          />
        )}
      </div>

      {playing ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={playing.title}
          onClick={() => setPlaying(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-xl border border-white/10 bg-black"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <p className="min-w-0 truncate text-sm font-medium">{playing.title}</p>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={playing.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-gold"
                >
                  Watch on YouTube
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-silver hover:bg-white/10 hover:text-white"
                  aria-label="Close video"
                  onClick={() => setPlaying(null)}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="relative aspect-video bg-black">
              <iframe
                src={`${playing.embedUrl}&autoplay=1`}
                title={playing.title}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function InstagramCard({ post }: { post: InstagramPost }) {
  return (
    <article className="social-media-card">
      <div className="social-embed-frame">
        <iframe
          src={post.embedUrl}
          title={post.isVideo ? `Instagram reel ${post.shortcode}` : `Instagram post ${post.shortcode}`}
          loading="lazy"
          referrerPolicy="origin-when-cross-origin"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        />
      </div>
    </article>
  );
}

function YoutubeCard({ video, onPlay }: { video: SocialVideo; onPlay: () => void }) {
  return (
    <article className="social-media-card">
      <button type="button" className="social-video-frame group w-full" onClick={onPlay}>
        <Image src={video.thumbnailUrl} alt="" fill className="object-cover" sizes="(max-width: 1024px) 50vw, 33vw" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/10" />
        <span className="absolute top-3 left-3">
          <YoutubeAppIcon size={24} />
        </span>
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-gold text-ink shadow-lg transition-transform group-hover:scale-105">
            <Play className="h-6 w-6 translate-x-px fill-current" />
          </span>
        </span>
        <span className="absolute inset-x-0 bottom-0 p-4 text-left">
          <span className="line-clamp-2 text-sm font-medium leading-6">{video.title}</span>
        </span>
        <span className="sr-only">Play {video.title}</span>
      </button>
    </article>
  );
}

function EmptyNetwork({ label }: { label: string }) {
  return (
    <div className="mt-8 rounded-xl border border-dashed border-white/15 bg-white/5 px-5 py-8 text-center">
      <p className="text-sm leading-7 text-silver">{label}</p>
    </div>
  );
}
