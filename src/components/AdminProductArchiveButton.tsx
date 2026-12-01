"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminProductArchiveButton({ id }: { id: number }) {
  const router = useRouter();
  const [error, setError] = useState("");
  async function archive() {
    if (!window.confirm("Archive this product? It will disappear from the storefront, while existing order history remains intact.")) return;
    const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json() as { message?: string };
      setError(result.message || "Could not archive product.");
      return;
    }
    router.refresh();
  }
  return <div><button type="button" onClick={() => void archive()} className="text-xs font-semibold text-[#BE185D] hover:underline">Archive</button>{error && <p role="alert" className="mt-1 text-xs text-[#BE185D]">{error}</p>}</div>;
}
