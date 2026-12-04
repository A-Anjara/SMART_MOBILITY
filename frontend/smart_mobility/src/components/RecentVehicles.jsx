import { useMemo, useState } from "react"
import { ArrowUpRight, CarFront, ChevronDown, Search, X } from "lucide-react"

const statusStyles = {
  "in-rule": "bg-[#E8FBF2] text-emerald-700",
  expired: "bg-[#FEF0EF] text-rose-600",
}

export default function RecentVehicles({ error = "", isLoading = false, onViewAll, searchTerm = "", vehicles = [] }) {
  const [filter, setFilter] = useState("all")
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [localSearch, setLocalSearch] = useState("")

  const filteredVehicles = useMemo(() => {
    const searchTerms = [searchTerm, localSearch]
      .map((term) => term.trim().toLocaleLowerCase("fr"))
      .filter(Boolean)

    return vehicles.filter((vehicle) => {
        const matchesFilter = filter === "all" || vehicle.statusKey === filter
        const searchableText = `${vehicle.plate} ${vehicle.municipalNumber ?? ""} ${vehicle.ownerCin ?? ""} ${vehicle.chassis ?? ""} ${vehicle.type_label} ${vehicle.owner} ${vehicle.district}`.toLocaleLowerCase("fr")
        const matchesSearch = searchTerms.every((term) => searchableText.includes(term))
        return matchesFilter && matchesSearch
      })
  }, [filter, localSearch, searchTerm, vehicles])

  return (
    <>
      <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#334155]">Dernières inscriptions</p>
            <p className="mt-1 text-[11px] text-slate-400">Suivi des véhicules récemment recensés</p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <label className="flex h-9 min-w-[190px] flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-slate-400 transition focus-within:border-slate-300 sm:flex-none">
              <Search size={14} />
              <span className="sr-only">Rechercher par immatriculation, numéro municipal, CIN ou propriétaire</span>
              <input
                className="w-full bg-transparent text-[10px] text-slate-700 outline-none placeholder:text-slate-400 sm:w-44"
                onChange={(event) => setLocalSearch(event.target.value)}
                placeholder="Immatriculation, CIN, nom..."
                value={localSearch}
              />
            </label>
            <label className="relative">
              <span className="sr-only">Filtrer les inscriptions par statut</span>
              <select
                className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-[10px] font-medium text-slate-600 outline-none transition hover:border-slate-300 focus:border-slate-400"
                onChange={(event) => setFilter(event.target.value)}
                value={filter}
              >
                <option value="all">Tous les statuts</option>
                <option value="in-rule">En règle</option>
                <option value="expired">Expiré</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
            </label>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[690px] border-collapse text-left">
            <thead>
              <tr className="border-y border-slate-100">
                {["Immatriculation / N° municipal", "Type de véhicule", "Propriétaire / CIN", "Date d'inscription", "Statut", ""].map((heading) => (
                  <th
                    className="whitespace-nowrap py-3 pr-3 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400"
                    key={heading || "action"}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredVehicles.map((vehicle) => (
                <tr className="group transition hover:bg-[#FFFDF9]" key={vehicle.id}>
                  <td className="whitespace-nowrap py-3.5 pr-3 text-[10px] font-bold tracking-wide text-[#334155]">
                    <p>{vehicle.plate}</p>
                    <p className="mt-1 text-[9px] font-medium text-slate-400">{vehicle.municipalNumber}</p>
                  </td>
                  <td className="whitespace-nowrap py-3.5 pr-3 text-[10px] text-slate-500">{vehicle.type_label}</td>
                  <td className="whitespace-nowrap py-3.5 pr-3">
                    <p className="text-[10px] font-medium text-slate-600">{vehicle.owner}</p>
                    <p className="mt-1 text-[9px] text-slate-400">CIN {vehicle.ownerCin}</p>
                  </td>
                  <td className="whitespace-nowrap py-3.5 pr-3 text-[10px] text-slate-400">{vehicle.registrationDate}</td>
                  <td className="whitespace-nowrap py-3.5 pr-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[9px] font-semibold ${statusStyles[vehicle.statusKey]}`}>
                      <span className="size-1.5 rounded-full bg-current" />
                      {vehicle.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3.5 text-right">
                    <button
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-[#334155]"
                      onClick={() => setSelectedVehicle(vehicle)}
                    >
                      Détails <ArrowUpRight size={12} />
                    </button>
                  </td>
                </tr>
              ))}
              {isLoading && (
                <tr>
                  <td className="py-10 text-center text-xs text-slate-400" colSpan={6}>
                    Chargement des véhicules depuis PostgreSQL...
                  </td>
                </tr>
              )}
              {error && !isLoading && (
                <tr>
                  <td className="py-10 text-center text-xs text-rose-600" colSpan={6}>{error}</td>
                </tr>
              )}
              {!isLoading && !error && filteredVehicles.length === 0 && (
                <tr>
                  <td className="py-10 text-center text-xs text-slate-400" colSpan={6}>
                    {vehicles.length === 0
                      ? "Aucun véhicule n'est enregistré dans la base."
                      : "Aucun véhicule ne correspond à cette recherche."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
          <p className="text-[10px] text-slate-400">
            {isLoading
              ? "Chargement..."
              : `${filteredVehicles.length} inscription${filteredVehicles.length !== 1 ? "s" : ""} affichée${filteredVehicles.length !== 1 ? "s" : ""}`}
          </p>
          <button
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#334155] hover:text-slate-500"
            onClick={onViewAll}
          >
            Voir le parc complet <ArrowUpRight size={13} />
          </button>
        </div>
      </section>

      {selectedVehicle && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedVehicle(null)}
          role="presentation"
        >
          <section
            aria-labelledby="vehicle-detail-title"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#FEF7C3] text-[#334155]">
                  <CarFront size={21} />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Fiche véhicule</p>
                  <h2 className="mt-1 text-base font-bold text-[#334155]" id="vehicle-detail-title">
                    {selectedVehicle.plate}
                  </h2>
                </div>
              </div>
              <button
                aria-label="Fermer les détails"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                onClick={() => setSelectedVehicle(null)}
              >
                <X size={17} />
              </button>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
              {[
                ["Type", selectedVehicle.type_label],
                ["N° municipal", selectedVehicle.municipalNumber],
                ["CIN propriétaire", selectedVehicle.ownerCin],
                ["Châssis", selectedVehicle.chassis],
                ["Statut", selectedVehicle.status],
                ["Propriétaire", selectedVehicle.owner],
                ["Téléphone", selectedVehicle.phone],
                ["Secteur", selectedVehicle.district],
                ["Inscription", selectedVehicle.registrationDate],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[10px] font-medium text-slate-400">{label}</dt>
                  <dd className="mt-1.5 text-xs font-semibold text-slate-700">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 rounded-xl bg-slate-50 px-3 py-2.5 text-[10px] leading-relaxed text-slate-500">
              Dossier du véhicule chargé depuis la base de données.
            </p>
          </section>
        </div>
      )}
    </>
  )
}
