export type MenuCategory =
  | "Badoota Combos"
  | "Biryani & Mudde"
  | "Naati Curries"
  | "Dry Fries & Starters";

export type SpiceLevel = "Mild" | "Medium" | "Byadagi Fiery";

export type DishVisualStyle =
  | "feast"
  | "mudde"
  | "biryani"
  | "mutton-biryani"
  | "pepper-dry"
  | "ghee-roast"
  | "saaru"
  | "boti"
  | "egg-masala"
  | "parotta"
  | "thatte-idli"
  | "bassaru";

export interface KitchenMenuItem {
  id: string;
  slug: string;
  name: string;
  kannadaName: string;
  category: MenuCategory;
  description: string;
  priceInr: number;
  aggregatorPriceInr: number; // Typical Swiggy/Zomato menu price for comparison
  spiceLevel: SpiceLevel;
  prepBadge: string;
  serves: string;
  isSignature?: boolean;
  isAvailable: boolean;
  sortOrder: number;
  /**
   * Optional real photo URL or local path (e.g. "/images/donne-biryani.jpg").
   * When omitted, an editorial illustrated plate matching `visualStyle` renders.
   */
  imageUrl?: string;
  visualStyle: DishVisualStyle;
  /** Subtle folio number for editorial card layout */
  plateNo: string;
  /** Short ingredient note shown on dish card */
  notes: string;
}

export const kitchenConfig = {
  brand: {
    name: "Banuvarada Badoota",
    shortName: "Banuvarada",
    kannadaName: "ಭಾನುವಾರದ ಬಾಡೂಟ",
    tagline: "Sunday's Feast, Cooked Fresh at Home.",
    subTagline:
      "Small-batch Karnataka heirloom non-veg cooking — hand-ground Byadagi masalas, farm-raised naati koli, and hot ragi mudde delivered straight from our kitchen stove.",
    established: "Est. 2024 • Bengaluru Home Kitchen",
    batchLabel: "Batch #04 • Sunday Edition",
    neighborhood: "Indiranagar & East Bengaluru",
  },

  /**
   * Kitchen live status shown on the hero card & checkout banner.
   */
  status: {
    isOpen: true,
    badgeLabel: "Open for Pre-Orders • Today's Feast",
    closedLabel: "Kitchen Closed • Next Batch Opens Saturday 6 PM",
    dispatchWindow: "12:00 PM – 3:30 PM & 7:00 PM – 9:30 PM",
    prepNote: "Cooked fresh on order • Cast-iron & stone-ground masalas",
    deliveryRadius: "Delivered within 7 km by our own riders",
  },

  /**
   * Direct ordering savings & delivery fee configuration.
   */
  pricing: {
    directDeliveryFeeInr: 0,
    estimatedSavingsRange: "₹45–₹65",
    minSavingsInr: 45,
    maxSavingsInr: 65,
    riderNote: "Delivered by our own kitchen team",
    currencySymbol: "₹",
  },

  /**
   * Outbound aggregator links (Swiggy / Zomato).
   * Update these with your live restaurant URLs anytime.
   */
  aggregators: {
    swiggyUrl: "https://www.swiggy.com/search?query=Banuvarada+Badoota",
    zomatoUrl: "https://www.zomato.com/bangalore/search?q=Banuvarada%20Badoota",
    swiggyLabel: "Swiggy",
    zomatoLabel: "Zomato",
  },

  /**
   * Payment & WhatsApp order confirmation details.
   * Currently Cash on Delivery (COD) only. Replace WhatsApp number (digits only with country code).
   */
  payments: {
    cashOnDelivery: true,
    upiEnabled: false,
    whatsappNumber: "919845000000", // Country code + 10 digits, no '+' or spaces
    displayPhone: "+91 98450 00000",
    supportEmail: "hello@banuvaradabadoota.in",
  },

  /**
   * Admin Gmail address(es) permitted to view & manage incoming orders at /admin.
   * Case-insensitive match. Update with the kitchen owner's Gmail before deploying.
   */
  adminEmails: [
    "owner@banuvaradabadoota.in",
    "banuvaradabadoota@gmail.com",
  ] as string[],

  categories: [
    "All",
    "Badoota Combos",
    "Biryani & Mudde",
    "Naati Curries",
    "Dry Fries & Starters",
  ] as const,

  /**
   * Seeded authentic Karnataka non-veg menu.
   * Mirrors the rows seeded in `supabase/schema.sql`.
   */
  menuItems: [
    {
      id: "11111111-1111-4111-8111-111111111101",
      slug: "naati-koli-saaru-ragi-mudde-combo",
      name: "Naati Koli Saaru + Ragi Mudde Combo",
      kannadaName: "ನಾಟಿ ಕೋಳಿ ಸಾರು • ರಾಗಿ ಮುದ್ದೆ",
      category: "Badoota Combos",
      description:
        "Two steaming, ghee-brushed ragi mudde served alongside slow-simmered farm country chicken saaru tempered with roasted coriander, shallots, and stone-ground Byadagi masala.",
      priceInr: 290,
      aggregatorPriceInr: 355,
      spiceLevel: "Medium",
      prepBadge: "Slow-cooked",
      serves: "Serves 1",
      isSignature: true,
      isAvailable: true,
      sortOrder: 1,
      visualStyle: "mudde",
      imageUrl: "/images/ragi-mudde-combo.jpg",
      plateNo: "01",
      notes: "Includes 2 Ragi Mudde, Saaru & 1 boiled egg",
    },
    {
      id: "11111111-1111-4111-8111-111111111102",
      slug: "sunday-badoota-feast-for-two",
      name: "The Sunday Badoota Feast",
      kannadaName: "ಭಾನುವಾರದ ಬಾಡೂಟದ ಎಲೆ",
      category: "Badoota Combos",
      description:
        "Our full banana-leaf tradition boxed warm for two: 2 Ragi Mudde, Donne Chicken Biryani, Naati Koli Saaru, cast-iron Mutton Pepper Dry, 2 boiled eggs, onion-raita & fresh banana leaf.",
      priceInr: 680,
      aggregatorPriceInr: 820,
      spiceLevel: "Medium",
      prepBadge: "Small Batch",
      serves: "Serves 2",
      isSignature: true,
      isAvailable: true,
      sortOrder: 2,
      visualStyle: "feast",
      imageUrl: "/images/hero-feast.jpg",
      plateNo: "02",
      notes: "Complete Sunday feast • Limited to 20 boxes",
    },
    {
      id: "11111111-1111-4111-8111-111111111103",
      slug: "donne-chicken-biryani",
      name: "Donne Chicken Biryani (Nati Style)",
      kannadaName: "ದೊನ್ನೆ ಚಿಕನ್ ಬಿರಿಯಾನಿ",
      category: "Biryani & Mudde",
      description:
        "Fragrant short-grain jeera samba rice steamed in herb-mint-coriander masala with tender bone-in country chicken and cow ghee. Packed warm with cooling mosaru bajji & spicy sherva.",
      priceInr: 240,
      aggregatorPriceInr: 295,
      spiceLevel: "Medium",
      prepBadge: "Small Batch",
      serves: "Serves 1",
      isSignature: true,
      isAvailable: true,
      sortOrder: 3,
      visualStyle: "biryani",
      plateNo: "03",
      notes: "Jeera samba rice • Served with raita & sherva",
    },
    {
      id: "11111111-1111-4111-8111-111111111104",
      slug: "mutton-pepper-dry",
      name: "Mutton Pepper Dry (Cast-Iron Roast)",
      kannadaName: "ಮಟನ್ ಪೆಪ್ಪರ್ ಡ್ರೈ",
      category: "Dry Fries & Starters",
      description:
        "Tender bone-in goat braised in ginger-garlic stock, then dry-roasted in a seasoned cast-iron kadai with freshly cracked Tellicherry black pepper, caramelized shallots, and crisp curry leaves.",
      priceInr: 340,
      aggregatorPriceInr: 410,
      spiceLevel: "Byadagi Fiery",
      prepBadge: "Slow-cooked",
      serves: "Serves 2",
      isSignature: true,
      isAvailable: true,
      sortOrder: 4,
      visualStyle: "pepper-dry",
      plateNo: "04",
      notes: "Cracked black pepper • Zero artificial colour",
    },
    {
      id: "11111111-1111-4111-8111-111111111105",
      slug: "mutton-donne-biryani",
      name: "Mutton Donne Biryani",
      kannadaName: "ಮಟನ್ ದೊನ್ನೆ ಬಿರಿಯಾನಿ",
      category: "Biryani & Mudde",
      description:
        "Slow-braised tender mutton layered with spiced pudina-green chilli paste, whole garam masala, and aged jeera samba rice cooked in mutton bone broth and desi ghee.",
      priceInr: 360,
      aggregatorPriceInr: 435,
      spiceLevel: "Byadagi Fiery",
      prepBadge: "Small Batch",
      serves: "Serves 1",
      isAvailable: true,
      sortOrder: 5,
      visualStyle: "mutton-biryani",
      plateNo: "05",
      notes: "Slow-braised 3 hrs • Served with raita & sherva",
    },
    {
      id: "11111111-1111-4111-8111-111111111106",
      slug: "nati-koli-roast",
      name: "Nati Koli Ghee Roast",
      kannadaName: "ನಾಟಿ ಕೋಳಿ ರೋಸ್ಟ್",
      category: "Dry Fries & Starters",
      description:
        "Country chicken simmered down until succulent and coated in a rich, glossy Byadagi chilli, tamarind, fenugreek, and pure cow ghee masala roast.",
      priceInr: 250,
      aggregatorPriceInr: 305,
      spiceLevel: "Medium",
      prepBadge: "Made to Order",
      serves: "Serves 1–2",
      isAvailable: true,
      sortOrder: 6,
      visualStyle: "ghee-roast",
      plateNo: "06",
      notes: "Pure cow ghee • Sun-dried Byadagi chillies",
    },
    {
      id: "11111111-1111-4111-8111-111111111107",
      slug: "naati-koli-saaru",
      name: "Naati Koli Saaru (Village Curry)",
      kannadaName: "ನಾಟಿ ಕೋಳಿ ಸಾರು",
      category: "Naati Curries",
      description:
        "Our heirloom Sunday gravy — deeply aromatic thin curry built on roasted coconut, dry poppy seeds, cinnamon, shallots, and hand-pounded village spice mix.",
      priceInr: 230,
      aggregatorPriceInr: 285,
      spiceLevel: "Byadagi Fiery",
      prepBadge: "Slow-cooked",
      serves: "Serves 2",
      isAvailable: true,
      sortOrder: 7,
      visualStyle: "saaru",
      plateNo: "07",
      notes: "Pairs best with Ragi Mudde or Thatte Idli",
    },
    {
      id: "11111111-1111-4111-8111-111111111108",
      slug: "boti-gojju-old-bengaluru",
      name: "Boti Gojju (Old Bengaluru Style)",
      kannadaName: "ಬೋಟಿ ಗೊಜ್ಜು",
      category: "Naati Curries",
      description:
        "Meticulously cleaned mutton boti slow-cooked over low flame with roasted sesame, grated kopra, green chilli, dill leaves (sabbasige), and bold black pepper.",
      priceInr: 260,
      aggregatorPriceInr: 320,
      spiceLevel: "Byadagi Fiery",
      prepBadge: "Small Batch",
      serves: "Serves 2",
      isAvailable: true,
      sortOrder: 8,
      visualStyle: "boti",
      plateNo: "08",
      notes: "Sunday morning classic • Cleaned 3x in turmeric",
    },
    {
      id: "11111111-1111-4111-8111-111111111109",
      slug: "malabar-parotta-mutton-kurma-combo",
      name: "Parotta & Mutton Kurma Combo",
      kannadaName: "ಪರೋಟಾ • ಮಟನ್ ಕುರ್ಮ",
      category: "Badoota Combos",
      description:
        "Two hand-layered, flaky golden parottas paired with rich coconut-poppy-seed Karnataka mutton kurma and a touch of caramelized shallot tempering.",
      priceInr: 340,
      aggregatorPriceInr: 410,
      spiceLevel: "Medium",
      prepBadge: "Fresh Tawa",
      serves: "Serves 1",
      isAvailable: true,
      sortOrder: 9,
      visualStyle: "parotta",
      imageUrl: "/images/parotta-kurma.jpg",
      plateNo: "09",
      notes: "2 flaky parottas + slow-simmered mutton sherva",
    },
    {
      id: "11111111-1111-4111-8111-111111111110",
      slug: "thatte-idli-naati-koli-combo",
      name: "Thatte Idli & Naati Koli Saaru",
      kannadaName: "ತಟ್ಟೆ ಇಡ್ಲಿ • ಕೋಳಿ ಸಾರು",
      category: "Badoota Combos",
      description:
        "Two pillow-soft, cloud-like Bidadi-style thatte idlis served with generous ladles of hot Naati Koli Saaru and a drizzle of fragrant homemade ghee.",
      priceInr: 210,
      aggregatorPriceInr: 260,
      spiceLevel: "Mild",
      prepBadge: "Fresh Steamed",
      serves: "Serves 1",
      isAvailable: true,
      sortOrder: 10,
      visualStyle: "thatte-idli",
      plateNo: "10",
      notes: "2 soft plate idlis + warm chicken saaru",
    },
    {
      id: "11111111-1111-4111-8111-111111111111",
      slug: "kundapura-egg-masala",
      name: "Kundapura Egg Masala",
      kannadaName: "ಮೊಟ್ಟೆ ಮಸಾಲಾ",
      category: "Naati Curries",
      description:
        "Two halved farm eggs nestled in a velvety coastal-Karnataka gravy of caramelized onions, roasted red chillies, grated coconut, and fresh curry leaves.",
      priceInr: 140,
      aggregatorPriceInr: 185,
      spiceLevel: "Medium",
      prepBadge: "Made to Order",
      serves: "Serves 1",
      isAvailable: true,
      sortOrder: 11,
      visualStyle: "egg-masala",
      imageUrl: "/images/egg-masala.jpg",
      plateNo: "11",
      notes: "2 farm eggs • Mildly sweet roasted onion base",
    },
    {
      id: "11111111-1111-4111-8111-111111111112",
      slug: "ragi-mudde-bassaru-ghee",
      name: "Ragi Mudde (2 Nos) with Bassaru & Ghee",
      kannadaName: "ರಾಗಿ ಮುದ್ದೆ • ಬಸ್ಸಾರು",
      category: "Biryani & Mudde",
      description:
        "Classic Mandya-style hand-rolled finger millet balls finished with pure ghee and paired with hearty greens bassaru and roasted chilli-garlic palya.",
      priceInr: 130,
      aggregatorPriceInr: 170,
      spiceLevel: "Mild",
      prepBadge: "Home Classic",
      serves: "Serves 1",
      isAvailable: true,
      sortOrder: 12,
      visualStyle: "bassaru",
      plateNo: "12",
      notes: "Stone-milled ragi • Ideal add-on with curries",
    },
  ] as KitchenMenuItem[],
};

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return kitchenConfig.adminEmails.some(
    (allowed) => allowed.trim().toLowerCase() === normalized
  );
}
