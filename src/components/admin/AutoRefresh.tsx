"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Odświeża dane strony (RSC) co `intervalMs` — lista zamówień na żywo. */
export function AutoRefresh({ intervalMs = 15000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => router.refresh(), intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
