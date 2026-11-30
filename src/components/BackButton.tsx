"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="inline-flex items-center gap-2 rounded-full border border-[#e4a3b3] bg-[#fffaf8] px-5 py-2.5 text-sm font-medium text-[#8f4b5b] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b56576]"
    >
      ← Go Back
    </button>
  );
}
