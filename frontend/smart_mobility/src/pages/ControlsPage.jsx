import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  CarFront,
  CheckCircle2,
  Search,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import ModuleMetricCard from "../components/ModuleMetricCard"
import { API_URL } from "../config/api"

const chartColors = ["#334155", "#FDE047 "]
const metricIcons = { CarFront, AlertTriangle, CheckCircle2 }

function AlertChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-lg">
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-bold text-[#334155]">
        {payload[0].value} véhicule{payload[0].value !== 1 ? "s" : ""}
      </p>
    </div>
  )
}

export default function ControlsPage({ searchTerm = "" }) {
  const [vehicles, setVehicles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState("")
  const [localSearch, setLocalSearch] = useState("")

  useEffect(() => {
    let cancelled = false
    fetch(`${API_URL}/api/vehicules/`, { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.headers.get("content-type")?.includes("application/json")) {
          throw new Error(`Réponse inattendue de l’API véhicules (HTTP ${response.status}).`)
        }
        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status} lors du chargement des véhicules.`)
        }
        return response.json()
      })
      .then((data) => {
        if (!Array.isArray(data.vehicules)) {
          throw new Error("La réponse de l’API ne contient pas la liste des véhicules.")
        }
        if (!cancelled) setVehicles(data.vehicules)
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(error instanceof Error ? error.message : "Impossible de charger les alertes.")
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const expiredVehicles = vehicles.filter((vehicle) => vehicle.statusKey === "expired")
  const compliantCount = vehicles.filter((vehicle) => vehicle.statusKey === "in-rule").length
  const complianceRate = vehicles.length
    ? Math.round((compliantCount / vehicles.length) * 100)
    : 0
  const chartData = [
    { name: "En règle", total: compliantCount },
    { name: "Expiré / non conforme", total: expiredVehicles.length },
  ]

  const filteredAlerts = useMemo(() => {
    const query = `${searchTerm} ${localSearch}`.trim().toLocaleLowerCase("fr")
    return expiredVehicles.filter((vehicle) =>
      [
        vehicle.municipalNumber,
        vehicle.plate,
        vehicle.type_label,
        vehicle.owner,
        vehicle.ownerCin,
        vehicle.sector,
        vehicle.status,
      ]
        .join(" ")
        .toLocaleLowerCase("fr")
        .includes(query)
    )
  }, [expiredVehicles, localSearch, searchTerm])

  const metrics = [
    {
      label: "Véhicules contrôlés",
      value: isLoading || errorMessage ? "—" : vehicles.length,
      note: errorMessage ? "données indisponibles" : "dossiers dans le registre",
      icon: "CarFront",
      tone: "slate",
    },
    {
      label: "Expirés / non conformes",
      value: isLoading || errorMessage ? "—" : expiredVehicles.length,
      note: errorMessage ? "données indisponibles" : "à vérifier ou régulariser",
      icon: "AlertTriangle",
      tone: "red",
    },
    {
      label: "Taux en règle",
      value: isLoading || errorMessage ? "—" : `${complianceRate} %`,
      note: errorMessage
        ? "données indisponibles"
        : `${compliantCount} véhicule${compliantCount !== 1 ? "s" : ""} conforme${compliantCount !== 1 ? "s" : ""}`,
      icon: "CheckCircle2",
      tone: "green",
    },
  ]

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
          Conformité du parc
        </p>
        <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#334155]">
          Contrôles et alertes
        </h2>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-500">
          Suivi des véhicules expirés ou signalés non conformes dans le registre.
        </p>
      </div>

      <section aria-label="Indicateurs de contrôle" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <ModuleMetricCard Icon={metricIcons[metric.icon]} key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6 xl:col-span-2">
          <div>
            <h2 className="text-sm font-bold text-[#334155]">État de conformité</h2>
            <p className="mt-1 text-[11px] text-slate-400">Répartition selon le statut du registre</p>
          </div>
          <div className="mt-5 h-[260px] w-full">
            {isLoading ? (
              <p className="flex h-full items-center justify-center text-xs text-slate-400">
                Chargement du graphique...
              </p>
            ) : errorMessage ? (
              <p className="flex h-full items-center justify-center text-center text-xs text-rose-600">
                Graphique indisponible : {errorMessage}
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 4, left: -20 }}>
                  <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 5" vertical={false} />
                  <XAxis
                    axisLine={false}
                    dataKey="name"
                    tick={{ fill: "#64748B", fontSize: 10 }}
                    tickLine={false}
                    tickMargin={10}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tick={{ fill: "#94A3B8", fontSize: 10 }}
                    tickLine={false}
                    width={36}
                  />
                  <Tooltip content={<AlertChartTooltip />} cursor={{ fill: "#F8FAFC" }} />
                  <Bar dataKey="total" radius={[7, 7, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell fill={chartColors[index]} key={entry.name} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6 xl:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[#334155]">Véhicules à contrôler</h2>
              <p className="mt-1 text-[11px] text-slate-400">
                {isLoading ? "Chargement..." : `${filteredAlerts.length} alerte${filteredAlerts.length !== 1 ? "s" : ""}`}
              </p>
            </div>
            <label className="relative min-w-[190px] flex-1 sm:flex-none">
              <span className="sr-only">Rechercher une alerte</span>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[11px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-400"
                onChange={(event) => setLocalSearch(event.target.value)}
                placeholder="Rechercher..."
                value={localSearch}
              />
            </label>
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {isLoading ? (
              <p className="py-10 text-center text-xs text-slate-400">Chargement des alertes...</p>
            ) : errorMessage ? (
              <p className="py-10 text-center text-xs text-rose-600">{errorMessage}</p>
            ) : filteredAlerts.length ? (
              filteredAlerts.map((vehicle) => (
                <article className="flex flex-wrap items-center gap-3 py-3.5" key={vehicle.id}>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                    <AlertTriangle size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#334155]">
                      {vehicle.municipalNumber}
                      {vehicle.plate && vehicle.plate !== "—" ? ` · ${vehicle.plate}` : ""}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {vehicle.type_label} · {vehicle.owner} · {vehicle.sector}
                    </p>
                  </div>
                  <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[9px] font-semibold text-rose-600">
                    Expiré / non conforme
                  </span>
                </article>
              ))
            ) : (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto text-emerald-500" size={22} />
                <p className="mt-2 text-xs font-semibold text-slate-600">
                  {expiredVehicles.length ? "Aucune alerte ne correspond à la recherche." : "Aucune alerte de conformité."}
                </p>
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  )
}
