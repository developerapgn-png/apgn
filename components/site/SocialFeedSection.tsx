import SocialFeed from "@/components/site/SocialFeed";
import { getSocialFeed } from "@/lib/social-feed";

export default async function SocialFeedSection({
  instagramUrl,
  instagramReelUrls,
  youtubeUrl,
}: {
  instagramUrl?: string | null;
  instagramReelUrls?: string | null;
  youtubeUrl?: string | null;
}) {
  const feed = await getSocialFeed({ instagramUrl, instagramReelUrls, youtubeUrl });
  if (!feed.instagram && !feed.youtube) return null;
  return <SocialFeed feed={feed} />;
}

export function SocialFeedFallback() {
  return (
    <section className="social-media-section border-t border-white/10 pt-9 pb-10 md:pt-10 md:pb-12">
      <div className="container-wide">
        <div className="h-10 max-w-md rounded bg-white/10" />
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="social-embed-frame rounded-xl bg-white/10" />
          ))}
        </div>
      </div>
    </section>
  );
}
