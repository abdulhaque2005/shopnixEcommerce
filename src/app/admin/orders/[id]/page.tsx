import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import Price from "@/components/Price";
import OrderStatusActions from "@/components/OrderStatusActions";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import type { OrderStatus } from "@/lib/order-status";
import { getPaymentMethodDisplay } from "@/lib/payment-methods";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectToDatabase();
  const order = await Order.findById(id).populate("user", "name email").lean();
  if (!order) notFound();
  const shippingAddress = order.shippingAddress;
  if (!shippingAddress) notFound();
  const customer = order.user as unknown as { name?: string; email?: string };
  return (
    <main className="px-5 py-8 sm:px-8">
      <Link href="/admin/orders" className="text-sm font-semibold text-[#BE185D]">← All orders</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">Order details</p><h1 className="mt-1 text-3xl font-semibold text-[#3B1726]">{order.orderNumber}</h1></div>
        <span className="rounded-full bg-[#FFF1F6] px-3 py-1.5 text-xs font-semibold text-[#BE185D]">{order.status.replaceAll("_", " ")}</span>
      </div>
      <section className="mt-6 rounded-2xl border border-[#FCE7F3] bg-white p-5">
        <h2 className="font-semibold">Update status</h2>
        <p className="my-3 text-xs text-[#7C5A67]">Only allowed next steps are available. Reasons are required for cancellation, rejection, and returns.</p>
        <OrderStatusActions orderId={order._id.toString()} status={order.status as OrderStatus} role="ADMIN" />
      </section>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
        <section className="rounded-2xl border border-[#FCE7F3] bg-white p-5">
          <h2 className="font-semibold">Items</h2>
          <ul className="mt-4 divide-y divide-[#FCE7F3]">
            {order.items.map((item, index) => <li key={`${item.productId}-${index}`} className="flex justify-between gap-3 py-3 text-sm"><span>{item.name} × {item.quantity}</span><Price amount={item.price * item.quantity} /></li>)}
          </ul>
          <p className="mt-4 flex justify-end gap-2 text-right text-lg font-semibold">Total <Price amount={order.total} /></p>
        </section>
        <section className="rounded-2xl border border-[#FCE7F3] bg-white p-5">
          <h2 className="font-semibold">Customer & delivery</h2>
          <p className="mt-3 text-sm">{customer.name}</p><p className="text-sm text-[#7C5A67]">{customer.email}</p>
          <div className="mt-4 border-t border-[#FCE7F3] pt-4 text-sm leading-6 text-[#7C5A67]">
            <p>{shippingAddress.name}</p><p>{shippingAddress.phone}</p><p>{shippingAddress.line1}</p>
            {shippingAddress.locality && <p>{shippingAddress.locality}</p>}
            <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.postalCode}</p>
          </div>
          <p className="mt-4 text-xs text-[#7C5A67]">
            Payment: {getPaymentMethodDisplay(order.paymentMethod)}
          </p>
        </section>
      </div>
      <section className="mt-6 rounded-2xl border border-[#FCE7F3] bg-white p-5">
        <h2 className="font-semibold">Status timeline</h2>
        <ol className="mt-4 space-y-3">
          {order.statusHistory.map((entry, index) => <li key={`${entry.status}-${index}`} className="flex gap-3 text-sm"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#EC4899]" /><div><p className="font-medium">{entry.status.replaceAll("_", " ")}</p><p className="text-xs text-[#7C5A67]">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(entry.changedAt)} · {entry.role}{entry.note ? ` · ${entry.note}` : ""}</p></div></li>)}
        </ol>
      </section>
    </main>
  );
}
