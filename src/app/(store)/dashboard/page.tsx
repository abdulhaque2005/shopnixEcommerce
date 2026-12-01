import { auth } from "@/auth";
import AccountOrders from "@/components/AccountOrders";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?redirect=/dashboard");
  return <AccountOrders />;
}
