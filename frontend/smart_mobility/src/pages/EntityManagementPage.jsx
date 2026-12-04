import { useEffect, useMemo, useState } from "react"
import {
  ArrowDownToLine,
  Check,
  ChevronDown,
  Eye,
  Plus,
  X,
} from "lucide-react"
import ModuleMetricCard from "../components/ModuleMetricCard"
import { API_URL } from "../config/api"
import { entityModules } from "../data/moduleData"

import {
  BadgeCheck,
  CarFront,
  CircleCheck,
  Clock3,
  ContactRound,
  FileText,
  FileWarning,
  Files,
  MapPin,
  Route,
  ScanLine,
  ShieldAlert,
  TriangleAlert,
  UsersRound,
} from "lucide-react"

const iconComponents = {
  CarFront,
  ShieldAlert,
  Route,
  Clock3,
  CircleCheck,
  ClipboardList: FileText,
  UsersRound,
  ContactRound,
  TriangleAlert,
  Files,
  FileWarning,
  ScanLine,
  MapPin,
}

const statusStyles = {
  "in-rule": "bg-[#E8FBF2] text-emerald-700",
  compliant: "bg-[#E8FBF2] text-emerald-700",
  validated: "bg-[#E8FBF2] text-emerald-700",
  pending: "bg-[#EFF6FF] text-blue-700",
  review: "bg-[#FEF7C3] text-amber-800",
  "needs-info": "bg-[#FEF7C3] text-amber-800",
  expired: "bg-[#FEF0EF] text-rose-600",
  "non-compliant": "bg-[#FEF0EF] text-rose-600",
  inactive: "bg-slate-100 text-slate-500",
}

export default function EntityManagementPage({ onNavigate, section, searchTerm = "" }) {
  const config = entityModules[section]
  const [rows, setRows] = useState(() => section === "vehicles" ? [] : config.rows)
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(section === "vehicles")
  const [vehiclesError, setVehiclesError] = useState("")
  const [localSearch, setLocalSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedRow, setSelectedRow] = useState(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (section !== "vehicles") return undefined

    let cancelled = false
    fetch(`${API_URL}/api/vehicules/`, { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.headers.get("content-type")?.includes("application/json")) {
          throw new Error(`Réponse inattendue de l'API véhicules (HTTP ${response.status}).`)
        }
        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status} lors du chargement des véhicules.`)
        }
        return response.json()
      })
      .then((data) => {
        if (!Array.isArray(data.vehicules)) {
          throw new Error("La réponse de l'API ne contient pas la liste des véhicules.")
        }
        if (!cancelled) {
          setRows(data.vehicules.map((vehicle) => ({
            ...vehicle,
            type: vehicle.type_label,
          })))
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setVehiclesError(error instanceof Error ? error.message : "Impossible de charger les véhicules.")
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingVehicles(false)
      })

    return () => {
      cancelled = true
    }
  }, [section])

  const statuses = [...new Set(rows.map((row) => row.status))]
  const expiredVehicleCount = rows.filter((row) => row.statusKey === "expired").length
  const vehicleTypeCount = new Set(rows.map((row) => row.type)).size
  const metrics = section === "vehicles"
    ? [
        {
          ...config.metrics[0],
          value: isLoadingVehicles ? "—" : rows.length,
          note: "dans PostgreSQL",
        },
        {
          ...config.metrics[1],
          label: "Véhicules expirés",
          value: isLoadingVehicles ? "—" : expiredVehicleCount,
          note: "selon la conformité",
        },
        {
          ...config.metrics[2],
          value: isLoadingVehicles ? "—" : String(vehicleTypeCount).padStart(2, "0"),
          note: "catégories enregistrées",
        },
      ]
    : config.metrics
  const filteredRows = useMemo(() => {
    const query = `${searchTerm} ${localSearch}`.trim().toLocaleLowerCase("fr")
    return rows.filter((row) => {
      const matchesStatus = statusFilter === "all" || row.statusKey === statusFilter
      const matchesSearch = Object.values(row)
        .join(" ")
        .toLocaleLowerCase("fr")
        .includes(query)
      return matchesStatus && matchesSearch
    })
  }, [localSearch, rows, searchTerm, statusFilter])

  function updateApplication(rowId, status, statusKey) {
    setRows((current) =>
      current.map((row) => (row.id === rowId ? { ...row, status, statusKey } : row)),
    )
    setMessage(`Le dossier a été marqué « ${status} » dans cette démonstration.`)
    window.setTimeout(() => setMessage(""), 3500)
  }

  function exportRows() {
    const headings = config.columns.map((column) => column.label)
    const lines = filteredRows.map((row) =>
      config.columns
        .map((column) => `"${String(row[column.key] ?? "").replaceAll('"', '""')}"`)
        .join(";"),
    )
    const blob = new Blob(["\uFEFF", [headings.join(";"), ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `smart-mobility-${section}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{config.eyebrow}</p>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-500">{config.description}</p>
        </div>
        <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-medium text-slate-500">
          {section === "vehicles" ? "Registre PostgreSQL" : "Extrait de démonstration"}
        </span>
      </div>

      <section aria-label="Indicateurs" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <ModuleMetricCard Icon={iconComponents[metric.icon] ?? BadgeCheck} key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#334155]">Registre</h2>
            <p className="mt-1 text-[11px] text-slate-400">
              {filteredRows.length} résultat{filteredRows.length !== 1 ? "s" : ""} {section === "vehicles" ? "dans le registre" : "dans l'extrait affiché"}
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            {section === "vehicles" && (
              <button
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#334155] px-3 text-[10px] font-semibold text-white transition hover:bg-slate-700"
                onClick={() => onNavigate("vehicleRegistration")}
              >
                <Plus size={14} />
                Inscrire un véhicule
              </button>
            )}
            <label className="relative min-w-[190px] flex-1 sm:flex-none">
              <span className="sr-only">Rechercher dans le registre</span>
              <input
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[11px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-400"
                onChange={(event) => setLocalSearch(event.target.value)}
                placeholder="Filtrer ce registre..."
                value={localSearch}
              />
            </label>
            <label className="relative">
              <span className="sr-only">Filtrer par statut</span>
              <select
                className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-[10px] font-medium text-slate-600 outline-none focus:border-slate-400"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="all">Tous les statuts</option>
                {statuses.map((status) => {
                  const key = rows.find((row) => row.status === status)?.statusKey
                  return <option key={status} value={key}>{status}</option>
                })}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
            </label>
            <button
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50"
              onClick={exportRows}
            >
              <ArrowDownToLine size={14} />
              Exporter
            </button>
          </div>
        </div>

        {message && (
          <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700" role="status">
            {message}
          </p>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-y border-slate-100">
                {config.columns.map((column) => (
                  <th className="whitespace-nowrap py-3 pr-4 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400" key={column.key}>
                    {column.label}
                  </th>
                ))}
                <th className="py-3 text-right text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {section === "vehicles" && isLoadingVehicles && (
                <tr>
                  <td className="py-12 text-center text-xs text-slate-400" colSpan={config.columns.length + 1}>
                    Chargement des véhicules depuis PostgreSQL...
                  </td>
                </tr>
              )}
              {section === "vehicles" && vehiclesError && (
                <tr>
                  <td className="py-12 text-center text-xs text-rose-600" colSpan={config.columns.length + 1}>
                    {vehiclesError}
                  </td>
                </tr>
              )}
              {!isLoadingVehicles && !vehiclesError && filteredRows.map((row) => (
                <tr className="transition hover:bg-[#FFFDF9]" key={row.id}>
                  {config.columns.map((column) => (
                    <td className="whitespace-nowrap py-3.5 pr-4 text-[10px] text-slate-600" key={column.key}>
                      {column.key === "status" ? (
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[9px] font-semibold ${statusStyles[row.statusKey] ?? "bg-slate-100 text-slate-600"}`}>
                          <span className="size-1.5 rounded-full bg-current" />
                          {row.status}
                        </span>
                      ) : column.key === "plate" ? (
                        <span className="font-bold tracking-wide text-[#334155]">
                          <span>{row.plate}</span>
                          <span className="mt-1 block text-[9px] font-medium text-slate-400">{row.municipalNumber}</span>
                        </span>
                      ) : (
                        <span className={column.key === "plate" || column.key === "reference" ? "font-bold tracking-wide text-[#334155]" : ""}>
                          {row[column.key]}
                        </span>
                      )}
                    </td>
                  ))}
                  <td className="whitespace-nowrap py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {section === "applications" && row.statusKey === "pending" && (
                        <>
                          <button
                            aria-label={`Valider ${row.reference}`}
                            className="rounded-md p-1.5 text-emerald-600 transition hover:bg-emerald-50"
                            onClick={() => updateApplication(row.id, "Validée", "validated")}
                            title="Valider"
                          >
                            <Check size={15} />
                          </button>
                          <button
                            aria-label={`Demander des pièces pour ${row.reference}`}
                            className="rounded-md p-1.5 text-amber-600 transition hover:bg-amber-50"
                            onClick={() => updateApplication(row.id, "À compléter", "needs-info")}
                            title="Demander des pièces"
                          >
                            <X size={15} />
                          </button>
                        </>
                      )}
                      <button
                        aria-label={`Voir les détails de ${row[config.columns[0].key]}`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[10px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-[#334155]"
                        onClick={() => setSelectedRow(row)}
                      >
                        <Eye size={13} />
                        Détails
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoadingVehicles && !vehiclesError && filteredRows.length === 0 && (
                <tr>
                  <td className="py-12 text-center text-xs text-slate-400" colSpan={config.columns.length + 1}>
                    {section === "vehicles" && rows.length === 0
                      ? "Aucun véhicule n'est enregistré dans la base."
                      : "Aucun élément ne correspond aux filtres."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 border-t border-slate-100 pt-3 text-[10px] text-slate-400">
          {section === "vehicles"
            ? "Les véhicules et leur statut sont chargés depuis la base de données."
            : "Les actions sont locales à cette démonstration et ne modifient aucune donnée serveur."}
        </p>
      </section>

      {selectedRow && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedRow(null)}
          role="presentation"
        >
          <section
            aria-labelledby="record-detail-title"
            aria-modal="true"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Fiche de consultation</p>
                <h2 className="mt-1.5 text-lg font-bold text-[#334155]" id="record-detail-title">
                  {selectedRow[config.columns[0].key]}
                </h2>
              </div>
              <button
                aria-label="Fermer les détails"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                onClick={() => setSelectedRow(null)}
              >
                <X size={17} />
              </button>
            </div>
            <dl className="mt-6 grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              {config.columns.map((column) => (
                <div key={column.key}>
                  <dt className="text-[10px] font-medium text-slate-400">{column.label}</dt>
                  <dd className="mt-1 text-xs font-semibold text-slate-700">{selectedRow[column.key]}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 rounded-xl bg-slate-50 px-3 py-2.5 text-[10px] leading-relaxed text-slate-500">
              {section === "vehicles"
                ? "Fiche du véhicule enregistrée dans la base de données."
                : "Informations fictives fournies à titre de démonstration."}
            </p>
          </section>
        </div>
      )}
    </main>
  )
}
