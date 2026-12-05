import { Component, lazy, Suspense, useState } from "react";
import AccueilChatbot from "../components/AccueilChatbot";
import logo from "../assets/937182694_1712935276867460_9054895191263857014_n.png";

/**
 * Page d'accueil – Smart Mobility 501 (Toamasina)
 * La zone « Scène 3D » affiche la maquette 3D interactive des 5
 * arrondissements de Toamasina I (composant ToamasinaMap3D, chargé en lazy).
 *
 * Props (rétrocompatibles) :
 *  - onEnter    : () => void   — ouvre le tableau de bord
 *  - vehicules  : number       — optionnel, défaut 2450
 *  - controles  : number       — optionnel, défaut 342
 *
 * Design : palette « océan Indien » (encre marine, lagune, sable chaud)
 * pour ancrer la page dans Toamasina, ville portuaire de la côte est.
 */

// Adaptez le chemin selon l'emplacement du fichier
const ToamasinaMap3D = lazy(() => import("./ToamasinaMap3D"));

/* Anneau de focus à fort contraste (teal foncé), visible sur fond clair comme sur bouton sombre */
const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700";

/* Surface « verre » partagée : même rayon, bordure et ombre pour tous les éléments flottants */
const VERRE =
  "border border-white/80 bg-white/65 shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_10px_28px_-14px_rgba(11,43,51,0.35)] backdrop-blur-md";

const MOTION_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200;12..96,300&display=swap");

.sm-titre {
  font-family: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif;
  font-variation-settings: "opsz" 96;
}
.sm-grille {
  background-image: radial-gradient(rgba(11,43,51,0.16) 1px, transparent 1.2px);
  background-size: 28px 28px;
  -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 55%, #000 10%, transparent 75%);
  mask-image: radial-gradient(ellipse 70% 60% at 50% 55%, #000 10%, transparent 75%);
}

@media (prefers-reduced-motion: no-preference) {
  @keyframes sm-rise { from { opacity: 0; transform: translateY(14px); } }
  @keyframes sm-fade { from { opacity: 0; letter-spacing: 0.02em; } }
  .sm-rise { animation: sm-rise 600ms cubic-bezier(0.22, 1, 0.36, 1) backwards; }
  .sm-fade { animation: sm-fade 900ms cubic-bezier(0.22, 1, 0.36, 1) backwards; }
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
        className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center"
      >
        <p className="max-w-sm text-sm font-semibold leading-relaxed text-slate-700">
          La carte 3D n’a pas pu se charger. Vous pouvez recharger la page ou
          ouvrir directement le tableau de bord.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={`min-h-11 rounded-full bg-[#0B2B33] px-6 text-sm font-bold text-white shadow-lg shadow-teal-900/20 transition duration-200 ease-out hover:bg-teal-700 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS}`}
        >
          Recharger la page
        </button>
      </div>
    );
  }
}

export default function Accueil({ onEnter }) {
  const [survol, setSurvol] = useState(null);
  const [choix, setChoix] = useState(null);

  return (
    <main
      id="contenu"
      className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-gradient-to-b from-[#F4F9F8] via-[#E7F2F2] to-[#D2E7EC] font-sans text-slate-800 antialiased"
    >
      <style>{MOTION_CSS}</style>

      {/* Ambiance : lagune (teal) en haut à droite, sable chaud en bas à gauche, trame de points façon plan de ville */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 62% 48% at 50% 58%, rgba(255,255,255,0.98), rgba(255,255,255,0) 70%), radial-gradient(ellipse 50% 42% at 90% 12%, rgba(94,196,188,0.38), rgba(94,196,188,0) 70%), radial-gradient(ellipse 48% 40% at 6% 90%, rgba(251,205,130,0.38), rgba(251,205,130,0) 70%), radial-gradient(ellipse 70% 20% at 50% 100%, rgba(14,116,144,0.14), rgba(14,116,144,0) 70%)",
          }}
        />
        <div className="sm-grille absolute inset-0" />
      </div>

      {/* En-tête */}
      <header className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 md:px-10 md:py-6">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={logo}
            alt="Logo Smart Mobility"
            className="h-12 w-auto object-contain drop-shadow-sm sm:h-14 md:h-16"
          />
        </div>

        {/* Action principale : pleine et sombre pour ressortir, visible aussi sur mobile */}
        <button
          type="button"
          onClick={onEnter}
          className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full bg-[#0B2B33] px-5 text-sm font-bold text-white shadow-lg shadow-teal-900/25 transition duration-200 ease-out hover:-translate-y-px hover:bg-teal-700 active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:px-6 ${FOCUS}`}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-amber-400"
          />
          Accès administration
        </button>
      </header>

      {/* Titre géant (derrière la carte) */}
      <h1
        id="titre-accueil"
        className="sm-titre sm-fade pointer-events-none absolute inset-x-0 top-[11%] z-0 select-none bg-gradient-to-b from-[#0B2B33] via-[#0F5560]/90 to-teal-300/25 bg-clip-text text-center text-[clamp(3.25rem,17vw,13rem)] font-extralight leading-none tracking-[-0.045em] text-transparent"
        style={{ animationDelay: "100ms" }}
      >
        <span aria-hidden="true">MOBILITÉ</span>
        <span className="sr-only">
          Smart Mobility Toamasina : la mobilité urbaine de la commune
        </span>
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
                  className="absolute inset-0 flex items-center justify-center text-sm font-semibold tracking-wide text-slate-600 motion-safe:animate-pulse"
                >
                  Chargement de la carte 3D…
                </p>
              }
            >
              <ToamasinaMap3D
                transparent
                onHover={setSurvol}
                onSelectArr={(a) => setChoix(a?.name ?? null)}
              />
              <AccueilChatbot />
            </Suspense>
          </CarteErreur>
        </div>

        {/* Survol : texte visuel uniquement (changerait trop vite pour être annoncé).
            La pastille passe à l'ambre quand un arrondissement est survolé. */}
        <p
          className={`mt-4 flex min-h-11 max-w-full items-center justify-center gap-2.5 rounded-full px-5 py-2 text-center text-sm font-semibold leading-snug text-[#0B2B33] transition-colors duration-200 motion-reduce:transition-none ${VERRE}`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none ${
              survol ? "bg-amber-500" : "bg-teal-700/40"
            }`}
          />
          {survol ??
            "Choisissez un arrondissement sur la carte ou dans la liste"}
        </p>

        {/* Annonce vocale : uniquement quand la sélection change */}
        <p aria-live="polite" className="sr-only">
          {choix
            ? `Arrondissement ${choix} sélectionné. Ses détails sont affichés sur la carte.`
            : ""}
        </p>
      </section>

      {/* Pied de page : tags / action / présentation */}
      <div
        className="sm-rise relative z-20 mx-auto grid w-full max-w-7xl items-end gap-6 px-5 pb-6 pt-4 sm:px-8 md:grid-cols-3 md:gap-8 md:px-10 md:pb-10"
        style={{ animationDelay: "500ms" }}
      >
        {/* Ac… (commentaire d'origine tronqué) */}

        {/* Présentation + chiffres */}
      </div>
    </main>
  );
}
