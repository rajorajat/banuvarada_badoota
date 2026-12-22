# Banuvarada Badoota (ಭಾನುವಾರದ ಬಾಡೂಟ)

**Sunday's Feast, Cooked Fresh at Home.**

A Vercel-ready Next.js (App Router, TypeScript, Tailwind CSS) storefront, **Cash on Delivery (COD)** zero-fee direct ordering flow, **MongoDB Atlas** backend, **Telegram** instant admin alerts, post-delivery feedback survey, corporate/event bulk order inquiry system, and password-protected **Owner Admin Console**.

---

## Features
- **Warm Editorial Design** — Parchment `#FAF6F0`, charcoal ink `#1C1917`, turmeric `#D97706`, Byadagi maroon `#881337`, heritage green `#166534`, paired with `Fraunces`, `Plus Jakarta Sans`, and `Noto Sans Kannada`.
- **Single-File Kitchen Config** — Edit brand info, menu, prices, Swiggy/Zomato links, and WhatsApp number in [`config/kitchen.ts`](./config/kitchen.ts). All orders are currently **Cash on Delivery (COD)** only (`payments.cashOnDelivery: true`, `payments.upiEnabled: false`).
- **Guest Zero-Fee Checkout (`/checkout`)** — Name, phone, Gmail, full address, and one-tap **Use Current Location** GPS button generating an exact Google Maps link. Server computes authoritative totals from MongoDB `menu_items`, enforces `paymentMode: "cash_on_delivery"` and `isPaid: false`, and prevents duplicates via `idempotencyKey`.
- **Live Order Tracker & Feedback Survey (`/orders/[id]`)** — 4-step status tracker (`Order Placed` → `Cooking in Kitchen` → `Out with Our Rider` → `Delivered`), itemized receipt, WhatsApp confirmation button, and a **Post-Delivery Feedback Survey** (`#feedback`) backed by MongoDB `feedback` (unique index on `orderId`) with HTML Telegram alerts.
- **Bulk Orders & Event Catering (`/bulk-orders`)** — Public inquiry form for corporate lunches, birthdays, and family functions (15–150+ guests) backed by MongoDB `bulk_inquiries` with HTML Telegram alerts and pre-filled WhatsApp follow-up.
- **Protected Owner Admin Console (`/admin`)** — Username/password login (subtle **`Owner`** link at the bottom-right of the footer). Includes:
  - **Orders & Dispatch:** Accept Order → Dispatch Rider → Mark Delivered, **Mark Cash Collected** toggle, Google Maps link, **Share to Rider**, and Call/WhatsApp buttons.
  - **Menu & Pricing:** Inline direct/app price editor, availability toggles, bulk adjustments, add/delete dishes, JSON export.
  - **Analytics:** Revenue trend, category share, spice demand, **Cash Collected vs. Pending**, dish performance table, CSV export.
  - **Feedback:** Average ratings, total responses, and recent comments linked to order numbers.
  - **Bulk Inquiries:** Date, guests, event type, tap-to-call phone, notes, and status workflow (`new` / `contacted` / `confirmed` / `closed`).

---

## 1. Local Setup
```bash
npm install
cp .env.example .env.local
```
Fill in `.env.local` (see `.env.example` for all required keys), then run:
```bash
npm run dev
```

---

## 2. Push to GitHub
```bash
git init
git add .
git commit -m "Initial Banuvarada Badoota release"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
*(Verify `.env` and `.env.local` are NOT staged — `.gitignore` strictly excludes them.)*

---

## 3. Configure MongoDB Atlas Network Access (for Vercel)
Vercel serverless functions use dynamic outbound IPs:
1. Open **MongoDB Atlas → Security → Network Access**.
2. Click **Add IP Address → Allow Access From Anywhere (`0.0.0.0/0`)**.
3. Save and confirm your database user credentials match `MONGODB_URI`.

*(No manual SQL/import step needed — `menu_items` auto-seeds on first load, and `feedback` creates its unique `orderId` index automatically.)*

---

## 4. Deploy to Vercel
1. Go to [Vercel](https://vercel.com) → **Add New → Project** → import your GitHub repository.
2. Under **Settings → Environment Variables**, add:
   - `MONGODB_URI`
   - `MONGODB_DB_NAME` (e.g., `banuvarada_badoota`)
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_ADMIN_CHAT_ID`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `AUTH_SECRET` (random 32+ char string via `openssl rand -hex 32`)
   - `NEXT_PUBLIC_SITE_URL` (your deployed Vercel URL, e.g. `https://banuvarada-badoota.vercel.app`)
3. Click **Deploy**.

---

## 5. End-to-End Verification Checklist
1. **Checkout → Telegram Alert:** Add a dish on `/menu`, complete `/checkout` (including GPS location pin), confirm the order saves to MongoDB `orders` as `cash_on_delivery` / `isPaid: false`, and arrives in your Telegram chat with tap-to-call phone and Google Maps link.
2. **Admin Console (`/admin`):** Click the subtle **`Owner`** link in the footer, sign in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`, verify the order appears, click **Accept Order → Dispatch Rider → Mark Delivered**, and toggle **Mark Cash Collected**.
3. **Post-Delivery Feedback:** Refresh `/orders/[id]`, submit the feedback survey at `#feedback`, confirm it arrives in Telegram and appears under `/admin` → **Feedback** (and rejects duplicate submissions).
4. **Bulk Orders:** Submit an inquiry on `/bulk-orders`, confirm it arrives in Telegram with event details and appears under `/admin` → **Bulk Inquiries** with working status toggle.
