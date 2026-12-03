import { ArrowDownRight, ArrowUpRight } from "lucide-react"

export default function StatCard({ stat, Icon }) {
  const improving = stat.trend === "positive"
  const TrendIcon = stat.change.startsWith("−") ? ArrowDownRight : ArrowUpRight
  const trendStyle =
    stat.trend === "negative"
      ? "bg-[#FEF0EF] text-rose-600"
      : improving
        ? "bg-[#E8FBF2] text-emerald-700"
        : "bg-[#EFF6FF] text-blue-700"

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(51,65,85,0.08)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-slate-500">{stat.title}</p>
          <p className="mt-3 text-[30px] font-bold leading-none tracking-tight text-[#334155]">
            {new Intl.NumberFormat("fr-FR").format(stat.value)}
          </p>
        </div>
        <div
          className="flex size-10 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: stat.tint, color: stat.color }}
        >
          <Icon size={20} strokeWidth={1.9} />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-1.5 gap-y-1">
        <span
          className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-1 text-[10px] font-bold ${trendStyle}`}
        >
          <TrendIcon size={12} />
          {stat.change}
        </span>
        <span className="text-[10px] text-slate-400">{stat.comparison}</span>
      </div>
    </article>
  )
}
