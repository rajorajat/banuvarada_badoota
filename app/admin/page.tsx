"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BarChart3,
  Bike,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  ExternalLink,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  MessageSquareHeart,
  Phone,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";
import { useKitchenMenu } from "@/lib/menu";
import { buildSamplePreviewOrders } from "@/lib/analytics";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  type BulkInquiry,
  type BulkInquiryStatus,
  type Feedback,
  type Order,
  type OrderStatus,
} from "@/lib/supabase/types";
import {
  buildWhatsAppOrderUrl,
  formatInr,
  formatOrderDate,
  paymentModeLabel,
} from "@/lib/utils";
import { useAuth } from "@/components/AuthProvider";
import { MenuPricingManager } from "@/components/admin/MenuPricingManager";
import { KitchenAnalytics } from "@/components/admin/KitchenAnalytics";
import { FeedbackPanel } from "@/components/admin/FeedbackPanel";
import { BulkInquiriesPanel } from "@/components/admin/BulkInquiriesPanel";

type AdminTab = "orders" | "pricing" | "analytics" | "feedback" | "bulk";

function AdminConsoleContent() {
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab") as AdminTab | null;
  const initialTab: AdminTab =
    requestedTab === "pricing" ||
    requestedTab === "analytics" ||
    requestedTab === "feedback" ||
    requestedTab === "bulk" ||
    requestedTab === "orders"
      ? requestedTab
      : "orders";

  const { mongoConfigured } = useAuth();
  const { dishes, refresh: refreshMenu } = useKitchenMenu();

  const [authChecked, setAuthChecked] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [fetching, setFetching] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<"all" | OrderStatus>("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [feedbackStats, setFeedbackStats] = useState({
    totalCount: 0,
    averageOverall: 0,
    averageDelivery: 0,
  });
  const [bulkInquiries, setBulkInquiries] = useState<BulkInquiry[]>([]);
  const [loadingExtra, setLoadingExtra] = useState(false);

  const isLocalPreview = !mongoConfigured;

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { authenticated?: boolean }) => {
        setAdminAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => {
        setAdminAuthenticated(false);
      })
      .finally(() => {
        setAuthChecked(true);
      });
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        setLoginError(payload.error ?? "Invalid username or password.");
        return;
      }
      setAdminAuthenticated(true);
      setLoginPassword("");
    } catch {
      setLoginError("Could not sign in right now. Please try again.");
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleAdminLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAdminAuthenticated(false);
    setOrders([]);
    setLoginUsername("");
    setLoginPassword("");
  };

  const sampleOrders = useMemo(
    () => buildSamplePreviewOrders(dishes),
    [dishes]
  );

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 2600);
  };

  const loadAllOrders = useCallback(async () => {
    if (!mongoConfigured || !adminAuthenticated) return;

    setFetching(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const payload = (await res.json().catch(() => ({}))) as {
        orders?: Order[];
        error?: string;
      };
      if (res.status === 401) {
        setAdminAuthenticated(false);
        return;
      }
      if (!res.ok) {
        setErrorMsg(payload.error ?? "Could not fetch orders.");
      } else {
        setOrders(payload.orders ?? []);
      }
    } catch {
      setErrorMsg("Failed to connect to MongoDB order feed.");
    } finally {
      setFetching(false);
    }
  }, [mongoConfigured, adminAuthenticated]);

  const loadExtraAdminData = useCallback(async () => {
    if (!mongoConfigured || !adminAuthenticated) return;
    setLoadingExtra(true);
    try {
      const [fbRes, bulkRes] = await Promise.all([
        fetch("/api/feedback", { cache: "no-store" }),
        fetch("/api/bulk-orders", { cache: "no-store" }),
      ]);
      if (fbRes.ok) {
        const fbData = (await fbRes.json()) as {
          feedback?: Feedback[];
          stats?: {
            totalCount: number;
            averageOverall: number;
            averageDelivery: number;
          };
        };
        setFeedbackList(fbData.feedback ?? []);
        if (fbData.stats) setFeedbackStats(fbData.stats);
      }
      if (bulkRes.ok) {
        const bulkData = (await bulkRes.json()) as {
          inquiries?: BulkInquiry[];
        };
        setBulkInquiries(bulkData.inquiries ?? []);
      }
    } finally {
      setLoadingExtra(false);
    }
  }, [mongoConfigured, adminAuthenticated]);

  useEffect(() => {
    if (mongoConfigured && adminAuthenticated) {
      loadAllOrders();
      loadExtraAdminData();
    }
  }, [mongoConfigured, adminAuthenticated, loadAllOrders, loadExtraAdminData]);

  useEffect(() => {
    if (!mongoConfigured || !adminAuthenticated) return;
    const interval = setInterval(() => {
      loadAllOrders();
    }, 10000);
    return () => clearInterval(interval);
  }, [mongoConfigured, adminAuthenticated, loadAllOrders]);

  const ordersSourceForList = useMemo(() => {
    if (isLocalPreview) {
      return orders.length > 0 ? orders : sampleOrders;
    }
    return orders;
  }, [isLocalPreview, orders, sampleOrders]);

  const handleStatusChange = async (
    order: Order,
    nextStatus: OrderStatus,
    customToast?: string
  ) => {
    if (isLocalPreview) {
      setOrders((prev) => {
        const base = prev.length > 0 ? prev : sampleOrders;
        return base.map((o) =>
          o.id === order.id ? { ...o, status: nextStatus } : o
        );
      });
      showToast(
        customToast ??
          `Order ${order.order_number} moved to ${ORDER_STATUS_META[nextStatus].label}.`
      );
      return;
    }

    setUpdatingId(order.id);
    const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    setUpdatingId(null);

    if (!res.ok) {
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorMsg(payload.error ?? "Failed to update order status.");
      return;
    }

    setOrders((prev) =>
      prev.map((item) =>
        item.id === order.id ? { ...item, status: nextStatus } : item
      )
    );
    showToast(
      customToast ??
        `Order ${order.order_number} updated to ${ORDER_STATUS_META[nextStatus].label}.`
    );
  };

  const handleToggleCashCollected = async (order: Order) => {
    const nextPaid = !order.isPaid;

    if (isLocalPreview) {
      setOrders((prev) => {
        const base = prev.length > 0 ? prev : sampleOrders;
        return base.map((o) =>
          o.id === order.id ? { ...o, isPaid: nextPaid } : o
        );
      });
      showToast(
        nextPaid
          ? `Marked ${order.order_number} cash collected!`
          : `Marked ${order.order_number} cash pending.`
      );
      return;
    }

    setUpdatingId(order.id);
    const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPaid: nextPaid }),
    });
    setUpdatingId(null);

    if (!res.ok) {
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorMsg(payload.error ?? "Failed to update cash status.");
      return;
    }

    setOrders((prev) =>
      prev.map((item) =>
        item.id === order.id ? { ...item, isPaid: nextPaid } : item
      )
    );
    showToast(
      nextPaid
        ? `Marked ${order.order_number} cash collected!`
        : `Marked ${order.order_number} cash pending.`
    );
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return ordersSourceForList.filter((o) => {
      const statusOk = filterStatus === "all" || o.status === filterStatus;
      const queryOk =
        !q ||
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.delivery_address.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [ordersSourceForList, filterStatus, orderSearch]);

  const stats = useMemo(() => {
    const totalRevenue = ordersSourceForList.reduce(
      (s, o) => s + o.total_inr,
      0
    );
    const newCount = ordersSourceForList.filter(
      (o) => o.status === "received"
    ).length;
    const activeCount = ordersSourceForList.filter(
      (o) => o.status !== "delivered"
    ).length;
    const totalSavings = ordersSourceForList.reduce(
      (s, o) => s + (o.estimated_savings_inr || 0),
      0
    );
    return { totalRevenue, newCount, activeCount, totalSavings };
  }, [ordersSourceForList]);

  const buildRiderShareUrl = (order: Order) => {
    const text = [
      `🛵 *DELIVERY FOR RIDER — ${order.order_number}*`,
      `Customer: ${order.customer_name}`,
      `Phone: ${order.customer_phone}`,
      `Address (${order.address_label}): ${order.delivery_address}${
        order.landmark ? ` (Landmark: ${order.landmark})` : ""
      }`,
      order.map_url ? `📍 Google Maps: ${order.map_url}` : "",
      `Collect: ${formatInr(order.total_inr)} (${paymentModeLabel()})`,
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const tabs: {
    id: AdminTab;
    label: string;
    icon: typeof ClipboardList;
    badge?: string;
  }[] = [
    {
      id: "orders",
      label: "Orders & Dispatch",
      icon: ClipboardList,
      badge: stats.newCount > 0 ? `${stats.newCount} new` : String(stats.activeCount),
    },
    {
      id: "pricing",
      label: "Menu & Pricing",
      icon: UtensilsCrossed,
      badge: String(dishes.length),
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: BarChart3,
    },
    {
      id: "feedback",
      label: "Feedback",
      icon: MessageSquareHeart,
      badge: feedbackStats.totalCount > 0 ? String(feedbackStats.totalCount) : undefined,
    },
    {
      id: "bulk",
      label: "Bulk Inquiries",
      icon: Users,
      badge:
        bulkInquiries.filter((i) => i.status === "new").length > 0
          ? `${bulkInquiries.filter((i) => i.status === "new").length} new`
          : bulkInquiries.length > 0
          ? String(bulkInquiries.length)
          : undefined,
    },
  ];

  if (!authChecked) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-ink-muted">
        Checking access...
      </div>
    );
  }

  if (!adminAuthenticated) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-180px)] max-w-md items-center px-4 py-14 sm:px-6">
        <div className="w-full rounded-3xl border border-parchment-border bg-cream-card p-8 shadow-editorial">
          <div className="text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-byadagi/20 bg-byadagi-soft text-byadagi">
              <Lock className="h-5 w-5" />
            </span>
            <h1 className="mt-4 font-serif text-2xl font-semibold text-ink">
              Owner Sign In
            </h1>
            <p className="mt-1 text-xs text-ink-subtle">
              Restricted to authorized kitchen staff only.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block text-xs font-semibold text-ink"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-ink"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="rounded-xl border border-byadagi/30 bg-byadagi-soft px-3.5 py-2.5 text-xs font-medium text-byadagi">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginSubmitting}
              className="flex w-full items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream transition-colors hover:bg-byadagi disabled:opacity-60"
            >
              {loginSubmitting ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-parchment-border pb-6">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-byadagi">
            <ShieldCheck className="h-3.5 w-3.5" />
            Kitchen Owner Console • {kitchenConfig.brand.name}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            {activeTab === "orders"
              ? "Accept & Manage Orders"
              : activeTab === "pricing"
              ? "Menu & Price Editor"
              : activeTab === "feedback"
              ? "Customer Feedback"
              : activeTab === "bulk"
              ? "Bulk & Event Inquiries"
              : "Kitchen & Pricing Analytics"}
          </h1>
          <p className="mt-1 text-xs text-ink-subtle">
            {mongoConfigured
              ? "Connected to MongoDB Atlas • Auto-refreshes every 10s"
              : "Local Preview Mode (add MONGODB_URI in .env to persist live orders)"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 rounded-full border border-parchment-strong bg-cream-card px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
          >
            View Live Menu
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          {mongoConfigured && (
            <button
              type="button"
              onClick={() => {
                loadAllOrders();
                loadExtraAdminData();
                refreshMenu();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-ink bg-cream-card px-4 py-2 text-xs font-semibold text-ink hover:bg-ink hover:text-cream"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${fetching ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          )}
          <button
            type="button"
            onClick={handleAdminLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-parchment-strong bg-cream-card px-4 py-2 text-xs font-semibold text-ink-muted hover:border-byadagi hover:text-byadagi"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Primary Section Tabs */}
      <div className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto border-b border-parchment-border pb-4">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "border-ink bg-ink text-cream"
                  : "border-parchment-border bg-cream-card text-ink-muted hover:border-parchment-strong hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {tab.badge && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active
                      ? "bg-turmeric text-ink"
                      : "bg-cream-warm text-ink-subtle"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-7">
        {activeTab === "orders" && (
          <div className="space-y-6">
            {isLocalPreview && (
              <div className="rounded-2xl border border-turmeric/35 bg-turmeric-soft/60 px-4 py-3 text-xs font-medium text-ink">
                Showing <strong>sample preview orders</strong> so you can test the{" "}
                <strong>Accept Order → Dispatch Rider → Mark Delivered</strong> flow right away before connecting MongoDB.
              </div>
            )}

            {actionToast && (
              <div className="rounded-xl border border-leaf/30 bg-leaf-soft px-4 py-2.5 text-xs font-semibold text-leaf">
                {actionToast}
              </div>
            )}

            {/* KPI Strip */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  label: "New / Awaiting Accept",
                  value: String(stats.newCount),
                  accent: stats.newCount > 0 ? "text-turmeric-dark" : "text-ink",
                },
                {
                  label: "Active in Queue",
                  value: String(stats.activeCount),
                  accent: "text-byadagi",
                },
                {
                  label: "Direct Revenue",
                  value: formatInr(stats.totalRevenue),
                  accent: "text-ink",
                },
                {
                  label: "Rider Fees Saved",
                  value: formatInr(stats.totalSavings),
                  accent: "text-leaf",
                },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-parchment-border bg-cream-card p-5"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                    {metric.label}
                  </p>
                  <p
                    className={`mt-2 font-serif text-2xl font-semibold sm:text-3xl ${metric.accent}`}
                  >
                    {metric.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Filter pills + Search */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                {(["all", ...ORDER_STATUS_FLOW] as const).map((status) => {
                  const active = filterStatus === status;
                  const label =
                    status === "all"
                      ? `All (${ordersSourceForList.length})`
                      : `${ORDER_STATUS_META[status].shortLabel} (${
                          ordersSourceForList.filter((o) => o.status === status)
                            .length
                        })`;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFilterStatus(status)}
                      className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? "border-ink bg-ink text-cream"
                          : "border-parchment-border bg-cream-card text-ink-muted hover:border-parchment-strong"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order #, name, phone..."
                  className="w-full rounded-full border border-parchment-border bg-cream-card py-2 pl-8 pr-3.5 text-xs text-ink focus:border-turmeric focus:outline-none sm:w-64"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-byadagi/30 bg-byadagi-soft px-4 py-3 text-xs font-medium text-byadagi">
                {errorMsg}
              </div>
            )}

            {/* Orders Table */}
            <div className="overflow-hidden rounded-3xl border border-parchment-border bg-cream-card shadow-editorial">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1020px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-parchment-border bg-cream-warm/60 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                      <th className="px-5 py-3.5">Order</th>
                      <th className="px-4 py-3.5">Customer &amp; Phone</th>
                      <th className="px-4 py-3.5">Delivery Address</th>
                      <th className="px-4 py-3.5">Items</th>
                      <th className="px-4 py-3.5">Total &amp; Mode</th>
                      <th className="px-4 py-3.5">Quick Action &amp; Status</th>
                      <th className="px-5 py-3.5 text-right">Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-parchment-border">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-14 text-center text-sm text-ink-muted"
                        >
                          {fetching
                            ? "Loading orders..."
                            : "No direct orders match this filter."}
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => {
                        const busy = updatingId === order.id;
                        return (
                          <tr
                            key={order.id}
                            className={`align-top transition-colors ${
                              order.status === "received"
                                ? "bg-turmeric-soft/25 hover:bg-turmeric-soft/40"
                                : "hover:bg-cream-warm/30"
                            }`}
                          >
                            <td className="px-5 py-4">
                              <span className="font-mono text-xs font-bold text-byadagi">
                                {order.order_number}
                              </span>
                              <p className="mt-1 text-[11px] text-ink-subtle">
                                {formatOrderDate(order.created_at)}
                              </p>
                            </td>

                            <td className="px-4 py-4">
                              <p className="text-sm font-semibold text-ink">
                                {order.customer_name}
                              </p>
                              <p className="text-xs text-ink-muted">
                                {order.customer_phone}
                              </p>
                              <p className="text-[11px] text-ink-subtle">
                                {order.customer_email}
                              </p>
                            </td>

                            <td className="max-w-[215px] px-4 py-4">
                              <span className="inline-block rounded bg-cream-warm px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink">
                                {order.address_label}
                              </span>
                              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                                {order.delivery_address}
                                {order.landmark
                                  ? ` (Near ${order.landmark})`
                                  : ""}
                              </p>
                              {order.cooking_notes && (
                                <p className="mt-1 rounded-lg bg-turmeric-soft/70 px-2 py-1 text-[11px] font-medium text-turmeric-dark">
                                  Note: {order.cooking_notes}
                                </p>
                              )}
                              {order.map_url && (
                                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                  <a
                                    href={order.map_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full border border-leaf/30 bg-leaf-soft px-2.5 py-1 text-[11px] font-semibold text-leaf hover:bg-leaf hover:text-cream"
                                  >
                                    <MapPin className="h-3 w-3" />
                                    Maps
                                  </a>
                                  <a
                                    href={buildRiderShareUrl(order)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full border border-turmeric/40 bg-turmeric-soft px-2.5 py-1 text-[11px] font-semibold text-turmeric-dark hover:bg-turmeric hover:text-ink"
                                  >
                                    <Share2 className="h-3 w-3" />
                                    Share to Rider
                                  </a>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await navigator.clipboard.writeText(
                                        order.map_url || ""
                                      );
                                      showToast("Copied Google Maps link!");
                                    }}
                                    title="Copy Google Maps link"
                                    className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-parchment-strong bg-cream text-ink-muted hover:text-ink"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </button>
                                </div>
                              )}
                            </td>

                            <td className="max-w-[200px] px-4 py-4">
                              <ul className="space-y-1.5 text-xs text-ink">
                                {(order.order_items ?? []).map((item) => {
                                  const c = item.customization;
                                  const details: string[] = [];
                                  if (c?.spiceLevel) {
                                    details.push(`${c.spiceLevel} spice`);
                                  }
                                  if (c?.sideLabel && c.sideId !== "side-none") {
                                    details.push(`Side: ${c.sideLabel}`);
                                  }
                                  if (c?.addons?.length) {
                                    details.push(
                                      `Add: ${c.addons.map((a) => a.label).join(", ")}`
                                    );
                                  }
                                  if (c?.cookingNote) {
                                    details.push(`Note: "${c.cookingNote}"`);
                                  }
                                  return (
                                    <li key={item.id}>
                                      <span className="font-bold">
                                        {item.quantity}×
                                      </span>{" "}
                                      {item.item_name}
                                      {details.length > 0 && (
                                        <p className="mt-0.5 text-[10px] leading-snug text-ink-subtle">
                                          {details.join(" • ")}
                                        </p>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            </td>

                            <td className="px-4 py-4">
                              <p className="text-sm font-bold text-ink">
                                {formatInr(order.total_inr)}
                              </p>
                              <span className="mt-1 inline-flex items-center rounded-full border border-parchment-border bg-cream-warm px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                                Cash on Delivery
                              </span>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleCashCollected(order)}
                                className={`mt-2 flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:opacity-60 ${
                                  order.isPaid
                                    ? "border-leaf/30 bg-leaf-soft text-leaf"
                                    : "border-turmeric/40 bg-turmeric-soft text-turmeric-dark hover:bg-turmeric hover:text-ink"
                                }`}
                              >
                                <Check className="h-3 w-3" />
                                {order.isPaid ? "Collected" : "Mark Cash Collected"}
                              </button>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex flex-col items-start gap-2">
                                {order.status === "received" && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      handleStatusChange(
                                        order,
                                        "preparing",
                                        `Accepted ${order.order_number} — moved to Cooking in Kitchen!`
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-full bg-leaf px-3.5 py-1.5 text-xs font-semibold text-cream transition-colors hover:bg-leaf-dark disabled:opacity-60"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Accept Order
                                  </button>
                                )}

                                {order.status === "preparing" && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      handleStatusChange(
                                        order,
                                        "out_for_delivery",
                                        `Dispatched ${order.order_number} with our kitchen rider!`
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-full bg-turmeric px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-turmeric-dark hover:text-cream disabled:opacity-60"
                                  >
                                    <Bike className="h-3.5 w-3.5" />
                                    Dispatch Rider
                                  </button>
                                )}

                                {order.status === "out_for_delivery" && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      handleStatusChange(
                                        order,
                                        "delivered",
                                        `Marked ${order.order_number} as Delivered!`
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-cream transition-colors hover:bg-leaf disabled:opacity-60"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Mark Delivered
                                  </button>
                                )}

                                <select
                                  aria-label={`Update status for ${order.order_number}`}
                                  disabled={busy}
                                  value={order.status}
                                  onChange={(e) =>
                                    handleStatusChange(
                                      order,
                                      e.target.value as OrderStatus
                                    )
                                  }
                                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold focus:outline-none disabled:opacity-60 ${
                                    ORDER_STATUS_META[order.status].badgeClass
                                  }`}
                                >
                                  {ORDER_STATUS_FLOW.map((s) => (
                                    <option
                                      key={s}
                                      value={s}
                                      className="bg-white text-ink"
                                    >
                                      {ORDER_STATUS_META[s].shortLabel}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </td>

                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <a
                                  href={`tel:${order.customer_phone.replace(/\s+/g, "")}`}
                                  title="Call customer"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-parchment-strong bg-cream text-ink transition-colors hover:border-ink"
                                >
                                  <Phone className="h-3.5 w-3.5" />
                                </a>
                                <a
                                  href={buildWhatsAppOrderUrl(order)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="WhatsApp customer"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-leaf/30 bg-leaf-soft text-leaf transition-colors hover:bg-leaf hover:text-cream"
                                >
                                  <MessageCircle className="h-4 w-4" />
                                </a>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "pricing" && (
          <MenuPricingManager
            dishes={dishes}
            isDbLive={mongoConfigured}
            onDishesChanged={refreshMenu}
          />
        )}

        {activeTab === "analytics" && (
          <KitchenAnalytics
            liveOrders={ordersSourceForList}
            dishes={dishes}
            isDbLive={mongoConfigured}
          />
        )}

        {activeTab === "feedback" && (
          <FeedbackPanel
            feedback={feedbackList}
            stats={feedbackStats}
            loading={loadingExtra}
          />
        )}

        {activeTab === "bulk" && (
          <BulkInquiriesPanel
            inquiries={bulkInquiries}
            loading={loadingExtra}
            onStatusUpdated={(id: string, status: BulkInquiryStatus) => {
              setBulkInquiries((prev) =>
                prev.map((item) =>
                  item.id === id ? { ...item, status } : item
                )
              );
              showToast(`Updated bulk inquiry status to ${status}.`);
            }}
          />
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-ink-muted">
          Loading Kitchen Owner Console...
        </div>
      }
    >
      <AdminConsoleContent />
    </Suspense>
  );
}
