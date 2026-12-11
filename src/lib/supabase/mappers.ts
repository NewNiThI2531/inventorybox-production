import type { MonthlyBill } from "../../types/bill";
import type { ExpenseRecord } from "../../types/expense";
import type { PersonalItem } from "../../types/item";
import type { NoteRecord } from "../../types/note";
import type { RunningRecord } from "../../types/running";
import type { ShoppingCartItem } from "../../types/shopping-cart";
import type { WorkoutRecord } from "../../types/workout";
import type { RecordMapper } from "./records";

function text(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function numberValue(value: unknown) {
  return typeof value === "number" ? value : Number(value) || 0;
}

function nullableNumber(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }

  return Number(value) || undefined;
}

function compact(record: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => value !== undefined)
  );
}

export const itemMapper: RecordMapper<PersonalItem> = {
  toDatabase: (record) =>
    compact({
      id: record.id,
      name: record.name,
      category: record.category,
      quantity: record.quantity,
      unit: record.unit,
      units_per_pack: record.unitsPerPack,
      pack_unit: record.packUnit,
      size_value: record.sizeValue,
      size_unit: record.sizeUnit,
      price: record.price,
      paid_price: record.paidPrice,
      price_note: record.priceNote,
      rating: record.rating,
      status: record.status,
      barcode: record.barcode,
      image_url: record.imageUrl,
      image_file_id: record.imageFileId,
      note: record.note,
      created_at: record.created_at,
      updated_at: record.updated_at,
    }),
  fromDatabase: (row) => ({
    id: text(row.id) || "",
    name: text(row.name) || "",
    category: text(row.category) || "Other",
    quantity: numberValue(row.quantity),
    unit: text(row.unit),
    unitsPerPack: nullableNumber(row.units_per_pack),
    packUnit: text(row.pack_unit),
    sizeValue: nullableNumber(row.size_value),
    sizeUnit: text(row.size_unit),
    price: nullableNumber(row.price),
    paidPrice: nullableNumber(row.paid_price),
    priceNote: text(row.price_note),
    rating: nullableNumber(row.rating),
    status: text(row.status),
    barcode: text(row.barcode),
    imageUrl: text(row.image_url),
    imageFileId: text(row.image_file_id),
    note: text(row.note),
    created_at: text(row.created_at),
    updated_at: text(row.updated_at),
  }),
};

export const shoppingCartItemMapper: RecordMapper<ShoppingCartItem> = {
  toDatabase: (record) =>
    compact({
      id: record.id,
      name: record.name,
      category: record.category,
      quantity: record.quantity,
      unit: record.unit,
      price: record.price,
      paid_price: record.paidPrice,
      status: record.status,
      image_url: record.imageUrl,
      image_file_id: record.imageFileId,
      created_at: record.created_at,
      updated_at: record.updated_at,
    }),
  fromDatabase: (row) => ({
    id: text(row.id) || "",
    name: text(row.name) || "",
    category: text(row.category) || "Other",
    quantity: numberValue(row.quantity),
    unit: text(row.unit),
    price: nullableNumber(row.price),
    paidPrice: nullableNumber(row.paid_price),
    status: "pending",
    imageUrl: text(row.image_url),
    imageFileId: text(row.image_file_id),
    created_at: text(row.created_at),
    updated_at: text(row.updated_at),
  }),
};

export const noteMapper: RecordMapper<NoteRecord> = {
  toDatabase: (record) =>
    compact({
      id: record.id,
      title: record.title,
      content: record.content,
      category: record.category,
      priority: record.priority,
      due_date: record.dueDate,
      due_time: record.dueTime,
      status: record.status,
      created_at: record.created_at,
      updated_at: record.updated_at,
    }),
  fromDatabase: (row) => ({
    id: text(row.id) || "",
    type: "task",
    title: text(row.title) || "",
    content: text(row.content),
    category: text(row.category),
    priority: (text(row.priority) as NoteRecord["priority"]) || "medium",
    dueDate: text(row.due_date),
    dueTime: text(row.due_time),
    status: (text(row.status) as NoteRecord["status"]) || "active",
    created_at: text(row.created_at),
    updated_at: text(row.updated_at),
  }),
};

export const expenseMapper: RecordMapper<ExpenseRecord> = {
  toDatabase: (record) =>
    compact({
      id: record.id,
      title: record.title,
      amount: record.amount,
      category: record.category,
      payment_method: record.paymentMethod,
      merchant: record.merchant,
      date: record.date,
      note: record.note,
      created_at: record.created_at,
      updated_at: record.updated_at,
    }),
  fromDatabase: (row) => ({
    id: text(row.id) || "",
    title: text(row.title) || "",
    amount: numberValue(row.amount),
    category: text(row.category) || "Other",
    paymentMethod:
      (text(row.payment_method) as ExpenseRecord["paymentMethod"]) || "wallet",
    merchant: text(row.merchant),
    date: text(row.date) || "",
    note: text(row.note),
    created_at: text(row.created_at),
    updated_at: text(row.updated_at),
  }),
};

export const billMapper: RecordMapper<MonthlyBill> = {
  toDatabase: (record) =>
    compact({
      id: record.id,
      name: record.name,
      amount: record.amount,
      category: record.category,
      due_date: record.dueDate,
      status: record.status,
      note: record.note,
      created_at: record.created_at,
      updated_at: record.updated_at,
    }),
  fromDatabase: (row) => ({
    id: text(row.id) || "",
    name: text(row.name) || "",
    amount: numberValue(row.amount),
    category: text(row.category) || "Other",
    dueDate: text(row.due_date) || "",
    status: (text(row.status) as MonthlyBill["status"]) || "unpaid",
    note: text(row.note),
    created_at: text(row.created_at),
    updated_at: text(row.updated_at),
  }),
};

export const runningMapper: RecordMapper<RunningRecord> = {
  toDatabase: (record) =>
    compact({
      id: record.id,
      title: record.title,
      date: record.date,
      run_type: record.runType,
      distance_km: record.distanceKm,
      duration_minutes: record.durationMinutes,
      zone: record.zone,
      route: record.route,
      note: record.note,
      created_at: record.created_at,
      updated_at: record.updated_at,
    }),
  fromDatabase: (row) => ({
    id: text(row.id) || "",
    title: text(row.title) || "",
    date: text(row.date) || "",
    runType: (text(row.run_type) as RunningRecord["runType"]) || "easy",
    distanceKm: numberValue(row.distance_km),
    durationMinutes: numberValue(row.duration_minutes),
    zone: text(row.zone) as RunningRecord["zone"],
    route: text(row.route),
    note: text(row.note),
    created_at: text(row.created_at),
    updated_at: text(row.updated_at),
  }),
};

export const workoutMapper: RecordMapper<WorkoutRecord> = {
  toDatabase: (record) =>
    compact({
      id: record.id,
      title: record.title,
      date: record.date,
      workout_type: record.workoutType,
      duration_minutes: record.durationMinutes,
      status: record.status,
      note: record.note,
      created_at: record.created_at,
      updated_at: record.updated_at,
    }),
  fromDatabase: (row) => ({
    id: text(row.id) || "",
    title: text(row.title) || "",
    date: text(row.date) || "",
    dayOfWeek: "",
    workoutType:
      (text(row.workout_type) as WorkoutRecord["workoutType"]) || "mixed",
    durationMinutes: numberValue(row.duration_minutes),
    status: (text(row.status) as WorkoutRecord["status"]) || "planned",
    note: text(row.note),
    created_at: text(row.created_at),
    updated_at: text(row.updated_at),
  }),
};
