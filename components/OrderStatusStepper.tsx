"use client";

import { Bike, CheckCircle2, ChefHat, ClipboardCheck } from "lucide-react";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  type OrderStatus,
} from "@/lib/supabase/types";

interface OrderStatusStepperProps {
  status: OrderStatus;
  compact?: boolean;
}

const STEP_ICONS = {
  received: ClipboardCheck,
  preparing: ChefHat,
  out_for_delivery: Bike,
  delivered: CheckCircle2,
} as const;

export function OrderStatusStepper({
  status,
  compact = false,
}: OrderStatusStepperProps) {
  const currentIndex = ORDER_STATUS_META[status]?.stepIndex ?? 0;

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:gap-2">
        {ORDER_STATUS_FLOW.map((step, index) => {
          const meta = ORDER_STATUS_META[step];
          const Icon = STEP_ICONS[step];
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step} className="relative flex sm:flex-col sm:items-start">
              {/* Connector bar on desktop */}
              {index < ORDER_STATUS_FLOW.length - 1 && (
                <div
                  className={`hidden sm:block sm:absolute sm:left-10 sm:right-2 sm:top-[18px] sm:h-[2px] ${
                    index < currentIndex ? "bg-leaf" : "bg-parchment-border"
                  }`}
                />
              )}

              <div className="flex items-start gap-3 sm:flex-col sm:gap-2.5">
                <span
                  className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isCompleted
                      ? "border-leaf bg-leaf text-cream"
                      : isCurrent
                      ? "border-byadagi bg-byadagi text-cream ring-4 ring-byadagi/15"
                      : "border-parchment-strong bg-cream-card text-ink-subtle"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>

                <div className="pt-0.5 sm:pt-0 sm:pr-2">
                  <p
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? "text-byadagi"
                        : isCompleted
                        ? "text-leaf"
                        : "text-ink-subtle"
                    }`}
                  >
                    {meta.label}
                  </p>
                  {!compact && (
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                      {meta.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
