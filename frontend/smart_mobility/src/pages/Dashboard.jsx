import { useEffect, useState } from "react";
import { Bike, Bus, CarFront, Sparkles, TriangleAlert } from "lucide-react";
import { evaluerSaturationParc } from "../utils/saturation";
import AlertPanel from "../components/AlertPanel";
import RecentVehicles from "../components/RecentVehicles";
import RegistrationChart from "../components/RegistrationChart";
import StatCard from "../components/StatCard";
import VehicleDistribution from "../components/VehicleDistribution";
import { API_URL } from "../config/api";
import { calculerEvolutionMensuelle,ajouterProjectionFuture } from "../utils/dashboard";

/* Palette « océan Indien », alignée sur la page d'accueil :
   encre marine, teal (lagune), ambre (signalisation), rose pour les alertes. */
const COULEURS = {
  total: { color: "#0B2B33", tint: "#E6F1F1" },
  bajaj: { color: "#B45309", tint: "#FEF3C7" },
  pousses: { color: "#0E7490", tint: "#DDF1F5" },
  expires: { color: "#BE123C", tint: "#FFE9ED" },
};

/* Surface « verre » appliquée à la racine de chaque bloc enfant (cartes, graphiques, tableaux),
   identique à celle de la page d'accueil : même rayon, bordure et ombre partout. */
const VERRE_ENFANTS =
  "[&>*]:rounded-3xl [&>*]:border [&>*]:border-white/80 [&>*]:bg-white/70 [&>*]:backdrop-blur-md " +
  "[&>*]:shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_14px_32px_-18px_rgba(11,43,51,0.35)]";

/* Même surface, pour les blocs enfants placés dans une colonne (div > composant) */
const VERRE_PETITS_ENFANTS =
  "[&>*>*]:rounded-3xl [&>*>*]:border [&>*>*]:border-white/80 [&>*>*]:bg-white/70 [&>*>*]:backdrop-blur-md " +
  "[&>*>*]:shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_14px_32px_-18px_rgba(11,43,51,0.35)]";

const MOTION_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200;12..96,300&display=swap");

.sm-titre {
  font-family: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif;
  font-variation-settings: "opsz" 96;
}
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

export default function Dashboard({ onNavigate, searchTerm }) {
  const [apiData, setApiData] = useState({
    total_vehicules: 0,
    total_vehicules_expires: 0,
    vehicules: [],
  });
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);
  const [vehiclesError, setVehiclesError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/vehicules/`)
      .then((response) => {
        if (
          !response.headers.get("content-type")?.includes("application/json")
        ) {
          throw new Error(
            `Réponse inattendue de l'API véhicules (HTTP ${response.status}).`,
          );
        }
        if (!response.ok) {
          throw new Error(
            `Erreur HTTP ${response.status} lors du chargement des véhicules`,
          );
        }
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setApiData(data);
      })
      .catch((error) => {
        if (!cancelled) {
          setVehiclesError(
            error instanceof Error
              ? error.message
              : "Impossible de charger les véhicules.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingVehicles(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const listeBajaj = apiData.vehicules.filter((v) => v.type === "TUK_TUK");
  const listePousses = apiData.vehicules.filter(
    (v) => v.type === "CYCLO_POUSSE",
  );

  
  const evoTotal = calculerEvolutionMensuelle(apiData.vehicules);
  const evoBajaj = calculerEvolutionMensuelle(listeBajaj);
  const evoPousses = calculerEvolutionMensuelle(listePousses);
  const analyseSaturation = evaluerSaturationParc(apiData.total_vehicules);


  const statut = vehiclesError
    ? {
        texte: "Base de données indisponible",
        pastille: "bg-rose-600 ring-4 ring-rose-600/15",
        fond: "border-rose-200 bg-rose-50/90 text-rose-900",
      }
    : isLoadingVehicles
      ? {
          texte: "Chargement du registre…",
          pastille:
            "bg-amber-500 ring-4 ring-amber-500/20 motion-safe:animate-pulse",
          fond: "border-amber-200 bg-amber-50/90 text-amber-900",
        }
      : {
          texte: "Registre véhicules PostgreSQL",
          pastille: "bg-emerald-500 ring-4 ring-emerald-500/15",
          fond: "border-white/80 bg-white/65 text-[#0B2B33]",
        };

  return (
    <div className="relative isolate min-h-full overflow-hidden bg-transparent font-sans text-slate-800 antialiased">
      <style>{MOTION_CSS}</style>

      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-10 lg:px-12">
        {/* En-tête : le titre porte la hiérarchie, le statut du registre reste discret mais lisible */}
        <div className="sm-rise mb-9 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-[#0B2B33]/10 pb-7">
          <div className="min-w-0">
            <h2 className="sm-titre text-balance text-[clamp(2rem,5vw,3.5rem)] font-extralight leading-[1.05] tracking-[-0.035em] text-[#0B2B33]">
              Commune urbaine de Toamasina
            </h2>
            <p className="mt-3 max-w-xl text-[0.9375rem] font-medium leading-relaxed text-slate-600">
              Indicateurs et activité du réseau de transport urbain
            </p>
          </div>
          <div
            role="status"
            className={`flex min-h-11 items-center gap-3 rounded-full border py-1.5 pl-4 pr-5 text-[0.8125rem] font-semibold leading-none shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_10px_28px_-14px_rgba(11,43,51,0.35)] backdrop-blur-md transition-colors duration-300 motion-reduce:transition-none ${statut.fond}`}
          >
            <span
              aria-hidden="true"
              className={`size-2.5 shrink-0 rounded-full ${statut.pastille}`}
            />
            {statut.texte}
          </div>
        </div>



                {/* Suggestion statistique IA (Ratio Véhicules / Population & Score Z) */}
        {!isLoadingVehicles && (
          <div
            role="region"
            aria-label="Analyse de saturation du parc"
            className={`sm-rise mb-6 flex flex-col justify-between gap-4 rounded-3xl border p-5 backdrop-blur-md sm:flex-row sm:items-center ${
              analyseSaturation.estSature
                ? "border-[#F87171] bg-[#F87171]/15 text-[#7F1D1D]"
                : analyseSaturation.estVigilance
                  ? "border-amber-300 bg-amber-50/85 text-amber-950"
                  : "border-white/80 bg-white/70 text-[#0B2B33]"
            }`}
          >
            <div className="flex items-start gap-3.5">
              <span
                className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl ${
                  analyseSaturation.estSature
                    ? "bg-[#F87171] text-white"
                    : "bg-[#FDE047] text-[#334155]"
                }`}
              >
                <Sparkles size={19} />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-extrabold">
                    {analyseSaturation.titre}
                  </h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  {analyseSaturation.suggestion}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-4 border-t border-current/10 pt-3 text-xs sm:border-t-0 sm:pt-0">
              <div>
                <p className="text-[10px] uppercase tracking-wider opacity-70">
                  Pop. {analyseSaturation.annee}
                </p>
                <p className="font-extrabold tabular-nums">
                  {analyseSaturation.populationActuelle.toLocaleString("fr-FR")} hab.
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider opacity-70">
                  Seuil
                </p>
                <p className="font-extrabold tabular-nums">
                  {analyseSaturation.seuilVehiculesZ2.toLocaleString("fr-FR")} véh.
                </p>
              </div>
            </div>
          </div>
        )}








        {/* Implémentation directe des 4 StatCards sans passer par dashboardData.js */}
        <section
          aria-label="Statistiques clés"
          className={`sm-rise grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4 ${VERRE_ENFANTS}`}
          style={{ animationDelay: "120ms" }}
        >
          <StatCard
            Icon={Bus}
            stat={{
              title: "Véhicules recensés",
              value: apiData.total_vehicules,
              ...evoTotal,
              ...COULEURS.total,
            }}
          />

          <StatCard
            Icon={CarFront}
            stat={{
              title: "Bajaj / Tuk-tuks",
              value: listeBajaj.length,
              ...evoBajaj,
              ...COULEURS.bajaj,
            }}
          />

          <StatCard
            Icon={Bike}
            stat={{
              title: "Cyclo-pousses",
              value: listePousses.length,
              ...evoPousses,
              ...COULEURS.pousses,
            }}
          />

          <StatCard
            Icon={TriangleAlert}
            stat={{
              title: "Véhicules expirés",
              value: apiData.total_vehicules_expires ?? 0,
              change: "",
              comparison: "",
              trend: "",
              ...COULEURS.expires,
            }}
          />
        </section>

        <section
          aria-label="Analyses du parc"
          className={`sm-rise mt-6 grid grid-cols-1 gap-5 sm:mt-8 sm:gap-6 xl:grid-cols-3 [&>*>*]:h-full ${VERRE_PETITS_ENFANTS}`}
          style={{ animationDelay: "240ms" }}
        >
          <div className="min-w-0 xl:col-span-2">
            <RegistrationChart vehicules={apiData.vehicules} />
          </div>
          <div className="min-w-0">
            <VehicleDistribution vehicules={apiData.vehicules} />
          </div>
        </section>

        <section
          aria-label="Alertes et inscriptions"
          className={`sm-rise mt-6 grid grid-cols-1 items-start gap-5 sm:mt-8 sm:gap-6 xl:grid-cols-12 ${VERRE_PETITS_ENFANTS}`}
          style={{ animationDelay: "360ms" }}
        >
          <div className="min-w-0 xl:col-span-4">
          <AlertPanel
            isLoading={isLoadingVehicles}
            onViewAll={() => onNavigate("controls")}
            vehicles={apiData.vehicules}
          />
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

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[#0B2B33]/10 pt-6 pb-2 text-xs leading-relaxed text-slate-500">
          <span className="flex items-center gap-2.5 font-semibold text-[#0B2B33]/80">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-amber-400"
            />
            Smart Mobility 501, Commune urbaine de Toamasina
          </span>
          <span>Version de démonstration, données fictives</span>
        </footer>
      </div>
    </div>
  );
}
