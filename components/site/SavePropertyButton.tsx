"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveVisitorFavorite } from "@/app/actions/visitor-session";

export default function SavePropertyButton({ slug, saved }: { slug: string; saved?: boolean }) {
  const router = useRouter();
  const [done, setDone] = useState(Boolean(saved));
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      className="btn btn-outline text-foreground"
      disabled={pending || done}
      onClick={async () => {
        setPending(true);
        await saveVisitorFavorite(slug);
        setDone(true);
        setPending(false);
        router.refresh();
      }}
    >
      {done ? "Saved" : pending ? "Saving..." : "Save property"}
    </button>
  );
}
