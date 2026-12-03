import { useState } from "react"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Activity, Gauge, MapPin, ShieldAlert, SlidersHorizontal } from "lucide-react"
import ModuleMetricCard from "../components/ModuleMetricCard"

const sectors = {
  centre: { label: "Centre-ville", peak: 940, anomalies: 12 },
  ankirihiry: { label: "Ankirihiry", peak: 680, anomalies: 5 },
  bazary: { label: "Bazary Kely", peak: 810, anomalies: 6 },
}

export default function SimulationPage() {
  const [sectorId, setSectorId] = useState("centre")
  const [intensity, setIntensity] = useState(50)
  const sector = sectors[sectorId]
  const projectedAnomalies = Math.max(0, sector.anomalies - Math.round(intensity * 0.12))
  const projectedPeak = Math.max(0, sector.peak - Math.round(intensity * 1.1))
  const additionalControls = Math.round(intensity * 1.8)
  const chartData = [
    { label: "Flux de pointe", baseline: 100, scenario: Math.round((projectedPeak / sector.peak) * 100) },
    { label: "Anomalies", baseline: 100, scenario: Math.round((projectedAnomalies / sector.anomalies) * 100) },
  ]
  const metrics = [
    { label: "Contrôles supplémentaires", value: `+${additionalControls}`, note: "estimés sur le mois", icon: "Activity", tone: "blue" },
    { label: "Anomalies projetées", value: `${projectedAnomalies}`, note: `contre ${sector.anomalies} actuellement`, icon: "ShieldAlert", tone: projectedAnomalies < sector.anomalies ? "green" : "yellow" },
    { label: "Flux de pointe estimé", value: `${projectedPeak}`, note: "véhicules / heure", icon: "Gauge", tone: "yellow" },
  ]
  const metricIcons = { Activity, ShieldAlert, Gauge }

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Planification opérationnelle</p>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-500">
            Ajustez l'intensité des contrôles pour explorer un scénario de régulation.
          </p>
        </div>
        <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-medium text-slate-500">Simulation locale · sans impact réel</span>
      </div>

      <section aria-label="Résultats du scénario" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <ModuleMetricCard Icon={metricIcons[metric.icon]} key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-5">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6 xl:col-span-2">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#FEF7C3] text-[#334155]">
              <SlidersHorizontal size={19} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#334155]">Paramètres du scénario</h2>
              <p className="mt-1 text-[10px] text-slate-400">Les résultats se mettent à jour automatiquement</p>
            </div>
          </div>

          <label className="mt-6 block">
            <span className="mb-2 block text-[11px] font-semibold text-slate-600">Secteur à simuler</span>
            <span className="relative block">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <select
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-9 text-xs text-slate-700 outline-none focus:border-slate-400"
                onChange={(event) => setSectorId(event.target.value)}
                value={sectorId}
              >
                {Object.entries(sectors).map(([id, item]) => (
                  <option key={id} value={id}>{item.label}</option>
                ))}
              </select>
            </span>
          </label>

          <div className="mt-6">
            <div className="flex items-center justify-between gap-3">
              <label className="text-[11px] font-semibold text-slate-600" htmlFor="control-intensity">
                Renforcement des contrôles
              </label>
              <span className="rounded-lg bg-[#FEF7C3] px-2 py-1 text-[10px] font-bold text-amber-800">{intensity} %</span>
            </div>
            <input
              className="mt-4 h-2 w-full cursor-pointer accent-[#334155]"
              id="control-intensity"
              max="100"
              min="0"
              onChange={(event) => setIntensity(Number(event.target.value))}
              type="range"
              value={intensity}
            />
            <div className="mt-1 flex justify-between text-[9px] text-slate-400">
              <span>Maintien actuel</span>
              <span>Renforcement maximal</span>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-slate-100 bg-[#FFFDF9] p-3.5">
            <p className="text-[10px] font-semibold text-slate-600">Hypothèse de calcul</p>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
              Le scénario estime l'effet d'un renforcement des contrôles sur le flux de pointe et les anomalies du secteur sélectionné.
            </p>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6 xl:col-span-3">
          <div>
            <h2 className="text-sm font-bold text-[#334155]">Situation actuelle et scénario</h2>
            <p className="mt-1 text-[11px] text-slate-400">{sector.label} · indice relatif (situation actuelle = 100)</p>
          </div>
          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, bottom: 4, left: -16 }}>
                <XAxis axisLine={false} dataKey="label" tick={{ fill: "#64748B", fontSize: 10 }} tickLine={false} tickMargin={12} />
                <YAxis axisLine={false} tick={{ fill: "#94A3B8", fontSize: 10 }} tickLine={false} width={38} />
                <Tooltip
                  formatter={(value, name) => [value, name === "baseline" ? "Situation actuelle" : "Scénario"]}
                  formatter={(value, name) => [`${value} %`, name === "baseline" ? "Situation actuelle" : "Scénario"]}
                  contentStyle={{ borderRadius: 12, borderColor: "#E2E8F0", fontSize: 11 }}
                />
                <Bar dataKey="baseline" fill="#CBD5E1" maxBarSize={48} name="Situation actuelle" radius={[6, 6, 0, 0]} />
                <Bar dataKey="scenario" fill="#FDE047" maxBarSize={48} name="Scénario" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap items-center gap-5 border-t border-slate-100 pt-3 text-[10px] text-slate-500">
            <span className="flex items-center gap-2"><span className="size-2 rounded-sm bg-slate-300" />Situation actuelle</span>
            <span className="flex items-center gap-2"><span className="size-2 rounded-sm bg-[#FDE047]" />Scénario simulé</span>
          </div>
        </article>
      </section>
    </main>
  )
}
