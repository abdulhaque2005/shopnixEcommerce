"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import { useCartStore } from "@/lib/stores/cart.store";
import { checkoutFormSchema, type CheckoutFormValues } from "@/lib/validations/checkout";

export default function CheckoutContents() {
  const items = useCartStore((state) => state.items);
  const cartHydrated = useCartStore((state) => state.hasHydrated);
  const clearCart = useCartStore((state) => state.clearCart);
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const [locationStatus, setLocationStatus] = useState("");
  const [coordinates, setCoordinates] = useState<{ latitude?: number; longitude?: number }>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const initialized = useRef(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: { fullName: "", email: "", phone: "", line1: "", city: "", state: "", postalCode: "" },
  });

  useEffect(() => {
    if (session?.user && !initialized.current) {
      reset({ fullName: session.user.name || "", email: session.user.email || "", phone: "", line1: "", city: "", state: "", postalCode: "" });
      initialized.current = true;
    }
  }, [reset, session?.user]);

  function useMyLocation() {
    if (!navigator.geolocation) {
      setLocationStatus("Location access is not supported by this browser.");
      return;
    }
    setLocationStatus("Finding your location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocationStatus(`Location added: ${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`);
      },
      () => setLocationStatus("Location access was denied. Enter your address manually."),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  }

  async function placeOrder(values: CheckoutFormValues) {
    if (!session?.user) return;
    setSubmitting(true);
    setFormError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethod: "COD",
          shippingAddress: {
            name: values.fullName,
            email: values.email,
            phone: values.phone,
            line1: values.line1,
            city: values.city,
            state: values.state,
            postalCode: values.postalCode,
            country: "India",
            ...coordinates,
          },
        }),
      });
      const result = await response.json() as { order?: { _id?: string }; message?: string };
      if (!response.ok || !result.order) {
        setFormError(result.message || "We could not place this order. Please try again.");
        return;
      }
      clearCart();
      if (!result.order._id) {
        setFormError("Order was created, but its confirmation page could not be opened. Check your orders.");
        router.push("/orders");
        return;
      }
      router.push(`/orders/${result.order._id}/success`);
      router.refresh();
    } catch (error) {
      console.error("Could not submit the order:", error);
      setFormError("We could not reach the order service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!cartHydrated || authStatus === "loading") {
    return <main className="min-h-[70vh] flex-1 bg-[#FFF8FB]" />;
  }

  if (!session?.user) {
    return (
      <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#FFF8FB] px-5">
        <div className="w-full max-w-md rounded-3xl border border-[#FCE7F3] bg-white p-8 text-center">
          <h1 className="text-3xl font-semibold text-[#3B1726]">Sign in to continue</h1>
          <p className="mt-3 text-sm text-[#7C5A67]">You need an account before placing an order.</p>
          <Link href="/login?redirect=/checkout" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#EC4899] px-6 text-sm font-semibold text-white hover:bg-[#BE185D]">
            Sign in or create account
          </Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#FFF8FB] px-5">
        <div className="w-full max-w-md rounded-3xl border border-[#FCE7F3] bg-white p-8 text-center">
          <h1 className="text-3xl font-semibold text-[#3B1726]">Your bag is empty</h1>
          <Link href="/products" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#EC4899] px-6 text-sm font-semibold text-white">Browse products</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] px-4 py-10 text-[#3B1726] sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <Link href="/cart" className="text-sm font-semibold text-[#BE185D]">← Back to bag</Link>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#EC4899]">Secure checkout</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Checkout</h1>
        <form onSubmit={handleSubmit(placeOrder)} className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <section className="rounded-3xl border border-[#FCE7F3] bg-white p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">Step 1</p>
                  <h2 className="mt-1 text-xl font-semibold">Delivery location</h2>
                </div>
                <button type="button" onClick={useMyLocation} className="inline-flex h-10 items-center gap-2 rounded-full border border-[#FCE7F3] px-4 text-xs font-semibold text-[#BE185D] hover:border-[#EC4899]">
                  <Icon name="pin" size={15} /> Use my location
                </button>
              </div>
              {locationStatus && <p className="mt-3 rounded-xl bg-[#FFF8FB] px-3 py-2 text-xs text-[#7C5A67]">{locationStatus}</p>}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-medium text-[#7C5A67] sm:col-span-2">Full name<input {...register("fullName")} autoComplete="name" aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "checkout-name-error" : undefined} className="mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]" />{errors.fullName && <span id="checkout-name-error" role="alert" className="mt-1 block text-[#BE185D]">{errors.fullName.message}</span>}</label>
                <label className="text-xs font-medium text-[#7C5A67]">Email address<input {...register("email")} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "checkout-email-error" : undefined} className="mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]" />{errors.email && <span id="checkout-email-error" role="alert" className="mt-1 block text-[#BE185D]">{errors.email.message}</span>}</label>
                <label className="text-xs font-medium text-[#7C5A67]">Phone number<input {...register("phone")} type="tel" autoComplete="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "checkout-phone-error" : undefined} className="mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]" />{errors.phone && <span id="checkout-phone-error" role="alert" className="mt-1 block text-[#BE185D]">{errors.phone.message}</span>}</label>
                <label className="text-xs font-medium text-[#7C5A67] sm:col-span-2">Street address<input {...register("line1")} autoComplete="street-address" aria-invalid={Boolean(errors.line1)} aria-describedby={errors.line1 ? "checkout-address-error" : undefined} className="mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]" />{errors.line1 && <span id="checkout-address-error" role="alert" className="mt-1 block text-[#BE185D]">{errors.line1.message}</span>}</label>
                <label className="text-xs font-medium text-[#7C5A67]">City<input {...register("city")} autoComplete="address-level2" aria-invalid={Boolean(errors.city)} className="mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]" />{errors.city && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.city.message}</span>}</label>
                <label className="text-xs font-medium text-[#7C5A67]">State<input {...register("state")} autoComplete="address-level1" aria-invalid={Boolean(errors.state)} className="mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]" />{errors.state && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.state.message}</span>}</label>
                <label className="text-xs font-medium text-[#7C5A67]">Postal code<input {...register("postalCode")} autoComplete="postal-code" inputMode="numeric" aria-invalid={Boolean(errors.postalCode)} className="mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]" />{errors.postalCode && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.postalCode.message}</span>}</label>
              </div>
            </section>

            <section className="rounded-3xl border border-[#FCE7F3] bg-white p-5 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">Step 2</p>
              <h2 className="mt-1 text-xl font-semibold">Payment method</h2>
              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#EC4899] bg-[#FFF8FB] p-4">
                <input type="radio" name="paymentMethod" value="COD" checked readOnly className="mt-0.5 accent-[#EC4899]" />
                <span><span className="block text-sm font-semibold">Cash on delivery</span><span className="mt-1 block text-xs text-[#7C5A67]">Pay in cash when your order arrives.</span></span>
              </label>
            </section>
          </div>

          <aside className="h-fit rounded-3xl border border-[#FCE7F3] bg-white p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#FFF1F6]"><Image src={item.image} alt={item.title} fill sizes="64px" className="object-cover" /></div>
                  <div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-medium">{item.title}</p><p className="mt-1 text-xs text-[#7C5A67]">Qty {item.quantity}</p></div>
                  <Price amount={item.price * item.quantity} className="text-sm font-semibold" />
                </div>
              ))}
            </div>
            <div className="my-5 border-t border-[#FCE7F3]" />
            <div className="flex justify-between text-sm"><span className="text-[#7C5A67]">Subtotal</span><Price amount={subtotal} className="font-semibold" /></div>
            {formError && <p role="alert" className="mt-4 rounded-xl bg-[#FFF1F6] px-4 py-3 text-sm text-[#BE185D]">{formError}</p>}
            <button type="submit" disabled={submitting} className="mt-6 h-12 w-full rounded-full bg-[#EC4899] text-sm font-semibold text-white transition hover:bg-[#BE185D] disabled:cursor-wait disabled:opacity-60">
              {submitting ? "Placing order..." : "Place order"}
            </button>
          </aside>
        </form>
      </div>
    </main>
  );
}
