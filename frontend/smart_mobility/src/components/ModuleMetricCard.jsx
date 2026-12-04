export default function ModuleMetricCard({ metric, Icon }) {
  const toneStyles = {
    slate: { icon: "bg-slate-100 text-[#334155]", note: "text-slate-400" },
    yellow: { icon: "bg-[#FEF7C3] text-amber-700", note: "text-amber-700" },
    red: { icon: "bg-[#FEF0EF] text-rose-600", note: "text-rose-600" },
    blue: { icon: "bg-blue-50 text-blue-600", note: "text-blue-600" },
    green: { icon: "bg-emerald-50 text-emerald-700", note: "text-emerald-700" },
  }
  const styles = toneStyles[metric.tone] ?? toneStyles.slate

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-slate-500">{metric.label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#334155]">{metric.value}</p>
        </div>
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}>
          <Icon size={18} strokeWidth={1.9} />
        </span>
      </div>
      <p className={`mt-3 text-[10px] ${styles.note}`}>{metric.note}</p>
    </article>
  )
}
