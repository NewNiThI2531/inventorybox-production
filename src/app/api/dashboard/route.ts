import { NextRequest, NextResponse } from "next/server";
import { mockBills } from "../../../data/mock-bills";
import { mockExpenses } from "../../../data/mock-expenses";
import { mockItems } from "../../../data/mock-items";
import { mockNotes } from "../../../data/mock-notes";
import { mockRunningRecords } from "../../../data/mock-running";
import { requireApiSession } from "../../../lib/api/auth";
import {
  getDataBackend,
  getInvalidBackendMessage,
} from "../../../lib/api/data-backend";
import { listRows } from "../../../lib/google/apps-script-client";
import { isGoogleAppsScriptConfigured } from "../../../lib/google/config";
import { isSupabaseConfigured } from "../../../lib/supabase/config";
import { expenseMapper, runningMapper } from "../../../lib/supabase/mappers";
import {
  countSupabaseRecords,
  listSupabaseRecords,
} from "../../../lib/supabase/records";
import type { MonthlyBill } from "../../../types/bill";
import type { ExpenseRecord } from "../../../types/expense";
import type { PersonalItem } from "../../../types/item";
import type { NoteRecord } from "../../../types/note";
import type { RunningRecord } from "../../../types/running";

export async function GET(request: NextRequest) {
  const unauthorized = await requireApiSession(request);

  if (unauthorized) {
    return unauthorized;
  }

  const backend = getDataBackend();

  if (backend === "invalid") {
    return NextResponse.json(
      { message: getInvalidBackendMessage() },
      { status: 500 }
    );
  }

  const missingSupabaseResponse = NextResponse.json(
    {
      message:
        "DATA_BACKEND is set to supabase, but Supabase environment variables are missing.",
    },
    { status: 500 }
  );
  const missingGoogleResponse = NextResponse.json(
    {
      message:
        "DATA_BACKEND is set to google, but Google Apps Script environment variables are missing.",
    },
    { status: 500 }
  );

  if (backend === "supabase" && !isSupabaseConfigured()) {
    return missingSupabaseResponse;
  }

  if (backend === "google" && !isGoogleAppsScriptConfigured()) {
    return missingGoogleResponse;
  }

  const shouldUseSupabase =
    (backend === "supabase" || backend === "auto") && isSupabaseConfigured();
  const shouldUseGoogle =
    !shouldUseSupabase &&
    (backend === "google" || backend === "auto") &&
    isGoogleAppsScriptConfigured();

  const currentMonth = new Date().toISOString().slice(0, 7);
  const nextMonth = new Date();
  const currentYear = new Date().getFullYear().toString();

  nextMonth.setMonth(nextMonth.getMonth() + 1, 1);

  const nextMonthKey = nextMonth.toISOString().slice(0, 7);

  if (shouldUseSupabase) {
    const [items, notes, expenses, unpaidBills, running] = await Promise.all([
      countSupabaseRecords("items"),
      countSupabaseRecords("notes"),
      listSupabaseRecords<ExpenseRecord>("expenses", expenseMapper, {
        filters: [
          { column: "date", operator: "gte", value: `${currentMonth}-01` },
          { column: "date", operator: "lt", value: `${nextMonthKey}-01` },
        ],
      }),
      countSupabaseRecords("bills", [
        { column: "status", operator: "eq", value: "unpaid" },
      ]),
      listSupabaseRecords<RunningRecord>("running_records", runningMapper, {
        filters: [
          { column: "date", operator: "gte", value: `${currentYear}-01-01` },
          {
            column: "date",
            operator: "lt",
            value: `${Number(currentYear) + 1}-01-01`,
          },
        ],
      }),
    ]);

    return NextResponse.json({
      data: {
        items,
        notes,
        expensesThisMonth: expenses.reduce(
          (sum, expense) => sum + expense.amount,
          0
        ),
        unpaidBills,
        runningThisYear: running.reduce(
          (sum, record) => sum + record.distanceKm,
          0
        ),
      },
      source: "supabase",
    });
  }

  const [items, notes, expenses, bills, running] = shouldUseGoogle
    ? await Promise.all([
        listRows<PersonalItem>("items"),
        listRows<NoteRecord>("notes"),
        listRows<ExpenseRecord>("expenses"),
        listRows<MonthlyBill>("bills"),
        listRows<RunningRecord>("running"),
      ])
    : [mockItems, mockNotes, mockExpenses, mockBills, mockRunningRecords];

  return NextResponse.json({
    data: {
      items: items.length,
      notes: notes.length,
      expensesThisMonth: expenses
        .filter((expense) => expense.date.startsWith(currentMonth))
        .reduce((sum, expense) => sum + expense.amount, 0),
      unpaidBills: bills.filter((bill) => bill.status === "unpaid").length,
      runningThisYear: running
        .filter((record) =>
          record.date.startsWith(new Date().getFullYear().toString())
        )
        .reduce((sum, record) => sum + record.distanceKm, 0),
    },
    source: shouldUseSupabase ? "supabase" : shouldUseGoogle ? "google" : "mock",
  });
}
