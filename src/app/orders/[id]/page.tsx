import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import OrderStatusActions from "@/components/OrderStatusActions";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import type { OrderStatus } from "@/lib/order-status";
import mongoose from "mongoose";
import { isReturnWindowOpen } from "@/lib/date-ranges";
import { getPaymentMethodDisplay } from "@/lib/payment-methods";
import { syncAutomatedOrderStatuses } from "@/lib/services/order.service";
import OrderAutoStatusRefresher from "@/components/OrderAutoStatusRefresher";

export const dynamic = "force-dynamic";

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login?redirect=/orders");
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectToDatabase();
  await syncAutomatedOrderStatuses();
  const order = await Order.findOne({ _id: id, user: session.user.id }).lean();
  if (!order) notFound();
  const withinReturnWindow = isReturnWindowOpen(order.deliveredAt);
  const shippingAddress = order.shippingAddress;
  if (!shippingAddress) notFound();
  return (
    <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] px-4 py-10 text-[#3B1726] sm:px-6 sm:py-14">
      <div className="mx-auto max-w-4xl">
        <Link href="/dashboard" className="text-sm font-semibold text-[#BE185D]">← My orders</Link>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">Order details</p>
            <h1 className="mt-1 text-3xl font-semibold">{order.orderNumber}</h1>
            <OrderAutoStatusRefresher
              status={order.status}
              createdAtIso={order.createdAt.toISOString()}
            />
          </div>
          <span className="rounded-full bg-[#FFF1F6] px-3 py-1.5 text-xs font-semibold text-[#BE185D]">{order.status.replaceAll("_", " ")}</span>
        </div>
        <section className="mt-6 rounded-2xl border border-[#FCE7F3] bg-white p-5">
          <h2 className="font-semibold">Order actions</h2>
          <div className="mt-3"><OrderStatusActions orderId={order._id.toString()} status={order.status as OrderStatus} role="USER" allowReturn={withinReturnWindow} /></div>
        </section>
        <div className="mt-5 grid gap-5 md:grid-cols-[1fr_300px]">
          <section className="rounded-2xl border border-[#FCE7F3] bg-white p-5">
            <h2 className="font-semibold">Items</h2>
            <ul className="mt-3 divide-y divide-[#FCE7F3]">{order.items.map((item, index) => <li key={`${item.productId}-${index}`} className="flex justify-between gap-3 py-3 text-sm"><span>{item.name} × {item.quantity}</span><span>{(item.price * item.quantity).toFixed(2)}</span></li>)}</ul>
            <p className="mt-3 text-right font-semibold">Total: {order.total.toFixed(2)}</p>
          </section>
          <section className="rounded-2xl border border-[#FCE7F3] bg-white p-5 text-sm leading-6">
            <h2 className="font-semibold">Shipping address</h2>
            <p className="mt-3">{shippingAddress.name}</p><p>{shippingAddress.email}</p><p>{shippingAddress.phone}</p><p>{shippingAddress.line1}</p>
            {shippingAddress.locality && <p>{shippingAddress.locality}</p>}
            <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.postalCode}</p>
            <p className="mt-3 text-xs text-[#7C5A67]">
              Payment: {getPaymentMethodDisplay(order.paymentMethod)}
            </p>
          </section>
        </div>
        <section className="mt-5 rounded-2xl border border-[#FCE7F3] bg-white p-5">
          <h2 className="font-semibold">Status timeline</h2>
          <ol className="mt-4 space-y-3">{order.statusHistory.map((entry, index) => <li key={`${entry.status}-${index}`} className="flex gap-3 text-sm"><span className="mt-1.5 h-2 w-2 rounded-full bg-[#EC4899]" /><div><p className="font-medium">{entry.status.replaceAll("_", " ")}</p><p className="text-xs text-[#7C5A67]">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(entry.changedAt)}{entry.note ? ` · ${entry.note}` : ""}</p></div></li>)}</ol>
        </section>
      </div>
    </main>
  );
}
