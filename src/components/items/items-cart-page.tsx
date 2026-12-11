"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import {
  createRecord,
  deleteRecord,
  fetchRecords,
  uploadFile,
} from "../../lib/client/api";
import type { PersonalItem } from "../../types/item";
import type { ShoppingCartItem } from "../../types/shopping-cart";

const itemCategories = ["Home", "Skincare", "Health", "Work", "Other"];
const stockUnits = ["piece", "pack", "box", "bottle", "bag", "tube", "jar", "can"];

const cartOptionLabels = {
  th: {
    categories: {
      Home: "ของใช้ในบ้าน",
      Skincare: "สกินแคร์",
      Health: "สุขภาพ",
      Work: "งาน",
      Other: "อื่น ๆ",
    },
    units: {
      piece: "ชิ้น",
      pack: "แพ็ก",
      box: "กล่อง",
      bottle: "ขวด",
      bag: "ถุง",
      tube: "หลอด",
      jar: "กระปุก",
      can: "กระป๋อง",
    },
  },
  en: {
    categories: {},
    units: {},
  },
} as const;

type ItemsCartPageProps = {
  locale: "th" | "en";
};

type CartFormState = {
  name: string;
  category: string;
  quantity: string;
  unit: string;
  price: string;
  paidPrice: string;
};

const initialCartForm: CartFormState = {
  name: "",
  category: "Other",
  quantity: "",
  unit: "piece",
  price: "",
  paidPrice: "",
};

const cartCopy = {
  th: {
    addToCartTitle: "Quick add",
    addToCartDescription:
      "กรอกเฉพาะข้อมูลจำเป็นก่อนคิดเงิน รายละเอียดอื่นค่อยแก้หลังบันทึก",
    items: "ของใช้",
    itemName: "ชื่อสินค้า",
    itemPlaceholder: "เช่น น้ำดื่ม",
    category: "หมวดหมู่",
    quantity: "จำนวน",
    unit: "หน่วย",
    regularPrice: "ราคาปกติ",
    paidPrice: "ราคาส่วนลด",
    photo: "รูปสินค้า",
    takePhoto: "อัปโหลดหรือถ่ายรูป",
    addToCart: "เพิ่มเข้ารายการ",
    adding: "กำลังเพิ่ม...",
    cartPreview: "รายการก่อนบันทึก",
    cartDescription: "ลบหรือเปลี่ยนใจก่อนได้ ราคารีเซตทันที",
    pendingCart: "รายการรอจ่าย",
    total: "รวม",
    emptyTitle: "ยังไม่มีรายการ",
    emptyDescription: "เพิ่มของที่กำลังซื้อเข้ามา แล้วดูราคารวมก่อนบันทึกจริง",
    remove: "ลบ",
    itemsInCart: "รายการในตะกร้า",
    saveAll: "บันทึกทั้งหมด",
    saving: "กำลังบันทึก...",
    saved: "บันทึกรายการซื้อทั้งหมดแล้ว",
    saveError: "บันทึก cart ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    addError: "เพิ่มรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    noPrice: "ยังไม่มีราคา",
    paid: "จ่ายจริง",
    regular: "ปกติ",
    quantityPlaceholder: "เช่น 1",
    regularPricePlaceholder: "เช่น 100",
    paidPricePlaceholder: "เช่น 89",
  },
  en: {
    addToCartTitle: "Quick add",
    addToCartDescription:
      "Enter only the essentials before checkout. You can edit details after saving.",
    items: "Items",
    itemName: "Item name",
    itemPlaceholder: "e.g. Drinking water",
    category: "Category",
    quantity: "Quantity",
    unit: "Unit",
    regularPrice: "Regular price",
    paidPrice: "Discounted price",
    photo: "Product photo",
    takePhoto: "Upload or take photo",
    addToCart: "Add to cart",
    adding: "Adding...",
    cartPreview: "Cart preview",
    cartDescription: "Remove items before saving. The total updates immediately.",
    pendingCart: "Pending cart",
    total: "Total",
    emptyTitle: "Cart is empty",
    emptyDescription: "Add shopping items here and check the total before saving.",
    remove: "Remove",
    itemsInCart: "items in cart",
    saveAll: "Save all items",
    saving: "Saving...",
    saved: "Saved all cart items.",
    saveError: "Could not save cart. Please try again.",
    addError: "Could not add item. Please try again.",
    noPrice: "No price",
    paid: "Paid",
    regular: "Regular",
    quantityPlaceholder: "e.g. 1",
    regularPricePlaceholder: "e.g. 100",
    paidPricePlaceholder: "e.g. 89",
  },
} as const;

type CartCopy = (typeof cartCopy)[keyof typeof cartCopy];

export function ItemsCartPage({ locale }: ItemsCartPageProps) {
  const copy = cartCopy[locale];
  const [cartItems, setCartItems] = useState<ShoppingCartItem[]>([]);
  const [form, setForm] = useState(initialCartForm);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  const cartTotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + getEffectivePrice(item) * item.quantity,
        0
      ),
    [cartItems]
  );

  useEffect(() => {
    let isMounted = true;

    fetchRecords<ShoppingCartItem>("/api/shopping-cart")
      .then((response) => {
        if (isMounted) {
          setCartItems(response.data);
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  function updateForm(field: keyof CartFormState, value: string) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setImagePreview("");
      setImageFile(null);
      return;
    }

    setImageFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  }

  function resetForm() {
    setForm(initialCartForm);
    setImagePreview("");
    setImageFile(null);
  }

  async function addToCart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsAdding(true);
    setMessage("");

    try {
      const now = new Date().toISOString();
      let imageUrl: string | undefined;
      let imageFileId: string | undefined;

      if (imageFile) {
        const uploaded = await uploadFile(imageFile);

        imageUrl = uploaded.data.url;
        imageFileId = uploaded.data.fileId;
      }

      const created = await createRecord<ShoppingCartItem>("/api/shopping-cart", {
        id: `cart-${Date.now()}`,
        name: form.name.trim(),
        category: form.category || "Other",
        quantity: Number(form.quantity) || 1,
        unit: form.unit || "piece",
        price: form.price ? Number(form.price) || 0 : undefined,
        paidPrice: form.paidPrice ? Number(form.paidPrice) || 0 : undefined,
        status: "pending",
        imageUrl,
        imageFileId,
        created_at: now,
        updated_at: now,
      });

      setCartItems((currentItems) => [created.data, ...currentItems]);
      resetForm();
    } catch {
      setMessage(copy.addError);
    } finally {
      setIsAdding(false);
    }
  }

  async function removeFromCart(id: string) {
    const previousItems = cartItems;

    setCartItems((currentItems) => currentItems.filter((item) => item.id !== id));

    try {
      await deleteRecord<{ id: string }>("/api/shopping-cart", id);
    } catch {
      setCartItems(previousItems);
    }
  }

  async function saveCart() {
    setIsSaving(true);
    setMessage("");

    try {
      await createRecord<PersonalItem[]>("/api/shopping-cart/checkout", []);

      setCartItems([]);
      setMessage(copy.saved);
    } catch {
      setMessage(copy.saveError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
      <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              {copy.addToCartTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {copy.addToCartDescription}
            </p>
          </div>
          <Link
            href="/items/pending"
            className="app-secondary-action rounded-lg px-3 py-2 text-xs font-bold"
          >
            {copy.pendingCart}
          </Link>
        </div>

        <form onSubmit={addToCart} className="mt-5 grid gap-4">
          <TextField
            id="cart-name"
            label={copy.itemName}
            value={form.name}
            placeholder={copy.itemPlaceholder}
            onChange={(value) => updateForm("name", value)}
            required
          />

          <SelectField
            id="cart-category"
            label={copy.category}
            value={form.category}
            options={itemCategories}
            optionLabels={cartOptionLabels[locale].categories}
            onChange={(value) => updateForm("category", value)}
          />

          <div className="grid grid-cols-2 gap-3">
            <TextField
              id="cart-quantity"
              label={copy.quantity}
              type="number"
              min="1"
              value={form.quantity}
              placeholder={copy.quantityPlaceholder}
              onChange={(value) => updateForm("quantity", value)}
              required
            />
            <SelectField
              id="cart-unit"
              label={copy.unit}
              value={form.unit}
              options={stockUnits}
              optionLabels={cartOptionLabels[locale].units}
              onChange={(value) => updateForm("unit", value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <TextField
              id="cart-price"
              label={copy.regularPrice}
              type="number"
              min="0"
              value={form.price}
              placeholder={copy.regularPricePlaceholder}
              onChange={(value) => updateForm("price", value)}
            />
            <TextField
              id="cart-paid-price"
              label={copy.paidPrice}
              type="number"
              min="0"
              value={form.paidPrice}
              placeholder={copy.paidPricePlaceholder}
              onChange={(value) => updateForm("paidPrice", value)}
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-950">{copy.photo}</p>
            <label className="mt-3 grid aspect-video cursor-pointer place-items-center overflow-hidden rounded-lg border border-dashed border-[var(--app-border-strong)] bg-[var(--app-surface-soft)] text-center text-sm text-[var(--app-muted)]">
              {imagePreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imagePreview}
                  alt="Cart item preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="px-4">{copy.takePhoto}</span>
              )}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isAdding}
            className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isAdding ? copy.adding : copy.addToCart}
          </button>
        </form>
      </section>

      <section className="grid gap-6">
        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                {copy.cartPreview}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {copy.cartDescription}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0C2C5B] px-5 py-3 text-white shadow-[0_12px_26px_rgba(12,44,91,0.18)]">
              <p className="text-xs font-semibold text-[#BAE3FA]">
                {copy.total}
              </p>
              <p className="text-2xl font-black">
                {cartTotal.toLocaleString()} THB
              </p>
            </div>
          </div>

          {message ? (
            <div className="mt-4 rounded-lg border border-[#3381B1]/25 bg-[#E8F3F8] px-3 py-2 text-sm font-semibold text-[#0C2C5B]">
              {message}
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          {cartItems.length ? (
            <div className="divide-y divide-slate-100">
              {cartItems.map((item) => (
                <article key={item.id} className="p-4 sm:p-5">
                  <div className="grid gap-4 sm:grid-cols-[72px_1fr_auto] sm:items-center">
                    <CartThumb item={item} />
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-slate-950">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatItemAmount(item)}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#0C2C5B]">
                        {(getEffectivePrice(item) * item.quantity).toLocaleString()} THB
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        {formatPrice(item, copy)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="h-10 rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-4 text-sm font-bold text-[#9A3F16] hover:bg-[#F8D0BA]"
                    >
                      {copy.remove}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-lg font-bold text-slate-950">
                {copy.emptyTitle}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {copy.emptyDescription}
              </p>
            </div>
          )}
        </section>

        <div className="sticky bottom-4 z-10 rounded-2xl border border-[#0C2C5B]/20 bg-[var(--app-surface)] p-4 shadow-[0_18px_40px_rgba(12,44,91,0.18)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                {cartItems.length} {copy.itemsInCart}
              </p>
              <p className="text-2xl font-black text-slate-950">
                {cartTotal.toLocaleString()} THB
              </p>
            </div>
            <button
              type="button"
              onClick={saveCart}
              disabled={!cartItems.length || isSaving}
              className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? copy.saving : copy.saveAll}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function CartThumb({ item }: { item: ShoppingCartItem }) {
  const imageUrl = item.imageUrl;

  if (imageUrl) {
    return (
      <div className="size-[4.5rem] overflow-hidden rounded-xl bg-[var(--app-surface-muted)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={item.name} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className="grid size-[4.5rem] place-items-center rounded-xl border border-[var(--app-border)] bg-[linear-gradient(135deg,#E8F3F8,#FFF7DF)] text-sm font-black text-[#0C2C5B]">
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

function formatPrice(item: PersonalItem, copy: CartCopy) {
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

function TextField({
  id,
  label,
  value,
  type = "text",
  min,
  placeholder,
  required,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  type?: string;
  min?: string;
  placeholder?: string;
  required?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      <input
        id={id}
        type={type}
        min={min}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  options,
  optionLabels,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  optionLabels?: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {optionLabels?.[option] || option || "-"}
          </option>
        ))}
      </select>
    </div>
  );
}
