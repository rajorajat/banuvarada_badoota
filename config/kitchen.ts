export type MenuCategory =
  | "Biryani & Staples"
  | "Naati Curries & Gravy"
  | "Starters & Fries";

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

export interface CustomizationOption {
  id: string;
  label: string;
  priceInr: number;
}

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
  imageUrl?: string;
  visualStyle: DishVisualStyle;
  plateNo: string;
  notes: string;
}

export const MENU_SEED_VERSION = 2;

export const kitchenConfig = {
  brand: {
    name: "Banuvarada Badoota",
    shortName: "Banuvarada",
    kannadaName: "ಭಾನುವಾರದ ಬಾಡೂಟ",
    tagline: "Sunday's Feast, Cooked Fresh at Home.",
    subTagline:
      "Small-batch Karnataka heirloom non-veg cooking — freshly ground spices, tender chicken biryani, naati koli sambar, and hot ragi mudde delivered straight from our kitchen stove.",
    established: "Est. 2024 • Bengaluru Home Kitchen",
    batchLabel: "Official Menu • Sunday Edition",
    neighborhood: "Bengaluru Home Cloud Kitchen",
    logoPath: "/images/logo.jpg",
    menuPosterPath: "/images/menu-poster.jpg",
  },

  status: {
    isOpen: true,
    badgeLabel: "Open for Pre-Orders • Today's Feast",
    closedLabel: "Kitchen Closed • Next Batch Opens Saturday 6 PM",
    dispatchWindow: "12:00 PM – 3:30 PM & 7:00 PM – 9:30 PM",
    prepNote: "Cooked fresh on order • Cast-iron & stone-ground masalas",
    deliveryRadius: "Delivered by our own kitchen riders",
  },

  pricing: {
    directDeliveryFeeInr: 0,
    estimatedSavingsRange: "₹45–₹65",
    minSavingsInr: 45,
    maxSavingsInr: 65,
    riderNote: "Delivered by our own kitchen team",
    currencySymbol: "₹",
  },

  aggregators: {
    swiggyUrl: "https://www.swiggy.com/search?query=Banuvarada+Badoota",
    zomatoUrl: "https://www.zomato.com/bangalore/search?q=Banuvarada%20Badoota",
    swiggyLabel: "Swiggy",
    zomatoLabel: "Zomato",
  },

  /**
   * Payment & manual booking phone/WhatsApp details.
   * Currently Cash on Delivery (COD) only.
   */
  payments: {
    cashOnDelivery: true,
    upiEnabled: false,
    supportPhone: "+91 99804 66473",
    displayPhone: "+91 99804 66473",
    whatsappNumber: "919980466473",
    supportEmail: "hello@banuvaradabadoota.in",
  },

  adminEmails: [
    "owner@banuvaradabadoota.in",
    "banuvaradabadoota@gmail.com",
  ] as string[],

  categories: [
    "All",
    "Biryani & Staples",
    "Naati Curries & Gravy",
    "Starters & Fries",
  ] as const,

  /**
   * Authoritative customization options (validated & priced server-side in POST /api/orders).
   */
  customizations: {
    spiceLevels: ["Mild", "Medium", "Byadagi Fiery"] as SpiceLevel[],
    sides: [
      { id: "side-none", label: "No extra side", priceInr: 0 },
      { id: "side-mudde", label: "Ragi Mudde (1 No)", priceInr: 35 },
      { id: "side-rice", label: "Steamed White Rice", priceInr: 40 },
      { id: "side-sambar", label: "Extra Naati Sambar / Sherva", priceInr: 45 },
    ] as CustomizationOption[],
    addons: [
      { id: "addon-extra-piece", label: "Extra Chicken Piece", priceInr: 60 },
      { id: "addon-extra-egg", label: "Extra Boiled Egg", priceInr: 20 },
      { id: "addon-extra-gravy", label: "Extra Gravy / Sambar", priceInr: 40 },
      { id: "addon-extra-mudde", label: "Extra Ragi Mudde", priceInr: 35 },
      { id: "addon-extra-rice", label: "Extra White Rice", priceInr: 35 },
    ] as CustomizationOption[],
  },

  /**
   * Official Banuvarada Badoota menu transcribed from the attached menu image (9 dishes).
   * Note: Prices were not printed on the poster — these realistic starting prices can be
   * adjusted anytime right inside /admin -> Menu & Pricing.
   */
  menuItems: [
    {
      id: "22222222-2222-4222-8222-222222222201",
      slug: "chicken-biryani",
      name: "Chicken Biryani",
      kannadaName: "ಚಿಕನ್ ಬಿರಿಯಾನಿ",
      category: "Biryani & Staples",
      description:
        "Our crowned Sunday signature — aromatic rice slow-cooked with tender bone-in chicken, fresh mint, coriander, whole spices, and ghee. Served hot with cooling raita & sherva.",
      priceInr: 240,
      aggregatorPriceInr: 295,
      spiceLevel: "Medium",
      prepBadge: "House Signature",
      serves: "Serves 1",
      isSignature: true,
      isAvailable: true,
      sortOrder: 1,
      visualStyle: "biryani",
      plateNo: "01",
      notes: "Most loved Sunday classic • Placeholder ₹ price",
    },
    {
      id: "22222222-2222-4222-8222-222222222202",
      slug: "naati-koli-sambar",
      name: "Naati Koli Sambar (Country Chicken Sambar)",
      kannadaName: "ನಾಟಿ ಕೋಳಿ ಸಾರು",
      category: "Naati Curries & Gravy",
      description:
        "Heirloom village-style country chicken sambar simmered slowly with roasted shallots, coriander, coconut, and hand-ground Karnataka masala.",
      priceInr: 250,
      aggregatorPriceInr: 310,
      spiceLevel: "Medium",
      prepBadge: "Slow-cooked",
      serves: "Serves 1–2",
      isSignature: true,
      isAvailable: true,
      sortOrder: 2,
      imageUrl: "/images/ragi-mudde-combo.jpg",
      visualStyle: "saaru",
      plateNo: "02",
      notes: "Pairs best with Mudde or Rice • Placeholder ₹ price",
    },
    {
      id: "22222222-2222-4222-8222-222222222203",
      slug: "pepper-chicken",
      name: "Pepper Chicken",
      kannadaName: "ಪೆಪ್ಪರ್ ಚಿಕನ್",
      category: "Starters & Fries",
      description:
        "Succulent chicken tossed and roasted in freshly cracked black pepper, caramelized onions, garlic, and crisp curry leaves.",
      priceInr: 220,
      aggregatorPriceInr: 275,
      spiceLevel: "Byadagi Fiery",
      prepBadge: "Cast-Iron Roast",
      serves: "Serves 1–2",
      isSignature: true,
      isAvailable: true,
      sortOrder: 3,
      visualStyle: "pepper-dry",
      plateNo: "03",
      notes: "Bold cracked pepper • Placeholder ₹ price",
    },
    {
      id: "22222222-2222-4222-8222-222222222204",
      slug: "andhra-chili-gravy",
      name: "Andhra Chili Gravy",
      kannadaName: "ಆಂಧ್ರ ಚಿಲ್ಲಿ ಗ್ರೇವಿ",
      category: "Naati Curries & Gravy",
      description:
        "Fiery, glossy green & red chilli chicken gravy simmered with garlic, ginger, and aromatic curry leaves — vibrant heat that pairs wonderfully with biryani or rice.",
      priceInr: 230,
      aggregatorPriceInr: 285,
      spiceLevel: "Byadagi Fiery",
      prepBadge: "Spicy Favourite",
      serves: "Serves 1–2",
      isAvailable: true,
      sortOrder: 4,
      visualStyle: "ghee-roast",
      plateNo: "04",
      notes: "Rich tangy chilli gravy • Placeholder ₹ price",
    },
    {
      id: "22222222-2222-4222-8222-222222222205",
      slug: "lemon-chicken",
      name: "Lemon Chicken",
      kannadaName: "ಲೆಮನ್ ಚಿಕನ್",
      category: "Starters & Fries",
      description:
        "Juicy chicken pan-finished in a bright, zesty fresh lemon, green chilli, crushed pepper, and coriander glaze.",
      priceInr: 220,
      aggregatorPriceInr: 270,
      spiceLevel: "Mild",
      prepBadge: "Fresh Zest",
      serves: "Serves 1–2",
      isAvailable: true,
      sortOrder: 5,
      visualStyle: "bassaru",
      plateNo: "05",
      notes: "Light, tangy & citrusy • Placeholder ₹ price",
    },
    {
      id: "22222222-2222-4222-8222-222222222206",
      slug: "chicken-manchurian",
      name: "Chicken Manchurian",
      kannadaName: "ಚಿಕನ್ ಮಂಚೂರಿಯನ್",
      category: "Starters & Fries",
      description:
        "Golden chicken bites tossed in a savory garlic-ginger-spring onion glaze with crisp peppers and a gentle Indo-Chinese kick.",
      priceInr: 210,
      aggregatorPriceInr: 260,
      spiceLevel: "Medium",
      prepBadge: "Crowd Favourite",
      serves: "Serves 1–2",
      isAvailable: true,
      sortOrder: 6,
      visualStyle: "ghee-roast",
      plateNo: "06",
      notes: "Tossed fresh on order • Placeholder ₹ price",
    },
    {
      id: "22222222-2222-4222-8222-222222222207",
      slug: "egg-masala",
      name: "Egg Masala",
      kannadaName: "ಮೊಟ್ಟೆ ಮಸಾಲಾ",
      category: "Naati Curries & Gravy",
      description:
        "Halved boiled farm eggs simmered in a rich onion-tomato-coconut masala tempered with turmeric, roasted red chillies, and fresh coriander.",
      priceInr: 140,
      aggregatorPriceInr: 180,
      spiceLevel: "Medium",
      prepBadge: "Home Classic",
      serves: "Serves 1",
      isAvailable: true,
      sortOrder: 7,
      imageUrl: "/images/egg-masala.jpg",
      visualStyle: "egg-masala",
      plateNo: "07",
      notes: "2 farm eggs • Placeholder ₹ price",
    },
    {
      id: "22222222-2222-4222-8222-222222222208",
      slug: "chili-chicken",
      name: "Chili Chicken",
      kannadaName: "ಚಿಲ್ಲಿ ಚಿಕನ್",
      category: "Starters & Fries",
      description:
        "Crisp tender chicken stir-fried with bell peppers, red onions, green chillies, and toasted garlic in a bold glossy sauce.",
      priceInr: 220,
      aggregatorPriceInr: 270,
      spiceLevel: "Medium",
      prepBadge: "Made to Order",
      serves: "Serves 1–2",
      isAvailable: true,
      sortOrder: 8,
      visualStyle: "pepper-dry",
      plateNo: "08",
      notes: "Crispy starter • Placeholder ₹ price",
    },
    {
      id: "22222222-2222-4222-8222-222222222209",
      slug: "mudde-rice",
      name: "Mudde / Rice",
      kannadaName: "ರಾಗಿ ಮುದ್ದೆ / ಅನ್ನ",
      category: "Biryani & Staples",
      description:
        "Soft hand-rolled ragi mudde and/or steaming hot white rice — the essential staple pairing for Naati Koli Sambar, Andhra Chili Gravy, or Egg Masala.",
      priceInr: 80,
      aggregatorPriceInr: 110,
      spiceLevel: "Mild",
      prepBadge: "Fresh Steamed",
      serves: "Serves 1",
      isAvailable: true,
      sortOrder: 9,
      visualStyle: "mudde",
      plateNo: "09",
      notes: "Choose Mudde, Rice, or Half & Half • Placeholder ₹ price",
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
