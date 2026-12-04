import { useEffect, useMemo, useState } from "react"
import {
  AlertCircle,
  ArrowDownToLine,
  BadgeCheck,
  CarFront,
  CheckCircle2,
  ChevronDown,
  Eye,
  Pencil,
  Plus,
  TriangleAlert,
  X,
} from "lucide-react"
import ModuleMetricCard from "../components/ModuleMetricCard"
import { API_URL } from "../config/api"

const statusStyles = {
  "in-rule": "bg-[#E8FBF2] text-emerald-700",
  expired: "bg-[#FEF0EF] text-rose-600",
}

const vehicleColumns = [
  { key: "plate", label: "Immatriculation / N° CUT" },
  { key: "type", label: "Catégorie" },
  { key: "owner", label: "Propriétaire" },
  { key: "sector", label: "Localité" },
  { key: "registrationDate", label: "Inscription" },
  { key: "status", label: "Statut" },
]

export default function EntityManagementPage({
  editedVehicles = {},
  onEditVehicle,
  onNavigate,
  searchTerm = "",
}) {
  const [rows, setRows] = useState([])
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true)
  const [vehiclesError, setVehiclesError] = useState("")
  const [localSearch, setLocalSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // États pour la modale de détail dynamique
  const [selectedDetail, setSelectedDetail] = useState(null)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [detailError, setDetailError] = useState("")

  useEffect(() => {
    let cancelled = false
    fetch(`${API_URL}/api/vehicules/`, { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Erreur HTTP ${response.status} lors du chargement des véhicules.`)
        return response.json()
      })
      .then((data) => {
        if (!cancelled && Array.isArray(data.vehicules)) {
          setRows(
            data.vehicules.map((vehicle) => ({
              ...vehicle,
              typeCode: vehicle.type,
              type: vehicle.type_label,
              ...editedVehicles[vehicle.id],
            }))
          )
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
  }, [editedVehicles])

  // Appel API pour charger les détails complets + raisons d'expiration au clic sur "Détails"
  async function handleOpenDetails(row) {
    setSelectedDetail(row)
    setDetailError("")
    setIsLoadingDetail(true)
    try {
      const response = await fetch(`${API_URL}/api/vehicules/${row.id}/`, {
        credentials: "same-origin",
      })
      if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`)
      const detailData = await response.json()
      setSelectedDetail(detailData)
    } catch (error) {
      setDetailError("Impossible de charger les détails complets du dossier.")
    } finally {
      setIsLoadingDetail(false)
    }
  }

  const statuses = [...new Set(rows.map((row) => row.status))]
  const expiredVehicleCount = rows.filter((row) => row.statusKey === "expired").length
  const vehicleTypeCount = new Set(rows.map((row) => row.type)).size

  const metrics = [
    {
      label: "Parc total recensé",
      value: isLoadingVehicles ? "—" : rows.length,
      note: "véhicules enregistrés",
      icon: "CarFront",
      color: "#334155",
      tint: "#F1F5F9",
    },
    {
      label: "Véhicules expirés",
      value: isLoadingVehicles ? "—" : expiredVehicleCount,
      note: "non conformes / à renouveler",
      icon: "TriangleAlert",
      color: "#F87171",
      tint: "#FEF0EF",
    },
    {
      label: "Catégories actives",
      value: isLoadingVehicles ? "—" : String(vehicleTypeCount).padStart(2, "0"),
      note: "Tuk-Tuk & Cyclo-pousse",
      icon: "BadgeCheck",
      color: "#334155",
      tint: "#FEF9C3",
    },
  ]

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

  function exportRows() {
    const headings = vehicleColumns.map((column) => column.label)
    const lines = filteredRows.map((row) =>
      vehicleColumns
        .map((column) => `"${String(row[column.key] ?? "").replaceAll('"', '""')}"`)
        .join(";")
    )
    const blob = new Blob(["\uFEFF", [headings.join(";"), ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "smart-mobility-vehicules.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Commune Urbaine de Toamasina
          </p>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-500">
            Registre officiel des Tuk-Tuks (Bajaj) et Cyclo-pousses autorisés à circuler.
          </p>
        </div>
        <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-medium text-slate-500">
          Données en direct · CUT
        </span>
      </div>

      <section aria-label="Indicateurs" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <ModuleMetricCard Icon={CarFront} metric={metrics[0]} />
        <ModuleMetricCard Icon={TriangleAlert} metric={metrics[1]} />
        <ModuleMetricCard Icon={BadgeCheck} metric={metrics[2]} />
      </section>

      <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#334155]">Registre des véhicules</h2>
            <p className="mt-1 text-[11px] text-slate-400">
              {filteredRows.length} résultat{filteredRows.length !== 1 ? "s" : ""} dans le registre
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <button
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#334155] px-3 text-[10px] font-semibold text-white transition hover:bg-slate-700"
              onClick={() => onNavigate("vehicleRegistration")}
            >
              <Plus size={14} />
              Inscrire un véhicule
            </button>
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
                  return (
                    <option key={status} value={key}>
                      {status}
                    </option>
                  )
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

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-y border-slate-100">
                {vehicleColumns.map((column) => (
                  <th className="whitespace-nowrap py-3 pr-4 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400" key={column.key}>
                    {column.label}
                  </th>
                ))}
                <th className="py-3 text-right text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoadingVehicles && (
                <tr>
                  <td className="py-12 text-center text-xs text-slate-400" colSpan={vehicleColumns.length + 1}>
                    Chargement des véhicules...
                  </td>
                </tr>
              )}
                            {vehiclesError && (
                <tr>
                  <td className="py-12 text-center text-xs text-rose-600" colSpan={vehicleColumns.length + 1}>
                    {vehiclesError}
                  </td>
                </tr>
              )}
              {!isLoadingVehicles && !vehiclesError && filteredRows.map((row) => (
                <tr className="transition hover:bg-[#FFFDF9]" key={row.id}>
                  {vehicleColumns.map((column) => (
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
                        <span>{row[column.key]}</span>
                      )}
                    </td>
                  ))}
                  <td className="whitespace-nowrap py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        aria-label={`Voir les détails de ${row.municipalNumber}`}
                        className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#334155]"
                        onClick={() => handleOpenDetails(row)}
                        title="Voir les détails"
                        type="button"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        aria-label={`Modifier ${row.municipalNumber}`}
                        className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#334155]"
                        onClick={() => onEditVehicle(row)}
                        title="Modifier"
                        type="button"
                      >
                        <Pencil size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoadingVehicles && !vehiclesError && filteredRows.length === 0 && (
                <tr>
                  <td className="py-12 text-center text-xs text-slate-400" colSpan={vehicleColumns.length + 1}>
                    {rows.length === 0
                      ? "Aucun véhicule n'est enregistré dans la base."
                      : "Aucun élément ne correspond aux filtres."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedDetail && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedDetail(null)}
          role="presentation"
        >
          <section
            aria-labelledby="record-detail-title"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {selectedDetail.type}
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold ${statusStyles[selectedDetail.statusKey] ?? "bg-slate-100 text-slate-600"}`}>
                    {selectedDetail.status}
                  </span>
                </div>
                <h2 className="mt-1.5 text-lg font-bold text-[#334155]" id="record-detail-title">
                  {selectedDetail.municipalNumber} {selectedDetail.plate !== "—" ? `· ${selectedDetail.plate}` : ""}
                </h2>
              </div>
              <button
                aria-label="Fermer les détails"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                onClick={() => setSelectedDetail(null)}
              >
                <X size={17} />
              </button>
            </div>

            {isLoadingDetail ? (
              <p className="py-10 text-center text-xs text-slate-400">Chargement du dossier complet...</p>
            ) : detailError ? (
              <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{detailError}</p>
            ) : (
              <>
                {selectedDetail.estBloque && Array.isArray(selectedDetail.conformityErrors) && selectedDetail.conformityErrors.length > 0 && (
                  <div className="mt-4 rounded-xl border border-[#F87171]/40 bg-[#FEF0EF] p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-rose-700">
                      <AlertCircle size={16} />
                      <span>Motifs d'expiration / Non-conformité ({selectedDetail.conformityErrors.length})</span>
                    </div>
                    <ul className="mt-2.5 list-disc space-y-1 pl-5 text-[11px] font-medium text-rose-700">
                      {selectedDetail.conformityErrors.map((err, index) => (
                        <li key={index}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {!selectedDetail.estBloque && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#E8FBF2] p-3 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={16} />
                    <span>Dossier 100 % conforme — Autorisé à circuler</span>
                  </div>
                )}

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-100 bg-[#FFFDF9] p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Propriétaire</p>
                    <p className="mt-1.5 text-xs font-bold text-[#334155]">{selectedDetail.owner}</p>
                    <p className="mt-1 text-[11px] text-slate-500">CIN : {selectedDetail.ownerCin}</p>
                    <p className="text-[11px] text-slate-500">Tél : {selectedDetail.phone}</p>
                    <p className="mt-1 text-[11px] text-slate-500">Localité : {selectedDetail.sector}</p>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-[#FFFDF9] p-3.5">
                    {selectedDetail.driverPhoto && (
                      <img
                        alt={selectedDetail.driver}
                        className="size-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                        src={selectedDetail.driverPhoto}
                      />
                    )}
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Conducteur principal</p>
                      <p className="mt-1.5 text-xs font-bold text-[#334155]">{selectedDetail.driver}</p>
                      <p className="mt-1 text-[11px] text-slate-500">CIN : {selectedDetail.driverCin}</p>
                      <p className="text-[11px] text-slate-500">Capacité : {selectedDetail.certificatCapacite}</p>
                      {selectedDetail.typeKey === "TUK_TUK" && (
                        <p className="text-[11px] text-slate-500">Permis A : {selectedDetail.permisA}</p>
                      )}
                    </div>
                  </div>
                </div>

                {selectedDetail.documents && (
                  <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
                    <div>
                      <dt className="text-[10px] text-slate-400">N° Châssis</dt>
                      <dd className="mt-0.5 text-xs font-semibold text-slate-700">{selectedDetail.chassis}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-slate-400">Date d'inscription</dt>
                      <dd className="mt-0.5 text-xs font-semibold text-slate-700">{selectedDetail.registrationDate}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-slate-400">Prochaine échéance</dt>
                      <dd className="mt-0.5 text-xs font-semibold text-slate-700">{selectedDetail.dateExpirationEstimee}</dd>
                    </div>

                    {selectedDetail.typeKey === "TUK_TUK" ? (
                      <>
                        <div>
                          <dt className="text-[10px] text-slate-400">Licence ({selectedDetail.documents.typeLicence})</dt>
                          <dd className="mt-0.5 text-xs font-semibold text-slate-700">{selectedDetail.documents.expirationLicence}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] text-slate-400">Assurance</dt>
                          <dd className="mt-0.5 text-xs font-semibold text-slate-700">{selectedDetail.documents.expirationAssurance}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] text-slate-400">Visite technique</dt>
                          <dd className="mt-0.5 text-xs font-semibold text-slate-700">{selectedDetail.documents.expirationVisite}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] text-slate-400">Patente</dt>
                          <dd className="mt-0.5 text-xs font-semibold text-slate-700">{selectedDetail.documents.anneePatente}</dd>
                        </div>
                                            </>
                    ) : (
                      <>
                        <div>
                          <dt className="text-[10px] text-slate-400">Vignette communale</dt>
                          <dd className="mt-0.5 text-xs font-semibold text-slate-700">{selectedDetail.documents.anneeVignette}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] text-slate-400">Visite communale</dt>
                          <dd className="mt-0.5 text-xs font-semibold text-slate-700">{selectedDetail.documents.expirationVisiteCommunale}</dd>
                        </div>
                      </>
                    )}
                  </dl>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}

