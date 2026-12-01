"use client";

import Image from "next/image";
import { useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-types";

export default function ProductGallery({ product }: { product: CatalogProduct }) {
  const images = product.images?.length > 0 ? product.images : [product.thumbnail];
  const [selectedImage, setSelectedImage] = useState(images[0]);

  return (
    <div className="grid gap-3 sm:grid-cols-[76px_1fr]">
      <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col">
        {images.map((image, index) => (
          <button
            key={image}
            type="button"
            aria-label={`View product image ${index + 1}`}
            aria-pressed={selectedImage === image}
            onClick={() => setSelectedImage(image)}
            className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-[#FFF1F6] transition sm:h-[76px] sm:w-[76px] ${
              selectedImage === image
                ? "border-[#EC4899] ring-2 ring-[#EC4899]/20"
                : "border-[#FBCFE8]/60 hover:border-[#EC4899]"
            }`}
          >
            <Image
              src={image}
              alt={`${product.title} view ${index + 1}`}
              fill
              loading={index === 0 ? "eager" : "lazy"}
              sizes="76px"
              className="object-cover"
            />
          </button>
        ))}
      </div>
      <div className="group relative order-1 aspect-[4/4.5] cursor-zoom-in overflow-hidden rounded-2xl bg-[#FFF1F6] sm:order-2">
        <Image
          src={selectedImage}
          alt={product.title}
          fill
          loading="eager"
          sizes="(max-width: 640px) 100vw, 55vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.08] motion-reduce:transition-none"
        />
      </div>
    </div>
  );
}
