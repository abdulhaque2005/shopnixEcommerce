"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const CONFIRM_MS = 60 * 1000;
const COMPLETE_MS = 10 * 60 * 1000;

export default function OrderAutoStatusRefresher({
  status,
  createdAtIso,
}: {
  status: string;
  createdAtIso: string;
}) {
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());

  const isPending = status === "PENDING";
  const isInProgress = status === "CONFIRMED" || status === "SHIPPED";
  const shouldWatch = isPending || isInProgress;

  useEffect(() => {
    if (!shouldWatch) return;
    const createdMs = new Date(createdAtIso).getTime();
    const targetMs = createdMs + (isPending ? CONFIRM_MS : COMPLETE_MS);

    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= targetMs) {
        clearInterval(interval);
        router.refresh();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [shouldWatch, isPending, createdAtIso, router]);

  if (!shouldWatch) return null;

  const createdMs = new Date(createdAtIso).getTime();
  const targetMs = createdMs + (isPending ? CONFIRM_MS : COMPLETE_MS);
  const remainingSec = Math.max(0, Math.ceil((targetMs - now) / 1000));
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const formatted = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  return (
    <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#FFF1F6] px-3.5 py-1 text-xs font-medium text-[#BE185D]">
      <span className="h-2 w-2 animate-pulse rounded-full bg-[#EC4899]" />
      {isPending
        ? `Auto-confirming in ${formatted}`
        : `Completing order in ${formatted}`}
    </p>
  );
}
