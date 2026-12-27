"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { recordVisitorPropertyInterest } from "@/app/actions/visitor-session";

export default function RecordPropertyInterest({ slug }: { slug: string }) {
  const router = useRouter();
  useEffect(() => {
    void recordVisitorPropertyInterest(slug).then((added) => {
      if (added) router.refresh();
    });
  }, [router, slug]);
  return null;
}
