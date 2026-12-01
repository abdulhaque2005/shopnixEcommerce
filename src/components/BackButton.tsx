"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="inline-flex items-center gap-2 rounded-full border border-[#FBCFE8] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#BE185D] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EC4899]"
    >
      ← Go Back
    </button>
  );
}
