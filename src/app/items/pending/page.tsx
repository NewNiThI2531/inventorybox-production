import { PendingCartPage } from "../../../components/items/pending-cart-page";
import { BackToDashboardLink } from "../../../components/layout/back-to-dashboard-link";
import { LanguageToggle } from "../../../components/layout/language-toggle";
import { ThemeToggle } from "../../../components/layout/theme-toggle";
import { getServerDictionary } from "../../../i18n/server";

export default async function ItemsPendingRoute() {
  const { locale } = await getServerDictionary();
  const isThai = locale === "th";

  return (
    <main className="app-page">
      <div className="app-shell">
        <header className="app-page-header flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <BackToDashboardLink />
            <h1 className="mt-2 text-3xl font-bold text-slate-950">
              {isThai ? "รายการรอจ่าย" : "Pending cart"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {isThai
                ? "ดูเฉพาะของที่เพิ่มระหว่างซื้อ ลบรายการ และดูราคารวมก่อนบันทึกจริง"
                : "Review only the items added during shopping, remove items, and check the total before saving."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
          </div>
        </header>

        <PendingCartPage locale={locale} />
      </div>
    </main>
  );
}
