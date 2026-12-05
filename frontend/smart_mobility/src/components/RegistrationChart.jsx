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
import {
  ajouterProjectionFuture,
  calculerInscriptionsParMois,
} from "../utils/dashboard"

const periods = [
  { id: "12", label: "12 mois" },
  { id: "6", label: "6 mois" },
  { id: "3", label: "3 mois" },
]

function RegistrationTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  const point = payload[0]?.payload
  const isEstimation = point?.registrations === null && point?.projection !== null
  const valeur = isEstimation ? point.projection : point?.registrations

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-lg">
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-bold text-[#334155]">
        {valeur ?? 0}{" "}
        <span className="text-[11px] font-medium text-slate-400">
          {isEstimation ? "inscriptions estimées" : "inscriptions"}
        </span>
      </p>
    </div>
  )
}

export default function RegistrationChart({ vehicules = [] }) {
  const [period, setPeriod] = useState("12")

  // Calcul dynamique des 12 derniers mois + projection sur 3 mois
  const registrationData = calculerInscriptionsParMois(vehicules, 12)
  const visibleHistory = registrationData.slice(-Number(period))
  const chartData = ajouterProjectionFuture(visibleHistory, 3)

  const total = visibleHistory.reduce((sum, item) => sum + item.registrations, 0)

  return (
    <section className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#334155]">Évolution des inscriptions</p>
          <p className="mt-1 text-[11px] text-slate-400">
            Nouveaux véhicules enregistrés et tendance sur 3 mois
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-slate-50 p-1" aria-label="Période du graphique">
          {periods.map((option) => (
            <button
              aria-pressed={period === option.id}
              className={`rounded-md px-2.5 py-1.5 text-[10px] font-semibold transition ${
                period === option.id
                  ? "bg-white text-[#334155] shadow-sm"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              key={option.id}
              onClick={() => setPeriod(option.id)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold tracking-tight text-[#334155]">
            {new Intl.NumberFormat("fr-FR").format(total)}
          </span>
          <span className="pb-1 text-[11px] text-slate-400">inscriptions sur la période</span>
        </div>

        {/* Légende Réel vs Estimation */}
        <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[#334155]" />
            Réel
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-500" />
            Projection (3 mois)
          </span>
        </div>
      </div>

      <div className="mt-3 h-[220px] w-full sm:h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: -20 }}>
            <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 5" vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="month"
              tick={{ fill: "#94A3B8", fontSize: 10 }}
              tickLine={false}
              tickMargin={12}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={{ fill: "#94A3B8", fontSize: 10 }}
              tickLine={false}
              tickMargin={8}
              width={38}
            />
            <Tooltip content={<RegistrationTooltip />} cursor={{ stroke: "#E2E8F0", strokeDasharray: "3 4" }} />

            {/* Courbe historique réelle */}
            <Line
              activeDot={{ r: 5, fill: "#FDE047", stroke: "#334155", strokeWidth: 2 }}
              connectNulls={false}
              dataKey="registrations"
              dot={{ r: 3, fill: "#FFFFFF", stroke: "#334155", strokeWidth: 2 }}
              name="Inscriptions"
              stroke="#334155"
              strokeWidth={2.5}
              type="monotone"
            />

            {/* Courbe de projection future en pointillés */}
            <Line
              activeDot={{ r: 5, fill: "#F59E0B", stroke: "#334155", strokeWidth: 2 }}
              connectNulls={false}
              dataKey="projection"
              dot={{ r: 3.5, fill: "#FDE047", stroke: "#D97706", strokeWidth: 2 }}
              name="Projection"
              stroke="#D97706"
              strokeDasharray="6 4"
              strokeWidth={2.5}
              type="monotone"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
