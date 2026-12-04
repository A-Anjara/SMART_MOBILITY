import { useState } from "react"
import { Bell, Check, Globe2, LockKeyhole, Mail, MapPin, Settings2 } from "lucide-react"

const initialPreferences = {
  notifications: true,
  urgentAlerts: true,
  weeklySummary: false,
}
const preferencesStorageKey = "smart-mobility-demo-preferences"

function getSavedPreferences() {
  const saved = window.localStorage.getItem(preferencesStorageKey)
  if (!saved) return initialPreferences

  const parsed = JSON.parse(saved)
  return Object.fromEntries(
    Object.keys(initialPreferences).map((key) => [
      key,
      typeof parsed[key] === "boolean" ? parsed[key] : initialPreferences[key],
    ]),
  )
}

function PreferenceToggle({ checked, description, label, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-xs font-semibold text-slate-700">{label}</p>
        <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{description}</p>
      </div>
      <button
        aria-checked={checked}
        aria-label={label}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-[#334155]" : "bg-slate-200"}`}
        onClick={() => onChange(!checked)}
        role="switch"
        type="button"
      >
        <span className={`absolute top-1 size-4 rounded-full bg-white shadow-sm transition-transform ${checked ? "left-6" : "left-1"}`} />
      </button>
    </div>
  )
}

export default function SettingsPage() {
  const [preferences, setPreferences] = useState(getSavedPreferences)
  const [saved, setSaved] = useState(false)

  function updatePreference(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Configuration</p>
        <p className="mt-1.5 text-xs text-slate-500">Préférences de l'espace de démonstration et informations de la commune.</p>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6 xl:col-span-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#FEF7C3] text-[#334155]">
              <Bell size={19} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#334155]">Notifications</h2>
              <p className="mt-1 text-[10px] text-slate-400">Choisissez les informations à afficher dans cet espace.</p>
            </div>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            <PreferenceToggle
              checked={preferences.notifications}
              description="Afficher les alertes administratives dans le tableau de bord."
              label="Notifications dans le tableau de bord"
              onChange={(value) => updatePreference("notifications", value)}
            />
            <PreferenceToggle
              checked={preferences.urgentAlerts}
              description="Mettre en évidence les anomalies et les documents expirés."
              label="Alertes prioritaires"
              onChange={(value) => updatePreference("urgentAlerts", value)}
            />
            <PreferenceToggle
              checked={preferences.weeklySummary}
              description="Préparer un récapitulatif hebdomadaire de l'activité."
              label="Résumé hebdomadaire"
              onChange={(value) => updatePreference("weeklySummary", value)}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-[10px] text-slate-400">Préférences enregistrées localement sur cet appareil.</p>
            <div className="flex items-center gap-3">
              {saved && <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700"><Check size={13} />Enregistré</span>}
              <button
                className="rounded-lg bg-[#334155] px-4 py-2.5 text-[10px] font-semibold text-white transition hover:bg-slate-700"
                onClick={() => {
                  window.localStorage.setItem(preferencesStorageKey, JSON.stringify(preferences))
                  setSaved(true)
                }}
              >
                Enregistrer
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6 xl:col-span-2">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-[#334155]">
              <Settings2 size={19} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#334155]">Informations générales</h2>
              <p className="mt-1 text-[10px] text-slate-400">Paramètres indicatifs de l'espace.</p>
            </div>
          </div>
          <dl className="mt-5 divide-y divide-slate-100">
            {[
              { label: "Organisation", value: "Commune urbaine de Toamasina", icon: MapPin },
              { label: "Langue", value: "Français", icon: Globe2 },
              { label: "Contact administratif", value: "Service mobilité urbaine", icon: Mail },
              { label: "Accès", value: "Administrateur", icon: LockKeyhole },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div className="flex items-center gap-3 py-3.5" key={item.label}>
                  <Icon className="shrink-0 text-slate-400" size={16} />
                  <div className="min-w-0 flex-1">
                    <dt className="text-[10px] text-slate-400">{item.label}</dt>
                    <dd className="mt-1 truncate text-xs font-semibold text-slate-700">{item.value}</dd>
                  </div>
                </div>
              )
            })}
          </dl>
          <p className="mt-3 rounded-xl bg-[#FFFDF9] p-3 text-[10px] leading-relaxed text-slate-500">
            Ces réglages ne sont pas reliés à un serveur. Ils servent à illustrer l'interface d'administration.
          </p>
        </section>
      </div>
    </main>
  )
}
