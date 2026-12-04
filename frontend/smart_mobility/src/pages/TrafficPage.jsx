import { useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Activity, Clock3, MapPin, TriangleAlert } from "lucide-react"
import ModuleMetricCard from "../components/ModuleMetricCard"
import { trafficBySector } from "../data/moduleData"

const periods = [
  { id: "morning", label: "Matin · 06–10 h" },
  { id: "midday", label: "Midi · 10–16 h" },
  { id: "evening", label: "Soir · 16–20 h" },
]

function TrafficTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-lg">
      <p className="text-[11px] font-semibold text-slate-700">{label}</p>
      <p className="mt-1 text-[11px] text-slate-500">
        {new Intl.NumberFormat("fr-FR").format(payload[0].value)} véhicules estimés / heure
      </p>
    </div>
  )
}

export default function TrafficPage() {
  const [period, setPeriod] = useState("evening")
  const chartData = trafficBySector[period]
  const averageVolume = Math.round(
    chartData.reduce((sum, item) => sum + item.volume, 0) / chartData.length,
  )
  const metrics = [
    { label: "Secteurs suivis", value: "05", note: "zones urbaines", icon: "MapPin", tone: "slate" },
    { label: "Heure de pointe", value: "17–18 h", note: "période observée", icon: "Clock3", tone: "yellow" },
    { label: "Flux moyen estimé", value: new Intl.NumberFormat("fr-FR").format(averageVolume), note: "véhicules / heure", icon: "Activity", tone: "blue" },
    { label: "Anomalies de flux", value: "03", note: "à examiner", icon: "TriangleAlert", tone: "red" },
  ]
  const metricIcons = { MapPin, Clock3, Activity, TriangleAlert }

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Observatoire de la mobilité</p>
          <p className="mt-1.5 text-xs text-slate-500">Comparaison des volumes de circulation par secteur et période.</p>
        </div>
        <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-medium text-slate-500">Mesures fictives</span>
      </div>

      <section aria-label="Indicateurs de circulation" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <ModuleMetricCard Icon={metricIcons[metric.icon]} key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[#334155]">Intensité des flux par secteur</h2>
              <p className="mt-1 text-[11px] text-slate-400">Estimation moyenne des véhicules observés par heure</p>
            </div>
            <label className="relative">
              <span className="sr-only">Période d'observation</span>
              <select
                className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-[10px] font-semibold text-slate-600 outline-none focus:border-slate-400"
                onChange={(event) => setPeriod(event.target.value)}
                value={period}
              >
                {periods.map((option) => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-5 h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, bottom: 4, left: -14 }}>
                <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 5" vertical={false} />
                <XAxis axisLine={false} dataKey="sector" tick={{ fill: "#94A3B8", fontSize: 10 }} tickLine={false} tickMargin={12} />
                <YAxis axisLine={false} tick={{ fill: "#94A3B8", fontSize: 10 }} tickLine={false} tickMargin={8} width={44} />
                <Tooltip content={<TrafficTooltip />} cursor={{ fill: "#F8FAFC" }} />
                <Bar dataKey="volume" fill="#FDE047" maxBarSize={42} radius={[7, 7, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-400">
            <span className="size-2 rounded-sm bg-[#FDE047]" />
            Volume de circulation estimé · unité : véhicules / heure
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
          <div>
            <h2 className="text-sm font-bold text-[#334155]">Points de vigilance</h2>
            <p className="mt-1 text-[11px] text-slate-400">Secteurs à suivre pendant les heures de pointe</p>
          </div>
          <div className="mt-5 space-y-3">
            {[
              { name: "Centre-ville", place: "Avenue de l'Indépendance", level: "Flux élevé", percent: 92, tone: "bg-rose-400" },
              { name: "Bazary Kely", place: "Abords du marché", level: "Flux soutenu", percent: 76, tone: "bg-amber-400" },
              { name: "Tanambao V", place: "Carrefour principal", level: "À surveiller", percent: 64, tone: "bg-blue-400" },
            ].map((site) => (
              <div className="rounded-xl border border-slate-100 p-3.5" key={site.name}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                      <MapPin size={15} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{site.name}</p>
                      <p className="mt-1 text-[10px] text-slate-400">{site.place}</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-semibold text-slate-500">{site.level}</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${site.tone}`} style={{ width: `${site.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded-xl bg-[#FFFDF9] p-3 text-[10px] leading-relaxed text-slate-500">
            Les flux présentés sont des estimations de démonstration, pas des données GPS en temps réel.
          </p>
        </article>
      </section>
    </main>
  )
}
