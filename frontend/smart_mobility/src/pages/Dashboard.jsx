import { useEffect, useState } from "react"
import {
  CarFront,
  ScanLine,
  TriangleAlert,
} from "lucide-react"
import AlertPanel from "../components/AlertPanel"
import RecentVehicles from "../components/RecentVehicles"
import RegistrationChart from "../components/RegistrationChart"
import StatCard from "../components/StatCard"
import VehicleDistribution from "../components/VehicleDistribution"
import { API_URL } from "../config/api"
import { calculerEvolutionMensuelle } from "../utils/dashboard"

export default function Dashboard({ onNavigate, searchTerm }) {
  const [apiData, setApiData] = useState({
    total_vehicules: 0,
    total_vehicules_expires: 0,
    vehicules: [],
  })
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true)
  const [vehiclesError, setVehiclesError] = useState("")

  useEffect(() => {
    let cancelled = false
    fetch(`${API_URL}/api/vehicules/`)
      .then((response) => {
        if (!response.headers.get("content-type")?.includes("application/json")) {
          throw new Error(`Réponse inattendue de l'API véhicules (HTTP ${response.status}).`)
        }
        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status} lors du chargement des véhicules`)
        }
        return response.json()
      })
      .then((data) => {
        if (!cancelled) setApiData(data)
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
  }, [])

  const listeBajaj = apiData.vehicules.filter((v) => v.type === "TUK_TUK")
  const listePousses = apiData.vehicules.filter((v) => v.type === "CYCLO_POUSSE")

  const evoTotal = calculerEvolutionMensuelle(apiData.vehicules)
  const evoBajaj = calculerEvolutionMensuelle(listeBajaj)
  const evoPousses = calculerEvolutionMensuelle(listePousses)

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Commune urbaine de Toamasina
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Indicateurs et activité du réseau de transport urbain
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-medium text-slate-500">
          <span className={`size-1.5 rounded-full ${vehiclesError ? "bg-rose-500" : isLoadingVehicles ? "bg-amber-400" : "bg-[#2DD48F]"}`} />
          {vehiclesError ? "Base de données indisponible" : isLoadingVehicles ? "Chargement du registre..." : "Registre véhicules PostgreSQL"}
        </div>
      </div>

      {/* Implémentation directe des 4 StatCards sans passer par dashboardData.js */}
      <section aria-label="Statistiques clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          Icon={CarFront}
          stat={{
            title: "Véhicules recensés",
            value: apiData.total_vehicules,
            ...evoTotal,
            color: "#334155",
            tint: "#F1F5F9",
          }}
        />

        <StatCard
          Icon={CarFront}
          stat={{
            title: "Bajaj / Tuk-tuks",
            value: listeBajaj.length,
            ...evoBajaj,
            color: "#334155",
            tint: "#FEF9C3",
          }}
        />

        <StatCard
          Icon={ScanLine}
          stat={{
            title: "Cyclo-pousses",
            value: listePousses.length,
            ...evoPousses,
            color: "#60A5FA",
            tint: "#EFF6FF",
          }}
        />

        <StatCard
          Icon={TriangleAlert}
          stat={{
            title: "Véhicules expirés",
            value: apiData.total_vehicules_expires ?? 0,
            change: "0 %",
            comparison: "vs. mois dernier",
            trend: "positive",
            color: "#F87171",
            tint: "#FEF0EF",
          }}
        />
      </section>

      <section aria-label="Analyses du parc" className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RegistrationChart vehicules={apiData.vehicules} />
        </div>
        <VehicleDistribution vehicules={apiData.vehicules} />
      </section>

      <section aria-label="Alertes et inscriptions" className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <AlertPanel onViewAll={() => onNavigate("controls")} />
        </div>
        <div className="min-w-0 xl:col-span-8">
          <RecentVehicles
            error={vehiclesError}
            isLoading={isLoadingVehicles}
            onViewAll={() => onNavigate("vehicles")}
            searchTerm={searchTerm}
            vehicles={apiData.vehicules}
          />
        </div>
      </section>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 py-4 text-[10px] text-slate-400">
        <span>SMART MOBILITY 501 · Commune urbaine de Toamasina</span>
        <span>Version de démonstration · Données fictives</span>
      </footer>
    </div>
  )
}
