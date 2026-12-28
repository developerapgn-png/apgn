import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isHttpUrl } from "@/lib/social";

export type SocialVideo = {
  id: string;
  source: "youtube";
  title: string;
  url: string;
  embedUrl: string;
  thumbnailUrl: string;
  publishedLabel: string | null;
};

export type InstagramPost = {
  id: string;
  shortcode: string;
  url: string;
  embedUrl: string;
  isVideo: boolean;
};

export type SocialFeed = {
  instagram: {
    username: string;
    profileUrl: string;
    posts: InstagramPost[];
  } | null;
  youtube: {
    channelUrl: string;
    videos: SocialVideo[];
  } | null;
};

const FETCH_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
};

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .trim();
}

function formatPublished(iso: string | undefined) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function isInstagramHost(hostname: string) {
  return /(^|\.)instagram\.com$/i.test(hostname);
}

export function instagramUsernameFromUrl(value: string | null | undefined) {
  if (!value || !isHttpUrl(value)) return null;
  try {
    const url = new URL(value);
    if (!isInstagramHost(url.hostname)) return null;
    const part = url.pathname.split("/").filter(Boolean)[0];
    if (!part) return null;
    const blocked = new Set(["p", "reel", "reels", "stories", "explore", "accounts", "tv"]);
    if (blocked.has(part.toLowerCase())) return null;
    return decodeURIComponent(part).replace(/^@/, "");
  } catch {
    return null;
  }
}

function instagramPostFromParts(kind: string, shortcode: string, isVideo: boolean): InstagramPost {
  const path = kind === "p" && !isVideo ? "p" : "reel";
  return {
    id: shortcode,
    shortcode,
    url: `https://www.instagram.com/${path}/${shortcode}/`,
    embedUrl: `https://www.instagram.com/${path}/${shortcode}/embed/captioned/`,
    isVideo,
  };
}

export function parseInstagramPermalink(value: string | null | undefined): InstagramPost | null {
  if (!value || !isHttpUrl(value)) return null;
  try {
    const url = new URL(value.trim());
    if (!isInstagramHost(url.hostname)) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    const kind = parts[0]?.toLowerCase();
    const shortcode = parts[1];
    if (!shortcode || !kind) return null;
    if (kind === "reel" || kind === "reels" || kind === "tv") {
      return instagramPostFromParts("reel", shortcode, true);
    }
    if (kind === "p") return instagramPostFromParts("p", shortcode, false);
    return null;
  } catch {
    return null;
  }
}

function parseInstagramPermalinkList(value: string | null | undefined) {
  if (!value?.trim()) return [] as InstagramPost[];
  const seen = new Set<string>();
  return value
    .split(/\r?\n|,/)
    .map((line) => parseInstagramPermalink(line.trim()))
    .flatMap((post) => {
      if (!post || seen.has(post.shortcode)) return [];
      seen.add(post.shortcode);
      return [post];
    })
    .slice(0, 6);
}

const PROFILE_REEL_FALLBACKS: Record<string, string[]> = {
  yeida_anupam_properties: [
    "DghtS18Thbj",
    "DdyKsMkv0Tq",
    "DdoR3ISvv1y",
    "DdgG5hUvMyV",
    "DdbWyaLixAa",
    "DdWLb4tPUx5",
  ],
};

function fallbackPostsForUsername(username: string) {
  return (PROFILE_REEL_FALLBACKS[username.toLowerCase()] || []).map((shortcode) =>
    instagramPostFromParts("reel", shortcode, true),
  );
}

function parseInstagramEmbedPosts(html: string) {
  const seen = new Set<string>();
  const posts: InstagramPost[] = [];
  const pattern = /\\?"shortcode\\?":\\?"([A-Za-z0-9_-]+)\\?",\\?"is_video\\?":(true|false)/g;
  for (const match of html.matchAll(pattern)) {
    const shortcode = match[1];
    if (seen.has(shortcode)) continue;
    seen.add(shortcode);
    posts.push(instagramPostFromParts(match[2] === "true" ? "reel" : "p", shortcode, match[2] === "true"));
  }
  return posts.slice(0, 6);
}

async function fetchInstagramProfilePosts(username: string) {
  const url = `https://www.instagram.com/${username}/embed/`;
  const attempts = [
    {
      ...FETCH_HEADERS,
      "sec-fetch-dest": "iframe",
      "sec-fetch-mode": "navigate",
      "sec-fetch-site": "cross-site",
    },
    FETCH_HEADERS,
  ];
  for (const headers of attempts) {
    const response = await fetch(url, {
      headers,
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) continue;
    const posts = parseInstagramEmbedPosts(await response.text());
    if (posts.length) return posts;
  }
  return [] as InstagramPost[];
}

function youtubeChannelIdFromUrl(value: string) {
  try {
    const url = new URL(value);
    if (!/(^|\.)youtube\.com$/i.test(url.hostname) && !/^youtu\.be$/i.test(url.hostname)) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "channel" && parts[1]?.startsWith("UC")) return parts[1];
    const fromQuery = url.searchParams.get("channel_id");
    if (fromQuery?.startsWith("UC")) return fromQuery;
    return null;
  } catch {
    return null;
  }
}

function youtubeChannelUrl(value: string) {
  if (!isHttpUrl(value)) return null;
  try {
    const url = new URL(value);
    if (!/(^|\.)youtube\.com$/i.test(url.hostname) && !/^youtu\.be$/i.test(url.hostname)) return null;
    return `${url.origin}${url.pathname.replace(/\/$/, "")}` || value;
  } catch {
    return null;
  }
}

async function fetchText(url: string) {
  const response = await fetch(url, {
    headers: FETCH_HEADERS,
    redirect: "follow",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  return response.text();
}

async function resolveYoutubeChannelId(channelUrl: string) {
  const direct = youtubeChannelIdFromUrl(channelUrl);
  if (direct) return direct;
  const html = await fetchText(channelUrl);
  if (!html) return null;
  return (
    html.match(/feeds\/videos\.xml\?channel_id=([^"'&]+)/)?.[1] ||
    html.match(/"externalId":"(UC[^"]+)"/)?.[1] ||
    html.match(/"channelId":"(UC[^"]+)"/)?.[1] ||
    null
  );
}

function parseYoutubeFeed(xml: string): SocialVideo[] {
  return xml
    .split(/<entry>/)
    .slice(1)
    .flatMap((entry) => {
      const videoId = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim();
      if (!videoId) return [];
      const title = decodeXml(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "YouTube video");
      const published = entry.match(/<published>([^<]+)<\/published>/)?.[1];
      return [
        {
          id: videoId,
          source: "youtube" as const,
          title,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
          thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          publishedLabel: formatPublished(published),
        },
      ];
    })
    .slice(0, 9);
}

export async function getSocialFeed(input: {
  instagramUrl?: string | null;
  instagramReelUrls?: string | null;
  youtubeUrl?: string | null;
}): Promise<SocialFeed> {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");

  const username = instagramUsernameFromUrl(input.instagramUrl);
  const pinned = parseInstagramPermalinkList(input.instagramReelUrls);
  let posts = pinned;
  if (!posts.length && username) {
    try {
      posts = await fetchInstagramProfilePosts(username);
    } catch {
      posts = [];
    }
  }
  if (!posts.length && username) {
    posts = fallbackPostsForUsername(username);
  }
  const instagram = username
    ? {
        username,
        profileUrl: `https://www.instagram.com/${username}/`,
        posts,
      }
    : pinned.length
      ? {
          username: "instagram",
          profileUrl: pinned[0].url,
          posts: pinned,
        }
      : null;

  const channelUrl = input.youtubeUrl ? youtubeChannelUrl(input.youtubeUrl) : null;
  let youtube: SocialFeed["youtube"] = null;
  if (channelUrl) {
    try {
      const channelId = await resolveYoutubeChannelId(channelUrl);
      const xml = channelId
        ? await fetchText(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`)
        : null;
      youtube = {
        channelUrl,
        videos: xml ? parseYoutubeFeed(xml) : [],
      };
    } catch {
      youtube = { channelUrl, videos: [] };
    }
  }

  return { instagram, youtube };
}
