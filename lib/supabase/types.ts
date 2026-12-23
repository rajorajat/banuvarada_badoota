export type OrderStatus =
  | "received"
  | "preparing"
  | "out_for_delivery"
  | "delivered";

export type PaymentMode = "cash_on_delivery";

export type SpiceBalance =
  | "Loved it"
  | "Too mild"
  | "Too spicy"
  | "Just right";

export type BulkEventType =
  | "Corporate Event"
  | "Small Function"
  | "Birthday"
  | "Family Gathering"
  | "Other";

export type BulkInquiryStatus = "new" | "contacted" | "confirmed" | "closed";

export interface Feedback {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  overallRating: number;
  spiceBalance: SpiceBalance;
  deliveryRating: number;
  wouldOrderAgain: "Yes" | "Maybe";
  comment: string | null;
  created_at: string;
}

export interface BulkInquiry {
  id: string;
  inquiryNumber: string;
  contactName: string;
  phone: string;
  email: string | null;
  eventType: BulkEventType;
  eventDate: string;
  guestCount: number;
  preferredDishes: string | null;
  deliveryArea: string;
  status: BulkInquiryStatus;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  address_line: string;
  landmark: string | null;
  pincode: string;
  is_default: boolean;
  created_at: string;
}

export interface ItemCustomization {
  spiceLevel?: string;
  sideId?: string;
  sideLabel?: string;
  sidePriceInr?: number;
  addons?: { id: string; label: string; priceInr: number }[];
  cookingNote?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name: string;
  unit_price_inr: number;
  quantity: number;
  line_total_inr: number;
  customization?: ItemCustomization | null;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_label: string;
  delivery_address: string;
  landmark: string | null;
  map_url?: string | null;
  cooking_notes: string | null;
  payment_mode: PaymentMode;
  paymentMode?: PaymentMode;
  isPaid?: boolean;
  idempotencyKey?: string | null;
  status: OrderStatus;
  subtotal_inr: number;
  delivery_fee_inr: number;
  total_inr: number;
  estimated_savings_inr: number;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    shortLabel: string;
    description: string;
    stepIndex: number;
    badgeClass: string;
  }
> = {
  received: {
    label: "Order Placed",
    shortLabel: "Received",
    description: "We received your direct order and queued it for the kitchen batch.",
    stepIndex: 0,
    badgeClass: "bg-turmeric-soft text-turmeric-dark border-turmeric/30",
  },
  preparing: {
    label: "Cooking in Kitchen",
    shortLabel: "Preparing",
    description: "Slow-simmering fresh in our cast-iron kadai with stone-ground masala.",
    stepIndex: 1,
    badgeClass: "bg-byadagi-soft text-byadagi border-byadagi/25",
  },
  out_for_delivery: {
    label: "Out with Our Rider",
    shortLabel: "Out for Delivery",
    description: "Packed hot and on its way with our own kitchen rider (₹0 fee).",
    stepIndex: 2,
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
  },
  delivered: {
    label: "Delivered",
    shortLabel: "Delivered",
    description: "Handed over fresh. Enjoy your Sunday feast — badoota!",
    stepIndex: 3,
    badgeClass: "bg-leaf-soft text-leaf border-leaf/25",
  },
};

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "received",
  "preparing",
  "out_for_delivery",
  "delivered",
];

export const BULK_STATUS_FLOW: BulkInquiryStatus[] = [
  "new",
  "contacted",
  "confirmed",
  "closed",
];

export const BULK_STATUS_META: Record<
  BulkInquiryStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: "New",
    badgeClass: "bg-turmeric-soft text-turmeric-dark border-turmeric/30",
  },
  contacted: {
    label: "Contacted",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-leaf-soft text-leaf border-leaf/25",
  },
  closed: {
    label: "Closed",
    badgeClass: "bg-cream-warm text-ink-subtle border-parchment-strong",
  },
};
