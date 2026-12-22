"use client";

import { useMemo, useState } from "react";
import {
  Download,
  Flame,
  IndianRupee,
  Package,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { KitchenMenuItem } from "@/config/kitchen";
import {
  buildAnalyticsCsv,
  buildSamplePreviewOrders,
  computeKitchenAnalytics,
} from "@/lib/analytics";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  type Order,
} from "@/lib/supabase/types";
import { formatInr } from "@/lib/utils";

interface KitchenAnalyticsProps {
  liveOrders: Order[];
  dishes: KitchenMenuItem[];
  isDbLive: boolean;
}

export function KitchenAnalytics({
  liveOrders,
  dishes,
  isDbLive,
}: KitchenAnalyticsProps) {
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(7);
  const [useSampleData, setUseSampleData] = useState<boolean>(
    !isDbLive || liveOrders.length === 0
  );
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const sampleOrders = useMemo(
    () => buildSamplePreviewOrders(dishes),
    [dishes]
  );

  const activeOrders = useSampleData ? sampleOrders : liveOrders;

  const summary = useMemo(
    () => computeKitchenAnalytics(activeOrders, dishes, rangeDays),
    [activeOrders, dishes, rangeDays]
  );

  const maxDailyRevenue = Math.max(
    500,
    ...summary.dailyTrend.map((d) => d.revenueInr)
  );
  const totalCollections = Math.max(1, summary.paidOrders + summary.pendingOrders);
  const collectedSharePct = Math.round(
    (summary.paidOrders / totalCollections) * 100
  );
  const pendingSharePct = 100 - collectedSharePct;

  const handleExportCsv = () => {
    const csv = buildAnalyticsCsv(summary);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `banuvarada-badoota-analytics-${rangeDays}d.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Top Bar: Data Source Toggle + Range + CSV Export */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-parchment-border bg-cream-card p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              useSampleData
                ? "border-turmeric/40 bg-turmeric-soft text-turmeric-dark"
                : "border-leaf/30 bg-leaf-soft text-leaf"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                useSampleData ? "bg-turmeric" : "bg-leaf"
              }`}
            />
            {useSampleData
              ? "Viewing Sample Preview Data"
              : `Live Database (${liveOrders.length} orders)`}
          </span>

          {isDbLive && (
            <button
              type="button"
              onClick={() => setUseSampleData((v) => !v)}
              className="rounded-full border border-parchment-strong bg-cream px-3 py-1 text-xs font-medium text-ink hover:border-ink"
            >
              {useSampleData
                ? `Switch to Live (${liveOrders.length})`
                : "Preview Sample Analytics"}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-parchment-border bg-cream p-1">
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setRangeDays(d)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  rangeDays === d
                    ? "bg-ink text-cream"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {d}D
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink bg-cream-card px-4 py-1.5 text-xs font-semibold text-ink hover:bg-ink hover:text-cream"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Executive KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        {[
          {
            label: "Gross Revenue",
            value: formatInr(summary.grossRevenueInr),
            sub: `${summary.totalOrders} orders`,
            icon: IndianRupee,
            tone: "text-byadagi",
          },
          {
            label: "Avg Order Value",
            value: formatInr(summary.averageOrderValueInr),
            sub: `${summary.totalUnitsSold} dishes sold`,
            icon: TrendingUp,
            tone: "text-ink",
          },
          {
            label: "Rider Fees Saved",
            value: formatInr(summary.totalCustomerSavingsInr),
            sub: "Passed to customers",
            icon: Sparkles,
            tone: "text-leaf",
          },
          {
            label: "Avg Direct Price",
            value: formatInr(summary.avgDirectPriceInr),
            sub: `vs ${formatInr(summary.avgAggregatorPriceInr)} app`,
            icon: IndianRupee,
            tone: "text-turmeric-dark",
          },
          {
            label: "Direct Price Edge",
            value: `${summary.avgPriceDiscountPct}%`,
            sub: "Lower than aggregators",
            icon: Sparkles,
            tone: "text-leaf",
          },
          {
            label: "Menu Availability",
            value: `${summary.inStockCount}/${dishes.length}`,
            sub: `${summary.outOfStockCount} sold out`,
            icon: Package,
            tone: "text-ink",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-parchment-border bg-cream-card p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                {kpi.label}
              </p>
              <kpi.icon className={`h-3.5 w-3.5 ${kpi.tone}`} />
            </div>
            <p className={`mt-2 font-serif text-2xl font-semibold ${kpi.tone}`}>
              {kpi.value}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row: Daily Trend + Category Revenue */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Daily Revenue Bar Chart (Pure Responsive SVG/Flex) */}
        <section className="rounded-3xl border border-parchment-border bg-cream-card p-6 shadow-editorial lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-byadagi">
                Daily Revenue Trend
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-ink">
                Last {rangeDays} Days
              </h3>
            </div>
            {hoveredDay !== null && summary.dailyTrend[hoveredDay] ? (
              <div className="rounded-xl border border-parchment-border bg-cream px-3 py-1.5 text-right text-xs">
                <p className="font-semibold text-ink">
                  {summary.dailyTrend[hoveredDay].label}
                </p>
                <p className="text-byadagi font-bold">
                  {formatInr(summary.dailyTrend[hoveredDay].revenueInr)} •{" "}
                  {summary.dailyTrend[hoveredDay].orders} orders
                </p>
              </div>
            ) : (
              <p className="text-xs text-ink-subtle">
                Hover a bar for day breakdown
              </p>
            )}
          </div>

          <div className="mt-8 flex h-56 items-end gap-2 border-b border-parchment-border pb-1">
            {summary.dailyTrend.map((point, idx) => {
              const heightPct =
                point.revenueInr > 0
                  ? Math.max(8, Math.round((point.revenueInr / maxDailyRevenue) * 100))
                  : 2;
              const isHovered = hoveredDay === idx;
              return (
                <div
                  key={point.dateKey}
                  onMouseEnter={() => setHoveredDay(idx)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  {rangeDays <= 14 && point.revenueInr > 0 && (
                    <span className="text-[10px] font-semibold text-ink-muted opacity-0 transition-opacity group-hover:opacity-100">
                      {formatInr(point.revenueInr)}
                    </span>
                  )}
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[38px] rounded-t-lg transition-all duration-300 ${
                      point.revenueInr === 0
                        ? "bg-parchment-border/60"
                        : isHovered
                        ? "bg-byadagi"
                        : "bg-turmeric/85 hover:bg-byadagi"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between text-[10px] font-medium text-ink-subtle">
            <span>{summary.dailyTrend[0]?.label}</span>
            <span>
              {summary.dailyTrend[Math.floor(summary.dailyTrend.length / 2)]?.label}
            </span>
            <span>{summary.dailyTrend[summary.dailyTrend.length - 1]?.label}</span>
          </div>
        </section>

        {/* Category Revenue Breakdown */}
        <section className="rounded-3xl border border-parchment-border bg-cream-card p-6 shadow-editorial lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-byadagi">
            Category Share
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-ink">
            Revenue by Section
          </h3>

          <div className="mt-6 space-y-5">
            {summary.categoryStats.map((cat, idx) => {
              const barColors = [
                "bg-byadagi",
                "bg-turmeric",
                "bg-leaf",
                "bg-ink",
              ];
              return (
                <div key={cat.category} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-sm font-semibold text-ink">
                        {cat.category}
                      </span>
                      <span className="ml-2 text-[11px] text-ink-subtle">
                        {cat.dishCount} items • Avg {formatInr(cat.avgDirectPrice)}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-ink">
                      {formatInr(cat.revenueInr)} ({cat.sharePct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-warm">
                    <div
                      style={{ width: `${Math.max(cat.sharePct > 0 ? 4 : 0, cat.sharePct)}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        barColors[idx % barColors.length]
                      }`}
                    />
                  </div>
                  <p className="text-[11px] text-ink-subtle">
                    {cat.unitsSold} units sold • App avg {formatInr(cat.avgAggregatorPrice)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Spice Demand + Payment Split + Fulfillment Pipeline */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Spice Level Demand */}
        <section className="rounded-3xl border border-parchment-border bg-cream-card p-6">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-byadagi">
            <Flame className="h-3.5 w-3.5" />
            Spice Demand
          </p>
          <div className="mt-4 space-y-4">
            {summary.spiceBreakdown.map((item) => {
              const color =
                item.spice === "Mild"
                  ? "bg-leaf"
                  : item.spice === "Medium"
                  ? "bg-turmeric"
                  : "bg-byadagi";
              return (
                <div key={item.spice} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-ink">{item.spice}</span>
                    <span className="text-ink-muted">
                      {item.units} units ({item.sharePct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-cream-warm">
                    <div
                      style={{ width: `${item.sharePct}%` }}
                      className={`h-full rounded-full ${color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cash Collected vs Pending */}
        <section className="rounded-3xl border border-parchment-border bg-cream-card p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-byadagi">
            Cash Collected vs. Pending
          </p>
          <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-cream-warm">
            <div
              style={{ width: `${collectedSharePct}%` }}
              className="h-full bg-leaf transition-all duration-500"
            />
            <div
              style={{ width: `${pendingSharePct}%` }}
              className="h-full bg-turmeric transition-all duration-500"
            />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl border border-parchment-border bg-cream p-3">
              <span className="inline-block h-2 w-2 rounded-full bg-leaf" />
              <p className="mt-1.5 font-semibold text-ink">Collected</p>
              <p className="mt-0.5 font-serif text-lg font-semibold text-leaf">
                {collectedSharePct}%
              </p>
              <p className="text-[11px] text-ink-subtle">
                {summary.paidOrders} orders • {formatInr(summary.paidRevenueInr)}
              </p>
            </div>
            <div className="rounded-2xl border border-parchment-border bg-cream p-3">
              <span className="inline-block h-2 w-2 rounded-full bg-turmeric" />
              <p className="mt-1.5 font-semibold text-ink">Pending COD</p>
              <p className="mt-0.5 font-serif text-lg font-semibold text-turmeric-dark">
                {pendingSharePct}%
              </p>
              <p className="text-[11px] text-ink-subtle">
                {summary.pendingOrders} orders • {formatInr(summary.pendingRevenueInr)}
              </p>
            </div>
          </div>
        </section>

        {/* Fulfillment Pipeline */}
        <section className="rounded-3xl border border-parchment-border bg-cream-card p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-byadagi">
            Order Fulfillment
          </p>
          <div className="mt-4 space-y-2.5">
            {ORDER_STATUS_FLOW.map((status) => {
              const count = summary.statusBreakdown[status];
              const meta = ORDER_STATUS_META[status];
              return (
                <div
                  key={status}
                  className="flex items-center justify-between rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5"
                >
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                  >
                    {meta.shortLabel}
                  </span>
                  <span className="font-serif text-lg font-semibold text-ink">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Dish-by-Dish Pricing & Revenue Performance Table */}
      <section className="overflow-hidden rounded-3xl border border-parchment-border bg-cream-card shadow-editorial">
        <div className="border-b border-parchment-border px-6 py-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-byadagi">
            Full Menu Analytics
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-ink">
            Dish-by-Dish Pricing, Savings &amp; Revenue
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-parchment-border bg-cream-warm/60 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                <th className="px-6 py-3.5">Rank &amp; Dish</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Direct ₹</th>
                <th className="px-4 py-3.5">App ₹</th>
                <th className="px-4 py-3.5">Savings Edge</th>
                <th className="px-4 py-3.5">Units Sold</th>
                <th className="px-4 py-3.5">Revenue ₹</th>
                <th className="px-6 py-3.5 text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-parchment-border">
              {summary.dishPerformance.map((row, idx) => (
                <tr key={row.id} className="hover:bg-cream-warm/25">
                  <td className="px-6 py-3.5">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-serif text-xs italic text-ink-subtle">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="font-semibold text-ink">{row.name}</p>
                        <p className="text-[11px] text-ink-subtle">
                          {row.spiceLevel} •{" "}
                          {row.isAvailable ? "In Stock" : "Sold Out"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-muted">
                    {row.category}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-ink">
                    {formatInr(row.directPrice)}
                  </td>
                  <td className="px-4 py-3.5 text-ink-subtle line-through">
                    {formatInr(row.aggregatorPrice)}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-leaf">
                    {formatInr(row.savingsPerUnit)} ({row.discountPct}%)
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-ink">
                    {row.unitsSold}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-ink">
                    {formatInr(row.revenueInr)}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-cream-warm sm:block">
                        <div
                          style={{
                            width: `${Math.min(100, row.revenueSharePct * 2)}%`,
                          }}
                          className="h-full rounded-full bg-byadagi"
                        />
                      </div>
                      <span className="min-w-[2.5rem] text-xs font-semibold text-ink">
                        {row.revenueSharePct}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
