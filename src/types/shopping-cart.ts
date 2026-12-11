import type { PersonalItem } from "./item";

export type ShoppingCartItem = PersonalItem & {
  status: "pending";
};
