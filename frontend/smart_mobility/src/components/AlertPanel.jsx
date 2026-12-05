import { useState } from "react"
import {
  ClipboardCheck,
  FileClock,
  MapPin,
  ShieldAlert,
  X,
} from "lucide-react"

const alertIcons = { FileClock, ClipboardCheck, ShieldAlert, MapPin }
const toneStyles = {
  warning: { icon: "bg-amber-50 text-amber-600", badge: "bg-amber-50 text-amber-700" },
  info: { icon: "bg-blue-50 text-blue-600", badge: "bg-blue-50 text-blue-700" },
  danger: { icon: "bg-rose-50 text-rose-500", badge: "bg-rose-50 text-rose-600" },
}

export default function AlertPanel({ vehicles = [], isLoading = false, onViewAll }) {
  const [dismissedIds, setDismissedIds] = useState([])

  const generatedAlerts = vehicles
    .filter((v) => v.estBloque || v.statusKey === "expired")
    .map((v) => {
      const hasMissingLocation = !v.arrondissement || v.arrondissement === "—"
      const errorsCount = v.conformityErrors?.length || 0
      const mainError = v.conformityErrors?.[0] || "Dossier expiré ou non conforme"
      const extraSuffix = errorsCount > 1 ? ` (+${errorsCount - 1} autre${errorsCount > 2 ? "s" : ""})` : ""

      return {
        id: v.id,
        icon: hasMissingLocation ? "MapPin" : "ShieldAlert",
        tone: "danger",
        category: v.type === "TUK_TUK" ? "BAJAJ" : "CYCLO",
        title: `${v.municipalNumber} · ${v.owner}`,
        description: `${mainError}${extraSuffix}`,
        time:
          v.arrondissement && v.arrondissement !== "—"
            ? `${v.arrondissement}${v.fokontany && v.fokontany !== "—" ? ` — ${v.fokontany}` : ""}`
            : `Inscrit le ${v.registrationDate}`,
      }
    })

  const visibleAlerts = generatedAlerts
    .filter((alert) => !dismissedIds.includes(alert.id))
    .slice(0, 5)

  function dismissAlert(id) {
    setDismissedIds((current) => [...current, id])
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[#334155]">Alertes administratives</p>
          <p className="mt-1 text-[11px] text-slate-400">Éléments nécessitant votre attention</p>
        </div>
        {!isLoading && generatedAlerts.length - dismissedIds.length > 0 && (
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-500">
            {generatedAlerts.length - dismissedIds.length} actives
          </span>
        )}
      </div>

      <div className="mt-4 divide-y divide-slate-100">
        {isLoading ? (
          <div className="py-8 text-center">
            <p className="text-xs text-slate-400">Analyse des dossiers en cours…</p>
          </div>
        ) : visibleAlerts.length ? (
          visibleAlerts.map((alert) => {
            const Icon = alertIcons[alert.icon]
            const styles = toneStyles[alert.tone]
            return (
              <article className="group flex gap-3 py-3.5 first:pt-1 last:pb-1" key={alert.id}>
                <div className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}>
                  <Icon size={17} strokeWidth={1.9} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-[11px] font-semibold text-slate-700">{alert.title}</h3>
                    <span className={`rounded px-1.5 py-0.5 text-[8px] font-bold tracking-wide ${styles.badge}`}>
                      {alert.category}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{alert.description}</p>
                  <p className="mt-1.5 text-[9px] text-slate-300">{alert.time}</p>
                </div>
                <button
                  aria-label={`Masquer l'alerte : ${alert.title}`}
                  className="self-start rounded-md p-1 text-slate-300 opacity-100 transition hover:bg-slate-100 hover:text-slate-600 sm:opacity-0 sm:group-hover:opacity-100"
                  onClick={() => dismissAlert(alert.id)}
                  type="button"
                >
                  <X size={14} />
                </button>
              </article>
            )
          })
        ) : (
          <div className="py-8 text-center">
            <p className="text-sm font-semibold text-slate-600">Tout est à jour</p>
            <p className="mt-1 text-xs text-slate-400">Aucune alerte à afficher.</p>
          </div>
        )}
      </div>

      <button
        className="mt-3 w-full rounded-lg border border-slate-200 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
        onClick={onViewAll}
        type="button"
      >
        Voir toutes les alertes
      </button>
    </section>
  )
}
