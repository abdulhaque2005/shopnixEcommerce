import Link from "next/link";
import AdminProductForm from "@/components/AdminProductForm";

export default function NewAdminProductPage() {
  return <main className="px-5 py-8 sm:px-8"><Link href="/admin/products" className="text-sm font-semibold text-[#BE185D]">← Products</Link><h1 className="mt-4 text-3xl font-semibold text-[#3B1726]">Add product</h1><AdminProductForm /></main>;
}
