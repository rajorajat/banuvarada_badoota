import Link from "next/link";
import { kitchenConfig } from "@/config/kitchen";

interface BrandMarkProps {
  compact?: boolean;
  showKannada?: boolean;
}

export function BrandMark({ compact = false, showKannada = true }: BrandMarkProps) {
  return (
    <Link href="/" className="group inline-flex items-center gap-3 focus:outline-none">
      {/* Minimal Banana-Leaf & Cast-Iron Emblem */}
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-cream-card transition-colors duration-300 group-hover:border-turmeric">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-byadagi"
        >
          {/* Cast-iron vessel silhouette */}
          <path
            d="M4.5 12.5C4.5 16.366 7.858 19.5 12 19.5C16.142 19.5 19.5 16.366 19.5 12.5H4.5Z"
            fill="#1C1917"
          />
          {/* Rim */}
          <path
            d="M3 12.5H21"
            stroke="#1C1917"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Banana leaf sprig rising from the vessel */}
          <path
            d="M12 11.5C12 7.8 14.5 5 18 4.5C17.8 8 15.4 10.6 12 11.5Z"
            fill="#166534"
          />
          {/* Turmeric flame / saffron drop */}
          <path
            d="M10.2 10.8C9.2 9.4 7.7 8.4 6.2 8.2C6.8 9.8 8.3 10.9 10.2 10.8Z"
            fill="#D97706"
          />
          <circle cx="12" cy="11.2" r="1.2" fill="#881337" />
        </svg>
      </span>

      <span className="flex flex-col leading-tight">
        <span
          className={`font-serif font-semibold tracking-tight text-ink ${
            compact ? "text-lg" : "text-lg sm:text-xl"
          }`}
        >
          {kitchenConfig.brand.name}
        </span>
        {showKannada && (
          <span className="font-kannada text-[11px] font-medium tracking-wide text-byadagi/85">
            {kitchenConfig.brand.kannadaName}
          </span>
        )}
      </span>
    </Link>
  );
}
