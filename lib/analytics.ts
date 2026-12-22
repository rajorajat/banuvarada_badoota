import type { KitchenMenuItem } from "@/config/kitchen";
import type { Order, OrderStatus, PaymentMode } from "@/lib/supabase/types";

export interface DishPerformanceRow {
  id: string;
  name: string;
  kannadaName: string;
  category: string;
  spiceLevel: string;
  directPrice: number;
  aggregatorPrice: number;
  savingsPerUnit: number;
  discountPct: number;
  unitsSold: number;
  revenueInr: number;
  revenueSharePct: number;
  isAvailable: boolean;
}

export interface CategoryStat {
  category: string;
  dishCount: number;
  avgDirectPrice: number;
  avgAggregatorPrice: number;
  unitsSold: number;
  revenueInr: number;
  sharePct: number;
}

export interface DailyTrendPoint {
  dateKey: string;
  label: string;
  orders: number;
  revenueInr: number;
  savingsInr: number;
}

export interface AnalyticsSummary {
  totalOrders: number;
  deliveredOrders: number;
  activeOrders: number;
  grossRevenueInr: number;
  averageOrderValueInr: number;
  totalCustomerSavingsInr: number;
  totalUnitsSold: number;
  avgDirectPriceInr: number;
  avgAggregatorPriceInr: number;
  avgPriceDiscountPct: number;
  inStockCount: number;
  outOfStockCount: number;
  paidOrders: number;
  pendingOrders: number;
  paidRevenueInr: number;
  pendingRevenueInr: number;
  statusBreakdown: Record<OrderStatus, number>;
  spiceBreakdown: { spice: string; units: number; revenueInr: number; sharePct: number }[];
  categoryStats: CategoryStat[];
  dishPerformance: DishPerformanceRow[];
  dailyTrend: DailyTrendPoint[];
}

export function computeKitchenAnalytics(
  orders: Order[],
  menuItems: KitchenMenuItem[],
  days = 7
): AnalyticsSummary {
  const totalOrders = orders.length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
  const activeOrders = totalOrders - deliveredOrders;
  const grossRevenueInr = orders.reduce((s, o) => s + Number(o.total_inr || 0), 0);
  const averageOrderValueInr =
    totalOrders > 0 ? Math.round(grossRevenueInr / totalOrders) : 0;
  const totalCustomerSavingsInr = orders.reduce(
    (s, o) => s + Number(o.estimated_savings_inr || 0),
    0
  );

  const paidList = orders.filter((o) => Boolean(o.isPaid));
  const pendingList = orders.filter((o) => !o.isPaid);

  const statusBreakdown: Record<OrderStatus, number> = {
    received: 0,
    preparing: 0,
    out_for_delivery: 0,
    delivered: 0,
  };
  for (const order of orders) {
    if (order.status in statusBreakdown) {
      statusBreakdown[order.status] += 1;
    }
  }

  // Aggregate sales per dish
  const salesByDishId = new Map<string, { units: number; revenue: number }>();
  const salesByName = new Map<string, { units: number; revenue: number }>();
  let totalUnitsSold = 0;

  for (const order of orders) {
    for (const line of order.order_items ?? []) {
      const qty = Number(line.quantity || 0);
      const rev = Number(line.line_total_inr || 0);
      totalUnitsSold += qty;

      if (line.menu_item_id) {
        const cur = salesByDishId.get(line.menu_item_id) ?? { units: 0, revenue: 0 };
        salesByDishId.set(line.menu_item_id, {
          units: cur.units + qty,
          revenue: cur.revenue + rev,
        });
      }
      const key = line.item_name.trim().toLowerCase();
      const curName = salesByName.get(key) ?? { units: 0, revenue: 0 };
      salesByName.set(key, {
        units: curName.units + qty,
        revenue: curName.revenue + rev,
      });
    }
  }

  const totalDishRevenue = Math.max(
    1,
    orders.reduce(
      (s, o) =>
        s +
        (o.order_items ?? []).reduce(
          (ls, li) => ls + Number(li.line_total_inr || 0),
          0
        ),
      0
    )
  );

  const dishPerformance: DishPerformanceRow[] = menuItems
    .map((item) => {
      const byId = salesByDishId.get(item.id);
      const byName = salesByName.get(item.name.trim().toLowerCase());
      const matched = byId ?? byName ?? { units: 0, revenue: 0 };
      const savingsPerUnit = Math.max(0, item.aggregatorPriceInr - item.priceInr);
      const discountPct =
        item.aggregatorPriceInr > 0
          ? Math.round((savingsPerUnit / item.aggregatorPriceInr) * 100)
          : 0;
      return {
        id: item.id,
        name: item.name,
        kannadaName: item.kannadaName,
        category: item.category,
        spiceLevel: item.spiceLevel,
        directPrice: item.priceInr,
        aggregatorPrice: item.aggregatorPriceInr,
        savingsPerUnit,
        discountPct,
        unitsSold: matched.units,
        revenueInr: matched.revenue,
        revenueSharePct:
          matched.revenue > 0
            ? Math.round((matched.revenue / totalDishRevenue) * 1000) / 10
            : 0,
        isAvailable: item.isAvailable,
      };
    })
    .sort((a, b) => b.revenueInr - a.revenueInr || b.directPrice - a.directPrice);

  // Pricing averages across catalog
  const catalogCount = menuItems.length || 1;
  const avgDirectPriceInr = Math.round(
    menuItems.reduce((s, i) => s + i.priceInr, 0) / catalogCount
  );
  const avgAggregatorPriceInr = Math.round(
    menuItems.reduce((s, i) => s + i.aggregatorPriceInr, 0) / catalogCount
  );
  const avgPriceDiscountPct =
    avgAggregatorPriceInr > 0
      ? Math.round(
          ((avgAggregatorPriceInr - avgDirectPriceInr) / avgAggregatorPriceInr) *
            100
        )
      : 0;
  const inStockCount = menuItems.filter((i) => i.isAvailable).length;
  const outOfStockCount = menuItems.length - inStockCount;

  // Category rollup
  const categoryMap = new Map<string, KitchenMenuItem[]>();
  for (const item of menuItems) {
    const list = categoryMap.get(item.category) ?? [];
    list.push(item);
    categoryMap.set(item.category, list);
  }

  const categoryStats: CategoryStat[] = Array.from(categoryMap.entries())
    .map(([category, items]) => {
      const perfRows = dishPerformance.filter((r) => r.category === category);
      const unitsSold = perfRows.reduce((s, r) => s + r.unitsSold, 0);
      const revenueInr = perfRows.reduce((s, r) => s + r.revenueInr, 0);
      return {
        category,
        dishCount: items.length,
        avgDirectPrice: Math.round(
          items.reduce((s, i) => s + i.priceInr, 0) / (items.length || 1)
        ),
        avgAggregatorPrice: Math.round(
          items.reduce((s, i) => s + i.aggregatorPriceInr, 0) /
            (items.length || 1)
        ),
        unitsSold,
        revenueInr,
        sharePct:
          revenueInr > 0
            ? Math.round((revenueInr / totalDishRevenue) * 1000) / 10
            : 0,
      };
    })
    .sort((a, b) => b.revenueInr - a.revenueInr);

  // Spice demand breakdown
  const spiceTotals = new Map<string, { units: number; revenueInr: number }>();
  for (const row of dishPerformance) {
    const cur = spiceTotals.get(row.spiceLevel) ?? { units: 0, revenueInr: 0 };
    spiceTotals.set(row.spiceLevel, {
      units: cur.units + row.unitsSold,
      revenueInr: cur.revenueInr + row.revenueInr,
    });
  }
  const spiceBreakdown = ["Mild", "Medium", "Byadagi Fiery"].map((spice) => {
    const stats = spiceTotals.get(spice) ?? { units: 0, revenueInr: 0 };
    return {
      spice,
      units: stats.units,
      revenueInr: stats.revenueInr,
      sharePct:
        totalUnitsSold > 0
          ? Math.round((stats.units / totalUnitsSold) * 100)
          : 0,
    };
  });

  // Daily trend buckets
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets = new Map<string, DailyTrendPoint>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
    }).format(d);
    buckets.set(key, {
      dateKey: key,
      label,
      orders: 0,
      revenueInr: 0,
      savingsInr: 0,
    });
  }

  for (const order of orders) {
    const d = new Date(order.created_at);
    if (Number.isNaN(d.getTime())) continue;
    const key = d.toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.orders += 1;
      bucket.revenueInr += Number(order.total_inr || 0);
      bucket.savingsInr += Number(order.estimated_savings_inr || 0);
    }
  }

  return {
    totalOrders,
    deliveredOrders,
    activeOrders,
    grossRevenueInr,
    averageOrderValueInr,
    totalCustomerSavingsInr,
    totalUnitsSold,
    avgDirectPriceInr,
    avgAggregatorPriceInr,
    avgPriceDiscountPct,
    inStockCount,
    outOfStockCount,
    paidOrders: paidList.length,
    pendingOrders: pendingList.length,
    paidRevenueInr: paidList.reduce((s, o) => s + Number(o.total_inr || 0), 0),
    pendingRevenueInr: pendingList.reduce(
      (s, o) => s + Number(o.total_inr || 0),
      0
    ),
    statusBreakdown,
    spiceBreakdown,
    categoryStats,
    dishPerformance,
    dailyTrend: Array.from(buckets.values()),
  };
}

/**
 * Generates deterministic, realistic preview orders so the kitchen owner can
 * explore the full analytics console immediately before live orders come in.
 * Always clearly labeled as "Sample Preview Data" in the UI.
 */
export function buildSamplePreviewOrders(
  menuItems: KitchenMenuItem[]
): Order[] {
  const byIndex = (idx: number) =>
    menuItems[idx % menuItems.length] ?? menuItems[0];

  const seeds: {
    daysAgo: number;
    customer: string;
    email: string;
    phone: string;
    area: string;
    payment: PaymentMode;
    status: OrderStatus;
    picks: { idx: number; qty: number }[];
    notes?: string;
  }[] = [
    {
      daysAgo: 0,
      customer: "Karthik Gowda",
      email: "karthik.g@gmail.com",
      phone: "98451 11220",
      area: "100 Feet Road, Indiranagar",
      payment: "cash_on_delivery",
      status: "preparing",
      picks: [
        { idx: 1, qty: 1 },
        { idx: 3, qty: 1 },
      ],
      notes: "Extra banana leaf & sherva",
    },
    {
      daysAgo: 0,
      customer: "Meghana Rao",
      email: "meghana.rao@gmail.com",
      phone: "99002 33445",
      area: "HAL 2nd Stage",
      payment: "cash_on_delivery",
      status: "received",
      picks: [
        { idx: 0, qty: 2 },
        { idx: 10, qty: 1 },
      ],
    },
    {
      daysAgo: 0,
      customer: "Suhas Kulkarni",
      email: "suhas.k@gmail.com",
      phone: "98804 55678",
      area: "Domlur Layout",
      payment: "cash_on_delivery",
      status: "out_for_delivery",
      picks: [
        { idx: 2, qty: 2 },
        { idx: 5, qty: 1 },
      ],
      notes: "Medium spice please",
    },
    {
      daysAgo: 1,
      customer: "Ananya Shetty",
      email: "ananya.shetty@gmail.com",
      phone: "97401 77889",
      area: "CV Raman Nagar",
      payment: "cash_on_delivery",
      status: "delivered",
      picks: [
        { idx: 1, qty: 1 },
        { idx: 8, qty: 2 },
      ],
    },
    {
      daysAgo: 1,
      customer: "Pradeep Naik",
      email: "pradeep.naik@gmail.com",
      phone: "98441 22334",
      area: "Defence Colony",
      payment: "cash_on_delivery",
      status: "delivered",
      picks: [
        { idx: 4, qty: 2 },
        { idx: 3, qty: 1 },
      ],
    },
    {
      daysAgo: 2,
      customer: "Divya Hegde",
      email: "divya.h@gmail.com",
      phone: "96112 90876",
      area: "Ulsoor Lake View",
      payment: "cash_on_delivery",
      status: "delivered",
      picks: [
        { idx: 0, qty: 2 },
        { idx: 9, qty: 1 },
        { idx: 11, qty: 1 },
      ],
    },
    {
      daysAgo: 3,
      customer: "Rohan Desai",
      email: "rohan.desai@gmail.com",
      phone: "98867 44321",
      area: "Old Airport Road",
      payment: "cash_on_delivery",
      status: "delivered",
      picks: [
        { idx: 2, qty: 3 },
        { idx: 6, qty: 1 },
      ],
    },
    {
      daysAgo: 4,
      customer: "Neha Bhat",
      email: "neha.bhat@gmail.com",
      phone: "99801 66770",
      area: "Thippasandra",
      payment: "cash_on_delivery",
      status: "delivered",
      picks: [
        { idx: 7, qty: 1 },
        { idx: 0, qty: 1 },
        { idx: 8, qty: 1 },
      ],
    },
    {
      daysAgo: 5,
      customer: "Vinay Murthy",
      email: "vinay.m@gmail.com",
      phone: "98450 88991",
      area: "Indiranagar 12th Main",
      payment: "cash_on_delivery",
      status: "delivered",
      picks: [
        { idx: 1, qty: 2 },
        { idx: 10, qty: 2 },
      ],
    },
    {
      daysAgo: 6,
      customer: "Pooja Kamath",
      email: "pooja.kamath@gmail.com",
      phone: "97310 12345",
      area: "Cambridge Layout",
      payment: "cash_on_delivery",
      status: "delivered",
      picks: [
        { idx: 3, qty: 2 },
        { idx: 4, qty: 1 },
        { idx: 11, qty: 2 },
      ],
    },
  ];

  const now = new Date();
  return seeds.map((seed, idx) => {
    const created = new Date(now);
    created.setDate(now.getDate() - seed.daysAgo);
    created.setHours(12 + (idx % 6), 15 + idx * 3, 0, 0);

    const orderId = `preview-order-${idx + 1}`;
    const orderItems = seed.picks.map((pick, pIdx) => {
      const dish = byIndex(pick.idx);
      return {
        id: `${orderId}-item-${pIdx + 1}`,
        order_id: orderId,
        menu_item_id: dish.id,
        item_name: dish.name,
        unit_price_inr: dish.priceInr,
        quantity: pick.qty,
        line_total_inr: dish.priceInr * pick.qty,
      };
    });

    const subtotal = orderItems.reduce((s, li) => s + li.line_total_inr, 0);
    const aggregatorSubtotal = seed.picks.reduce((s, pick) => {
      const dish = byIndex(pick.idx);
      return s + dish.aggregatorPriceInr * pick.qty;
    }, 0);
    const savings = Math.max(45, aggregatorSubtotal - subtotal);

    return {
      id: orderId,
      order_number: `BB-PV-${1041 + idx}`,
      user_id: `preview-user-${idx + 1}`,
      customer_name: seed.customer,
      customer_email: seed.email,
      customer_phone: seed.phone,
      address_label: idx % 3 === 0 ? "Work" : "Home",
      delivery_address: `${seed.area}, Bengaluru - 560038`,
      landmark: null,
      cooking_notes: seed.notes ?? null,
      payment_mode: seed.payment,
      paymentMode: seed.payment,
      isPaid: seed.status === "delivered",
      status: seed.status,
      subtotal_inr: subtotal,
      delivery_fee_inr: 0,
      total_inr: subtotal,
      estimated_savings_inr: savings,
      created_at: created.toISOString(),
      updated_at: created.toISOString(),
      order_items: orderItems,
    };
  });
}

export function buildAnalyticsCsv(summary: AnalyticsSummary): string {
  const header = [
    "Dish Name",
    "Category",
    "Spice Level",
    "Status",
    "Direct Price (INR)",
    "Aggregator Price (INR)",
    "Customer Savings (INR)",
    "Discount (%)",
    "Units Sold",
    "Revenue (INR)",
    "Revenue Share (%)",
  ];

  const rows = summary.dishPerformance.map((r) => [
    `"${r.name.replace(/"/g, '""')}"`,
    `"${r.category}"`,
    `"${r.spiceLevel}"`,
    r.isAvailable ? "In Stock" : "Sold Out",
    r.directPrice,
    r.aggregatorPrice,
    r.savingsPerUnit,
    r.discountPct,
    r.unitsSold,
    r.revenueInr,
    r.revenueSharePct,
  ]);

  return [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
