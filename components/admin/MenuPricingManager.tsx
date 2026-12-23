"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  kitchenConfig,
  type KitchenMenuItem,
  type MenuCategory,
  type SpiceLevel,
} from "@/config/kitchen";
import {
  notifyMenuUpdated,
  resetLocalMenuItems,
  slugifyDishName,
  writeLocalMenuItems,
} from "@/lib/menu";
import { formatInr } from "@/lib/utils";

interface MenuPricingManagerProps {
  dishes: KitchenMenuItem[];
  isDbLive: boolean;
  onDishesChanged: () => Promise<void> | void;
}

type DraftEdit = {
  priceInr: number;
  aggregatorPriceInr: number;
  category: MenuCategory;
  spiceLevel: SpiceLevel;
  prepBadge: string;
  serves: string;
  isAvailable: boolean;
  isSignature: boolean;
};

const EDITABLE_CATEGORIES: MenuCategory[] = [
  "Biryani & Staples",
  "Naati Curries & Gravy",
  "Starters & Fries",
];

const SPICE_OPTIONS: SpiceLevel[] = ["Mild", "Medium", "Byadagi Fiery"];

export function MenuPricingManager({
  dishes,
  isDbLive,
  onDishesChanged,
}: MenuPricingManagerProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [drafts, setDrafts] = useState<Record<string, DraftEdit>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedConfig, setCopiedConfig] = useState(false);

  // Add New Dish state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newKannada, setNewKannada] = useState("");
  const [newCategory, setNewCategory] = useState<MenuCategory>(
    "Naati Curries & Gravy"
  );
  const [newSpice, setNewSpice] = useState<SpiceLevel>("Medium");
  const [newDirectPrice, setNewDirectPrice] = useState("240");
  const [newAggPrice, setNewAggPrice] = useState("295");
  const [newServes, setNewServes] = useState("Serves 1–2");
  const [newPrep, setNewPrep] = useState("Small Batch");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  const showNotice = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2600);
  };

  const getDraft = (dish: KitchenMenuItem): DraftEdit => {
    return (
      drafts[dish.id] ?? {
        priceInr: dish.priceInr,
        aggregatorPriceInr: dish.aggregatorPriceInr,
        category: dish.category,
        spiceLevel: dish.spiceLevel,
        prepBadge: dish.prepBadge,
        serves: dish.serves,
        isAvailable: dish.isAvailable,
        isSignature: Boolean(dish.isSignature),
      }
    );
  };

  const updateDraftField = <K extends keyof DraftEdit>(
    dish: KitchenMenuItem,
    field: K,
    value: DraftEdit[K]
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [dish.id]: {
        ...getDraft(dish),
        [field]: value,
      },
    }));
  };

  const isDirty = (dish: KitchenMenuItem): boolean => {
    const d = drafts[dish.id];
    if (!d) return false;
    return (
      d.priceInr !== dish.priceInr ||
      d.aggregatorPriceInr !== dish.aggregatorPriceInr ||
      d.category !== dish.category ||
      d.spiceLevel !== dish.spiceLevel ||
      d.prepBadge !== dish.prepBadge ||
      d.serves !== dish.serves ||
      d.isAvailable !== dish.isAvailable ||
      d.isSignature !== Boolean(dish.isSignature)
    );
  };

  const dirtyCount = useMemo(
    () => dishes.filter((d) => isDirty(d)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dishes, drafts]
  );

  const filteredDishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dishes.filter((dish) => {
      const catOk =
        categoryFilter === "All" || dish.category === categoryFilter;
      const queryOk =
        !q ||
        dish.name.toLowerCase().includes(q) ||
        dish.kannadaName.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [dishes, categoryFilter, search]);

  const persistSingleDish = async (dish: KitchenMenuItem) => {
    const draft = getDraft(dish);
    const direct = Math.max(1, Math.round(Number(draft.priceInr) || dish.priceInr));
    const agg = Math.max(
      direct,
      Math.round(Number(draft.aggregatorPriceInr) || direct)
    );

    setErrorMsg(null);
    setSavingId(dish.id);

    try {
      if (isDbLive) {
        const res = await fetch(`/api/menu/${encodeURIComponent(dish.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            priceInr: direct,
            aggregatorPriceInr: agg,
            category: draft.category,
            spiceLevel: draft.spiceLevel,
            prepBadge: draft.prepBadge.trim() || "Fresh Batch",
            serves: draft.serves.trim() || "Serves 1",
            isAvailable: draft.isAvailable,
            isSignature: draft.isSignature,
          }),
        });
        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(payload.error ?? "Failed to update dish in MongoDB.");
        }
        notifyMenuUpdated();
      } else {
        const updated = dishes.map((item) =>
          item.id === dish.id
            ? {
                ...item,
                priceInr: direct,
                aggregatorPriceInr: agg,
                category: draft.category,
                spiceLevel: draft.spiceLevel,
                prepBadge: draft.prepBadge.trim() || "Fresh Batch",
                serves: draft.serves.trim() || "Serves 1",
                isAvailable: draft.isAvailable,
                isSignature: draft.isSignature,
              }
            : item
        );
        writeLocalMenuItems(updated);
      }

      setDrafts((prev) => {
        const copy = { ...prev };
        delete copy[dish.id];
        return copy;
      });
      await onDishesChanged();
      showNotice(
        `Saved ${dish.name} (${formatInr(direct)} direct / ${formatInr(agg)} app).`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save dish pricing."
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveAllDirty = async () => {
    const dirtyDishes = dishes.filter((d) => isDirty(d));
    if (dirtyDishes.length === 0) return;

    setErrorMsg(null);
    setBulkSaving(true);
    try {
      if (isDbLive) {
        for (const dish of dirtyDishes) {
          const d = getDraft(dish);
          const direct = Math.max(1, Math.round(Number(d.priceInr) || dish.priceInr));
          const agg = Math.max(
            direct,
            Math.round(Number(d.aggregatorPriceInr) || direct)
          );
          const res = await fetch(`/api/menu/${encodeURIComponent(dish.id)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              priceInr: direct,
              aggregatorPriceInr: agg,
              category: d.category,
              spiceLevel: d.spiceLevel,
              prepBadge: d.prepBadge,
              serves: d.serves,
              isAvailable: d.isAvailable,
              isSignature: d.isSignature,
            }),
          });
          if (!res.ok) {
            const payload = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(payload.error ?? "Bulk update failed.");
          }
        }
        notifyMenuUpdated();
      } else {
        const updated = dishes.map((item) => {
          const d = drafts[item.id];
          if (!d) return item;
          const direct = Math.max(1, Math.round(Number(d.priceInr) || item.priceInr));
          const agg = Math.max(
            direct,
            Math.round(Number(d.aggregatorPriceInr) || direct)
          );
          return {
            ...item,
            priceInr: direct,
            aggregatorPriceInr: agg,
            category: d.category,
            spiceLevel: d.spiceLevel,
            prepBadge: d.prepBadge,
            serves: d.serves,
            isAvailable: d.isAvailable,
            isSignature: d.isSignature,
          };
        });
        writeLocalMenuItems(updated);
      }

      setDrafts({});
      await onDishesChanged();
      showNotice(`Saved changes across ${dirtyDishes.length} dishes.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save bulk changes."
      );
    } finally {
      setBulkSaving(false);
    }
  };

  const applyBulkPriceAdjust = (mode: "flat" | "percent", amount: number) => {
    setDrafts((prev) => {
      const next = { ...prev };
      for (const dish of filteredDishes) {
        const cur = next[dish.id] ?? getDraft(dish);
        const rawDirect =
          mode === "flat"
            ? cur.priceInr + amount
            : Math.round((cur.priceInr * (1 + amount / 100)) / 5) * 5;
        const nextDirect = Math.max(10, rawDirect);
        const rawAgg =
          mode === "flat"
            ? cur.aggregatorPriceInr + amount
            : Math.round((cur.aggregatorPriceInr * (1 + amount / 100)) / 5) * 5;
        const nextAgg = Math.max(nextDirect, rawAgg);
        next[dish.id] = {
          ...cur,
          priceInr: nextDirect,
          aggregatorPriceInr: nextAgg,
        };
      }
      return next;
    });
    showNotice(
      `Staged ${mode === "flat" ? (amount > 0 ? `+₹${amount}` : `-₹${Math.abs(amount)}`) : `${amount > 0 ? "+" : ""}${amount}%`} adjustment on ${filteredDishes.length} dishes. Click "Save All" to apply.`
    );
  };

  const handleResetDefaults = () => {
    if (isDbLive) {
      setDrafts({});
      showNotice("Cleared unsaved edits.");
      return;
    }
    resetLocalMenuItems();
    setDrafts({});
    onDishesChanged();
    showNotice("Menu prices reset to default /config/kitchen.ts values.");
  };

  const handleCreateDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setErrorMsg(null);
    setCreating(true);

    const direct = Math.max(1, Math.round(Number(newDirectPrice) || 200));
    const agg = Math.max(direct, Math.round(Number(newAggPrice) || direct));
    const slug = `${slugifyDishName(newName)}-${Math.floor(Math.random() * 90 + 10)}`;

    try {
      if (isDbLive) {
        const res = await fetch("/api/menu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug,
            name: newName.trim(),
            kannadaName: newKannada.trim() || newName.trim(),
            category: newCategory,
            description:
              newDesc.trim() ||
              "Freshly prepared small-batch Karnataka delicacy cooked in stone-ground masalas.",
            priceInr: direct,
            aggregatorPriceInr: agg,
            spiceLevel: newSpice,
            prepBadge: newPrep.trim() || "Small Batch",
            serves: newServes.trim() || "Serves 1",
            isSignature: false,
            isAvailable: true,
          }),
        });
        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(payload.error ?? "Failed to create dish in MongoDB.");
        }
        notifyMenuUpdated();
      } else {
        const newDish: KitchenMenuItem = {
          id: `custom-${Date.now()}`,
          slug,
          name: newName.trim(),
          kannadaName: newKannada.trim() || newName.trim(),
          category: newCategory,
          description:
            newDesc.trim() ||
            "Freshly prepared small-batch Karnataka delicacy cooked in stone-ground masalas.",
          priceInr: direct,
          aggregatorPriceInr: agg,
          spiceLevel: newSpice,
          prepBadge: newPrep.trim() || "Small Batch",
          serves: newServes.trim() || "Serves 1",
          isSignature: false,
          isAvailable: true,
          sortOrder: dishes.length + 1,
          visualStyle: "saaru",
          plateNo: String(dishes.length + 1).padStart(2, "0"),
          notes: "Added via Kitchen Owner Console",
        };
        writeLocalMenuItems([...dishes, newDish]);
      }

      setNewName("");
      setNewKannada("");
      setNewDesc("");
      setNewDirectPrice("240");
      setNewAggPrice("295");
      setShowAddForm(false);
      await onDishesChanged();
      showNotice(`Added "${newName.trim()}" to the live menu!`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to add new dish."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteDish = async (dish: KitchenMenuItem) => {
    setErrorMsg(null);
    try {
      if (isDbLive) {
        const res = await fetch(`/api/menu/${encodeURIComponent(dish.id)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(payload.error ?? "Could not delete dish.");
        }
        notifyMenuUpdated();
      } else {
        writeLocalMenuItems(dishes.filter((item) => item.id !== dish.id));
      }
      await onDishesChanged();
      showNotice(`Removed "${dish.name}" from menu.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not delete dish."
      );
    }
  };

  const handleCopyConfigSnippet = async () => {
    const snippet = JSON.stringify(
      dishes.map((d) => ({
        id: d.id,
        name: d.name,
        priceInr: getDraft(d).priceInr,
        aggregatorPriceInr: getDraft(d).aggregatorPriceInr,
        category: getDraft(d).category,
        spiceLevel: getDraft(d).spiceLevel,
        isAvailable: getDraft(d).isAvailable,
      })),
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedConfig(true);
      setTimeout(() => setCopiedConfig(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const catalogAvgDirect = Math.round(
    dishes.reduce((s, d) => s + getDraft(d).priceInr, 0) / (dishes.length || 1)
  );
  const catalogAvgAgg = Math.round(
    dishes.reduce((s, d) => s + getDraft(d).aggregatorPriceInr, 0) /
      (dishes.length || 1)
  );
  const avgSavingsPct =
    catalogAvgAgg > 0
      ? Math.round(((catalogAvgAgg - catalogAvgDirect) / catalogAvgAgg) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Storage mode notice */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-parchment-border bg-cream-card p-5 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Sparkles className="h-3.5 w-3.5 text-turmeric-dark" />
            {isDbLive
              ? "Live MongoDB Menu Sync Active"
              : "Local Preview Mode (Instant Storefront Sync)"}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {isDbLive
              ? "Price changes save directly to your MongoDB menu_items collection and update the storefront immediately."
              : "Price edits save in browser storage and update Home & /menu live right away. Add MONGODB_URI to sync across all customers."}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4 text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              Avg Direct
            </span>
            <span className="font-serif text-lg font-semibold text-ink">
              {formatInr(catalogAvgDirect)}
            </span>
          </div>
          <div className="h-7 w-px bg-parchment-border" />
          <div>
            <span className="block text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              Avg App
            </span>
            <span className="font-serif text-lg font-semibold text-ink-muted">
              {formatInr(catalogAvgAgg)}
            </span>
          </div>
          <div className="h-7 w-px bg-parchment-border" />
          <div>
            <span className="block text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              Avg Edge
            </span>
            <span className="font-serif text-lg font-semibold text-leaf">
              {avgSavingsPct}% lower
            </span>
          </div>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dish name..."
              className="w-52 rounded-full border border-parchment-border bg-cream-card py-2 pl-8 pr-3 text-xs text-ink focus:border-turmeric focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-full border border-parchment-border bg-cream-card px-3.5 py-2 text-xs font-medium text-ink focus:border-turmeric focus:outline-none"
          >
            {kitchenConfig.categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-full border border-parchment-border bg-cream-warm/60 p-1">
            <span className="px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
              Bulk:
            </span>
            <button
              type="button"
              onClick={() => applyBulkPriceAdjust("flat", 10)}
              className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-cream-card"
            >
              +₹10
            </button>
            <button
              type="button"
              onClick={() => applyBulkPriceAdjust("flat", 20)}
              className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-cream-card"
            >
              +₹20
            </button>
            <button
              type="button"
              onClick={() => applyBulkPriceAdjust("percent", 5)}
              className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-cream-card"
            >
              +5%
            </button>
            <button
              type="button"
              onClick={() => applyBulkPriceAdjust("percent", -5)}
              className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-byadagi hover:bg-cream-card"
            >
              -5%
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyConfigSnippet}
            className="inline-flex items-center gap-1.5 rounded-full border border-parchment-strong bg-cream-card px-3.5 py-2 text-xs font-semibold text-ink hover:border-ink"
          >
            {copiedConfig ? (
              <>
                <Check className="h-3.5 w-3.5 text-leaf" />
                Copied JSON
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Export Prices
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-full border border-parchment-strong bg-cream-card px-3.5 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cream hover:bg-byadagi"
          >
            {showAddForm ? (
              <>
                <X className="h-3.5 w-3.5" />
                Close Form
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add New Dish
              </>
            )}
          </button>

          {dirtyCount > 0 && (
            <button
              type="button"
              disabled={bulkSaving}
              onClick={handleSaveAllDirty}
              className="inline-flex items-center gap-1.5 rounded-full bg-byadagi px-4 py-2 text-xs font-semibold text-cream hover:bg-byadagi-dark disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {bulkSaving ? "Saving..." : `Save All (${dirtyCount})`}
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {toast && (
        <div className="rounded-xl border border-leaf/30 bg-leaf-soft px-4 py-2.5 text-xs font-semibold text-leaf">
          {toast}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-byadagi/30 bg-byadagi-soft px-4 py-2.5 text-xs font-semibold text-byadagi">
          {errorMsg}
        </div>
      )}

      {/* Add New Dish Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateDish}
          className="rounded-3xl border border-turmeric/40 bg-cream-card p-6 shadow-editorial"
        >
          <h3 className="font-serif text-xl font-semibold text-ink">
            Add New Dish to Sunday Menu
          </h3>
          <p className="mt-1 text-xs text-ink-muted">
            Set both your direct kitchen price and typical Swiggy/Zomato price to show customers their instant savings.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-ink">
                Dish Name *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Chicken Sukka (Mangalore Style)"
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-sm text-ink focus:border-turmeric focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-ink">
                Kannada Name (optional)
              </label>
              <input
                type="text"
                value={newKannada}
                onChange={(e) => setNewKannada(e.target.value)}
                placeholder="e.g. ಚಿಕನ್ ಸುಕ್ಕ"
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 font-kannada text-sm text-ink focus:border-turmeric focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Direct Price (₹) *
              </label>
              <input
                type="number"
                min={10}
                required
                value={newDirectPrice}
                onChange={(e) => setNewDirectPrice(e.target.value)}
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-sm font-semibold text-ink focus:border-turmeric focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                App Price (₹) *
              </label>
              <input
                type="number"
                min={10}
                required
                value={newAggPrice}
                onChange={(e) => setNewAggPrice(e.target.value)}
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-sm text-ink focus:border-turmeric focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as MenuCategory)}
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-sm text-ink focus:border-turmeric focus:outline-none"
              >
                {EDITABLE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Spice Level
              </label>
              <select
                value={newSpice}
                onChange={(e) => setNewSpice(e.target.value as SpiceLevel)}
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-sm text-ink focus:border-turmeric focus:outline-none"
              >
                {SPICE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Serves
              </label>
              <input
                type="text"
                value={newServes}
                onChange={(e) => setNewServes(e.target.value)}
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-sm text-ink focus:border-turmeric focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Prep Badge
              </label>
              <input
                type="text"
                value={newPrep}
                onChange={(e) => setNewPrep(e.target.value)}
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-sm text-ink focus:border-turmeric focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-ink">
                Short Description
              </label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Freshly grated coconut, roasted Byadagi chilli, country chicken..."
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-sm text-ink focus:border-turmeric focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-full px-4 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="rounded-full bg-byadagi px-5 py-2 text-xs font-semibold text-cream hover:bg-byadagi-dark disabled:opacity-50"
            >
              {creating ? "Adding..." : "Add Dish to Menu"}
            </button>
          </div>
        </form>
      )}

      {/* Editable Pricing Table */}
      <div className="overflow-hidden rounded-3xl border border-parchment-border bg-cream-card shadow-editorial">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-parchment-border bg-cream-warm/60 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                <th className="px-5 py-3.5">Dish</th>
                <th className="px-4 py-3.5">Category &amp; Spice</th>
                <th className="px-4 py-3.5">Direct Price (₹)</th>
                <th className="px-4 py-3.5">App Price (₹)</th>
                <th className="px-4 py-3.5">Customer Edge</th>
                <th className="px-4 py-3.5">Availability</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-parchment-border">
              {filteredDishes.map((dish) => {
                const draft = getDraft(dish);
                const dirty = isDirty(dish);
                const saving = savingId === dish.id;
                const diff = Math.max(
                  0,
                  draft.aggregatorPriceInr - draft.priceInr
                );
                const pct =
                  draft.aggregatorPriceInr > 0
                    ? Math.round((diff / draft.aggregatorPriceInr) * 100)
                    : 0;

                return (
                  <tr
                    key={dish.id}
                    className={`align-middle transition-colors ${
                      dirty
                        ? "bg-turmeric-soft/35"
                        : "hover:bg-cream-warm/25"
                    }`}
                  >
                    <td className="px-5 py-4">
                      <p className="font-serif text-base font-semibold leading-snug text-ink">
                        {dish.name}
                      </p>
                      <p className="font-kannada text-[11px] text-byadagi/80">
                        {dish.kannadaName}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-ink-subtle">
                          <input
                            type="checkbox"
                            checked={draft.isSignature}
                            onChange={(e) =>
                              updateDraftField(
                                dish,
                                "isSignature",
                                e.target.checked
                              )
                            }
                            className="h-3.5 w-3.5 rounded accent-byadagi"
                          />
                          Signature
                        </label>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1.5">
                        <select
                          aria-label={`Category for ${dish.name}`}
                          value={draft.category}
                          onChange={(e) =>
                            updateDraftField(
                              dish,
                              "category",
                              e.target.value as MenuCategory
                            )
                          }
                          className="rounded-lg border border-parchment-border bg-cream px-2.5 py-1.5 text-xs font-medium text-ink focus:border-turmeric focus:outline-none"
                        >
                          {EDITABLE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label={`Spice level for ${dish.name}`}
                          value={draft.spiceLevel}
                          onChange={(e) =>
                            updateDraftField(
                              dish,
                              "spiceLevel",
                              e.target.value as SpiceLevel
                            )
                          }
                          className="rounded-lg border border-parchment-border bg-cream px-2.5 py-1.5 text-xs text-ink-muted focus:border-turmeric focus:outline-none"
                        >
                          {SPICE_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="relative w-28">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-subtle">
                          ₹
                        </span>
                        <input
                          type="number"
                          min={10}
                          aria-label={`Direct price for ${dish.name}`}
                          value={draft.priceInr}
                          onChange={(e) =>
                            updateDraftField(
                              dish,
                              "priceInr",
                              Math.max(0, Number(e.target.value))
                            )
                          }
                          className="w-full rounded-xl border border-parchment-strong bg-white py-2 pl-6 pr-2.5 font-sans text-sm font-bold text-ink focus:border-byadagi focus:outline-none"
                        />
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="relative w-28">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-ink-subtle">
                          ₹
                        </span>
                        <input
                          type="number"
                          min={10}
                          aria-label={`Aggregator price for ${dish.name}`}
                          value={draft.aggregatorPriceInr}
                          onChange={(e) =>
                            updateDraftField(
                              dish,
                              "aggregatorPriceInr",
                              Math.max(0, Number(e.target.value))
                            )
                          }
                          className="w-full rounded-xl border border-parchment-border bg-cream py-2 pl-6 pr-2.5 font-sans text-sm text-ink-muted focus:border-turmeric focus:outline-none"
                        />
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-xs font-bold text-leaf">
                        -{formatInr(diff)} ({pct}%)
                      </p>
                      <p className="text-[11px] text-ink-subtle">
                        vs Swiggy/Zomato
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraftField(
                            dish,
                            "isAvailable",
                            !draft.isAvailable
                          )
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                          draft.isAvailable
                            ? "border-leaf/25 bg-leaf-soft text-leaf"
                            : "border-parchment-strong bg-cream-warm text-ink-subtle"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            draft.isAvailable ? "bg-leaf" : "bg-ink-subtle"
                          }`}
                        />
                        {draft.isAvailable ? "In Stock" : "Sold Out"}
                      </button>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!dirty || saving}
                          onClick={() => persistSingleDish(dish)}
                          className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                            dirty
                              ? "bg-byadagi text-cream hover:bg-byadagi-dark"
                              : "border border-parchment-border bg-cream text-ink-subtle opacity-60"
                          }`}
                        >
                          <Save className="h-3.5 w-3.5" />
                          {saving ? "..." : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDish(dish)}
                          title={`Delete ${dish.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-parchment-border text-ink-subtle transition-colors hover:border-byadagi hover:bg-byadagi-soft hover:text-byadagi"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
