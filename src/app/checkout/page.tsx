import CheckoutContents from "@/components/CheckoutContents";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const session = await auth();
  if (!session?.user) {
    const checkoutUrl =
      mode === "buy-now" ? "/checkout?mode=buy-now" : "/checkout";
    redirect(`/login?redirect=${encodeURIComponent(checkoutUrl)}`);
  }
  return <CheckoutContents buyNowMode={mode === "buy-now"} />;
}
