import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const session = await auth();
  if (!session?.user) redirect("/login?redirect=/admin");
  if (session.user.role !== "ADMIN") {
    return (
      <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#FFF8FB] px-6 py-16">
        <section className="max-w-lg rounded-3xl border border-[#FCE7F3] bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#3B1726]">Access denied</h1>
          <p className="mt-2 text-sm text-[#7C5A67]">Administrator access is required to view this area.</p>
          <Link href="/" className="mt-5 inline-flex rounded-full bg-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white">Back to store</Link>
        </section>
      </main>
    );
  }
  return (
    <div className="flex min-h-[75vh] flex-1 bg-[#FFF8FB]">
      <aside className="hidden w-60 shrink-0 border-r border-[#FCE7F3] bg-white p-6 md:block">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BE185D]">Shopnix Admin</p>
        <nav className="mt-7 space-y-1">
          {[
            ["Dashboard", "/admin"],
            ["Orders", "/admin/orders"],
            ["Products", "/admin/products"],
            ["Users", "/admin/users"],
          ].map(([label, href]) => (
            <Link key={href} href={href} className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#7C5A67] transition hover:bg-[#FFF1F6] hover:text-[#BE185D]">{label}</Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FCE7F3] bg-white px-5 py-4 sm:px-8">
          <p className="text-sm font-semibold text-[#3B1726]">Administration</p>
          <nav className="flex flex-wrap gap-2 md:hidden">
            {[
              ["Dashboard", "/admin"],
              ["Orders", "/admin/orders"],
              ["Products", "/admin/products"],
              ["Users", "/admin/users"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="rounded-full border border-[#FCE7F3] bg-[#FFF8FB] px-3 py-1 text-xs font-semibold text-[#BE185D]">{label}</Link>
            ))}
          </nav>
        </div>
        {children}
      </div>
    </div>
  );
}
