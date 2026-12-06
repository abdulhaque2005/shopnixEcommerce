"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-types";

const LazyProduct3DViewer = dynamic(
  () => import("@/components/Product3DViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[320px] w-full flex-1 items-center justify-center rounded-[1.75rem] bg-[#F5F4F0] sm:min-h-[360px] lg:min-h-[400px]">
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#E5E2DC] bg-white px-5 py-3 shadow-xs">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#3B1726]/20 border-t-[#3B1726]" />
          <span className="text-xs font-medium text-[#3B1726]">
            Initializing 3D studio...
          </span>
        </div>
      </div>
    ),
  },
);

export default function ProductStage({
  product,
  activeModelUrl,
}: {
  product: CatalogProduct;
  activeModelUrl?: string;
}) {
  const images = useMemo(
    () => (product.images?.length > 0 ? product.images : [product.thumbnail]),
    [product.images, product.thumbnail],
  );
  const resolvedModelUrl = activeModelUrl || product.model3dUrl;
  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [zoomScale, setZoomScale] = useState(1);
  const [viewMode, setViewMode] = useState<"3d" | "photos">(
    resolvedModelUrl ? "3d" : "photos",
  );
  const [failedModelUrl, setFailedModelUrl] = useState<string | null>(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const [dragTilt, setDragTilt] = useState({ x: 0, y: 0 });
  const dragStartX = useRef<number | null>(null);

  const effectiveIndex = Math.max(0, images.indexOf(selectedImage));
  const effectiveImage = images[effectiveIndex] ?? images[0];
  const modelFailed =
    Boolean(resolvedModelUrl) && failedModelUrl === resolvedModelUrl;
  const show3D =
    Boolean(resolvedModelUrl) && !modelFailed && viewMode === "3d";

  useEffect(() => {
    if (!autoSpin || show3D || images.length <= 1) return;
    const timer = setInterval(() => {
      setSelectedImage((prev) => {
        const idx = Math.max(0, images.indexOf(prev));
        return images[(idx + 1) % images.length];
      });
    }, 1100);
    return () => clearInterval(timer);
  }, [autoSpin, show3D, images]);

  function stepImage(delta: number) {
    if (images.length <= 1) return;
    setAutoSpin(false);
    const nextIdx = (effectiveIndex + delta + images.length) % images.length;
    setSelectedImage(images[nextIdx]);
    setZoomScale(1);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;
    dragStartX.current = event.clientX;
    setAutoSpin(false);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setDragTilt({ x: -relY * 6, y: relX * 8 });

    if (dragStartX.current === null || images.length <= 1) return;
    const diff = event.clientX - dragStartX.current;
    if (Math.abs(diff) >= 48) {
      stepImage(diff > 0 ? 1 : -1);
      dragStartX.current = event.clientX;
    }
  }

  function handlePointerUpOrLeave() {
    dragStartX.current = null;
    setDragTilt({ x: 0, y: 0 });
  }

  return (
    <div className="flex h-full w-full flex-col gap-3">
      {resolvedModelUrl && !modelFailed && (
        <div className="flex items-center justify-between">
          <div className="inline-flex rounded-full border border-[#E5E2DC] bg-[#F5F4F0] p-1">
            <button
              type="button"
              aria-pressed={viewMode === "3d"}
              onClick={() => setViewMode("3d")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                viewMode === "3d"
                  ? "bg-[#1C1917] text-white shadow-xs"
                  : "text-[#57534E] hover:text-[#1C1917]"
              }`}
            >
              3D View
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "photos"}
              onClick={() => setViewMode("photos")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                viewMode === "photos"
                  ? "bg-[#1C1917] text-white shadow-xs"
                  : "text-[#57534E] hover:text-[#1C1917]"
              }`}
            >
              Photos ({images.length})
            </button>
          </div>
        </div>
      )}

      {show3D && resolvedModelUrl ? (
        <LazyProduct3DViewer
          modelUrl={resolvedModelUrl}
          productTitle={product.title}
          onModelError={() => {
            setFailedModelUrl(resolvedModelUrl);
            setViewMode("photos");
          }}
        />
      ) : (
        <div className="flex w-full flex-1 flex-col gap-2">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrLeave}
            onPointerLeave={handlePointerUpOrLeave}
            className="group relative min-h-[280px] w-full flex-1 cursor-grab overflow-hidden rounded-[1.75rem] border border-[#E7E5E0] bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#F5F4F0_68%,#ECEAE4_100%)] shadow-[0_20px_50px_-24px_rgba(28,25,23,0.14)] active:cursor-grabbing sm:min-h-[320px] lg:min-h-[360px]"
          >
            {/* Subtle top studio suspension cord */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 z-10 h-8 w-px -translate-x-1/2 bg-[#C8C3BA]"
            />

            {/* Clean Studio View pill */}
            <div className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-[#E5E2DC] bg-white/90 px-3 py-1.5 text-[11px] font-medium text-[#57534E] shadow-xs backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1C1917]" />
              {images.length > 1
                ? "Studio View · Drag to rotate angles"
                : "Studio View"}
            </div>

            {/* Interactive Zoom Controls */}
            <div className="absolute right-4 top-4 z-10 flex items-center gap-1 rounded-full border border-[#E5E2DC] bg-white/90 p-1 shadow-xs backdrop-blur-sm">
              <button
                type="button"
                onClick={() =>
                  setZoomScale((s) => Math.min(1.6, Number((s + 0.25).toFixed(2))))
                }
                disabled={zoomScale >= 1.6}
                aria-label="Zoom in"
                className="grid h-7 w-7 place-items-center rounded-full text-sm font-semibold text-[#1C1917] transition hover:bg-[#F5F4F0] disabled:opacity-40"
              >
                +
              </button>
              <button
                type="button"
                onClick={() =>
                  setZoomScale((s) => Math.max(1, Number((s - 0.25).toFixed(2))))
                }
                disabled={zoomScale <= 1}
                aria-label="Zoom out"
                className="grid h-7 w-7 place-items-center rounded-full text-sm font-semibold text-[#1C1917] transition hover:bg-[#F5F4F0] disabled:opacity-40"
              >
                −
              </button>
              {zoomScale > 1 && (
                <button
                  type="button"
                  onClick={() => setZoomScale(1)}
                  className="rounded-full px-2.5 py-1 text-[11px] font-medium text-[#57534E] transition hover:bg-[#F5F4F0] hover:text-[#1C1917]"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Previous / Next image arrows when multiple images exist */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepImage(-1)}
                  aria-label="Previous product image"
                  className="absolute left-3 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-[#E5E2DC] bg-white/90 text-[#1C1917] shadow-xs backdrop-blur-sm transition hover:scale-105 hover:bg-white"
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    ‹
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => stepImage(1)}
                  aria-label="Next product image"
                  className="absolute right-3 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-[#E5E2DC] bg-white/90 text-[#1C1917] shadow-xs backdrop-blur-sm transition hover:scale-105 hover:bg-white"
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    ›
                  </span>
                </button>
              </>
            )}

            <div
              className="relative h-full w-full transition-transform duration-300 ease-out"
              style={{
                transform: `perspective(1000px) rotateX(${dragTilt.x}deg) rotateY(${dragTilt.y}deg) scale(${zoomScale})`,
              }}
            >
              <Image
                src={effectiveImage}
                alt={product.title}
                fill
                loading="eager"
                draggable={false}
                sizes="(max-width: 640px) 100vw, 55vw"
                className="select-none object-contain p-2 sm:p-4"
              />
            </div>

            {/* Bottom Angle Pill Switcher + Auto Spin */}
            {images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 z-10 flex max-w-[92%] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-[#E5E2DC] bg-white/95 p-1 shadow-sm backdrop-blur-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {images.slice(0, 4).map((image, idx) => (
                  <button
                    key={`${image}-pill-${idx}`}
                    type="button"
                    onClick={() => {
                      setAutoSpin(false);
                      setSelectedImage(image);
                      setZoomScale(1);
                    }}
                    className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
                      effectiveIndex === idx && !autoSpin
                        ? "bg-[#1C1917] text-white"
                        : "text-[#57534E] hover:bg-[#F5F4F0] hover:text-[#1C1917]"
                    }`}
                  >
                    {idx === 0 ? "Front" : `Angle ${idx + 1}`}
                  </button>
                ))}
                <span
                  aria-hidden="true"
                  className="mx-0.5 h-3.5 w-px shrink-0 bg-[#E5E2DC]"
                />
                <button
                  type="button"
                  aria-pressed={autoSpin}
                  onClick={() => setAutoSpin((prev) => !prev)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
                    autoSpin
                      ? "bg-[#EC4899] text-white"
                      : "text-[#57534E] hover:bg-[#F5F4F0] hover:text-[#1C1917]"
                  }`}
                >
                  {autoSpin ? "Spinning" : "360° Spin"}
                </button>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={effectiveImage === image}
                  onClick={() => {
                    setAutoSpin(false);
                    setSelectedImage(image);
                    setZoomScale(1);
                  }}
                  className={`relative aspect-square w-full overflow-hidden rounded-2xl border bg-[#F5F4F0] transition ${
                    effectiveImage === image
                      ? "border-[#1C1917] ring-2 ring-[#1C1917]/20"
                      : "border-[#E5E2DC] hover:border-[#78716C]"
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${product.title} view ${index + 1}`}
                    fill
                    loading={index === 0 ? "eager" : "lazy"}
                    sizes="(max-width: 640px) 25vw, 120px"
                    className="object-contain p-1.5"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
