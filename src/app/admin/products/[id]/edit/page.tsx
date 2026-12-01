import Link from "next/link";
import { notFound } from "next/navigation";
import AdminProductForm from "@/components/AdminProductForm";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export default async function EditAdminProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectToDatabase();
  const product = await Product.findOne({ productId: Number(id) }).lean();
  if (!product || !product.productId) notFound();
  const initialValues = {
    title: product.title,
    slug: product.slug,
    description: product.description,
    price: product.price,
    discountPercentage: product.discountPercentage,
    stock: product.stock,
    category: product.category,
    subCategory: product.subCategory,
    brand: product.brand,
    thumbnail: product.thumbnail,
    images: product.images,
    isActive: product.isActive,
    isFeatured: product.isFeatured,
  };
  return <main className="px-5 py-8 sm:px-8"><Link href="/admin/products" className="text-sm font-semibold text-[#BE185D]">← Products</Link><h1 className="mt-4 text-3xl font-semibold text-[#3B1726]">Edit product</h1><AdminProductForm productId={product.productId} initialValues={initialValues} /></main>;
}
