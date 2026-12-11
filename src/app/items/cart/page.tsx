import Link from "next/link";
import { BackToDashboardLink } from "../../../components/layout/back-to-dashboard-link";
import { ItemsCartPage } from "../../../components/items/items-cart-page";
import { LanguageToggle } from "../../../components/layout/language-toggle";
import { ThemeToggle } from "../../../components/layout/theme-toggle";
import { getServerDictionary } from "../../../i18n/server";

export default async function ItemsCartRoute() {
  const { locale } = await getServerDictionary();
  const isThai = locale === "th";

  return (
    <main className="app-page">
      <div className="app-shell">
        <header className="app-page-header flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <BackToDashboardLink />
            <h1 className="mt-2 text-3xl font-bold text-slate-950">
              {isThai ? "โหมดซื้อของ" : "Shop Mode"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {isThai
                ? "สแกนหรือเพิ่มของระหว่างซื้อ คำนวณรวมก่อน แล้วค่อยบันทึกจริง"
                : "Scan or add items while shopping, preview the total, then save after checkout."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
            <Link
              href="/items/pending"
              className="app-status-pill rounded-xl px-4 py-3 text-sm font-semibold transition hover:-translate-y-0.5"
            >
              {isThai ? "ดูรายการรอจ่าย" : "View pending cart"}
            </Link>
          </div>
        </header>

        <ItemsCartPage locale={locale} />
      </div>
    </main>
  );
}
