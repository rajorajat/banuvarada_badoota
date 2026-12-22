"use client";

import type { DishVisualStyle } from "@/config/kitchen";

interface DishVisualProps {
  name: string;
  kannadaName: string;
  plateNo: string;
  visualStyle: DishVisualStyle;
  imageUrl?: string;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
}

const PLATE_PALETTES: Record<
  DishVisualStyle,
  { bg: string; accent: string; ring: string; ink: string; motif: string }
> = {
  feast: {
    bg: "from-[#1A3324] via-[#162C20] to-[#0F1F16]",
    accent: "#D97706",
    ring: "#3F6A4F",
    ink: "#FAF6F0",
    motif: "BANANA LEAF • FULL THALI",
  },
  mudde: {
    bg: "from-[#3D2419] via-[#2C1911] to-[#1F120C]",
    accent: "#D97706",
    ring: "#8C583B",
    ink: "#FAF6F0",
    motif: "RAGI • NAATI KOLI",
  },
  biryani: {
    bg: "from-[#213627] via-[#192A1E] to-[#111D15]",
    accent: "#E5A00D",
    ring: "#4A7254",
    ink: "#FAF6F0",
    motif: "DONNE • JEERA SAMBA",
  },
  "mutton-biryani": {
    bg: "from-[#2E1F19] via-[#221712] to-[#18100C]",
    accent: "#D97706",
    ring: "#6D4B3B",
    ink: "#FAF6F0",
    motif: "SLOW BRAISED • DUM",
  },
  "pepper-dry": {
    bg: "from-[#241E1C] via-[#1C1917] to-[#12100E]",
    accent: "#D97706",
    ring: "#574C45",
    ink: "#FAF6F0",
    motif: "CAST-IRON • TELLICHERRY",
  },
  "ghee-roast": {
    bg: "from-[#6D132B] via-[#530E21] to-[#3B0917]",
    accent: "#F59E0B",
    ring: "#9F324D",
    ink: "#FAF6F0",
    motif: "BYADAGI • PURE GHEE",
  },
  saaru: {
    bg: "from-[#5A181B] via-[#431114] to-[#2F0B0D]",
    accent: "#D97706",
    ring: "#8E3B3F",
    ink: "#FAF6F0",
    motif: "VILLAGE SPICE • SAARU",
  },
  boti: {
    bg: "from-[#2E251F] via-[#221B16] to-[#17120E]",
    accent: "#D97706",
    ring: "#6B5647",
    ink: "#FAF6F0",
    motif: "OLD BENGALURU CLASSIC",
  },
  parotta: {
    bg: "from-[#5E3A1D] via-[#482C15] to-[#331F0E]",
    accent: "#FBBF24",
    ring: "#9C6D40",
    ink: "#FAF6F0",
    motif: "FLAKY TAWA • KURMA",
  },
  "thatte-idli": {
    bg: "from-[#263C2B] via-[#1D2F21] to-[#152218]",
    accent: "#E5A00D",
    ring: "#557D5D",
    ink: "#FAF6F0",
    motif: "STEAMED SOFT • SAARU",
  },
  "egg-masala": {
    bg: "from-[#612718] via-[#4A1D12] to-[#33130B]",
    accent: "#F59E0B",
    ring: "#9E533B",
    ink: "#FAF6F0",
    motif: "KUNDAPURA • ROASTED",
  },
  bassaru: {
    bg: "from-[#2F3223] via-[#23261A] to-[#181A12]",
    accent: "#D97706",
    ring: "#64694B",
    ink: "#FAF6F0",
    motif: "MANDYA • GREENS & RAGI",
  },
};

export function DishVisual({
  name,
  kannadaName,
  plateNo,
  visualStyle,
  imageUrl,
  aspectClass = "aspect-[4/3]",
  className = "",
  priority = false,
}: DishVisualProps) {
  if (imageUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-cream-warm ${aspectClass} ${className}`}
      >
        <img
          src={imageUrl}
          alt={name}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-cream/25 bg-ink/60 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-cream backdrop-blur-sm">
          Plate {plateNo}
        </span>
      </div>
    );
  }

  const palette = PLATE_PALETTES[visualStyle] ?? PLATE_PALETTES.saaru;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} ${aspectClass} ${className} select-none`}
    >
      {/* Subtle botanical brass geometry */}
      <svg
        viewBox="0 0 400 300"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-35 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        aria-hidden="true"
      >
        <circle
          cx="200"
          cy="150"
          r="102"
          stroke={palette.ring}
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
        <circle
          cx="200"
          cy="150"
          r="76"
          stroke={palette.accent}
          strokeWidth="0.9"
          strokeOpacity="0.6"
        />
        <circle
          cx="200"
          cy="150"
          r="46"
          fill={palette.accent}
          fillOpacity="0.09"
          stroke={palette.ring}
          strokeWidth="0.8"
        />
        {/* Subtle banana leaf rib arcs */}
        <path
          d="M40 260 C 120 180, 260 120, 380 40"
          stroke={palette.ring}
          strokeWidth="1"
          strokeOpacity="0.45"
        />
        <path
          d="M110 198 L 152 212 M156 170 L 198 184 M206 140 L 246 154 M254 112 L 292 126"
          stroke={palette.ring}
          strokeWidth="0.8"
          strokeOpacity="0.4"
        />
      </svg>

      {/* Hairline inner editorial frame */}
      <div className="pointer-events-none absolute inset-2.5 border border-cream/15" />

      {/* Content */}
      <div className="relative flex h-full flex-col justify-between p-5 text-cream">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/70">
          <span>Plate No. {plateNo}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-turmeric" />
        </div>

        <div className="space-y-1.5 text-center">
          <p className="font-kannada text-base font-medium tracking-wide text-amber-200/90 sm:text-lg">
            {kannadaName}
          </p>
          <p className="font-serif text-lg font-medium leading-snug tracking-tight text-cream sm:text-xl">
            {name}
          </p>
        </div>

        <div className="flex items-center justify-center">
          <span className="border-t border-cream/20 pt-2 font-sans text-[9px] font-semibold uppercase tracking-[0.22em] text-cream/65">
            {palette.motif}
          </span>
        </div>
      </div>
    </div>
  );
}
