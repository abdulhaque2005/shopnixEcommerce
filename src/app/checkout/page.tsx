import CheckoutContents from "@/components/CheckoutContents";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?redirect=/checkout");
  return <CheckoutContents />;
}
