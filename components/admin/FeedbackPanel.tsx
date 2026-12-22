"use client";

import Link from "next/link";
import { MessageSquareHeart, Star } from "lucide-react";
import type { Feedback } from "@/lib/supabase/types";
import { formatOrderDate } from "@/lib/utils";

interface FeedbackPanelProps {
  feedback: Feedback[];
  stats: {
    totalCount: number;
    averageOverall: number;
    averageDelivery: number;
  };
  loading: boolean;
}

export function FeedbackPanel({
  feedback,
  stats,
  loading,
}: FeedbackPanelProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-parchment-border bg-cream-card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Average Rating
          </p>
          <p className="mt-2 flex items-baseline gap-1.5 font-serif text-3xl font-semibold text-turmeric-dark">
            {stats.totalCount > 0 ? stats.averageOverall.toFixed(1) : "—"}
            <Star className="h-5 w-5 fill-current text-turmeric" />
          </p>
        </div>
        <div className="rounded-2xl border border-parchment-border bg-cream-card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Delivery &amp; Packing Avg
          </p>
          <p className="mt-2 flex items-baseline gap-1.5 font-serif text-3xl font-semibold text-leaf">
            {stats.totalCount > 0 ? stats.averageDelivery.toFixed(1) : "—"}
            <Star className="h-5 w-5 fill-current text-leaf" />
          </p>
        </div>
        <div className="rounded-2xl border border-parchment-border bg-cream-card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Total Responses
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-ink">
            {stats.totalCount}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-parchment-border bg-cream-card shadow-editorial">
        <div className="border-b border-parchment-border px-6 py-4">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ink">
            <MessageSquareHeart className="h-5 w-5 text-byadagi" />
            Customer Feedback
          </h2>
        </div>

        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-ink-muted">
            Loading feedback...
          </div>
        ) : feedback.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-ink-muted">
            No customer feedback submitted yet. Customers can rate their feast on{" "}
            <code className="rounded bg-cream-warm px-1.5 py-0.5 font-mono text-xs">
              /orders/[id]#feedback
            </code>
            .
          </div>
        ) : (
          <div className="divide-y divide-parchment-border">
            {feedback.map((item) => (
              <article key={item.id} className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/orders/${item.orderId}`}
                        className="font-mono text-xs font-bold text-byadagi hover:underline"
                      >
                        {item.orderNumber}
                      </Link>
                      <span className="text-sm font-semibold text-ink">
                        {item.customerName}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-ink-subtle">
                      {formatOrderDate(item.created_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full border border-turmeric/30 bg-turmeric-soft px-2.5 py-1 font-semibold text-turmeric-dark">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {item.overallRating}/5 Overall
                    </span>
                    <span className="rounded-full border border-parchment-border bg-cream-warm px-2.5 py-1 font-medium text-ink">
                      {item.spiceBalance}
                    </span>
                    <span className="rounded-full border border-leaf/25 bg-leaf-soft px-2.5 py-1 font-semibold text-leaf">
                      {item.deliveryRating}/5 Delivery
                    </span>
                    <span className="rounded-full border border-parchment-strong bg-cream px-2.5 py-1 font-medium text-ink-muted">
                      Again: {item.wouldOrderAgain}
                    </span>
                  </div>
                </div>

                {item.comment && (
                  <p className="mt-3 rounded-xl border border-parchment-border bg-cream px-4 py-3 text-sm leading-relaxed text-ink">
                    “{item.comment}”
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
