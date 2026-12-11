"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Plus, RefreshCw, Save, Trash2, Wifi } from "lucide-react";
import { createRecord, deleteRecord, fetchRecords } from "../../lib/client/api";
import type { PersonalItem } from "../../types/item";
import type { ShoppingCartItem } from "../../types/shopping-cart";

type PendingCartPageProps = {
  locale: "th" | "en";
};

const pendingCopy = {
  th: {
    addMore: "เพิ่มของต่อ",
    backToItems: "กลับหน้า Items",
    listTitle: "ของที่เพิ่มไว้",
    listDescription: "รายการนี้ยังไม่ถูกบันทึกลงฐานข้อมูลจนกว่าจะกดบันทึกทั้งหมด",
    total: "รวมทั้งหมด",
    emptyTitle: "ยังไม่มีรายการรอจ่าย",
    emptyDescription: "กดเพิ่มของต่อ แล้วรายการที่ใส่ไว้จะมาแสดงที่นี่",
    remove: "ลบ",
    saveAll: "บันทึกทั้งหมด",
    saving: "กำลังบันทึก...",
    saved: "บันทึกรายการทั้งหมดแล้ว",
    saveError: "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    items: "รายการ",
    paid: "จ่ายจริง",
    regular: "ปกติ",
    noPrice: "ยังไม่มีราคา",
    live: "อัปเดตอัตโนมัติ",
    syncing: "กำลังอัปเดต...",
    updated: "อัปเดตล่าสุด",
  },
  en: {
    addMore: "Add more",
    backToItems: "Back to Items",
    listTitle: "Pending items",
    listDescription: "These items are not saved to the database until you save all.",
    total: "Total",
    emptyTitle: "No pending items",
    emptyDescription: "Add shopping items and they will appear here.",
    remove: "Remove",
    saveAll: "Save all",
    saving: "Saving...",
    saved: "Saved all items.",
    saveError: "Could not save. Please try again.",
    items: "items",
    paid: "Paid",
    regular: "Regular",
    noPrice: "No price",
    live: "Auto updating",
    syncing: "Updating...",
    updated: "Updated",
  },
} as const;

type PendingCopy = (typeof pendingCopy)[keyof typeof pendingCopy];

const ACTIVE_CART_REFRESH_MS = 10_000;
const EMPTY_CART_REFRESH_MS = 30_000;

export function PendingCartPage({ locale }: PendingCartPageProps) {
  const copy = pendingCopy[locale];
  const [items, setItems] = useState<ShoppingCartItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(true);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);
  const [message, setMessage] = useState("");
  const isRequestingRef = useRef(false);
  const isMutatingRef = useRef(false);
  const itemCountRef = useRef(0);

  const total = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + getEffectivePrice(item) * item.quantity,
        0
      ),
    [items]
  );

  const refreshItems = useCallback(async () => {
    if (isRequestingRef.current || isMutatingRef.current) {
      return;
    }

    isRequestingRef.current = true;
    setIsRefreshing(true);

    try {
      const response = await fetchRecords<ShoppingCartItem>("/api/shopping-cart");
      itemCountRef.current = response.data.length;
      setItems(response.data);
      setLastUpdatedAt(new Date());
    } catch {
      // Keep the current list visible if a background refresh fails.
    } finally {
      isRequestingRef.current = false;
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let timeoutId: number | undefined;
    let isStopped = false;

    const getNextDelay = () =>
      itemCountRef.current > 0 ? ACTIVE_CART_REFRESH_MS : EMPTY_CART_REFRESH_MS;

    const clearNextRefresh = () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
        timeoutId = undefined;
      }
    };

    const scheduleNextRefresh = (delay = getNextDelay()) => {
      clearNextRefresh();
      timeoutId = window.setTimeout(async () => {
        if (isStopped) {
          return;
        }

        if (document.visibilityState === "visible") {
          await refreshItems();
        }

        if (!isStopped && document.visibilityState === "visible") {
          scheduleNextRefresh();
        }
      }, delay);
    };

    const refreshNowAndSchedule = () => {
      clearNextRefresh();
      void refreshItems().finally(() => {
        if (!isStopped && document.visibilityState === "visible") {
          scheduleNextRefresh();
        }
      });
    };

    refreshNowAndSchedule();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshNowAndSchedule();
      } else {
        clearNextRefresh();
      }
    };

    const handleFocus = () => {
      if (document.visibilityState === "visible") {
        refreshNowAndSchedule();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isStopped = true;
      clearNextRefresh();
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refreshItems]);

  async function removeItem(id: string) {
    setMessage("");
    const previousItems = items;
    isMutatingRef.current = true;

    setItems((currentItems) => currentItems.filter((item) => item.id !== id));
    itemCountRef.current = Math.max(0, itemCountRef.current - 1);

    try {
      await deleteRecord<{ id: string }>("/api/shopping-cart", id);
      isMutatingRef.current = false;
      await refreshItems();
    } catch {
      setItems(previousItems);
    } finally {
      isMutatingRef.current = false;
    }
  }

  async function saveAll() {
    setIsSaving(true);
    setMessage("");
    isMutatingRef.current = true;

    try {
      await createRecord<PersonalItem[]>("/api/shopping-cart/checkout", []);
      itemCountRef.current = 0;
      setItems([]);
      setMessage(copy.saved);
    } catch {
      setMessage(copy.saveError);
    } finally {
      isMutatingRef.current = false;
      setIsSaving(false);
      await refreshItems();
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <section className="app-panel overflow-hidden rounded-2xl">
        <div className="border-b border-[var(--app-border)] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-950">
                {copy.listTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {copy.listDescription}
              </p>
              <p className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-[#3381B1]">
                <Wifi className="size-3.5" aria-hidden="true" />
                {isRefreshing ? copy.syncing : copy.live}
                {lastUpdatedAt ? (
                  <span className="text-slate-400">
                    · {copy.updated}{" "}
                    {lastUpdatedAt.toLocaleTimeString(locale === "th" ? "th-TH" : "en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                ) : null}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void refreshItems()}
                disabled={isRefreshing}
                className="app-secondary-action inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                {locale === "th" ? "อัปเดต" : "Refresh"}
              </button>
              <div className="inline-flex h-10 items-center rounded-xl bg-[#0C2C5B] px-4 text-sm font-black text-white shadow-[0_12px_28px_rgba(12,44,91,0.16)]">
                {items.length} {copy.items}
              </div>
            </div>
          </div>
        </div>

        {message ? (
          <div className="mx-5 mt-5 rounded-xl border border-[#3381B1]/25 bg-[#E8F3F8] px-4 py-3 text-sm font-bold text-[#0C2C5B]">
            {message}
          </div>
        ) : null}

        {items.length ? (
          <div className="divide-y divide-[var(--app-border)]">
            {items.map((item) => (
              <article key={item.id} className="p-4 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-[84px_1fr_auto] sm:items-center">
                  <PendingThumb item={item} />
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-black text-slate-950">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-slate-500">
                      {item.category} · {formatItemAmount(item)}
                    </p>
                    <p className="mt-2 text-xl font-black text-[#0C2C5B]">
                      {(getEffectivePrice(item) * item.quantity).toLocaleString()} THB
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      {formatPrice(item, copy)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#F18846]/35 bg-[#FFF0E7] px-4 text-sm font-bold text-[#9A3F16] transition hover:-translate-y-0.5 hover:bg-[#F8D0BA]"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    {copy.remove}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <p className="text-xl font-black text-slate-950">
              {copy.emptyTitle}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {copy.emptyDescription}
            </p>
            <Link
              href="/items/cart"
              className="app-primary-action mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold"
            >
              <Plus className="size-4" aria-hidden="true" />
              {copy.addMore}
            </Link>
          </div>
        )}
      </section>

      <aside className="lg:sticky lg:top-5 lg:self-start">
        <div className="rounded-2xl border border-[#0C2C5B]/20 bg-[var(--app-surface)] p-5 shadow-[0_18px_40px_rgba(12,44,91,0.14)]">
          <p className="text-sm font-bold text-slate-500">{copy.total}</p>
          <p className="mt-1 text-3xl font-black text-slate-950">
            {total.toLocaleString()} THB
          </p>

          <div className="mt-5 grid gap-3">
            <button
              type="button"
              onClick={saveAll}
              disabled={!items.length || isSaving}
              className="app-primary-action inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-black transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save className="size-4" aria-hidden="true" />
              {isSaving ? copy.saving : copy.saveAll}
            </button>
            <Link
              href="/items/cart"
              className="app-secondary-action inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold"
            >
              <Plus className="size-4" aria-hidden="true" />
              {copy.addMore}
            </Link>
            <Link
              href="/items"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-[#0C2C5B] transition hover:bg-[#E8F3F8]"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {copy.backToItems}
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}

function PendingThumb({ item }: { item: ShoppingCartItem }) {
  const imageUrl = item.imageUrl;

  if (imageUrl) {
    return (
      <div className="size-20 overflow-hidden rounded-2xl bg-[var(--app-surface-muted)] shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={item.name} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className="grid size-20 place-items-center rounded-2xl border border-[#B8DDF0] bg-[linear-gradient(135deg,#E8F3F8,#FFF7DF)] text-sm font-black text-[#0C2C5B] shadow-sm">
      {item.name.slice(0, 2).toUpperCase() || "IB"}
    </div>
  );
}

function formatItemAmount(item: PersonalItem) {
  return `${item.quantity} ${item.unit || "piece"}`.trim();
}

function getEffectivePrice(item: PersonalItem) {
  return item.paidPrice ?? item.price ?? 0;
}

function formatPrice(item: PersonalItem, copy: PendingCopy) {
  if (!item.price && !item.paidPrice) {
    return copy.noPrice;
  }

  const regularPrice = item.price ? `${item.price.toLocaleString()} THB` : "-";
  const paidPrice = item.paidPrice
    ? `${item.paidPrice.toLocaleString()} THB`
    : regularPrice;

  if (item.paidPrice && item.price && item.paidPrice !== item.price) {
    return `${copy.paid} ${paidPrice} · ${copy.regular} ${regularPrice}`;
  }

  return `${copy.paid} ${paidPrice}`;
}
