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
import { calculerInscriptionsParMois } from "../utils/dashboard"

const periods = [
  { id: "12", label: "12 mois" },
  { id: "6", label: "6 mois" },
  { id: "3", label: "3 mois" },
]

function RegistrationTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-lg">
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-bold text-[#334155]">
        {payload[0].value} <span className="text-[11px] font-medium text-slate-400">inscriptions</span>
      </p>
    </div>
  )
}

export default function RegistrationChart({ vehicules = [] }) {
  const [period, setPeriod] = useState("12")

  // Calcul dynamique des 12 derniers mois depuis l'API
  const registrationData = calculerInscriptionsParMois(vehicules, 12)
  const visibleData = registrationData.slice(-Number(period))
  const total = visibleData.reduce((sum, item) => sum + item.registrations, 0)

  return (
    <section className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#334155]">Évolution des inscriptions</p>
          <p className="mt-1 text-[11px] text-slate-400">Nouveaux véhicules enregistrés</p>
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
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-end gap-2">
        <span className="text-2xl font-bold tracking-tight text-[#334155]">
          {new Intl.NumberFormat("fr-FR").format(total)}
        </span>
        <span className="pb-1 text-[11px] text-slate-400">inscriptions sur la période</span>
      </div>
      <div className="mt-3 h-[220px] w-full sm:h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={visibleData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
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
            <Line
              activeDot={{ r: 5, fill: "#FDE047", stroke: "#334155", strokeWidth: 2 }}
              dataKey="registrations"
              dot={{ r: 3, fill: "#FFFFFF", stroke: "#334155", strokeWidth: 2 }}
              name="Inscriptions"
              stroke="#334155"
              strokeWidth={2.5}
              type="monotone"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
