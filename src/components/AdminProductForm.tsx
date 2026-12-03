"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { productInputSchema } from "@/lib/validations/product";

type FormValues = z.input<typeof productInputSchema>;
type ProductValues = z.output<typeof productInputSchema>;

const fieldClass = "mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] bg-white px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]";

export default function AdminProductForm({
  productId,
  initialValues,
}: {
  productId?: number;
  initialValues?: Partial<ProductValues>;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues, unknown, ProductValues>({
    resolver: zodResolver(productInputSchema),
    defaultValues: {
      title: initialValues?.title || "",
      slug: initialValues?.slug || "",
      description: initialValues?.description || "",
      price: initialValues?.price ?? 0,
      discountPercentage: initialValues?.discountPercentage ?? 0,
      stock: initialValues?.stock ?? 0,
      category: initialValues?.category || "",
      subCategory: initialValues?.subCategory || "",
      brand: initialValues?.brand || "",
      thumbnail: initialValues?.thumbnail || "",
      images: initialValues?.images || [],
      model3dUrl: initialValues?.model3dUrl || "",
      isActive: initialValues?.isActive ?? true,
      isFeatured: initialValues?.isFeatured ?? false,
    },
  });

  async function submit(values: ProductValues) {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(productId ? `/api/products/${productId}` : "/api/products", {
        method: productId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, images: values.images.length ? values.images : [values.thumbnail] }),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) {
        setMessage(result.message || "Could not save product.");
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      console.error("Could not save product:", error);
      setMessage("The product service could not be reached.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="mt-6 grid max-w-3xl gap-4 rounded-2xl border border-[#FCE7F3] bg-white p-5 sm:grid-cols-2 sm:p-7">
      <label className="text-xs font-semibold text-[#7C5A67] sm:col-span-2">Product name<input {...register("title")} className={fieldClass} aria-describedby={errors.title ? "title-error" : undefined} />{errors.title && <span id="title-error" role="alert" className="mt-1 block text-[#BE185D]">{errors.title.message}</span>}</label>
      <label className="text-xs font-semibold text-[#7C5A67]">URL slug<input {...register("slug")} className={fieldClass} />{errors.slug && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.slug.message}</span>}</label>
      <label className="text-xs font-semibold text-[#7C5A67]">Brand<input {...register("brand")} className={fieldClass} /></label>
      <label className="text-xs font-semibold text-[#7C5A67]">Price<input type="number" step="0.01" {...register("price", { valueAsNumber: true })} className={fieldClass} />{errors.price && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.price.message}</span>}</label>
      <label className="text-xs font-semibold text-[#7C5A67]">Discount %<input type="number" step="0.1" {...register("discountPercentage", { valueAsNumber: true })} className={fieldClass} /></label>
      <label className="text-xs font-semibold text-[#7C5A67]">Stock<input type="number" {...register("stock", { valueAsNumber: true })} className={fieldClass} />{errors.stock && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.stock.message}</span>}</label>
      <label className="text-xs font-semibold text-[#7C5A67]">Category slug<input {...register("category")} className={fieldClass} /></label>
      <label className="text-xs font-semibold text-[#7C5A67]">Subcategory slug<input {...register("subCategory")} className={fieldClass} /></label>
      <label className="text-xs font-semibold text-[#7C5A67] sm:col-span-2">Main image URL<input {...register("thumbnail")} className={fieldClass} />{errors.thumbnail && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.thumbnail.message}</span>}</label>
      <label className="text-xs font-semibold text-[#7C5A67] sm:col-span-2">3D Model URL (.glb / .gltf)<input {...register("model3dUrl")} placeholder="/models/hoodie.glb" className={fieldClass} />{errors.model3dUrl && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.model3dUrl.message}</span>}</label>
      <label className="text-xs font-semibold text-[#7C5A67] sm:col-span-2">Description<textarea {...register("description")} rows={4} className="mt-1.5 w-full rounded-xl border border-[#FCE7F3] p-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]" />{errors.description && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.description.message}</span>}</label>
      <label className="flex items-center gap-2 text-sm text-[#7C5A67]"><input type="checkbox" {...register("isActive")} className="accent-[#EC4899]" />Active</label>
      <label className="flex items-center gap-2 text-sm text-[#7C5A67]"><input type="checkbox" {...register("isFeatured")} className="accent-[#EC4899]" />Featured</label>
      <div className="sm:col-span-2">
        {message && <p role="alert" className="mb-3 rounded-xl bg-[#FFF1F6] p-3 text-sm text-[#BE185D]">{message}</p>}
        <button disabled={pending} className="h-11 rounded-full bg-[#EC4899] px-6 text-sm font-semibold text-white hover:bg-[#BE185D] disabled:opacity-60">{pending ? "Saving..." : productId ? "Save changes" : "Create product"}</button>
      </div>
    </form>
  );
}
