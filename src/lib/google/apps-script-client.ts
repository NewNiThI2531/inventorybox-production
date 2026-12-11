import { getGoogleAppsScriptConfig } from "./config";

export type SheetName =
  | "items"
  | "shopping_cart_items"
  | "notes"
  | "expenses"
  | "bills"
  | "running"
  | "workouts";

type AppsScriptResponse<T> = {
  ok: boolean;
  data?: T;
  message?: string;
};

type UploadInput = {
  fileName: string;
  mimeType: string;
  base64: string;
};

async function callAppsScript<T>(
  payload: Record<string, unknown>
): Promise<T> {
  const { webAppUrl, secret } = getGoogleAppsScriptConfig();

  if (!webAppUrl || !secret) {
    throw new Error("Google Apps Script is not configured");
  }

  const response = await fetch(webAppUrl, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify({
      ...payload,
      secret,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Google Apps Script request failed: ${response.status}`);
  }

  const result = (await response.json()) as AppsScriptResponse<T>;

  if (!result.ok) {
    throw new Error(result.message || "Google Apps Script returned an error");
  }

  return result.data as T;
}

export async function listRows<T>(sheet: SheetName) {
  return callAppsScript<T[]>({
    action: "list",
    sheet,
  });
}

export async function createRow<T>(sheet: SheetName, row: T) {
  return callAppsScript<T>({
    action: "create",
    sheet,
    row,
  });
}

export async function updateRow<T extends { id: string }>(
  sheet: SheetName,
  id: string,
  patch: Partial<T>
) {
  return callAppsScript<T>({
    action: "update",
    sheet,
    id,
    patch,
  });
}

export async function deleteRow(sheet: SheetName, id: string) {
  return callAppsScript<{ id: string }>({
    action: "delete",
    sheet,
    id,
  });
}

export async function uploadToDrive(input: UploadInput) {
  return callAppsScript<{
    fileId: string;
    url: string;
    name: string;
  }>({
    action: "upload",
    file: input,
  });
}
