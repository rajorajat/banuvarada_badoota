"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import type { Feedback, SpiceBalance } from "@/lib/supabase/types";

interface FeedbackCardProps {
  orderId: string;
  orderNumber: string;
  isDelivered: boolean;
}

const SPICE_OPTIONS: SpiceBalance[] = [
  "Loved it",
  "Just right",
  "Too mild",
  "Too spicy",
];

function StarPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-ink">{label}</p>
      <div className="flex items-center gap-1.5" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= value;
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              aria-checked={value === star}
              role="radio"
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                active
                  ? "border-turmeric bg-turmeric-soft text-turmeric-dark"
                  : "border-parchment-border bg-cream text-ink-subtle hover:border-parchment-strong"
              }`}
            >
              <Star className={`h-5 w-5 ${active ? "fill-current" : ""}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FeedbackCard({
  orderId,
  orderNumber,
  isDelivered,
}: FeedbackCardProps) {
  const [loadingCheck, setLoadingCheck] = useState(true);
  const [submittedFeedback, setSubmittedFeedback] = useState<Feedback | null>(
    null
  );

  const [overallRating, setOverallRating] = useState(5);
  const [spiceBalance, setSpiceBalance] = useState<SpiceBalance>("Loved it");
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [wouldOrderAgain, setWouldOrderAgain] = useState<"Yes" | "Maybe">("Yes");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/feedback?orderId=${encodeURIComponent(orderId)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { submitted?: boolean; feedback?: Feedback | null } | null) => {
        if (!active || !data) return;
        if (data.submitted && data.feedback) {
          setSubmittedFeedback(data.feedback);
        }
      })
      .catch(() => {
        // Ignore check error silently
      })
      .finally(() => {
        if (active) setLoadingCheck(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          overallRating,
          spiceBalance,
          deliveryRating,
          wouldOrderAgain,
          comment: comment.trim() || null,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        feedback?: Feedback;
        error?: string;
      };
      if (!res.ok || !payload.feedback) {
        throw new Error(payload.error ?? "Could not submit feedback.");
      }
      setSubmittedFeedback(payload.feedback);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not submit feedback."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCheck) return null;

  if (submittedFeedback) {
    return (
      <section
        id="feedback"
        className="mt-6 rounded-3xl border border-leaf/30 bg-leaf-soft p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-leaf" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-leaf">
              Feedback Received
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
              Dhanyavadagalu for rating your feast!
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Overall: <strong className="text-ink">{submittedFeedback.overallRating}/5</strong>{" "}
              • Taste: <strong className="text-ink">{submittedFeedback.spiceBalance}</strong>{" "}
              • Delivery: <strong className="text-ink">{submittedFeedback.deliveryRating}/5</strong>{" "}
              • Order again: <strong className="text-ink">{submittedFeedback.wouldOrderAgain}</strong>
            </p>
            {submittedFeedback.comment && (
              <p className="mt-2 rounded-xl border border-leaf/20 bg-cream-card px-3.5 py-2.5 text-xs italic text-ink">
                “{submittedFeedback.comment}”
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="feedback"
      className={`mt-6 rounded-3xl border p-6 shadow-editorial sm:p-8 ${
        isDelivered
          ? "border-turmeric/45 bg-gradient-to-br from-turmeric-soft/60 via-cream-card to-cream-card"
          : "border-parchment-border bg-cream-card"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-byadagi">
        {isDelivered ? "Feast Delivered • Tell Us How It Was" : "Post-Delivery Survey"}
      </p>
      <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
        Rate Your Feast ({orderNumber})
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        Takes 20 seconds and helps our home kitchen nail every Sunday batch.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <StarPicker
            label="Overall Rating *"
            value={overallRating}
            onChange={setOverallRating}
          />
          <StarPicker
            label="Delivery & Packaging *"
            value={deliveryRating}
            onChange={setDeliveryRating}
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-ink">
            Food Taste &amp; Spice Balance *
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SPICE_OPTIONS.map((option) => {
              const active = spiceBalance === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSpiceBalance(option)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-byadagi bg-byadagi text-cream"
                      : "border-parchment-border bg-cream text-ink-muted hover:border-parchment-strong"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-ink">
            Would you order direct again? *
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:max-w-xs">
            {(["Yes", "Maybe"] as const).map((choice) => {
              const active = wouldOrderAgain === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => setWouldOrderAgain(choice)}
                  className={`min-h-[44px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-leaf bg-leaf text-cream"
                      : "border-parchment-border bg-cream text-ink-muted hover:border-parchment-strong"
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="feedback-comment"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Comment or dish suggestion (optional)
          </label>
          <textarea
            id="feedback-comment"
            rows={3}
            maxLength={600}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us your favourite dish or what we should cook next Sunday..."
            className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
          />
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-byadagi/30 bg-byadagi-soft px-4 py-2.5 text-xs font-medium text-byadagi">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-byadagi px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-byadagi-dark disabled:opacity-60 sm:w-auto"
        >
          {submitting ? "Submitting..." : "Submit Feedback"}
        </button>
      </form>
    </section>
  );
}
