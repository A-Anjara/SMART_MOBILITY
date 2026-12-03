import {
  CarFront,
  ScanLine,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react"
import AlertPanel from "../components/AlertPanel"
import RecentVehicles from "../components/RecentVehicles"
import RegistrationChart from "../components/RegistrationChart"
import StatCard from "../components/StatCard"
import VehicleDistribution from "../components/VehicleDistribution"
import { stats } from "../data/dashboardData"

const statIcons = { CarFront, ShieldAlert, ScanLine, TriangleAlert }

export default function Dashboard({ onNavigate, searchTerm }) {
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
          <span className="size-1.5 rounded-full bg-[#2DD48F]" />
          Données de démonstration
        </div>
      </div>

      <section aria-label="Statistiques clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard Icon={statIcons[stat.icon]} key={stat.title} stat={stat} />
        ))}
      </section>

      <section aria-label="Analyses du parc" className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RegistrationChart />
        </div>
        <VehicleDistribution />
      </section>

      <section aria-label="Alertes et inscriptions" className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <AlertPanel onViewAll={() => onNavigate("controls")} />
        </div>
        <div className="min-w-0 xl:col-span-8">
          <RecentVehicles onViewAll={() => onNavigate("vehicles")} searchTerm={searchTerm} />
        </div>
      </section>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 py-4 text-[10px] text-slate-400">
        <span>SMART MOBILITY 501 · Commune urbaine de Toamasina</span>
        <span>Version de démonstration · Données fictives</span>
      </footer>
    </div>
  )
}
