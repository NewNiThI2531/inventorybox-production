import { createResourceRoute } from "../../../lib/api/resource-route";
import { shoppingCartItemMapper } from "../../../lib/supabase/mappers";
import type { ShoppingCartItem } from "../../../types/shopping-cart";

const route = createResourceRoute<ShoppingCartItem>({
  sheet: "shopping_cart_items",
  supabase: {
    table: "shopping_cart_items",
    mapper: shoppingCartItemMapper,
  },
  mockData: [],
  sort: (items) =>
    [...items].sort((a, b) => (b.created_at || "").localeCompare(a.created_at || "")),
  prepareCreate: (record) => {
    const now = new Date().toISOString();

    return {
      id: record.id || `cart-${Date.now()}`,
      name: record.name?.trim() || "Untitled item",
      category: record.category || "Other",
      quantity: Number(record.quantity) || 1,
      unit: record.unit?.trim() || "piece",
      price:
        record.price === undefined || record.price === null
          ? undefined
          : Number(record.price) || 0,
      paidPrice:
        record.paidPrice === undefined || record.paidPrice === null
          ? undefined
          : Number(record.paidPrice) || 0,
      status: "pending",
      imageUrl: record.imageUrl,
      imageFileId: record.imageFileId,
      created_at: record.created_at || now,
      updated_at: now,
    };
  },
});

export const GET = route.GET;
export const POST = route.POST;
export const PATCH = route.PATCH;
export const DELETE = route.DELETE;
