import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import mongoose from "mongoose";
import { getPaymentMethodDisplay } from "@/lib/payment-methods";
import { syncAutomatedOrderStatuses } from "@/lib/services/order.service";
import OrderAutoStatusRefresher from "@/components/OrderAutoStatusRefresher";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login?redirect=/orders");
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectToDatabase();
  await syncAutomatedOrderStatuses();
  const order = await Order.findOne({ _id: id, user: session.user.id }).lean();
  if (!order) notFound();
  const address = order.shippingAddress;
  if (!address) notFound();
  return (
    <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#FFF8FB] px-5 py-12">
      <section className="w-full max-w-2xl rounded-3xl border border-[#FCE7F3] bg-white p-7 sm:p-10">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF1F6] text-[#EC4899]"><Icon name="check" size={27} /></div>
        <p className="mt-4 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#EC4899]">Order placed</p>
        <h1 className="mt-2 text-center text-3xl font-semibold text-[#3B1726]">Thank you, {address.name}</h1>
        <p className="mt-2 text-center text-sm text-[#7C5A67]">
          {order.status === "PENDING"
            ? "Your order is pending confirmation."
            : order.status === "CONFIRMED"
              ? "Your order has been confirmed."
              : order.status === "DELIVERED"
                ? "Your order has been completed."
                : `Order status: ${order.status.replaceAll("_", " ")}`}
        </p>
        <div className="flex justify-center">
          <OrderAutoStatusRefresher
            status={order.status}
            createdAtIso={order.createdAt.toISOString()}
          />
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-3 rounded-2xl bg-[#FFF8FB] p-4 text-sm">
          <span className="text-[#7C5A67]">Order number</span><strong className="text-[#BE185D]">{order.orderNumber}</strong>
          <span className="text-[#7C5A67]">Status</span><strong>{order.status}</strong>
          <span className="text-[#7C5A67]">Payment</span><strong>{getPaymentMethodDisplay(order.paymentMethod)}</strong>
          <span className="text-[#7C5A67]">Total</span><strong><Price amount={order.total} /></strong>
        </div>
        <div className="mt-5 rounded-2xl border border-[#FCE7F3] p-4 text-sm leading-6">
          <h2 className="font-semibold">Delivery address</h2>
          <p className="mt-1 text-[#7C5A67]">{address.line1}</p>
          {address.locality && <p className="text-[#7C5A67]">{address.locality}</p>}
          <p className="text-[#7C5A67]">{address.city}, {address.state} {address.postalCode}</p>
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={`/orders/${id}`} className="rounded-full bg-[#EC4899] px-6 py-3 text-sm font-semibold text-white hover:bg-[#BE185D]">View order</Link>
          <Link href="/products" className="rounded-full border border-[#FCE7F3] px-6 py-3 text-sm font-semibold text-[#BE185D]">Continue shopping</Link>
        </div>
      </section>
    </main>
  );
}
