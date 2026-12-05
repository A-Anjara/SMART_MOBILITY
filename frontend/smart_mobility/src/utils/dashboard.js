export function calculerEvolutionMensuelle(listeVehicules) {
  const maintenant = new Date()
  // Premier jour du mois en cours (ex: 1er déc. 2026 à 00:00:00)
  const debutMoisActuel = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1)

  const totalActuel = listeVehicules.length
  // Véhicules enregistrés avant le début du mois en cours
  const totalMoisDernier = listeVehicules.filter(
    (v) => new Date(v.date_inscription) < debutMoisActuel
  ).length

  if (totalMoisDernier === 0) {
    return {
      change: totalActuel > 0 ? "+100 %" : "0 %",
      comparison: "vs. mois dernier",
      trend: "positive",
    }
  }

  const diff = ((totalActuel - totalMoisDernier) / totalMoisDernier) * 100
  const estPositif = diff >= 0
  const signe = estPositif ? "+" : "−"

  return {
    change: `${signe}${Math.abs(diff).toFixed(1).replace(".", ",")} %`,
    comparison: "vs. mois dernier",
    trend: estPositif ? "positive" : "negative",
  }
}

const NOMS_MOIS = [
  "Jan.", "Fév.", "Mars", "Avr.", "Mai", "Juin",
  "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc.",
]

/**
 * Génère les 12 derniers mois glissants et compte le nombre d'inscriptions
 * par mois à partir de la date_inscription des véhicules.
 */
export function calculerInscriptionsParMois(listeVehicules = [], nbMois = 12) {
  const maintenant = new Date()
  const resultat = []

  for (let i = nbMois - 1; i >= 0; i--) {
    const dateCible = new Date(maintenant.getFullYear(), maintenant.getMonth() - i, 1)
    const annee = dateCible.getFullYear()
    const mois = dateCible.getMonth()

    const count = listeVehicules.filter((v) => {
      if (!v.date_inscription) return false
      const d = new Date(v.date_inscription)
      return d.getFullYear() === annee && d.getMonth() === mois
    }).length

    resultat.push({
      month: NOMS_MOIS[mois],
      registrations: count,
    })
  }

  return resultat
}



const MOIS_COURTS = [
  "Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin",
  "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc.",
];

export function ajouterProjectionFuture(donneesMois, nbMoisProjection = 3) {
  if (!Array.isArray(donneesMois) || donneesMois.length === 0) {
    return [];
  }

  // Calcul de la tendance linéaire sur les 6 derniers mois connus
  const fenetre = donneesMois.slice(-6);
  const n = fenetre.length;
  const moyenneY = fenetre.reduce((s, d) => s + (d.registrations || 0), 0) / n;

  let pente = 0;
  if (n >= 2) {
    const moyenneX = (n - 1) / 2;
    let num = 0;
    let den = 0;
    fenetre.forEach((d, idx) => {
      const y = d.registrations || 0;
      num += (idx - moyenneX) * (y - moyenneY);
      den += (idx - moyenneX) ** 2;
    });
    pente = den !== 0 ? num / den : 0;
  }

  const dernier = donneesMois[donneesMois.length - 1];
  const valeurBase = dernier.registrations || 0;

  // On relie le dernier point réel au premier point de projection
  const resultat = donneesMois.map((item, idx) => ({
    ...item,
    projection: idx === donneesMois.length - 1 ? item.registrations : null,
  }));

  // Ajout des N prochains mois estimés
  const maintenant = new Date();
  for (let step = 1; step <= nbMoisProjection; step++) {
    const dateFuture = new Date(maintenant.getFullYear(), maintenant.getMonth() + step, 1);
    const estimation = Math.max(0, Math.round(valeurBase + pente * step));

    resultat.push({
      month: `${MOIS_COURTS[dateFuture.getMonth()]} (est.)`,
      registrations: null,
      projection: estimation,
    });
  }

  return resultat;
}
