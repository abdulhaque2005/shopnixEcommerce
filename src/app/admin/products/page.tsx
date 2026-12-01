import Link from "next/link";
import AdminProductArchiveButton from "@/components/AdminProductArchiveButton";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await connectToDatabase();
  const products = await Product.find().sort({ createdAt: -1 }).limit(100).lean();
  return (
    <main className="px-5 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">Catalog</p><h1 className="mt-1 text-3xl font-semibold text-[#3B1726]">Products</h1></div>
        <Link href="/admin/products/new" className="rounded-full bg-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D]">Add product</Link>
      </div>
      <section className="mt-6 overflow-x-auto rounded-2xl border border-[#FCE7F3] bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-[#FFF8FB] text-xs uppercase tracking-wide text-[#7C5A67]"><tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Rating</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
          <tbody className="divide-y divide-[#FCE7F3]">
            {products.map((product) => <tr key={product._id.toString()}>
              <td className="px-4 py-4"><p className="font-semibold">{product.title}</p><p className="text-xs text-[#7C5A67]">{product.brand}</p></td>
              <td className="px-4 py-4">{product.category}</td><td className="px-4 py-4">{product.price.toFixed(2)}</td><td className="px-4 py-4">{product.stock}</td><td className="px-4 py-4">{product.rating.toFixed(1)}</td>
              <td className="px-4 py-4">{product.isActive ? "Active" : "Archived"}</td>
              <td className="px-4 py-4"><div className="flex gap-3"><Link href={`/admin/products/${product.productId}/edit`} className="text-xs font-semibold text-[#BE185D] hover:underline">Edit</Link>{product.isActive && product.productId && <AdminProductArchiveButton id={product.productId} />}</div></td>
            </tr>)}
          </tbody>
        </table>
      </section>
    </main>
  );
}
