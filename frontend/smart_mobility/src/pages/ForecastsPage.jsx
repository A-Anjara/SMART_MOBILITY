import { useState } from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Activity, BrainCircuit, CalendarDays, TrendingUp } from "lucide-react"
import ModuleMetricCard from "../components/ModuleMetricCard"
import { forecastData } from "../data/moduleData"

function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-lg">
      <p className="text-[11px] text-slate-400">{label}</p>
      {payload.map((item) => item.value != null && (
        <p className="mt-1 text-xs font-semibold text-[#334155]" key={item.dataKey}>
          {item.name}: {item.value} inscriptions
        </p>
      ))}
    </div>
  )
}

export default function ForecastsPage() {
  const [horizon, setHorizon] = useState(6)
  const chartData = forecastData.slice(-horizon)
  const metrics = [
    { label: "Inscriptions projetées", value: "241", note: "estimation pour mars", icon: "TrendingUp", tone: "blue" },
    { label: "Progression estimée", value: "+18 %", note: "sur les 4 prochains mois", icon: "Activity", tone: "green" },
    { label: "Horizon de projection", value: `${horizon} mois`, note: "période affichée", icon: "CalendarDays", tone: "yellow" },
  ]
  const metricIcons = { TrendingUp, Activity, CalendarDays }

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Aide à la décision</p>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-500">
            Projections indicatives pour anticiper l'évolution des inscriptions et préparer les ressources.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-[10px] font-semibold text-blue-700">
          <BrainCircuit size={14} /> Prévision de démonstration
        </span>
      </div>

      <section aria-label="Indicateurs prévisionnels" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <ModuleMetricCard Icon={metricIcons[metric.icon]} key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[#334155]">Inscriptions · historique et projection</h2>
              <p className="mt-1 text-[11px] text-slate-400">Les pointillés indiquent une estimation future</p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-50 p-1">
              {[3, 6].map((months) => (
                <button
                  aria-pressed={horizon === months}
                  className={`rounded-md px-2.5 py-1.5 text-[10px] font-semibold transition ${
                    horizon === months ? "bg-white text-[#334155] shadow-sm" : "text-slate-400 hover:text-slate-700"
                  }`}
                  key={months}
                  onClick={() => setHorizon(months)}
                >
                  {months} mois
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5 h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 4, left: -14 }}>
                <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 5" vertical={false} />
                <XAxis axisLine={false} dataKey="month" tick={{ fill: "#94A3B8", fontSize: 10 }} tickLine={false} tickMargin={12} />
                <YAxis axisLine={false} tick={{ fill: "#94A3B8", fontSize: 10 }} tickLine={false} tickMargin={8} width={38} />
                <Tooltip content={<ForecastTooltip />} />
                <Line connectNulls dataKey="actual" dot={{ r: 3, fill: "#334155" }} name="Réalisé" stroke="#334155" strokeWidth={2.5} type="monotone" />
                <Line connectNulls dataKey="forecast" dot={{ r: 3, fill: "#60A5FA" }} name="Projection" stroke="#60A5FA" strokeDasharray="5 5" strokeWidth={2.5} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-5 border-t border-slate-100 pt-3 text-[10px] text-slate-500">
            <span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-[#334155]" />Données observées</span>
            <span className="flex items-center gap-2"><span className="h-0.5 w-4 border-t-2 border-dashed border-[#60A5FA]" />Projection</span>
          </div>
        </article>

        <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
          <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <BrainCircuit size={20} />
          </span>
          <h2 className="mt-4 text-sm font-bold text-[#334155]">Comment lire ces projections ?</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Cette vue illustre la forme d'un outil de prévision. Les valeurs à venir sont fictives et ne sont pas calculées par un modèle d'intelligence artificielle.
          </p>
          <div className="mt-5 space-y-3">
            {[
              ["Historique", "Les deux derniers mois servent de repère."],
              ["Projection", "La tendance est simulée sur quatre mois."],
              ["À confirmer", "Remplacer ces exemples par un modèle validé."],
            ].map(([label, detail], index) => (
              <div className="flex gap-3" key={label}>
                <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${index === 2 ? "bg-[#FEF7C3] text-amber-800" : "bg-slate-100 text-slate-600"}`}>
                  {index + 1}
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-slate-700">{label}</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-slate-400">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </main>
  )
}
