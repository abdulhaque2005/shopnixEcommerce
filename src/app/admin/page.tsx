import Link from "next/link";
import Price from "@/components/Price";
import RevenueTrendChart from "@/components/RevenueTrendChart";
import { getAdminStats } from "@/lib/services/stats.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();
  const cards = [
    ["Total orders", stats.orders.total],
    ["Pending orders", stats.orders.pending],
    ["In progress", stats.orders.inProgress],
    ["Delivered", stats.orders.delivered],
    ["Total users", stats.analytics.totalUsers],
    ["Active bags", stats.analytics.activeCarts],
  ];

  const totalOrderCount = Math.max(1, stats.orders.total);
  const statusBars = [
    {
      label: "Pending",
      count: stats.orders.pending,
      pct: Math.round((stats.orders.pending / totalOrderCount) * 100),
      color: "bg-amber-400",
    },
    {
      label: "In Progress",
      count: stats.orders.inProgress,
      pct: Math.round((stats.orders.inProgress / totalOrderCount) * 100),
      color: "bg-[#EC4899]",
    },
    {
      label: "Delivered",
      count: stats.orders.delivered,
      pct: Math.round((stats.orders.delivered / totalOrderCount) * 100),
      color: "bg-emerald-500",
    },
    {
      label: "Cancelled",
      count: stats.orders.cancelled,
      pct: Math.round((stats.orders.cancelled / totalOrderCount) * 100),
      color: "bg-stone-300",
    },
  ];

  return (
    <main className="px-5 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">
            Overview &amp; Analytics
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-[#3B1726]">
            Admin dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/orders"
            className="rounded-full bg-[#EC4899] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#BE185D]"
          >
            Manage orders
          </Link>
          <Link
            href="/admin/products"
            className="rounded-full border border-[#FCE7F3] bg-white px-4 py-2 text-xs font-semibold text-[#BE185D] transition hover:border-[#EC4899]"
          >
            Manage products
          </Link>
          <Link
            href="/admin/users"
            className="rounded-full border border-[#FCE7F3] bg-white px-4 py-2 text-xs font-semibold text-[#3B1726] transition hover:border-[#EC4899]"
          >
            View users
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value]) => (
          <article
            key={label}
            className="rounded-2xl border border-[#FCE7F3] bg-white p-5 shadow-xs"
          >
            <p className="text-sm text-[#7C5A67]">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-[#3B1726]">{value}</p>
          </article>
        ))}
      </section>

      {/* Revenue Trend Chart */}
      <section className="mt-7">
        <RevenueTrendChart data={stats.revenueTrend} />
      </section>

      {/* Revenue Ledger + All-Time Analytics */}
      <section className="mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold text-[#3B1726]">
            Revenue ledger
          </h2>
          <p className="text-xs text-[#7C5A67]">
            All-time net:{" "}
            <strong className="text-[#BE185D]">
              <Price amount={stats.analytics.totalRevenue} />
            </strong>{" "}
            · Avg order:{" "}
            <strong className="text-[#3B1726]">
              <Price amount={stats.analytics.averageOrderValue} />
            </strong>
          </p>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(stats.revenue).map(([label, amount]) => (
            <article
              key={label}
              className="rounded-2xl border border-[#FCE7F3] bg-white p-5 shadow-xs"
            >
              <p className="text-sm capitalize text-[#7C5A67]">
                {label.replace(/([A-Z])/g, " $1")}
              </p>
              <p className="mt-2 text-2xl font-semibold text-[#BE185D]">
                <Price amount={amount} />
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Order Status Breakdown + Top Products */}
      <div className="mt-7 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#FCE7F3] bg-white p-5 shadow-xs">
          <h2 className="font-semibold text-[#3B1726]">
            Order status analytics
          </h2>
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#FFF1F6]">
            {statusBars.map((bar) =>
              bar.pct > 0 ? (
                <div
                  key={bar.label}
                  style={{ width: `${bar.pct}%` }}
                  className={bar.color}
                  title={`${bar.label}: ${bar.count} (${bar.pct}%)`}
                />
              ) : null,
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            {statusBars.map((bar) => (
              <div
                key={bar.label}
                className="rounded-xl border border-[#FCE7F3] bg-[#FFF8FB] p-3"
              >
                <span className="inline-flex items-center gap-1.5 font-medium text-[#7C5A67]">
                  <span className={`h-2 w-2 rounded-full ${bar.color}`} />
                  {bar.label}
                </span>
                <p className="mt-1 text-base font-semibold text-[#3B1726]">
                  {bar.count}{" "}
                  <span className="text-[11px] font-normal text-[#7C5A67]">
                    ({bar.pct}%)
                  </span>
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#FCE7F3] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[#3B1726]">
              Top selling products
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-[#BE185D]"
            >
              Catalog ({stats.totalProducts})
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-[#FCE7F3]">
            {stats.topProducts.map((product) => (
              <li
                key={product._id}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <span className="truncate font-medium text-[#3B1726]">
                  {product.name}
                </span>
                <span className="shrink-0 text-xs text-[#7C5A67]">
                  <strong className="text-[#3B1726]">
                    {product.unitsSold}
                  </strong>{" "}
                  sold ·{" "}
                  <Price
                    amount={product.revenue}
                    className="font-semibold text-[#BE185D]"
                  />
                </span>
              </li>
            ))}
            {stats.topProducts.length === 0 && (
              <li className="py-3 text-sm text-[#7C5A67]">
                No product sales recorded yet.
              </li>
            )}
          </ul>
        </section>
      </div>

      {/* Recent Orders + Users + Low Stock */}
      <div className="mt-7 grid gap-6 xl:grid-cols-[1.2fr_0.9fr_0.8fr]">
        <section className="overflow-hidden rounded-2xl border border-[#FCE7F3] bg-white shadow-xs">
          <div className="flex justify-between border-b border-[#FCE7F3] px-5 py-4">
            <h2 className="font-semibold">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#BE185D]"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-[#FCE7F3]">
            {stats.recentOrders.map((order) => (
              <Link
                key={order._id.toString()}
                href={`/admin/orders/${order._id}`}
                className="flex flex-wrap justify-between gap-2 px-5 py-3.5 text-sm hover:bg-[#FFF8FB]"
              >
                <span className="font-semibold text-[#3B1726]">
                  {order.orderNumber}
                </span>
                <span className="text-[#7C5A67]">{order.status}</span>
                <Price amount={order.total} className="text-[#7C5A67]" />
              </Link>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#FCE7F3] bg-white shadow-xs">
          <div className="flex justify-between border-b border-[#FCE7F3] px-5 py-4">
            <h2 className="font-semibold">Recent users</h2>
            <Link
              href="/admin/users"
              className="text-xs font-semibold text-[#BE185D]"
            >
              All ({stats.analytics.totalUsers})
            </Link>
          </div>
          <div className="divide-y divide-[#FCE7F3]">
            {stats.recentUsers.map((user) => (
              <div
                key={user._id.toString()}
                className="flex items-center justify-between gap-2 px-5 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-[#3B1726]">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-[#7C5A67]">{user.email}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#FFF1F6] px-2.5 py-0.5 text-[10px] font-semibold text-[#BE185D]">
                  {user.role}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#FCE7F3] bg-white p-5 shadow-xs">
          <h2 className="font-semibold">Low stock</h2>
          <ul className="mt-3 space-y-3">
            {stats.lowStockProducts.map((product) => (
              <li
                key={product._id.toString()}
                className="flex justify-between gap-2 text-sm"
              >
                <span className="truncate text-[#3B1726]">{product.title}</span>
                <span className="shrink-0 font-semibold text-[#BE185D]">
                  {product.stock} left
                </span>
              </li>
            ))}
            {stats.lowStockProducts.length === 0 && (
              <li className="text-sm text-[#7C5A67]">
                No low-stock products.
              </li>
            )}
          </ul>
          <p className="mt-5 border-t border-[#FCE7F3] pt-4 text-xs text-[#7C5A67]">
            {stats.totalProducts} active products · {stats.totalCustomers}{" "}
            customers
          </p>
        </section>
      </div>
    </main>
  );
}
