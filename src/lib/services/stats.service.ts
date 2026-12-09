import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import { getRevenueRanges } from "@/lib/date-ranges";
import { syncAutomatedOrderStatuses } from "@/lib/services/order.service";

async function revenueBetween(start: Date, end: Date) {
  const [result] = await RevenueEntry.aggregate([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return result?.total ?? 0;
}

export async function getAdminStats() {
  await connectToDatabase();
  await syncAutomatedOrderStatuses();
  const ranges = getRevenueRanges();
  const [
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledOrders,
    returnRequests,
    totalProducts,
    totalCustomers,
    totalUsers,
    activeCarts,
    lowStockProducts,
    recentOrders,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    allTimeRevenueAgg,
    topProductsAgg,
    recentUsers,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: "PENDING" }),
    Order.countDocuments({ status: { $in: ["CONFIRMED", "SHIPPED"] } }),
    Order.countDocuments({ status: "DELIVERED" }),
    Order.countDocuments({ status: { $in: ["CANCELLED", "REJECTED"] } }),
    Order.countDocuments({ status: "RETURN_REQUESTED" }),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    User.countDocuments(),
    Cart.countDocuments({ "items.0": { $exists: true } }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .select("title stock")
      .sort({ stock: 1 })
      .limit(10)
      .lean(),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("user", "name email")
      .lean(),
    revenueBetween(ranges.today.start, ranges.today.end),
    revenueBetween(ranges.yesterday.start, ranges.yesterday.end),
    revenueBetween(ranges.thisWeek.start, ranges.thisWeek.end),
    revenueBetween(ranges.lastWeek.start, ranges.lastWeek.end),
    RevenueEntry.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Order.aggregate([
      { $match: { status: { $nin: ["CANCELLED", "REJECTED"] } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          name: { $first: "$items.name" },
          unitsSold: { $sum: "$items.quantity" },
          revenue: {
            $sum: { $multiply: ["$items.price", "$items.quantity"] },
          },
        },
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 },
    ]),
    User.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
  ]);

  const totalRevenue = allTimeRevenueAgg[0]?.total ?? 0;
  const averageOrderValue =
    deliveredOrders > 0 ? totalRevenue / deliveredOrders : 0;

  return {
    orders: {
      total: totalOrders,
      pending: pendingOrders,
      inProgress: inProgressOrders,
      delivered: deliveredOrders,
      cancelled: cancelledOrders,
      returnRequests,
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
    },
    analytics: {
      totalRevenue,
      averageOrderValue,
      totalUsers,
      activeCarts,
    },
    topProducts: topProductsAgg as Array<{
      _id: number;
      name: string;
      unitsSold: number;
      revenue: number;
    }>,
    recentUsers,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    recentOrders,
  };
}
