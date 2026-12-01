import Link from "next/link";
import Price from "@/components/Price";
import { getAdminStats } from "@/lib/services/stats.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();
  const cards = [
    ["Total orders", stats.orders.total],
    ["Pending orders", stats.orders.pending],
    ["In progress", stats.orders.inProgress],
    ["Delivered", stats.orders.delivered],
    ["Returns waiting", stats.orders.returnRequests],
    ["Customers", stats.totalCustomers],
  ];
  return (
    <main className="px-5 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">Overview</p><h1 className="mt-1 text-3xl font-semibold text-[#3B1726]">Admin dashboard</h1></div>
        <div className="flex gap-2"><Link href="/admin/orders" className="rounded-full bg-[#EC4899] px-4 py-2 text-xs font-semibold text-white">Manage orders</Link><Link href="/admin/products" className="rounded-full border border-[#FCE7F3] bg-white px-4 py-2 text-xs font-semibold text-[#BE185D]">Manage products</Link></div>
      </div>
      <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value]) => <article key={label} className="rounded-2xl border border-[#FCE7F3] bg-white p-5"><p className="text-sm text-[#7C5A67]">{label}</p><p className="mt-2 text-3xl font-semibold text-[#3B1726]">{value}</p></article>)}
      </section>
      <section className="mt-7">
        <h2 className="text-xl font-semibold text-[#3B1726]">Revenue ledger</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(stats.revenue).map(([label, amount]) => <article key={label} className="rounded-2xl border border-[#FCE7F3] bg-white p-5"><p className="text-sm capitalize text-[#7C5A67]">{label.replace(/([A-Z])/g, " $1")}</p><p className="mt-2 text-2xl font-semibold text-[#BE185D]"><Price amount={amount} /></p></article>)}
        </div>
      </section>
      <div className="mt-7 grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="overflow-hidden rounded-2xl border border-[#FCE7F3] bg-white">
          <div className="flex justify-between border-b border-[#FCE7F3] px-5 py-4"><h2 className="font-semibold">Recent orders</h2><Link href="/admin/orders" className="text-xs font-semibold text-[#BE185D]">View all</Link></div>
          <div className="divide-y divide-[#FCE7F3]">
            {stats.recentOrders.map((order) => <Link key={order._id.toString()} href={`/admin/orders/${order._id}`} className="flex flex-wrap justify-between gap-2 px-5 py-4 text-sm hover:bg-[#FFF8FB]"><span className="font-semibold text-[#3B1726]">{order.orderNumber}</span><span className="text-[#7C5A67]">{order.status}</span><Price amount={order.total} className="text-[#7C5A67]" /></Link>)}
          </div>
        </section>
        <section className="rounded-2xl border border-[#FCE7F3] bg-white p-5">
          <h2 className="font-semibold">Low stock</h2>
          <ul className="mt-3 space-y-3">
            {stats.lowStockProducts.map((product) => <li key={product._id.toString()} className="flex justify-between gap-2 text-sm"><span className="truncate text-[#3B1726]">{product.title}</span><span className="shrink-0 font-semibold text-[#BE185D]">{product.stock} left</span></li>)}
            {stats.lowStockProducts.length === 0 && <li className="text-sm text-[#7C5A67]">No low-stock products.</li>}
          </ul>
          <p className="mt-5 border-t border-[#FCE7F3] pt-4 text-xs text-[#7C5A67]">{stats.totalProducts} active products</p>
        </section>
      </div>
    </main>
  );
}
