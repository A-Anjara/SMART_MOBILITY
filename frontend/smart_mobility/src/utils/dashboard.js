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
