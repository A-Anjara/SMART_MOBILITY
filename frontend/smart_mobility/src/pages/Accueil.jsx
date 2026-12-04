import { Component, lazy, Suspense, useState } from "react";
import { ArrowRight, ShieldCheck, ScanLine } from "lucide-react";
import AccueilChatbot from "../components/AccueilChatbot";

/**
 * Page d'accueil – Smart Mobility 501 (Toamasina)
 * La zone « Scène 3D » affiche la maquette 3D interactive des 5
 * arrondissements de Toamasina I (composant ToamasinaMap3D, chargé en lazy).
 *
 * Props (rétrocompatibles) :
 *  - onEnter    : () => void   — ouvre le tableau de bord
 *  - vehicules  : number       — optionnel, défaut 2450
 *  - controles  : number       — optionnel, défaut 342
 */

// Adaptez le chemin selon l'emplacement du fichier
const ToamasinaMap3D = lazy(() => import("./ToamasinaMap3D"));

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800";

const MOTION_CSS = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes sm-rise { from { opacity: 0; transform: translateY(12px); } }
  @keyframes sm-fade { from { opacity: 0; } }
  .sm-rise { animation: sm-rise 520ms cubic-bezier(0.22, 1, 0.36, 1) backwards; }
  .sm-fade { animation: sm-fade 400ms ease-out backwards; }
}
`;

/** Si la carte ne se charge pas (réseau coupé, module absent), on garde une page utile. */
class CarteErreur extends Component {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (!this.state.erreur) return this.props.children;
    return (
      <div
        role="alert"
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center"
      >
        <p className="max-w-sm text-sm font-semibold text-slate-700">
          La carte 3D n’a pas pu se charger. Vous pouvez recharger la page ou ouvrir directement le tableau de
          bord.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={`min-h-11 rounded-full border border-slate-300/80 bg-white px-5 text-sm font-bold hover:bg-slate-800 hover:text-white ${FOCUS}`}
        >
          Recharger la page
        </button>
      </div>
    );
  }
}

export default function Accueil({ onEnter, vehicules = 2450, controles = 342 }) {
  const fmt = (n) => n.toLocaleString("fr-FR");
  const [survol, setSurvol] = useState(null);
  const [choix, setChoix] = useState(null);

  return (
    <main
      id="contenu"
      className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-gradient-to-b from-violet-50 via-indigo-50 to-sky-50 text-slate-800"
    >
      <style>{MOTION_CSS}</style>

      {/* Lueurs d'ambiance (décoratif, statique) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 45% at 50% 55%, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%), radial-gradient(ellipse 45% 40% at 85% 20%, rgba(196,181,253,0.35), rgba(196,181,253,0) 70%), radial-gradient(ellipse 45% 40% at 10% 80%, rgba(125,211,252,0.30), rgba(125,211,252,0) 70%)",
          }}
        />
      </div>

      {/* En-tête */}
      <header className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 md:px-10">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-300"
          >
            <ScanLine size={21} strokeWidth={2.4} />
          </div>
          <p className="text-sm font-extrabold tracking-[0.12em]">SMART MOBILITY</p>
        </div>

        <button
          type="button"
          onClick={onEnter}
          className={`hidden min-h-11 rounded-full border border-slate-300/80 bg-white/70 px-5 text-sm font-bold transition duration-200 ease-out hover:bg-white active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 sm:inline-flex sm:items-center ${FOCUS}`}
        >
          Accès administration
        </button>
      </header>

      {/* Titre géant (derrière la carte) */}
      <h1
        id="titre-accueil"
        className="sm-fade pointer-events-none absolute inset-x-0 top-[11%] z-0 select-none text-center font-light leading-none tracking-tight text-slate-900 text-[clamp(3.25rem,17vw,13rem)]"
        style={{ animationDelay: "100ms" }}
      >
        <span aria-hidden="true">MOBILITÉ</span>
        <span className="sr-only">Smart Mobility Toamasina : la mobilité urbaine de la commune</span>
      </h1>

      {/* Scène 3D — conteneur et id conservés */}
      <section
        aria-labelledby="titre-accueil"
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-2 sm:px-4"
              >
          <div
            id="scene-3d-container"
            role="group"
            aria-label="Maquette 3D interactive des cinq arrondissements de Toamasina I"
          className="sm-rise pointer-events-auto relative h-[460px] w-full max-w-[58rem] sm:h-[540px] md:h-[600px] lg:h-[680px] xl:h-[740px] 2xl:h-[780px]"
            style={{ animationDelay: "250ms" }}
          >
              <CarteErreur>
                <Suspense
                  fallback={
                    <p
                      role="status"
                      className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-slate-600 motion-safe:animate-pulse"
                    >
                      Chargement de la carte 3D…
                    </p>
                  }
                >
              <ToamasinaMap3D transparent onHover={setSurvol} onSelectArr={(a) => setChoix(a?.name ?? null)} />
                <AccueilChatbot />

                </Suspense>
              </CarteErreur>
          </div>

          {/* Survol : texte visuel uniquement (changerait trop vite pour être annoncé) */}
        <p className="mt-3 min-h-8 max-w-full rounded-full border border-slate-300/80 bg-white/80 px-4 py-1.5 text-center text-xs font-semibold leading-snug text-slate-700">
            {survol ?? "Choisissez un arrondissement sur la carte ou dans la liste"}
          </p>

          {/* Annonce vocale : uniquement quand la sélection change */}
          <p aria-live="polite" className="sr-only">
            {choix ? `Arrondissement ${choix} sélectionné. Ses détails sont affichés sur la carte.` : ""}
          </p>
      </section>

      {/* Pied de page : tags / action / présentation */}
      <div
        className="sm-rise relative z-20 mx-auto grid w-full max-w-7xl items-end gap-6 px-5 pb-6 pt-4 sm:px-8 md:grid-cols-3 md:gap-8 md:px-10 md:pb-9"
        style={{ animationDelay: "500ms" }}
      >
        {/* Ac

      
        {/* Présentation + chiffres */}
       
      </div>
    </main>
  );
}