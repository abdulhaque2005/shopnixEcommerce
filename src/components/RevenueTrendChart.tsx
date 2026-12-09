"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatInrFromUsd } from "@/lib/currency";
import { useLocaleSettings } from "@/components/LocaleProvider";

export type RevenueTrendPoint = {
  date: string;
  label: string;
  revenue: number;
};

function compactCurrency(amountInUsd: number, rate: number | null) {
  if (rate === null) {
    if (amountInUsd >= 1000) return `$${(amountInUsd / 1000).toFixed(1)}k`;
    return `$${Math.round(amountInUsd)}`;
  }
  const inr = amountInUsd * rate;
  if (inr >= 10000000) return `₹${(inr / 10000000).toFixed(1)}Cr`;
  if (inr >= 100000) return `₹${(inr / 100000).toFixed(1)}L`;
  if (inr >= 1000) return `₹${(inr / 1000).toFixed(1)}k`;
  return `₹${Math.round(inr)}`;
}

export default function RevenueTrendChart({
  data,
}: {
  data: RevenueTrendPoint[];
}) {
  const { locale, usdToInrRate } = useLocaleSettings();
  const mounted = useSyncExternalStore(
    () => () => { },
    () => true,
    () => false,
  );

  const total = useMemo(
    () => data.reduce((sum, point) => sum + point.revenue, 0),
    [data],
  );
  const peak = useMemo(
    () => data.reduce((max, point) => Math.max(max, point.revenue), 0),
    [data],
  );

  const formatFull = (value: number) =>
    usdToInrRate === null
      ? `$${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
      : formatInrFromUsd(value, usdToInrRate, locale);

  const hasData = peak > 0;

  return (
    <section className="rounded-2xl border border-[#FCE7F3] bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-semibold text-[#3B1726]">Revenue trend</h2>
          <p className="mt-1 text-xs text-[#7C5A67]">
            Daily net revenue, last {data.length} days (refunds included)
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7C5A67]">
            Period total
          </p>
          <p className="text-xl font-semibold text-[#BE185D]">
            {formatFull(total)}
          </p>
        </div>
      </div>

      <div className="mt-4 h-[260px] w-full">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EC4899" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#EC4899" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="#FCE7F3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "#7C5A67", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "#FCE7F3" }}
                interval="preserveStartEnd"
                minTickGap={12}
              />
              <YAxis
                width={56}
                tick={{ fill: "#7C5A67", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value: number) =>
                  compactCurrency(value, usdToInrRate)
                }
              />
              <Tooltip
                cursor={{ stroke: "#F9A8D4", strokeWidth: 1 }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #FCE7F3",
                  boxShadow: "0 12px 30px -16px rgba(59,23,38,0.35)",
                  fontSize: 12,
                }}
                labelStyle={{ color: "#3B1726", fontWeight: 600 }}
                itemStyle={{ color: "#BE185D" }}
                formatter={(value) => [formatFull(Number(value)), "Net revenue"]}
                labelFormatter={(label) => `${label}`}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#EC4899"
                strokeWidth={2.5}
                fill="url(#revenueGradient)"
                activeDot={{
                  r: 4,
                  fill: "#BE185D",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-xl bg-[#FFF8FB] text-xs text-[#7C5A67]">
            Loading revenue trend…
          </div>
        )}
      </div>

      {!hasData && (
        <p className="mt-2 rounded-xl bg-[#FFF8FB] px-3 py-2 text-xs text-[#7C5A67]">
          No revenue recorded in this period yet. This chart fills in as orders
          are delivered.
        </p>
      )}
    </section>
  );
}
