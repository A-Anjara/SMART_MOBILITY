import { useState } from "react";
import {
  Bell,
  Check,
  Globe2,
  LockKeyhole,
  Mail,
  MapPin,
  Settings2,
} from "lucide-react";

const MOTION_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200;12..96,300&display=swap");
.sm-titre { font-family: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif; font-variation-settings: "opsz" 96; }
.sm-grille {
  background-image: radial-gradient(rgba(11,43,51,0.14) 1px, transparent 1.2px);
  background-size: 28px 28px;
  -webkit-mask-image: radial-gradient(ellipse 80% 55% at 50% 25%, #000 5%, transparent 75%);
  mask-image: radial-gradient(ellipse 80% 55% at 50% 25%, #000 5%, transparent 75%);
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes sm-rise { from { opacity: 0; transform: translateY(14px); } }
  .sm-rise { animation: sm-rise 600ms cubic-bezier(0.22, 1, 0.36, 1) backwards; }
}
`;

const initialPreferences = {
  notifications: true,
  urgentAlerts: true,
  weeklySummary: false,
};
const preferencesStorageKey = "smart-mobility-demo-preferences";

function getSavedPreferences() {
  const saved = window.localStorage.getItem(preferencesStorageKey);
  if (!saved) return initialPreferences;

  const parsed = JSON.parse(saved);
  return Object.fromEntries(
    Object.keys(initialPreferences).map((key) => [
      key,
      typeof parsed[key] === "boolean" ? parsed[key] : initialPreferences[key],
    ]),
  );
}

function PreferenceToggle({ checked, description, label, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-xs font-semibold text-slate-700">{label}</p>
        <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
          {description}
        </p>
      </div>
      <button
        aria-checked={checked}
        aria-label={label}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${checked ? "bg-teal-700" : "bg-slate-300"}`}
        onClick={() => onChange(!checked)}
        role="switch"
        type="button"
      >
        <span
          className={`absolute top-1 size-4 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${checked ? "left-6" : "left-1"}`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [preferences, setPreferences] = useState(getSavedPreferences);
  const [saved, setSaved] = useState(false);

  function updatePreference(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  return (
    <div className="relative isolate min-h-full overflow-hidden bg-transparent font-sans text-slate-800 antialiased">
      <style>{MOTION_CSS}</style>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0" />
      </div>
      <main className="sm-rise mx-auto max-w-[1200px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
        <div className="mb-6">
          <p className="sm-titre text-balance text-[clamp(2rem,5vw,3.25rem)] font-extralight leading-[1.05] tracking-[-0.035em] text-[#0B2B33]">
            Configuration
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Préférences de l'espace de démonstration et informations de la
            commune.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
          <section className="rounded-3xl border border-white/80 bg-white/70 backdrop-blur-md shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_14px_32px_-18px_rgba(11,43,51,0.35)] p-5 sm:p-6 xl:col-span-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
                <Bell size={19} />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#0B2B33]">
                  Notifications
                </h2>
                <p className="mt-1 text-[10px] text-slate-400">
                  Choisissez les informations à afficher dans cet espace.
                </p>
              </div>
            </div>
            <div className="mt-4 divide-y divide-[#0B2B33]/10">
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
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#0B2B33]/10 pt-4">
              <p className="text-[10px] text-slate-400">
                Préférences enregistrées localement sur cet appareil.
              </p>
              <div className="flex items-center gap-3">
                {saved && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                    <Check size={13} />
                    Enregistré
                  </span>
                )}
                <button
                  className="rounded-full bg-[#0B2B33] px-5 py-2.5 text-[10px] font-semibold text-white shadow-lg shadow-teal-900/20 transition hover:bg-teal-700 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  onClick={() => {
                    window.localStorage.setItem(
                      preferencesStorageKey,
                      JSON.stringify(preferences),
                    );
                    setSaved(true);
                  }}
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-white/80 bg-white/70 backdrop-blur-md shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_14px_32px_-18px_rgba(11,43,51,0.35)] p-5 sm:p-6 xl:col-span-2">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#DDF1F5] text-[#0E7490]">
                <Settings2 size={19} />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#0B2B33]">
                  Informations générales
                </h2>
                <p className="mt-1 text-[10px] text-slate-400">
                  Paramètres indicatifs de l'espace.
                </p>
              </div>
            </div>
            <dl className="mt-5 divide-y divide-[#0B2B33]/10">
              {[
                {
                  label: "Organisation",
                  value: "Commune urbaine de Toamasina",
                  icon: MapPin,
                },
                { label: "Langue", value: "Français", icon: Globe2 },
                {
                  label: "Contact administratif",
                  value: "Service mobilité urbaine",
                  icon: Mail,
                },
                { label: "Accès", value: "Administrateur", icon: LockKeyhole },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    className="flex items-center gap-3 py-3.5"
                    key={item.label}
                  >
                    <Icon className="shrink-0 text-slate-400" size={16} />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10px] text-slate-400">
                        {item.label}
                      </dt>
                      <dd className="mt-1 truncate text-xs font-semibold text-slate-700">
                        {item.value}
                      </dd>
                    </div>
                  </div>
                );
              })}
            </dl>
            <p className="mt-3 rounded-xl bg-[#E7F2F2]/60 p-3 text-[10px] leading-relaxed text-slate-500">
              Ces réglages ne sont pas reliés à un serveur. Ils servent à
              illustrer l'interface d'administration.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
