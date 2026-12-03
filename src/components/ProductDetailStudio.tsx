"use client";

import { useState } from "react";
import ProductInfoPanel from "@/components/ProductInfoPanel";
import ProductStage from "@/components/ProductStage";
import type { CatalogProduct } from "@/lib/catalog-types";

export default function ProductDetailStudio({
  product,
}: {
  product: CatalogProduct;
}) {
  const [activeModelUrl, setActiveModelUrl] = useState<string | undefined>(
    product.model3dUrl,
  );

  return (
    <div className="grid gap-6 md:grid-cols-[0.95fr_1.15fr] md:items-stretch md:gap-8 lg:gap-10">
      <div className="order-2 flex h-full w-full flex-col md:order-1">
        <ProductInfoPanel
          product={product}
          onModelChange={setActiveModelUrl}
        />
      </div>
      <div className="order-1 flex h-full w-full flex-col md:order-2">
        <ProductStage product={product} activeModelUrl={activeModelUrl} />
      </div>
    </div>
  );
}
