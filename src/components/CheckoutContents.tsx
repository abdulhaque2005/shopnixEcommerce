"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import { useCartStore } from "@/lib/stores/cart.store";
import { checkoutFormSchema, type CheckoutFormValues } from "@/lib/validations/checkout";
import {
  getPaymentMethodDisplay,
  PAYMENT_METHOD_OPTIONS,
  type PaymentMethod,
} from "@/lib/payment-methods";

type PostalLookupState =
  | { code: string; status: "loading" | "error"; message: string }
  | {
      code: string;
      status: "success";
      message: string;
      postOffices: string[];
    };

type PostalLookupResponse = {
  city?: string;
  state?: string;
  locality?: string;
  postOffices?: string[];
  message?: string;
};

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] bg-white px-3 text-sm text-[#3B1726] outline-none transition focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/15";

export default function CheckoutContents({
  buyNowMode,
}: {
  buyNowMode: boolean;
}) {
  const items = useCartStore((state) => state.items);
  const pendingPurchase = useCartStore((state) => state.pendingPurchase);
  const cartHydrated = useCartStore((state) => state.hasHydrated);
  const clearCart = useCartStore((state) => state.clearCart);
  const clearPendingPurchase = useCartStore((state) => state.setPendingPurchase);
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const [locationStatus, setLocationStatus] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [coordinates, setCoordinates] = useState<{ latitude?: number; longitude?: number }>({});
  const [postalLookup, setPostalLookup] = useState<PostalLookupState | null>(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [upiHandle, setUpiHandle] = useState("");
  const [demoCardName, setDemoCardName] = useState("");
  const [demoCardCode, setDemoCardCode] = useState("");
  const [paymentInputError, setPaymentInputError] = useState("");
  const checkoutItems = buyNowMode
    ? pendingPurchase
      ? [pendingPurchase]
      : []
    : items;
  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const itemCount = checkoutItems.reduce((sum, item) => sum + item.quantity, 0);
  const initialized = useRef(false);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      line1: "",
      locality: "",
      city: "",
      state: "",
      postalCode: "",
    },
  });
  const postalCode = useWatch({ control, name: "postalCode" });
  const visiblePostalLookup =
    postalLookup?.code === postalCode ? postalLookup : null;

  useEffect(() => {
    if (session?.user && !initialized.current) {
      reset({
        fullName: session.user.name || "",
        email: session.user.email || "",
        phone: "",
        line1: "",
        locality: "",
        city: "",
        state: "",
        postalCode: "",
      });
      initialized.current = true;
    }
  }, [reset, session?.user]);

  useEffect(() => {
    if (!/^\d{6}$/.test(postalCode)) return;

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      setPostalLookup({
        code: postalCode,
        status: "loading",
        message: "Looking up this Indian PIN code...",
      });

      async function lookupPostalCode() {
        try {
          const response = await fetch(
            `/api/postal-code?code=${encodeURIComponent(postalCode)}`,
            { signal: controller.signal },
          );
          const result = await response.json() as PostalLookupResponse;
          if (controller.signal.aborted) return;
          if (
            !response.ok ||
            !result.city ||
            !result.state ||
            !result.locality ||
            !result.postOffices
          ) {
            setPostalLookup({
              code: postalCode,
              status: "error",
              message:
                result.message ??
                "Could not find this PIN code. You can enter the address manually.",
            });
            return;
          }

          setValue("city", result.city, { shouldValidate: true });
          setValue("state", result.state, { shouldValidate: true });
          setValue("locality", result.locality, { shouldValidate: true });
          setPostalLookup({
            code: postalCode,
            status: "success",
            message: `Found ${result.city}, ${result.state}. Select or edit the post office area below.`,
            postOffices: result.postOffices,
          });
        } catch (error) {
          if (controller.signal.aborted) return;
          console.error("Could not look up the delivery area:", error);
          setPostalLookup({
            code: postalCode,
            status: "error",
            message: "Postal lookup failed. You can enter the address manually.",
          });
        }
      }

      void lookupPostalCode();
    }, 350);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [postalCode, setValue]);

  function useMyLocation() {
    if (!navigator.geolocation) {
      setLocationStatus(
        "Location is not supported by this browser. You can enter your address manually.",
      );
      return;
    }
    setLocationLoading(true);
    setLocationStatus("Requesting permission to use your device location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocationLoading(false);
        setLocationStatus(
          "Device location added. Enter your street address and confirm the delivery area below.",
        );
      },
      (error) => {
        setLocationLoading(false);
        const message =
          coordinates.latitude !== undefined
            ? "Could not update your location. Your previous device location is still attached."
            : error.code === error.PERMISSION_DENIED
              ? "Location permission was denied. You can enter your address manually."
              : "Could not get your location. You can enter your address manually.";
        setLocationStatus(message);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  async function placeOrder(values: CheckoutFormValues) {
    if (!session?.user) return;
    if (
      paymentMethod === "UPI" &&
      !(
        /^\d{10}$/.test(upiHandle.trim()) ||
        /^[\w.-]+@[\w.-]+$/.test(upiHandle.trim())
      )
    ) {
      setPaymentInputError("Enter a valid UPI ID or a 10-digit mobile number.");
      return;
    }
    if (
      paymentMethod === "CARD" &&
      (!demoCardName.trim() || !/^\d{4}$/.test(demoCardCode.trim()))
    ) {
      setPaymentInputError("Enter a card name and a four-digit reference.");
      return;
    }
    setPaymentInputError("");
    setSubmitting(true);
    setFormError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethod,
          ...(buyNowMode && pendingPurchase
            ? {
                directPurchase: {
                  productId: pendingPurchase.productId,
                  quantity: pendingPurchase.quantity,
                  variantSku: pendingPurchase.variantSku,
                  selectedColor: pendingPurchase.selectedColor,
                  selectedSize: pendingPurchase.selectedSize,
                },
              }
            : {}),
          shippingAddress: {
            name: values.fullName,
            email: values.email,
            phone: values.phone,
            line1: values.line1,
            locality: values.locality,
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
        setFormError(
          result.message ||
            "We could not save your order. No payment was processed. Please try again.",
        );
        return;
      }
      if (buyNowMode) {
        clearPendingPurchase(null);
      } else {
        clearCart();
        clearPendingPurchase(null);
      }
      if (!result.order._id) {
        setFormError("Order was created, but its confirmation page could not be opened. Check your orders.");
        router.push("/orders");
        return;
      }
      router.push(`/orders/${result.order._id}/success`);
      router.refresh();
    } catch (error) {
      console.error("Could not submit the order:", error);
      setFormError("We could not reach the order service. No payment was processed. Please try again.");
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

  if (buyNowMode && !pendingPurchase) {
    return (
      <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#FFF8FB] px-5">
        <div className="w-full max-w-md rounded-3xl border border-[#FCE7F3] bg-white p-8 text-center">
          <h1 className="text-3xl font-semibold text-[#3B1726]">
            Your selected item is no longer ready for checkout
          </h1>
          <p className="mt-3 text-sm text-[#7C5A67]">
            Choose the product again to start a new Buy now checkout.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-[#EC4899] px-6 text-sm font-semibold text-white"
          >
            Browse products
          </Link>
        </div>
      </main>
    );
  }

  if (checkoutItems.length === 0) {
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
        <div className="mb-7">
          <Link
            href={
              buyNowMode && pendingPurchase
                ? `/products/${pendingPurchase.productId}`
                : "/cart"
            }
            className="text-sm font-semibold text-[#BE185D] transition hover:text-[#9D174D]"
          >
            {buyNowMode ? "← Back to product" : "← Back to bag"}
          </Link>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#EC4899]">
            Secure checkout
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-2 text-sm text-[#7C5A67]">
            Confirm your delivery details and review your order before placing it.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(placeOrder)}
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-8"
        >
          <div className="space-y-6">
            <section
              aria-labelledby="delivery-heading"
              className="rounded-3xl border border-[#FCE7F3] bg-white p-5 shadow-sm sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">
                    Step 1 · Delivery
                  </p>
                  <h2 id="delivery-heading" className="mt-1 text-xl font-semibold">
                    Where should we deliver?
                  </h2>
                  <p className="mt-1 text-sm text-[#7C5A67]">
                    Add a complete address so your order reaches you.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {coordinates.latitude !== undefined && (
                    <button
                      type="button"
                      onClick={() => {
                        setCoordinates({});
                        setLocationStatus("");
                      }}
                      className="h-10 rounded-full px-3 text-xs font-semibold text-[#7C5A67] transition hover:bg-[#FFF8FB] hover:text-[#3B1726]"
                    >
                      Remove location
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={useMyLocation}
                    disabled={locationLoading}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-[#FCE7F3] px-4 text-xs font-semibold text-[#BE185D] transition hover:border-[#EC4899] hover:bg-[#FFF8FB] disabled:cursor-wait disabled:opacity-60"
                  >
                    <Icon name="pin" size={15} />
                    {locationLoading
                      ? "Locating..."
                      : coordinates.latitude !== undefined
                        ? "Update location"
                        : "Use my location"}
                  </button>
                </div>
              </div>

              {locationStatus && (
                <p
                  role="status"
                  aria-live="polite"
                  className="mt-4 rounded-xl bg-[#FFF8FB] px-3 py-2.5 text-xs leading-5 text-[#7C5A67]"
                >
                  {locationStatus}
                </p>
              )}
              <p className="mt-3 text-xs text-[#7C5A67]">
                Device location is optional. Your full street address is still required.
              </p>

              <div className="mt-5 grid gap-x-4 gap-y-4 sm:grid-cols-2">
                <label className="block text-xs font-medium text-[#7C5A67] sm:col-span-2">
                  Full name
                  <input
                    {...register("fullName")}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? "checkout-name-error" : undefined}
                    className={inputClass}
                  />
                  {errors.fullName && (
                    <span id="checkout-name-error" role="alert" className="mt-1 block text-[#BE185D]">
                      {errors.fullName.message}
                    </span>
                  )}
                </label>

                <label className="block text-xs font-medium text-[#7C5A67]">
                  Email address
                  <input
                    {...register("email")}
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "checkout-email-error" : undefined}
                    className={inputClass}
                  />
                  {errors.email && (
                    <span id="checkout-email-error" role="alert" className="mt-1 block text-[#BE185D]">
                      {errors.email.message}
                    </span>
                  )}
                </label>

                <label className="block text-xs font-medium text-[#7C5A67]">
                  Phone number
                  <input
                    {...register("phone")}
                    type="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
                    className={inputClass}
                  />
                  {errors.phone && (
                    <span id="checkout-phone-error" role="alert" className="mt-1 block text-[#BE185D]">
                      {errors.phone.message}
                    </span>
                  )}
                </label>

                <label className="block text-xs font-medium text-[#7C5A67] sm:col-span-2">
                  House number, street and landmark
                  <input
                    {...register("line1")}
                    autoComplete="street-address"
                    aria-invalid={Boolean(errors.line1)}
                    aria-describedby={errors.line1 ? "checkout-address-error" : undefined}
                    className={inputClass}
                    placeholder="Flat, building, street or landmark"
                  />
                  {errors.line1 && (
                    <span id="checkout-address-error" role="alert" className="mt-1 block text-[#BE185D]">
                      {errors.line1.message}
                    </span>
                  )}
                </label>

                <label className="block text-xs font-medium text-[#7C5A67] sm:col-span-2">
                  Area or post office
                  <input
                    {...register("locality")}
                    autoComplete="address-level3"
                    list="checkout-post-offices"
                    className={inputClass}
                    placeholder="Choose a suggestion or enter your area"
                  />
                  {visiblePostalLookup?.status === "success" && (
                    <datalist id="checkout-post-offices">
                      {visiblePostalLookup.postOffices.map((office) => (
                        <option key={office} value={office} />
                      ))}
                    </datalist>
                  )}
                </label>

                <label className="block text-xs font-medium text-[#7C5A67]">
                  City or district
                  <input
                    {...register("city")}
                    autoComplete="address-level2"
                    aria-invalid={Boolean(errors.city)}
                    className={inputClass}
                  />
                  {errors.city && (
                    <span role="alert" className="mt-1 block text-[#BE185D]">
                      {errors.city.message}
                    </span>
                  )}
                </label>

                <label className="block text-xs font-medium text-[#7C5A67]">
                  State
                  <input
                    {...register("state")}
                    autoComplete="address-level1"
                    aria-invalid={Boolean(errors.state)}
                    className={inputClass}
                  />
                  {errors.state && (
                    <span role="alert" className="mt-1 block text-[#BE185D]">
                      {errors.state.message}
                    </span>
                  )}
                </label>

                <label className="block text-xs font-medium text-[#7C5A67]">
                  PIN code
                  <input
                    {...register("postalCode", {
                      onChange: (event) => {
                        if (
                          postalLookup?.status === "success" &&
                          postalLookup.code !== event.target.value
                        ) {
                          setValue("locality", "", { shouldValidate: true });
                          setValue("city", "", { shouldValidate: true });
                          setValue("state", "", { shouldValidate: true });
                        }
                      },
                    })}
                    autoComplete="postal-code"
                    inputMode="numeric"
                    maxLength={6}
                    aria-invalid={Boolean(errors.postalCode)}
                    aria-describedby={
                      errors.postalCode ? "checkout-postal-error" : "checkout-postal-help"
                    }
                    className={inputClass}
                    placeholder="6-digit PIN"
                  />
                  {errors.postalCode ? (
                    <span id="checkout-postal-error" role="alert" className="mt-1 block text-[#BE185D]">
                      {errors.postalCode.message}
                    </span>
                  ) : (
                    <span id="checkout-postal-help" className="mt-1 block text-[11px] text-[#7C5A67]">
                      Enter 6 digits to find your delivery area.
                    </span>
                  )}
                  {visiblePostalLookup && (
                    <span
                      role={visiblePostalLookup.status === "error" ? "alert" : "status"}
                      aria-live="polite"
                      className={`mt-1 block text-[11px] ${
                        visiblePostalLookup.status === "error"
                          ? "text-[#BE185D]"
                          : "text-[#7C5A67]"
                      }`}
                    >
                      {visiblePostalLookup.message}
                    </span>
                  )}
                </label>

                <div className="text-xs font-medium text-[#7C5A67]">
                  Country
                  <div className={`${inputClass} flex items-center justify-between bg-[#FFF8FB]`}>
                    <span>India</span>
                    <span className="text-[11px] font-normal text-[#7C5A67]">
                      Delivery available
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section
              aria-labelledby="payment-heading"
              className="rounded-3xl border border-[#FCE7F3] bg-white p-5 shadow-sm sm:p-7"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">
                Step 2 · Payment
              </p>
              <h2 id="payment-heading" className="mt-1 text-xl font-semibold">
                Payment method
              </h2>
              <fieldset className="mt-5">
                <legend className="text-sm font-medium text-[#7C5A67]">
                  Choose how you would like to pay
                </legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {PAYMENT_METHOD_OPTIONS.map((option) => {
                    const selected = paymentMethod === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex min-h-32 cursor-pointer flex-col rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-sm motion-reduce:transition-none ${
                          selected
                            ? "border-[#EC4899] bg-[#FFF8FB] shadow-sm shadow-[#EC4899]/10"
                            : "border-[#FCE7F3] bg-white hover:border-[#F9A8D4]"
                        }`}
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span
                            aria-hidden="true"
                            className={`grid h-9 min-w-9 place-items-center rounded-xl px-2 text-[10px] font-bold tracking-wide ${
                              selected
                                ? "bg-[#BE185D] text-white"
                                : "bg-[#FFF1F6] text-[#BE185D]"
                            }`}
                          >
                            {option.badge}
                          </span>
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={option.value}
                            checked={selected}
                            onChange={() => {
                              setPaymentMethod(option.value);
                              setPaymentInputError("");
                              if (option.value !== "UPI") setUpiHandle("");
                              if (option.value !== "CARD") {
                                setDemoCardName("");
                                setDemoCardCode("");
                              }
                            }}
                            disabled={submitting}
                            className="h-4 w-4 accent-[#EC4899]"
                          />
                        </span>
                        <span className="mt-3 block text-sm font-semibold text-[#3B1726]">
                          {option.label}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-[#7C5A67]">
                          {option.description}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {paymentMethod === "UPI" && (
                <label className="mt-4 block text-xs font-medium text-[#7C5A67]">
                  UPI ID or linked mobile number
                  <input
                    type="text"
                    autoComplete="off"
                    value={upiHandle}
                    onChange={(event) => {
                      setUpiHandle(event.target.value);
                      setPaymentInputError("");
                    }}
                    placeholder="name@upi or 10-digit mobile"
                    maxLength={80}
                    aria-invalid={Boolean(paymentInputError)}
                    className={inputClass}
                  />
                </label>
              )}
              {paymentMethod === "CARD" && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-[#7C5A67]">
                    Card name
                    <input
                      type="text"
                      autoComplete="off"
                      value={demoCardName}
                      onChange={(event) => {
                        setDemoCardName(event.target.value);
                        setPaymentInputError("");
                      }}
                      placeholder="Sample card"
                      maxLength={80}
                      aria-invalid={Boolean(paymentInputError)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-medium text-[#7C5A67]">
                    4-digit reference
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={demoCardCode}
                      onChange={(event) => {
                        setDemoCardCode(event.target.value.replace(/\D/g, "").slice(0, 4));
                        setPaymentInputError("");
                      }}
                      placeholder="1234"
                      maxLength={4}
                      aria-invalid={Boolean(paymentInputError)}
                      className={inputClass}
                    />
                  </label>
                </div>
              )}
              {paymentInputError && (
                <p role="alert" className="mt-3 text-xs font-medium text-[#BE185D]">
                  {paymentInputError}
                </p>
              )}
            </section>
          </div>

          <aside className="h-fit rounded-3xl border border-[#FCE7F3] bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Order summary</h2>
              <span className="rounded-full bg-[#FFF1F6] px-3 py-1 text-xs font-semibold text-[#BE185D]">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
            </div>
            <div className="mt-5 space-y-4">
              {checkoutItems.map((item) => (
                <div
                  key={`${item.productId}-${item.variant ?? ""}`}
                  className="flex gap-3"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#FFF1F6]">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium">{item.title}</p>
                    {item.variant && (
                      <p className="mt-1 text-xs text-[#7C5A67]">{item.variant}</p>
                    )}
                    <p className="mt-1 text-xs text-[#7C5A67]">Qty {item.quantity}</p>
                  </div>
                  <Price
                    amount={item.price * item.quantity}
                    className="text-sm font-semibold"
                  />
                </div>
              ))}
            </div>

            <div className="my-5 border-t border-[#FCE7F3]" />
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#7C5A67]">Subtotal</span>
                <Price amount={subtotal} className="font-medium" />
              </div>
              <div className="flex justify-between">
                <span className="text-[#7C5A67]">Shipping</span>
                <span className="font-semibold text-[#3B1726]">Free</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#7C5A67]">Payment</span>
                <span className="text-right font-medium text-[#3B1726]">
                  {getPaymentMethodDisplay(paymentMethod)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#FCE7F3] pt-3 text-base font-semibold">
                <span>Order total</span>
                <Price amount={subtotal} />
              </div>
            </div>
            {formError && (
              <p role="alert" className="mt-4 rounded-xl bg-[#FFF1F6] px-4 py-3 text-sm text-[#BE185D]">
                {formError}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="mt-6 h-12 w-full rounded-full bg-[#EC4899] text-sm font-semibold text-white transition hover:bg-[#BE185D] disabled:cursor-wait disabled:opacity-60"
            >
              {submitting ? "Placing order..." : "Place order"}
            </button>
            <p className="mt-3 text-center text-xs text-[#7C5A67]">
              {paymentMethod === "COD" ? "Cash on delivery · No shipping fee" : "No shipping fee"}
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
