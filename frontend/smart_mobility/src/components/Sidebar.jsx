import {
  ArrowLeft,
  CarFront,
  Globe,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  ScanLine,
  ShieldCheck,
  X,
} from "lucide-react";
import logo from "../assets/937182694_1712935276867460_9054895191263857014_n.png";

const navItems = [
  { id: "dashboard", label: "Tableau de bord", Icon: LayoutDashboard },
  { id: "vehicles", label: "Véhicules", Icon: CarFront },
  { id: "controls", label: "Contrôles", Icon: ScanLine },
];

export default function Sidebar({
  activeSection,
  collapsed,
  mobileOpen,
  onCollapse,
  onCloseMobile,
  onNavigate,
}) {
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Fermer le menu"
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] md:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-slate-200/80 bg-white transition-all duration-200 md:z-30 ${
          collapsed ? "md:w-[84px]" : "md:w-[272px]"
        } ${mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="flex h-[78px] shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Retourner à la page d’accueil"
              title="Retour à l’accueil"
              onClick={() => onNavigate("accueil")}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <ArrowLeft size={18} />
            </button>
            <img
              src={logo}
              alt="Logo Smart Mobility"
              className={`h-30 w-auto object-contain ${collapsed ? "md:hidden" : ""}`}
            />
          </div>
          <button
            aria-label="Fermer le menu"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 md:hidden"
            onClick={onCloseMobile}
          >
            <X size={19} />
          </button>
        </div>

        <nav
          aria-label="Navigation principale"
          className="flex-1 overflow-y-auto px-3 py-5"
        >
          <div className="mb-6">
            <p
              className={`mb-2 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-400 ${
                collapsed ? "md:hidden" : ""
              }`}
            >
              GESTION
            </p>
            <div className="space-y-1">
              {navItems.map(({ id, label, Icon }) => {
                const active = activeSection === id;
                return (
                  <button
                    aria-current={active ? "page" : undefined}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-[11px] text-left text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-[#FEF7C3] text-[#334155]"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    }`}
                    key={id}
                    onClick={() => onNavigate(id)}
                    title={collapsed ? label : undefined}
                  >
                    <Icon
                      className={`shrink-0 ${active ? "text-[#334155]" : "text-slate-400 group-hover:text-slate-600"}`}
                      size={18}
                      strokeWidth={active ? 2.2 : 1.8}
                    />
                    <span className={collapsed ? "md:hidden" : ""}>
                      {label}
                    </span>
                    {active && (
                      <span className="ml-auto size-1.5 rounded-full bg-[#334155]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="shrink-0 border-t border-slate-100 p-3">
          <button
            className="mb-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#FFFDF9] px-3 py-2.5 text-xs font-semibold text-[#334155] transition hover:bg-[#FEF7C3]"
            onClick={() => onNavigate("accueil")}
            title={collapsed ? "Carte 3D Toamasina" : undefined}
          >
            <Globe size={16} className="shrink-0" />
            <span className={collapsed ? "md:hidden" : ""}>
              Carte 3D (Accueil)
            </span>
          </button>

          <div
            className={`mb-3 flex items-center gap-3 rounded-xl bg-[#FFFDF9] p-3 ${collapsed ? "md:hidden" : ""}`}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <ShieldCheck size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-700">Espace CUT</p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                Commune de Toamasina
              </p>
            </div>
          </div>
          <button
            aria-label={collapsed ? "Développer le menu" : "Réduire le menu"}
            className="hidden w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-50 hover:text-slate-700 md:flex"
            onClick={onCollapse}
          >
            {collapsed ? (
              <Menu size={17} />
            ) : (
              <>
                <PanelLeftClose size={16} />
                <span>Réduire le menu</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
