import Link from "next/link";
import { kitchenConfig } from "@/config/kitchen";

interface BrandMarkProps {
  compact?: boolean;
  showKannada?: boolean;
  size?: "sm" | "md" | "lg";
}

export function BrandMark({
  compact = false,
  showKannada = true,
  size = "md",
}: BrandMarkProps) {
  const imgSize =
    size === "lg"
      ? "h-14 w-14"
      : size === "sm"
      ? "h-9 w-9"
      : "h-11 w-11";

  return (
    <Link
      href="/"
      className="group inline-flex min-w-0 items-center gap-2.5 focus:outline-none sm:gap-3"
    >
      <span
        className={`relative ${imgSize} shrink-0 overflow-hidden rounded-full border border-parchment-strong/70 bg-cream-card shadow-sm transition-transform duration-300 group-hover:scale-[1.03]`}
      >
        <img
          src={kitchenConfig.brand.logoPath}
          alt={kitchenConfig.brand.name}
          className="h-full w-full object-cover"
        />
      </span>

      <span className="flex min-w-0 flex-col leading-tight">
        <span
          className={`truncate font-serif font-semibold tracking-tight text-ink ${
            compact ? "text-base sm:text-lg" : "text-base sm:text-xl"
          }`}
        >
          {kitchenConfig.brand.name}
        </span>
        {showKannada && (
          <span className="truncate font-kannada text-[10px] font-medium tracking-wide text-byadagi/85 sm:text-[11px]">
            {kitchenConfig.brand.kannadaName}
          </span>
        )}
      </span>
    </Link>
  );
}
