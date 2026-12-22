"use client";

import { AlertCircle } from "lucide-react";

interface DemoConfigBannerProps {
  compact?: boolean;
}

export function DemoConfigBanner({ compact = false }: DemoConfigBannerProps) {
  return (
    <div
      className={`rounded-xl border border-turmeric/35 bg-turmeric-soft/70 text-ink ${
        compact ? "px-4 py-3 text-xs" : "p-4 text-sm"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-turmeric-dark" />
        <div className="space-y-1">
          <p className="font-semibold text-ink">
            MongoDB &amp; Google OAuth setup needed
          </p>
          <p className="leading-relaxed text-ink-muted">
            Copy{" "}
            <code className="rounded border border-parchment-border bg-cream-card px-1 py-0.5 font-mono text-[11px]">
              .env.example
            </code>{" "}
            to{" "}
            <code className="rounded border border-parchment-border bg-cream-card px-1 py-0.5 font-mono text-[11px]">
              .env.local
            </code>
            , add{" "}
            <code className="rounded border border-parchment-border bg-cream-card px-1 py-0.5 font-mono text-[11px]">
              MONGODB_URI
            </code>
            ,{" "}
            <code className="rounded border border-parchment-border bg-cream-card px-1 py-0.5 font-mono text-[11px]">
              GOOGLE_CLIENT_ID
            </code>
            ,{" "}
            <code className="rounded border border-parchment-border bg-cream-card px-1 py-0.5 font-mono text-[11px]">
              GOOGLE_CLIENT_SECRET
            </code>
            , and{" "}
            <code className="rounded border border-parchment-border bg-cream-card px-1 py-0.5 font-mono text-[11px]">
              AUTH_SECRET
            </code>
            , then restart the server. Menu items auto-seed into MongoDB automatically!
          </p>
        </div>
      </div>
    </div>
  );
}
