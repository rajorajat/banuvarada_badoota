"use client";

import { useState } from "react";
import { CalendarDays, Phone, Users } from "lucide-react";
import {
  BULK_STATUS_FLOW,
  BULK_STATUS_META,
  type BulkInquiry,
  type BulkInquiryStatus,
} from "@/lib/supabase/types";
import { formatOrderDate } from "@/lib/utils";

interface BulkInquiriesPanelProps {
  inquiries: BulkInquiry[];
  loading: boolean;
  onStatusUpdated: (id: string, status: BulkInquiryStatus) => void;
}

export function BulkInquiriesPanel({
  inquiries,
  loading,
  onStatusUpdated,
}: BulkInquiriesPanelProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStatusChange = async (
    id: string,
    nextStatus: BulkInquiryStatus
  ) => {
    setErrorMsg(null);
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/bulk-orders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error ?? "Failed to update inquiry status.");
      }
      onStatusUpdated(id, nextStatus);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update inquiry."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div className="rounded-xl border border-byadagi/30 bg-byadagi-soft px-4 py-2.5 text-xs font-medium text-byadagi">
          {errorMsg}
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-parchment-border bg-cream-card shadow-editorial">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-parchment-border bg-cream-warm/60 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                <th className="px-5 py-3.5">Inquiry</th>
                <th className="px-4 py-3.5">Contact &amp; Phone</th>
                <th className="px-4 py-3.5">Event &amp; Date</th>
                <th className="px-4 py-3.5">Guests &amp; Area</th>
                <th className="px-4 py-3.5">Dishes / Notes</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-parchment-border">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-14 text-center text-sm text-ink-muted"
                  >
                    Loading bulk inquiries...
                  </td>
                </tr>
              ) : inquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-14 text-center text-sm text-ink-muted"
                  >
                    No bulk event inquiries yet. Share{" "}
                    <code className="rounded bg-cream-warm px-1.5 py-0.5 font-mono text-xs">
                      /bulk-orders
                    </code>{" "}
                    with corporate teams &amp; families.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    className={`align-top transition-colors ${
                      inq.status === "new"
                        ? "bg-turmeric-soft/20 hover:bg-turmeric-soft/35"
                        : "hover:bg-cream-warm/25"
                    }`}
                  >
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs font-bold text-byadagi">
                        {inq.inquiryNumber}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-subtle">
                        {formatOrderDate(inq.created_at)}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-ink">
                        {inq.contactName}
                      </p>
                      <a
                        href={`tel:${inq.phone.replace(/[^\d+]/g, "")}`}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-leaf hover:underline"
                      >
                        <Phone className="h-3 w-3" />
                        {inq.phone}
                      </a>
                      {inq.email && (
                        <p className="mt-0.5 text-[11px] text-ink-subtle">
                          {inq.email}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-block rounded-full border border-parchment-border bg-cream-warm px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                        {inq.eventType}
                      </span>
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-ink-muted">
                        <CalendarDays className="h-3.5 w-3.5 text-turmeric-dark" />
                        {inq.eventDate}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="flex items-center gap-1 text-sm font-bold text-ink">
                        <Users className="h-3.5 w-3.5 text-byadagi" />
                        {inq.guestCount} guests
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {inq.deliveryArea}
                      </p>
                    </td>

                    <td className="max-w-[240px] px-4 py-4 text-xs leading-relaxed text-ink-muted">
                      {inq.preferredDishes || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <select
                        aria-label={`Update status for ${inq.inquiryNumber}`}
                        disabled={updatingId === inq.id}
                        value={inq.status}
                        onChange={(e) =>
                          handleStatusChange(
                            inq.id,
                            e.target.value as BulkInquiryStatus
                          )
                        }
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold focus:outline-none disabled:opacity-60 ${
                          BULK_STATUS_META[inq.status].badgeClass
                        }`}
                      >
                        {BULK_STATUS_FLOW.map((s) => (
                          <option key={s} value={s} className="bg-white text-ink">
                            {BULK_STATUS_META[s].label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
