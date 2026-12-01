"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import Price from "@/components/Price";
import Icon from "@/components/Icon";
import OrderStatusActions from "@/components/OrderStatusActions";
import type { OrderStatus } from "@/lib/order-status";
import { isReturnWindowOpen } from "@/lib/date-ranges";

type UserOrder = {
  _id: string;
  orderNumber: string;
  createdAt: string;
  status: string;
  items: { productId: number; name: string; image: string; price: number; quantity: number }[];
  total: number;
  deliveredAt?: string;
  shippingAddress: { name: string; line1: string; city: string; state: string; postalCode: string };
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;
    void fetch("/api/orders")
      .then(async (response) => {
        const result = await response.json() as { orders?: UserOrder[]; message?: string };
        if (!response.ok) throw new Error(result.message || "Could not load your orders.");
        if (active) setOrders(result.orders || []);
      })
      .catch((cause: unknown) => {
        console.error("Could not load account orders:", cause);
        if (active) setError("We could not load your orders. Please refresh to try again.");
      });
    return () => { active = false; };
  }, [status]);

  if (status === "loading") {
    return <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] px-6 py-16" aria-live="polite" />;
  }

  if (!session?.user) {
    return (
      <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#FFF8FB] px-5 py-16">
        <div className="w-full max-w-md rounded-3xl border border-[#FCE7F3] bg-white p-8 text-center">
          <h1 className="text-3xl font-semibold text-[#3B1726]">Your Shopnix account</h1>
          <p className="mt-3 text-sm text-[#7C5A67]">Sign in to view your orders and account details.</p>
          <Link href="/login?redirect=/dashboard" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#EC4899] px-6 text-sm font-semibold text-white hover:bg-[#BE185D]">Sign in</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] px-4 py-10 text-[#3B1726] sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EC4899]">My account</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">Hello, {session.user.name}</h1>
            <p className="mt-2 text-sm text-[#7C5A67]">{session.user.email}</p>
          </div>
          <button type="button" onClick={() => void signOut({ callbackUrl: "/" })} className="rounded-full border border-[#FCE7F3] bg-white px-5 py-2.5 text-sm font-semibold text-[#BE185D] hover:border-[#EC4899]">Sign out</button>
        </div>

        <section className="mt-9">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">My orders</h2>
            <span className="rounded-full bg-[#FFF1F6] px-3 py-1 text-xs font-semibold text-[#BE185D]">{orders.length} {orders.length === 1 ? "order" : "orders"}</span>
          </div>
          {error && <p role="alert" className="mb-4 rounded-xl bg-[#FFF1F6] p-4 text-sm text-[#BE185D]">{error}</p>}
          {orders.length === 0 && !error ? (
            <div className="rounded-3xl border border-[#FCE7F3] bg-white px-6 py-14 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF1F6] text-[#EC4899]"><Icon name="bag" size={24} /></div>
              <h3 className="mt-5 text-xl font-semibold">No orders yet</h3>
              <p className="mt-2 text-sm text-[#7C5A67]">When you place an order, every detail will appear here.</p>
              <Link href="/products" className="mt-6 inline-flex h-11 items-center rounded-full bg-[#EC4899] px-6 text-sm font-semibold text-white hover:bg-[#BE185D]">Start shopping</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article key={order._id} className="rounded-3xl border border-[#FCE7F3] bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#FCE7F3] pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">Order {order.orderNumber}</p>
                      <p className="mt-1 text-sm text-[#7C5A67]">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.createdAt))}</p>
                    </div>
                    <span className="rounded-full bg-[#FFF1F6] px-3 py-1.5 text-xs font-semibold text-[#BE185D]">{order.status.replaceAll("_", " ")}</span>
                  </div>
                  <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_260px]">
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.productId} className="flex items-center gap-3">
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FFF1F6]"><Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" /></div>
                          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{item.name}</p><p className="mt-1 text-xs text-[#7C5A67]">Quantity {item.quantity}</p></div>
                          <Price amount={item.price * item.quantity} className="text-sm font-semibold" />
                        </div>
                      ))}
                    </div>
                    <div className="rounded-2xl bg-[#FFF8FB] p-4 text-xs leading-5 text-[#7C5A67]">
                      <p className="font-semibold text-[#3B1726]">Delivery address</p>
                      <p className="mt-1">{order.shippingAddress.name}</p><p>{order.shippingAddress.line1}</p>
                      <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                      <p className="mt-2 font-semibold text-[#3B1726]">Total: <Price amount={order.total} /></p>
                    </div>
                  </div>
                  <div className="mt-4 border-t border-[#FCE7F3] pt-4">
                    <OrderStatusActions
                      orderId={order._id}
                      status={order.status as OrderStatus}
                      role="USER"
                      allowReturn={isReturnWindowOpen(order.deliveredAt)}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
