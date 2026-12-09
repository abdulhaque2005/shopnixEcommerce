import Link from "next/link";
import Price from "@/components/Price";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  await connectToDatabase();

  const search = q.trim();
  const filter: Record<string, unknown> = {};
  if (search) {
    const safe = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
    filter.$or = [{ name: safe }, { email: safe }];
  }

  const [users, orderStats] = await Promise.all([
    User.find(filter)
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
    Order.aggregate([
      { $match: { status: { $nin: ["CANCELLED", "REJECTED"] } } },
      {
        $group: {
          _id: "$user",
          ordersCount: { $sum: 1 },
          totalSpent: { $sum: "$total" },
        },
      },
    ]) as Promise<
      Array<{ _id: unknown; ordersCount: number; totalSpent: number }>
    >,
  ]);

  const statsByUserId = new Map(
    orderStats.map((entry) => [String(entry._id), entry]),
  );
  const adminCount = users.filter((u) => u.role === "ADMIN").length;
  const buyerCount = users.filter((u) =>
    statsByUserId.has(u._id.toString()),
  ).length;

  return (
    <main className="px-5 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EC4899]">
            Customer Directory
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-[#3B1726]">
            Users ({users.length})
          </h1>
        </div>
        <form action="/admin/users" method="get" className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder="Search name or email..."
            className="h-10 rounded-full border border-[#FCE7F3] bg-white px-4 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]"
          />
          <button
            type="submit"
            className="h-10 rounded-full bg-[#3B1726] px-5 text-xs font-semibold text-white transition hover:bg-[#6B2742]"
          >
            Search
          </button>
          {search && (
            <Link
              href="/admin/users"
              className="inline-flex h-10 items-center rounded-full border border-[#FCE7F3] bg-white px-4 text-xs font-semibold text-[#BE185D]"
            >
              Reset
            </Link>
          )}
        </form>
      </div>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        <article className="rounded-2xl border border-[#FCE7F3] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7C5A67]">
            Registered Users
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#3B1726]">
            {users.length}
          </p>
        </article>
        <article className="rounded-2xl border border-[#FCE7F3] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7C5A67]">
            Active Buyers
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#BE185D]">
            {buyerCount}
          </p>
        </article>
        <article className="rounded-2xl border border-[#FCE7F3] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7C5A67]">
            Administrators
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#3B1726]">
            {adminCount}
          </p>
        </article>
      </section>

      <section className="mt-6 overflow-x-auto rounded-2xl border border-[#FCE7F3] bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-[#FCE7F3] bg-[#FFF8FB] text-xs uppercase tracking-wider text-[#7C5A67]">
            <tr>
              <th className="px-5 py-3.5">User</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Orders</th>
              <th className="px-5 py-3.5">Total Spent</th>
              <th className="px-5 py-3.5">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FCE7F3]">
            {users.map((user) => {
              const userStats = statsByUserId.get(user._id.toString());
              return (
                <tr key={user._id.toString()} className="hover:bg-[#FFF8FB]">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#3B1726]">{user.name}</p>
                    <p className="text-xs text-[#7C5A67]">{user.email}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        user.role === "ADMIN"
                          ? "bg-[#3B1726] text-white"
                          : "bg-[#FFF1F6] text-[#BE185D]"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#3B1726]">
                    {userStats?.ordersCount ?? 0}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#BE185D]">
                    <Price amount={userStats?.totalSpent ?? 0} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#7C5A67]">
                    {user.createdAt
                      ? new Intl.DateTimeFormat("en-IN", {
                          dateStyle: "medium",
                        }).format(user.createdAt)
                      : "—"}
                  </td>
                </tr>
              );
            })}
            {users.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-8 text-center text-sm text-[#7C5A67]"
                >
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
