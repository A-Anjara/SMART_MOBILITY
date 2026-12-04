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
