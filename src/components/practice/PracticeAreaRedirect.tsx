"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getPracticeSessionUrl } from "@/lib/practice-router";

export function PracticeAreaRedirect({ area }: { area: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const topic = searchParams.get("topic") ?? "";
    router.replace(getPracticeSessionUrl(encodeURIComponent(area), encodeURIComponent(topic)));
  }, [area, router, searchParams]);

  return null;
}
