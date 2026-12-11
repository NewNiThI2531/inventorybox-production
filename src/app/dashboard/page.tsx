import Link from "next/link";
import {
  CalendarClock,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
} from "lucide-react";
import { LogoutButton } from "../../components/dashboard/logout-button";
import { LanguageToggle } from "../../components/layout/language-toggle";
import { ThemeToggle } from "../../components/layout/theme-toggle";
import {
  CuteDashboardIcon,
  type CuteDashboardIconName,
} from "../../components/ui/cute-dashboard-icon";
import { getServerDictionary } from "../../i18n/server";
import {
  billMapper,
  expenseMapper,
  itemMapper,
} from "../../lib/supabase/mappers";
import {
  countSupabaseRecords,
  listSupabaseRecords,
} from "../../lib/supabase/records";
import type { MonthlyBill } from "../../types/bill";
import type { ExpenseRecord } from "../../types/expense";
import type { PersonalItem } from "../../types/item";

export const dynamic = "force-dynamic";

type SummaryCard = {
  label: string;
  value: string;
  detail: string;
  accent: string;
  iconName: CuteDashboardIconName;
  cardTone: string;
  iconTone: string;
};

type QuickLink = {
  label: string;
  href: string;
  description: string;
  iconName: CuteDashboardIconName;
  cardTone: string;
  tone: string;
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDueDate(date: string) {
  if (!date) {
    return "-";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
  }).format(new Date(`${date}T00:00:00`));
}

export default async function DashboardPage() {
  const { locale, t } = await getServerDictionary();
  const currentMonth = new Date().toISOString().slice(0, 7);
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1, 1);
  const nextMonthKey = nextMonth.toISOString().slice(0, 7);
  const [
    itemCount,
    noteCount,
    expensesThisMonthRows,
    unpaidBillCount,
    recentItems,
    upcomingBills,
  ] = await Promise.all([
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
    listSupabaseRecords<PersonalItem>("items", itemMapper, {
      order: { column: "created_at", ascending: false },
      limit: 3,
    }),
    listSupabaseRecords<MonthlyBill>("bills", billMapper, {
      filters: [{ column: "status", operator: "eq", value: "unpaid" }],
      order: { column: "due_date", ascending: true },
      limit: 3,
    }),
  ]);
  const expensesThisMonth = expensesThisMonthRows
    .reduce((sum, expense) => sum + expense.amount, 0);
  const shopBasketLabel = locale === "th" ? "ตะกร้าซื้อของ" : "Shop basket";
  const pendingCartLabel = locale === "th" ? "รายการรอจ่าย" : "Pending cart";
  const summaryCards: SummaryCard[] = [
    {
      label: "Items",
      value: String(itemCount),
      detail: t.dashboard.summary.itemsDetail,
      accent: "bg-[#4F8FAF]",
      iconName: "items",
      cardTone: "tone-card-blue",
      iconTone: "tone-icon-blue",
    },
    {
      label: "Notes",
      value: String(noteCount),
      detail: t.dashboard.summary.notesDetail,
      accent: "bg-[#D9AD4A]",
      iconName: "notes",
      cardTone: "tone-card-gold",
      iconTone: "tone-icon-gold",
    },
    {
      label: "Expenses",
      value: formatCurrency(expensesThisMonth),
      detail: t.dashboard.summary.expensesDetail,
      accent: "bg-[#D98A5F]",
      iconName: "expenses",
      cardTone: "tone-card-orange",
      iconTone: "tone-icon-orange",
    },
    {
      label: "Bills",
      value: String(unpaidBillCount),
      detail: t.dashboard.summary.billsDetail,
      accent: "bg-[#5F7180]",
      iconName: "bills",
      cardTone: "tone-card-charcoal",
      iconTone: "tone-icon-charcoal",
    },
  ];
  const quickLinks: QuickLink[] = [
    {
      label: "Items",
      href: "/items",
      description: t.dashboard.links.items,
      iconName: "items",
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
    },
    {
      label: "Notes",
      href: "/notes",
      description: t.dashboard.links.notes,
      iconName: "notes",
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
    },
    {
      label: "Expenses",
      href: "/expenses",
      description: t.dashboard.links.expenses,
      iconName: "expenses",
      cardTone: "tone-card-orange",
      tone: "tone-icon-orange",
    },
    {
      label: "Bills",
      href: "/bills",
      description: t.dashboard.links.bills,
      iconName: "bills",
      cardTone: "tone-card-charcoal",
      tone: "tone-icon-charcoal",
    },
    {
      label: "Running",
      href: "/running",
      description: t.dashboard.links.running,
      iconName: "running",
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
    },
    {
      label: "Workouts",
      href: "/workouts",
      description: t.dashboard.links.workouts,
      iconName: "workouts",
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
    },
  ];

  return (
    <main className="app-page">
      <div className="app-shell">
        {/* Top navigation */}
        <header className="app-panel flex flex-col gap-4 rounded-2xl px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <div className="cute-icon grid size-10 shrink-0 place-items-center rounded-lg bg-[#0C2C5B] text-sm font-black text-white shadow-sm">
              IB
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">
                {t.app.name}
              </p>
              <p className="text-xs text-slate-500">{t.app.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
            <Link
              href="/settings"
              className="app-secondary-action inline-flex h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5"
            >
              <Settings className="size-4" aria-hidden="true" />
              {t.common.settings}
            </Link>
            <LogoutButton
              label={t.common.logout}
              pendingLabel={t.common.loggingOut}
            />
          </div>
        </header>

        {/* Primary actions */}
        <section className="app-panel grid gap-4 rounded-2xl p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--app-secondary)]">
              InventoryBox
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
              {locale === "th" ? "แดชบอร์ดของวันนี้" : "Today dashboard"}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              {locale === "th"
                ? "เปิดตะกร้าซื้อของ รายการรอจ่าย และรายจ่ายได้จากจุดเดียว"
                : "Open your shopping basket, pending cart, and expenses from one place."}
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <Link
              href="/items/cart"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D9AD4A] px-4 text-sm font-bold text-[#0C2C5B] shadow-[0_10px_24px_rgba(217,173,74,0.18)] transition hover:-translate-y-0.5 hover:bg-[#E3BC61]"
            >
              <ShoppingCart className="size-4 drop-shadow-sm" aria-hidden="true" />
              {shopBasketLabel}
            </Link>
            <Link
              href="/items/pending"
              className="app-secondary-action inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition hover:-translate-y-0.5"
            >
              <ShoppingCart className="size-4 drop-shadow-sm" aria-hidden="true" />
              {pendingCartLabel}
            </Link>
            <Link
              href="/expenses"
              className="app-secondary-action inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition hover:-translate-y-0.5"
            >
              <Receipt className="size-4 drop-shadow-sm" aria-hidden="true" />
              Expenses
            </Link>
          </div>
        </section>

        {/* Summary cards */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className={`rounded-xl border p-3 shadow-[0_8px_18px_rgba(12,44,91,0.07)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(12,44,91,0.12)] sm:p-4 ${card.cardTone}`}
            >
              <div className="flex items-center justify-between gap-1.5 sm:gap-4">
                <div
                  className={`cute-icon cute-icon-small grid size-8 place-items-center rounded-xl sm:size-10 ${card.iconTone}`}
                >
                  <CuteDashboardIcon
                    name={card.iconName}
                    className="relative z-10 size-7 sm:size-9"
                  />
                </div>
                <span className={`size-1.5 rounded-full sm:size-2.5 ${card.accent}`} />
              </div>
              <p className="mt-1.5 text-[10px] font-semibold leading-tight text-slate-500 sm:mt-3 sm:text-xs lg:text-sm">
                {card.label}
              </p>
              <p className="mt-0.5 text-lg font-bold tracking-tight text-slate-950 sm:mt-2 sm:text-2xl">
                {card.value}
              </p>
              <p className="mt-0.5 line-clamp-1 text-[10px] leading-3 text-slate-500 sm:mt-1.5 sm:line-clamp-1 sm:text-xs sm:leading-4 lg:text-sm">
                {card.detail}
              </p>
            </div>
          ))}
        </section>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main content */}
          <section className="grid gap-6">
            <div className="app-panel rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">
                    {t.dashboard.quickAccess}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {t.dashboard.quickAccessDescription}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`group rounded-2xl border p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(12,44,91,0.12)] ${link.cardTone}`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`cute-icon grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ring-[#C8DCEB] transition group-hover:-rotate-3 group-hover:scale-105 ${link.tone}`}
                      >
                        <CuteDashboardIcon
                          name={link.iconName}
                          className="relative z-10 size-10"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-950">
                          {link.label}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {link.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="app-panel rounded-2xl p-4 sm:p-5">
              <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-950">
                <span className="cute-icon cute-icon-small tone-icon-blue grid size-8 place-items-center rounded-xl">
                  <Package
                    className="relative z-10 size-4 text-[#3381B1]"
                    aria-hidden="true"
                  />
                </span>
                {t.dashboard.recentItems}
              </h2>

              <div className="mt-4 divide-y divide-slate-100">
                {recentItems.length > 0 ? (
                  recentItems.map((item) => (
                    <div
                      key={item.id}
                      className="grid gap-2 py-4 sm:grid-cols-[1fr_140px_140px] sm:items-center"
                    >
                      <p className="font-medium text-slate-950">{item.name}</p>
                      <p className="text-sm text-slate-500">{item.category}</p>
                      <p className="text-sm font-medium text-slate-700">
                        {item.status}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4 text-sm text-slate-500">
                    {locale === "th"
                      ? "ยังไม่มีข้อมูลของใช้ เพิ่มรายการแรกได้จากหน้า Items"
                      : "No items yet. Add your first item from the Items page."}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Side content */}
          <aside className="grid content-start gap-5">
            <div className="app-panel rounded-2xl p-4 sm:p-5">
              <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-950">
                <span className="cute-icon cute-icon-small tone-icon-orange grid size-8 place-items-center rounded-xl">
                  <CalendarClock
                    className="relative z-10 size-4 text-[#F18846]"
                    aria-hidden="true"
                  />
                </span>
                {t.dashboard.upcomingBills}
              </h2>

              <div className="mt-4 grid gap-3">
                {upcomingBills.length > 0 ? (
                  upcomingBills.map((bill) => (
                    <div
                      key={bill.id}
                      className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-950">
                            {bill.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Due {formatDueDate(bill.dueDate)}
                          </p>
                        </div>
                        <p className="text-sm font-bold text-slate-950">
                          {formatCurrency(bill.amount)} THB
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4 text-sm text-slate-500">
                    {locale === "th"
                      ? "ยังไม่มีบิลที่ต้องจ่าย"
                      : "No unpaid bills yet."}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
