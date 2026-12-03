import {
  Bell,
  CalendarDays,
  ChevronDown,
  Menu,
  Search,
  ShieldAlert,
  UserRound,
  X,
} from "lucide-react"

export default function Header({
  onMenuClick,
  onNavigateToAlerts,
  onSearchChange,
  notificationsOpen,
  onToggleNotifications,
  searchTerm,
  subtitle,
  title,
}) {
  const today = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full",
    timeZone: "Indian/Antananarivo",
  }).format(new Date())

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-[#FFFDF9]/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[78px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <button
            aria-label="Ouvrir le menu"
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50 md:hidden"
            onClick={onMenuClick}
          >
            <Menu size={19} />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight text-[#334155] sm:text-[22px]">
              {title}
            </h1>
            <p className="mt-1 hidden text-xs text-slate-500 sm:block">{subtitle}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <label className="hidden h-10 w-48 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 text-slate-400 transition focus-within:border-slate-300 focus-within:ring-2 focus-within:ring-slate-100 lg:flex xl:w-60">
            <Search size={16} />
            <input
              aria-label="Rechercher un véhicule par numéro municipal, CIN, plaque ou propriétaire"
              className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Rechercher un véhicule..."
              value={searchTerm}
            />
          </label>

          <div className="hidden items-center gap-2 border-r border-slate-200 pr-4 text-slate-500 xl:flex">
            <CalendarDays size={15} />
            <span className="text-[11px] capitalize">{today}</span>
          </div>

          <div className="relative">
            <button
              aria-expanded={notificationsOpen}
              aria-label="Notifications, 4 alertes"
              className={`relative flex size-10 items-center justify-center rounded-xl border transition ${
                notificationsOpen
                  ? "border-slate-300 bg-slate-50 text-[#334155]"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
              onClick={onToggleNotifications}
            >
              <Bell size={18} />
              <span className="absolute right-[7px] top-[7px] size-2 rounded-full border-2 border-white bg-[#F87171]" />
            </button>
            {notificationsOpen && (
              <div className="absolute right-0 top-12 z-30 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                  <div>
                    <p className="text-sm font-bold text-slate-800">Notifications</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">4 points nécessitent votre attention</p>
                  </div>
                  <button
                    aria-label="Fermer les notifications"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                    onClick={onToggleNotifications}
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="p-2">
                  {[
                    ["Documents bientôt expirés", "12 cartes à renouveler", "text-amber-600 bg-amber-50"],
                    ["Véhicules non conformes", "8 signalements terrain", "text-rose-500 bg-rose-50"],
                    ["Demandes à valider", "185 dossiers en attente", "text-blue-500 bg-blue-50"],
                  ].map(([label, detail, color]) => (
                    <button
                      className="flex w-full items-start gap-3 rounded-xl px-2.5 py-3 text-left hover:bg-slate-50"
                      key={label}
                      onClick={onNavigateToAlerts}
                    >
                      <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${color}`}>
                        <ShieldAlert size={16} />
                      </span>
                      <span>
                        <span className="block text-xs font-semibold text-slate-700">{label}</span>
                        <span className="mt-1 block text-[11px] text-slate-400">{detail}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  className="w-full border-t border-slate-100 py-3 text-xs font-semibold text-[#334155] hover:bg-slate-50"
                  onClick={onNavigateToAlerts}
                >
                  Consulter les alertes
                </button>
              </div>
            )}
          </div>

          <div className="hidden h-9 items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex">
            <div className="flex size-9 items-center justify-center rounded-full bg-[#334155] text-xs font-bold text-white">
              AD
            </div>
            <div className="hidden leading-tight lg:block">
              <p className="text-xs font-semibold text-slate-700">Administrateur</p>
              <p className="mt-1 text-[10px] text-slate-400">Commune de Toamasina</p>
            </div>
            <ChevronDown className="hidden text-slate-400 lg:block" size={14} />
          </div>
          <button
            aria-label="Profil administrateur"
            className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 sm:hidden"
          >
            <UserRound size={17} />
          </button>
        </div>
      </div>
      <div className="px-4 pb-3 sm:hidden">
        <label className="flex h-10 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 text-slate-400">
          <Search size={16} />
          <input
            aria-label="Rechercher un véhicule par numéro municipal, CIN, plaque ou propriétaire"
            className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Rechercher un véhicule..."
            value={searchTerm}
          />
        </label>
      </div>
    </header>
  )
}
