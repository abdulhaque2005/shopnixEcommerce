import Link from "next/link";
import Price from "@/components/Price";
import { connectToDatabase } from "@/lib/mongodb";
import { syncAutomatedOrderStatuses } from "@/lib/services/order.service";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

const statuses = ["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED", "REJECTED", "RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const params = await searchParams;
  await connectToDatabase();
  await syncAutomatedOrderStatuses();
  const status = statuses.includes(params.status || "") ? params.status || "PENDING" : "PENDING";
  const page = Math.max(1, Number(params.page) || 1);
  const limit = 20;
  const filter: Record<string, unknown> = {};
  if (status !== "ALL") filter.status = status;
  const search = params.q?.trim();
  if (search) {
    const userIds = await (await import("@/models/User")).default.find({
      email: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
    }).distinct("_id");
    filter.$or = [
      { orderNumber: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
      { user: { $in: userIds } },
    ];
  }
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("user", "name email").lean(),
    Order.countDocuments(filter),
  ]);
  return (
    <main className="px-5 py-8 sm:px-8">
      <h1 className="text-3xl font-semibold text-[#3B1726]">Orders</h1>
      <form className="mt-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={search} placeholder="Search order or customer email" className="h-10 min-w-64 rounded-xl border border-[#FCE7F3] bg-white px-3 text-sm outline-none focus:border-[#EC4899]" />
        <select name="status" defaultValue={status} className="h-10 rounded-xl border border-[#FCE7F3] bg-white px-3 text-sm">
          {statuses.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
        </select>
        <button className="h-10 rounded-xl bg-[#EC4899] px-4 text-sm font-semibold text-white">Filter</button>
      </form>
      <section className="mt-5 overflow-x-auto rounded-2xl border border-[#FCE7F3] bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-[#FFF8FB] text-xs uppercase tracking-wide text-[#7C5A67]"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Items</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th></tr></thead>
          <tbody className="divide-y divide-[#FCE7F3]">
            {orders.map((order) => {
              const customer = order.user as unknown as { name?: string; email?: string };
              return <tr key={order._id.toString()} className="hover:bg-[#FFF8FB]">
                <td className="px-4 py-4"><Link className="font-semibold text-[#BE185D] hover:underline" href={`/admin/orders/${order._id}`}>{order.orderNumber}</Link></td>
                <td className="px-4 py-4"><p>{customer.name}</p><p className="text-xs text-[#7C5A67]">{customer.email}</p></td>
                <td className="px-4 py-4 text-[#7C5A67]">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(order.createdAt)}</td>
                <td className="px-4 py-4">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                <td className="px-4 py-4"><Price amount={order.total} /></td>
                <td className="px-4 py-4"><span className="rounded-full bg-[#FFF1F6] px-2.5 py-1 text-xs font-semibold text-[#BE185D]">{order.status.replaceAll("_", " ")}</span></td>
              </tr>;
            })}
            {!orders.length && <tr><td className="px-4 py-10 text-center text-[#7C5A67]" colSpan={6}>No matching orders.</td></tr>}
          </tbody>
        </table>
      </section>
      <div className="mt-4 flex justify-between text-sm text-[#7C5A67]">
        <span>{total} orders · page {page} of {Math.max(1, Math.ceil(total / limit))}</span>
        <span className="flex gap-4">
          {page > 1 && <Link href={`?status=${status}&q=${encodeURIComponent(search || "")}&page=${page - 1}`} className="font-semibold text-[#BE185D]">Previous</Link>}
          {page * limit < total && <Link href={`?status=${status}&q=${encodeURIComponent(search || "")}&page=${page + 1}`} className="font-semibold text-[#BE185D]">Next</Link>}
        </span>
      </div>
    </main>
  );
}
