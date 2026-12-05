// Index 0 = 2010 ... Index 16 = 2026
// Sources : INSTAT Madagascar (RGPH-3, TBSE Atsinanana Déc. 2024) & Projections ONU/Macrotrends
export const ANNEES_REFERENCE = [
  2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017,
  2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026,
];

// Population de Toamasina (2010 -> 2026)
export const POPULATION_TOAMASINA = [
  246000, // 2010 (index 0)
  261000, // 2011 (index 1)
  276000, // 2012 (index 2)
  292000, // 2013 (index 3)
  309000, // 2014 (index 4)
  327000, // 2015 (index 5)
  347000, // 2016 (index 6)
  368000, // 2017 (index 7)
  390000, // 2018 (index 8 - RGPH-3 aire urbaine)
  412000, // 2019 (index 9)
  434000, // 2020 (index 10)
  458000, // 2021 (index 11)
  481000, // 2022 (index 12)
  505000, // 2023 (index 13)
  530000, // 2024 (index 14)
  554000, // 2025 (index 15)
  579000, // 2026 (index 16)
];

// Parc total officiel (Cyclo-pousses + Tuk-Tuks licenciés CUT/INSTAT)
// 0 = année sans série officielle consolidée dans les rapports INSTAT/CUT
export const VEHICULES_TOAMASINA = [
  0,     // 2010 (index 0)
  0,     // 2011 (index 1)
  0,     // 2012 (index 2)
  0,     // 2013 (index 3)
  0,     // 2014 (index 4)
  0,     // 2015 (index 5)
  0,     // 2016 (index 6)
  0,     // 2017 (index 7)
  0,     // 2018 (index 8)
  0,     // 2019 (index 9)
  9838,  // 2020 (index 10 : 8 901 cyclo-pousses + 937 tuk-tuks)
  10343, // 2021 (index 11 : 9 100 cyclo-pousses + 1 243 tuk-tuks)
  11175, // 2022 (index 12 : 9 999 cyclo-pousses + 1 176 tuk-tuks)
  11153, // 2023 (index 13 : 9 999 cyclo-pousses + 1 154 tuk-tuks)
  0,     // 2024 (index 14)
  0,     // 2025 (index 15)
  0,     // 2026 (index 16 - remplacé dynamiquement par le total PostgreSQL)
];

/**
 * Calcule le ratio véhicules/population de l'année en cours et son score Z
 * selon la loi normale des années historiques renseignées (> 0).
 */






/**
 * Calcule le ratio véhicules/population de l'année en cours et son score Z
 * en ne prenant en compte QUE les années ayant une source valide (> 0),
 * avec une pondération linéaire croissante selon la récence de l'année.
 */
export function evaluerSaturationParc(totalVehiculesActuels) {
  const indexCourant = ANNEES_REFERENCE.length - 1; // 2026 (index 16)
  const populationActuelle = POPULATION_TOAMASINA[indexCourant];

  // 1. Extraction stricte des seules années valides (> 0), sans aucun 0
  const observationsValides = [];
  for (let i = 0; i < indexCourant; i++) {
    const pop = POPULATION_TOAMASINA[i];
    const veh = VEHICULES_TOAMASINA[i];
    if (pop > 0 && veh > 0) {
      observationsValides.push({
        annee: ANNEES_REFERENCE[i],
        ratio: veh / pop,
        // Poids basé sur la récence (plus l'année est récente, plus son poids est élevé)
        poids: i + 1,
      });
    }
  }

  // 2. Moyenne pondérée et écart-type pondéré (uniquement sur observationsValides)
  const sommePoids = observationsValides.reduce((acc, obs) => acc + obs.poids, 0) || 1;

  const moyennePonderee =
    observationsValides.reduce((acc, obs) => acc + obs.poids * obs.ratio, 0) / sommePoids;

  const variancePonderee =
    observationsValides.reduce(
      (acc, obs) => acc + obs.poids * (obs.ratio - moyennePonderee) ** 2,
      0
    ) / sommePoids;

  const ecartTypePondere = Math.sqrt(variancePonderee) || 1e-6;

  // 3. Score Z de l'année en cours
  const ratioActuel = populationActuelle > 0 ? totalVehiculesActuels / populationActuelle : 0;
  const zScore = (ratioActuel - moyennePonderee) / ecartTypePondere;

  // Seuil critique correspondant à z = 2.0
  const ratioSeuilZ2 = moyennePonderee + 2 * ecartTypePondere;
  const seuilVehiculesZ2 = Math.round(ratioSeuilZ2 * populationActuelle);
  const margeRestante = seuilVehiculesZ2 - totalVehiculesActuels;

  const estSature = zScore > 2;
  const estVigilance = !estSature && zScore >= 1.5;

  let titre = "Capacité d'accueil normale";
  let suggestion = `Ratio actuel : ${(ratioActuel * 1000).toFixed(2)} véh. / 1 000 hab.(basé sur ${observationsValides.length} années officielles pondérées). Les inscriptions peuvent se poursuivre (marge estimée de ${Math.max(0, margeRestante).toLocaleString("fr-FR")} véhicules).`;

  if (estSature) {
    titre = "Alerte saturation : suspendre les nouvelles inscriptions ";
    suggestion = `Le ratio véhicules/population atteint ${(ratioActuel * 1000).toFixed(2)} véh. / 1 000 hab. (score z = ${zScore.toFixed(2)} > 2 selon la loi normale pondérée). Suggestion IA : arrêter temporairement les nouvelles inscriptions à Toamasina I.`;
  } else if (estVigilance) {
    titre = "Zone de vigilance statistique ";
    suggestion = `Ratio actuel : ${(ratioActuel * 1000).toFixed(2)} véh. / 1 000 hab. Ralentissement conseillé : il reste environ ${Math.max(0, margeRestante).toLocaleString("fr-FR")} places avant le seuil `;
  }

  return {
    annee: ANNEES_REFERENCE[indexCourant],
    anneesUtilisees: observationsValides.map((o) => o.annee),
    populationActuelle,
    totalVehiculesActuels,
    ratioPour1000: (ratioActuel * 1000).toFixed(2),
    zScore: Number(zScore.toFixed(2)),
    seuilVehiculesZ2,
    margeRestante,
    estSature,
    estVigilance,
    titre,
    suggestion,
  };
}
