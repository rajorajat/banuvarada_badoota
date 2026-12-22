import Link from "next/link";
import { ExternalLink, MessageCircle } from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";
import { BrandMark } from "./BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-parchment-border bg-cream-warm/60 pb-24 pt-14 md:pb-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandMark />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
              {kitchenConfig.brand.subTagline}
            </p>
            <p className="mt-3 text-xs font-medium uppercase tracking-[0.16em] text-ink-subtle">
              {kitchenConfig.brand.established} • {kitchenConfig.brand.neighborhood}
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">
              Kitchen
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link href="/menu" className="hover:text-byadagi">
                  Full Menu
                </Link>
              </li>
              <li>
                <Link href="/bulk-orders" className="hover:text-byadagi">
                  Bulk &amp; Event Orders
                </Link>
              </li>
              <li>
                <Link href="/#why-direct" className="hover:text-byadagi">
                  Why Order Direct?
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-byadagi">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-byadagi">
                  Checkout (₹0 Delivery)
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">
              Aggregators
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
              <li>
                <a
                  href={kitchenConfig.aggregators.swiggyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-turmeric-dark"
                >
                  Order on Swiggy
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href={kitchenConfig.aggregators.zomatoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-byadagi"
                >
                  Order on Zomato
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li className="pt-1 text-xs text-ink-subtle">
                Best prices &amp; ₹0 rider fee are always on this site.
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">
              Kitchen Desk
            </h3>
            <p className="mt-4 text-sm text-ink-muted">
              Dispatch: {kitchenConfig.status.dispatchWindow}
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              {kitchenConfig.payments.displayPhone}
            </p>
            <a
              href={`https://wa.me/${kitchenConfig.payments.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-leaf/30 bg-leaf-soft px-4 py-2 text-xs font-semibold text-leaf transition-colors hover:bg-leaf hover:text-cream"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-parchment-border pt-6 text-xs text-ink-subtle sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {kitchenConfig.brand.name} (
            <span className="font-kannada">{kitchenConfig.brand.kannadaName}</span>
            ). Cooked fresh at home.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Cash on Delivery • ₹0 Direct Rider Fee</span>
            <span className="text-parchment-strong">•</span>
            <Link href="/terms" className="hover:text-ink">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-ink">
              Privacy
            </Link>
            <Link href="/cancellation" className="hover:text-ink">
              Cancellation
            </Link>
            <span className="text-parchment-strong">·</span>
            <Link
              href="/admin"
              className="text-[10px] text-ink-subtle/50 transition-colors hover:text-ink-subtle"
              title="Staff sign in"
            >
              Owner
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
