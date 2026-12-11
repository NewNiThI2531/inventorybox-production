import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { LanguageToggle } from "../components/layout/language-toggle";
import { ThemeToggle } from "../components/layout/theme-toggle";
import {
  CuteDashboardIcon,
  type CuteDashboardIconName,
} from "../components/ui/cute-dashboard-icon";
import { getServerDictionary } from "../i18n/server";

export default async function HomePage() {
  const { locale, t } = await getServerDictionary();
  const stats: Array<{
    label: string;
    value: string;
    iconName: CuteDashboardIconName;
    cardTone: string;
    tone: string;
    dot: string;
  }> = [
    {
      label: t.landing.stats.items,
      value: "0",
      iconName: "items",
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
      dot: "bg-[#4F8FAF]",
    },
    {
      label: t.landing.stats.notes,
      value: "0",
      iconName: "notes",
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
      dot: "bg-[#D9AD4A]",
    },
    {
      label: t.landing.stats.running,
      value: "0 km",
      iconName: "running",
      cardTone: "tone-card-orange",
      tone: "tone-icon-orange",
      dot: "bg-[#D98A5F]",
    },
    {
      label: t.landing.stats.bills,
      value: "0",
      iconName: "bills",
      cardTone: "tone-card-charcoal",
      tone: "tone-icon-charcoal",
      dot: "bg-[#5F7180]",
    },
  ];

  return (
    <main className="app-page">
      <nav className="sticky top-0 z-20 border-b border-[var(--app-border)] bg-[var(--app-surface)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-lg font-bold text-[var(--app-primary)]"
          >
            <span className="grid size-10 place-items-center rounded-lg bg-[#0C2C5B] text-sm font-black text-white">
              IB
            </span>
            InventoryBox
          </Link>

          <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
            <Link
              href="/login"
              className="app-primary-action inline-flex h-10 items-center rounded-xl px-4 font-bold transition hover:-translate-y-0.5"
            >
              {t.landing.login}
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-14">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-bold text-[var(--app-secondary)]">
            <Sparkles className="size-4" aria-hidden="true" />
            Demo Preview
          </p>

          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[var(--app-primary)] sm:text-5xl">
            ทุกอย่างที่ใช้บ่อยในชีวิตประจำวัน
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--app-muted)] sm:text-lg">
            จัดของใช้ โน้ต บิล รายจ่าย และผลวิ่งไว้ในที่เดียว ก่อนเข้าสู่พื้นที่ใช้งานจริงของคุณ
          </p>

          <div className="mt-8">
            <Link
              href="/login"
              className="app-primary-action group inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#3381B1]/25"
            >
              {t.landing.login}
              <ArrowRight
                className="size-4 transition group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        <DashboardPreview stats={stats} />
      </section>
    </main>
  );
}

function DashboardPreview({
  stats,
}: {
  stats: Array<{
    label: string;
    value: string;
    iconName: CuteDashboardIconName;
    cardTone: string;
    tone: string;
    dot: string;
  }>;
}) {
  return (
    <section
      id="preview"
      className="w-full overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-[0_20px_55px_rgba(12,44,91,0.16)] lg:max-w-[42rem] lg:justify-self-end"
    >
      <div className="flex items-center justify-between bg-[#0C2C5B] px-5 py-4 text-white">
        <div>
          <p className="text-sm font-bold">Dashboard Preview</p>
          <p className="mt-0.5 text-xs font-semibold text-[#A8D3E8]">
            Private data preview
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 shadow-inner ring-1 ring-white/15">
          <span className="size-2.5 rounded-full bg-[#D98A5F] shadow-[0_0_10px_rgba(217,138,95,0.38)]" />
          <span className="size-2.5 rounded-full bg-[#D9AD4A] shadow-[0_0_10px_rgba(217,173,74,0.34)]" />
          <span className="size-2.5 rounded-full bg-[#4F8FAF] shadow-[0_0_10px_rgba(79,143,175,0.34)]" />
        </div>
      </div>

      <div className="grid bg-[var(--app-surface-soft)] md:grid-cols-[104px_1fr]">
        <aside className="hidden bg-[#0C2C5B] px-3 py-5 text-white md:block">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#A8D3E8]">
            Menu
          </p>
          <div className="mt-4 grid gap-2 text-[13px]">
            {["Dashboard", "Items", "Notes", "Running"].map((item) => (
              <div
                key={item}
                className={`rounded-lg px-3 py-2 ${
                  item === "Dashboard"
                    ? "bg-white text-[#0C2C5B] shadow-sm"
                    : "text-slate-300/90"
                }`}
              >
                {item}
              </div>
            ))}
          </div>
        </aside>

        <div className="p-4 sm:p-5">
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`min-h-[7rem] rounded-xl border p-3.5 shadow-[0_10px_24px_rgba(12,44,91,0.08)] ${stat.cardTone}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`cute-icon cute-icon-small grid size-10 place-items-center rounded-xl shadow-[0_6px_14px_rgba(12,44,91,0.08)] ${stat.tone}`}
                  >
                    <CuteDashboardIcon
                      name={stat.iconName}
                      className="relative z-10 size-9"
                    />
                  </div>
                  <span
                    className={`mt-1 size-2.5 rounded-full shadow-[0_0_0_4px_rgba(220,230,240,0.75)] ${stat.dot}`}
                  />
                </div>
                <p className="mt-3 min-h-4 text-[10px] font-black uppercase leading-4 tracking-wide text-[#607086]">
                  {stat.label}
                </p>
                <p className="mt-1 whitespace-nowrap text-2xl font-black leading-none tracking-tight text-[#0C2C5B]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <section className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4 shadow-[0_10px_24px_rgba(12,44,91,0.07)]">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-[#0C2C5B]">
                  Year running
                </p>
                <span className="rounded-full bg-[#E8F3F8] px-2.5 py-1 text-xs font-bold text-[#3381B1]">
                  Ready
                </span>
              </div>
              <div className="mt-4 flex h-24 items-end gap-2 rounded-lg bg-[#F7FBFD] px-3 pb-3 pt-4 sm:gap-3">
                {[18, 18, 18, 18, 18, 18, 18].map((height, index) => (
                  <div
                    key={index}
                    className="w-full rounded-t bg-gradient-to-t from-[#0C2C5B] to-[#54B4F0] shadow-[0_4px_12px_rgba(51,129,177,0.2)]"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
