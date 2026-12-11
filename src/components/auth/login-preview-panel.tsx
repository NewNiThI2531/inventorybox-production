import { Receipt, Sparkles } from "lucide-react";
import { getServerDictionary } from "../../i18n/server";
import {
  CuteDashboardIcon,
  type CuteDashboardIconName,
} from "../ui/cute-dashboard-icon";

const previewStats: Array<{
  label: string;
  value: string;
  iconName: CuteDashboardIconName;
}> = [
  { label: "Items", value: "0", iconName: "items" },
  { label: "Notes", value: "0", iconName: "notes" },
  { label: "Bills", value: "0", iconName: "bills" },
];

export async function LoginPreviewPanel() {
  const { t } = await getServerDictionary();

  return (
    <section className="relative hidden overflow-hidden bg-[#0C2C5B] px-8 py-8 text-white lg:flex lg:flex-col lg:justify-between xl:px-10 xl:py-10">
      <div className="pointer-events-none absolute -left-24 top-1/4 size-72 rounded-full bg-[#3381B1]/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 size-80 rounded-full bg-[#F3BC3C]/10 blur-3xl" />
      {/* Brand */}
      <div className="relative flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-lg bg-[#F3BC3C] text-lg font-black text-[#0C2C5B] shadow-sm">
          IB
        </div>
        <div>
          <p className="text-sm font-semibold">InventoryBox</p>
          <p className="text-xs text-slate-400">{t.app.tagline}</p>
        </div>
      </div>

      {/* Main message */}
      <div className="relative max-w-xl">
        <p className="inline-flex items-center gap-2 text-sm font-medium text-[#A8D3E8]">
          <Sparkles className="size-4" aria-hidden="true" />
          {t.login.privateWorkspace}
        </p>
        <h1 className="mt-4 text-4xl font-bold leading-tight xl:text-5xl">
          {t.login.previewTitle}
        </h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
          {t.login.previewDescription}
        </p>
      </div>

      {/* Small dashboard preview */}
      <div className="relative grid grid-cols-3 gap-3">
        {previewStats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-white/10 bg-white/[0.07] p-4 shadow-sm backdrop-blur"
          >
            <div className="cute-icon cute-icon-small grid size-11 place-items-center rounded-xl bg-white/10">
              <CuteDashboardIcon
                name={stat.iconName}
                className="relative z-10 size-10"
              />
            </div>
            <p className="mt-3 text-xs text-slate-300">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="relative rounded-xl border border-white/10 bg-white/[0.07] p-4 shadow-sm backdrop-blur">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold">Today snapshot</p>
          <Receipt className="size-5 text-[#F18846]" aria-hidden="true" />
        </div>
        <div className="mt-4 grid gap-3">
          {["Personal items", "Monthly bills", "Daily expenses"].map((item) => (
            <div
              key={item}
              className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2"
            >
              <span className="text-sm text-slate-200">{item}</span>
              <span className="size-2 rounded-full bg-[#F3BC3C]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
