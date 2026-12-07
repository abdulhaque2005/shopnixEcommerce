"use client";

import Image from "next/image";
import { useEffect } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

const BAG_PALETTES = [
  {
    front: "#EB4D55",
    side: "#C9353D",
    fold: "#B02A31",
    inside: "#7F1D1D",
    glow: "rgba(235, 77, 85, 0.35)",
  },
  {
    front: "#E89F38",
    side: "#C68021",
    fold: "#A86814",
    inside: "#78350F",
    glow: "rgba(232, 159, 56, 0.35)",
  },
  {
    front: "#7BC5C1",
    side: "#59A39F",
    fold: "#438A86",
    inside: "#134E4A",
    glow: "rgba(123, 197, 193, 0.35)",
  },
  {
    front: "#F1A7A0",
    side: "#D6827A",
    fold: "#BA665E",
    inside: "#7F1D1D",
    glow: "rgba(241, 167, 160, 0.35)",
  },
] as const;

export default function BagAddedModal() {
  const lastAddedItem = useCartStore((state) => state.lastAddedItem);
  const items = useCartStore((state) => state.items);
  const dismissAddedModal = useCartStore((state) => state.dismissAddedModal);

  useEffect(() => {
    if (!lastAddedItem) return;
    const timer = setTimeout(() => {
      dismissAddedModal();
    }, 2200);
    return () => clearTimeout(timer);
  }, [lastAddedItem, dismissAddedModal]);

  if (!lastAddedItem) return null;

  const totalCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const palette = BAG_PALETTES[(totalCount - 1) % BAG_PALETTES.length] ?? BAG_PALETTES[0];

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <style>{`
        @keyframes epicStageLifecycle {
          0% { transform: scale(0.55) translateY(36px); opacity: 0; }
          16% { transform: scale(1.06) translateY(-6px); opacity: 1; }
          26% { transform: scale(1) translateY(0); opacity: 1; }
          82% { transform: scale(1) translateY(0); opacity: 1; }
          100% { transform: scale(0.82) translateY(-28px); opacity: 0; }
        }
        @keyframes productFlyIntoBag {
          0% { transform: translateY(-125px) scale(1.1) rotate(-12deg); opacity: 0; }
          24% { transform: translateY(-70px) scale(1) rotate(8deg); opacity: 1; }
          64% { transform: translateY(20px) scale(0.72) rotate(-3deg); opacity: 1; }
          100% { transform: translateY(58px) scale(0.45) rotate(0deg); opacity: 0; }
        }
        @keyframes bagImpactBounce {
          0%, 48% { transform: scale(1, 1) rotate(0deg); }
          58% { transform: scale(1.1, 0.9) translateY(7px) rotate(-1.5deg); }
          70% { transform: scale(0.96, 1.06) translateY(-4px) rotate(1.5deg); }
          82% { transform: scale(1.02, 0.99) translateY(0) rotate(0deg); }
          100% { transform: scale(1, 1) rotate(0deg); }
        }
        @keyframes auraBurst {
          0%, 48% { transform: scale(0.6); opacity: 0; }
          62% { transform: scale(1.25); opacity: 0.75; }
          100% { transform: scale(1.65); opacity: 0; }
        }
      `}</style>

      <div
        key={`${lastAddedItem.productId}-${lastAddedItem.variant ?? ""}-${totalCount}`}
        style={{
          animation:
            "epicStageLifecycle 2.2s cubic-bezier(0.22,1,0.36,1) forwards",
        }}
        className="relative flex flex-col items-center"
      >
        {/* Soft Aura Pulse */}
        <div
          aria-hidden="true"
          style={{
            animation: "auraBurst 1.8s ease-out forwards",
            backgroundColor: palette.glow,
          }}
          className="absolute top-14 h-48 w-48 rounded-full blur-2xl"
        />

        {/* Reference-Style 3D Tapered Paper Bag with Side Gusset & Dual Dark Handles */}
        <div
          style={{ animation: "bagImpactBounce 1.8s ease-out forwards" }}
          className="relative flex h-72 w-72 items-end justify-center"
        >
          {/* Ground shadow */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 h-5 w-48 rounded-full bg-[#1C1917]/20 blur-md"
          />

          {/* Back Handle + Open Bag Mouth */}
          <svg
            viewBox="0 0 260 260"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {/* Back curved dark handle (slightly offset) */}
            <path
              d="M98 84 C98 22, 164 22, 164 84"
              fill="none"
              stroke="#3F3431"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Dark open top mouth */}
            <polygon points="56,82 182,82 192,90 48,90" fill={palette.inside} />
          </svg>

          {/* Product Flying Into the Bag */}
          <div
            style={{
              animation:
                "productFlyIntoBag 1.65s cubic-bezier(0.22,1,0.36,1) forwards",
            }}
            className="absolute top-12 z-10 h-28 w-28 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-2xl"
          >
            <Image
              src={lastAddedItem.image}
              alt={lastAddedItem.title}
              fill
              sizes="112px"
              className="object-contain p-1.5"
            />
          </div>

          {/* Front Tapered Face + Right 3D Gusset + Bottom Fold Triangle + Front Handle */}
          <svg
            viewBox="0 0 260 260"
            className="relative z-20 h-full w-full drop-shadow-xl"
            aria-hidden="true"
          >
            {/* Front trapezoid face (narrower top, wider bottom) */}
            <polygon
              points="56,84 176,84 192,232 40,232"
              fill={palette.front}
            />
            {/* Right angled 3D side gusset */}
            <polygon
              points="176,84 196,84 222,232 192,232"
              fill={palette.side}
            />
            {/* Signature bottom folded gusset triangle */}
            <polygon
              points="192,232 207,212 222,232"
              fill={palette.fold}
            />
            {/* Front curved dark handle */}
            <path
              d="M84 96 C84 30, 148 30, 148 96"
              fill="none"
              stroke="#2C2220"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Handle attachment dots */}
            <circle cx="84" cy="96" r="3" fill="#1C1917" />
            <circle cx="148" cy="96" r="3" fill="#1C1917" />
            {/* Clean wordmark & count */}
            <text
              x="116"
              y="165"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="18"
              fontFamily="Georgia, serif"
              fontWeight="600"
              letterSpacing="3"
            >
              SHOPNIX
            </text>
            <text
              x="116"
              y="188"
              textAnchor="middle"
              fill="rgba(255,255,255,0.9)"
              fontSize="11"
              fontWeight="700"
              letterSpacing="1.8"
            >
              {totalCount} {totalCount === 1 ? "ITEM" : "ITEMS"}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
