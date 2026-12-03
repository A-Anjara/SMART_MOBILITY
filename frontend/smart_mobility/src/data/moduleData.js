export const entityModules = {
  vehicles: {
    eyebrow: "PARC AUTOMOBILE",
    description: "Inventaire et conformité des transports urbains recensés à Toamasina.",
    metrics: [
      { label: "Véhicules recensés", value: "2 450", note: "dans la commune", icon: "CarFront", tone: "slate" },
      { label: "Anomalies détectées", value: "23", note: "+8,2 % ce mois", icon: "ShieldAlert", tone: "red" },
      { label: "Types de transport", value: "02", note: "catégories suivies", icon: "Route", tone: "yellow" },
    ],
    columns: [
      { key: "plate", label: "Immatriculation" },
      { key: "type", label: "Type de véhicule" },
      { key: "owner", label: "Propriétaire" },
      { key: "sector", label: "Secteur" },
      { key: "status", label: "Statut" },
    ],
    rows: [
      { id: 1, plate: "TOA-2041-A", municipalNumber: "TMT-BJJ-2455", ownerCin: "301011088123", chassis: "MD2A45BZ987650001", type: "Bajaj / Tuk-tuk", owner: "Hery Raveloson", sector: "Centre-ville", status: "En attente", statusKey: "pending" },
      { id: 2, plate: "TOA-1986-B", municipalNumber: "TMT-CP-6124", ownerCin: "301021045678", chassis: "CP-TMT-2026-0098", type: "Pousse-pousse", owner: "Tiana Randria", sector: "Ankirihiry", status: "Conforme", statusKey: "compliant" },
      { id: 3, plate: "TOA-2173-A", municipalNumber: "TMT-BJJ-2454", ownerCin: "301031067890", chassis: "MD2A45BZ987654322", type: "Bajaj / Tuk-tuk", owner: "Mamy Rakoto", sector: "Tanambao V", status: "Non conforme", statusKey: "non-compliant" },
      { id: 4, plate: "TOA-1902-C", municipalNumber: "TMT-BJJ-2453", ownerCin: "301041023456", chassis: "MD2A45BZ987654323", type: "Bajaj / Tuk-tuk", owner: "Fara Andriam", sector: "Morafeno", status: "Conforme", statusKey: "compliant" },
      { id: 5, plate: "TOA-2210-B", municipalNumber: "TMT-CP-6123", ownerCin: "301051034567", chassis: "CP-TMT-2026-0088", type: "Pousse-pousse", owner: "Lova Rakotondrabe", sector: "Bazary Kely", status: "Contrôle requis", statusKey: "review" },
      { id: 6, plate: "TOA-1844-A", municipalNumber: "TMT-BJJ-2452", ownerCin: "301061078901", chassis: "MD2A45BZ987654324", type: "Bajaj / Tuk-tuk", owner: "Nantenaina Rabe", sector: "Ankirihiry", status: "Conforme", statusKey: "compliant" },
    ],
  },
  applications: {
    eyebrow: "GUICHET D'INSCRIPTION",
    description: "Examinez les dossiers de recensement et suivez leur validation.",
    metrics: [
      { label: "En attente", value: "185", note: "tous dossiers", icon: "Clock3", tone: "blue" },
      { label: "Validées ce mois", value: "52", note: "+11 % vs. mois dernier", icon: "CircleCheck", tone: "green" },
      { label: "À compléter", value: "14", note: "pièces manquantes", icon: "ClipboardList", tone: "yellow" },
    ],
    columns: [
      { key: "reference", label: "Référence" },
      { key: "applicant", label: "Demandeur" },
      { key: "vehicleType", label: "Type de véhicule" },
      { key: "submitted", label: "Date de dépôt" },
      { key: "sector", label: "Secteur" },
      { key: "status", label: "Statut" },
    ],
    rows: [
      { id: 1, reference: "INS-2026-0185", applicant: "Hery Raveloson", vehicleType: "Bajaj / Tuk-tuk", submitted: "02 déc. 2026", sector: "Centre-ville", status: "En attente", statusKey: "pending" },
      { id: 2, reference: "INS-2026-0184", applicant: "Tiana Randria", vehicleType: "Pousse-pousse", submitted: "01 déc. 2026", sector: "Ankirihiry", status: "Validée", statusKey: "validated" },
      { id: 3, reference: "INS-2026-0183", applicant: "Mamy Rakoto", vehicleType: "Bajaj / Tuk-tuk", submitted: "01 déc. 2026", sector: "Tanambao V", status: "À compléter", statusKey: "needs-info" },
      { id: 4, reference: "INS-2026-0182", applicant: "Fara Andriam", vehicleType: "Bajaj / Tuk-tuk", submitted: "30 nov. 2026", sector: "Morafeno", status: "En attente", statusKey: "pending" },
      { id: 5, reference: "INS-2026-0181", applicant: "Lova Rakotondrabe", vehicleType: "Pousse-pousse", submitted: "29 nov. 2026", sector: "Bazary Kely", status: "Validée", statusKey: "validated" },
    ],
  },
  people: {
    eyebrow: "REGISTRE DES PERSONNES",
    description: "Répertoire des propriétaires et conducteurs liés au transport urbain.",
    metrics: [
      { label: "Propriétaires", value: "1 842", note: "profils recensés", icon: "UsersRound", tone: "slate" },
      { label: "Conducteurs", value: "2 316", note: "profils déclarés", icon: "ContactRound", tone: "blue" },
      { label: "Profils à vérifier", value: "17", note: "informations incomplètes", icon: "TriangleAlert", tone: "yellow" },
    ],
    columns: [
      { key: "name", label: "Nom complet" },
      { key: "role", label: "Rôle" },
      { key: "phone", label: "Téléphone" },
      { key: "vehicles", label: "Véhicules liés" },
      { key: "sector", label: "Secteur" },
      { key: "status", label: "Statut" },
    ],
    rows: [
      { id: 1, name: "Hery Raveloson", role: "Propriétaire · Conducteur", phone: "+261 34 12 345 67", vehicles: "2 véhicules", sector: "Centre-ville", status: "Vérifié", statusKey: "compliant" },
      { id: 2, name: "Tiana Randria", role: "Propriétaire", phone: "+261 32 45 678 91", vehicles: "1 véhicule", sector: "Ankirihiry", status: "Vérifié", statusKey: "compliant" },
      { id: 3, name: "Mamy Rakoto", role: "Conducteur", phone: "+261 33 67 891 23", vehicles: "1 véhicule", sector: "Tanambao V", status: "À vérifier", statusKey: "review" },
      { id: 4, name: "Fara Andriam", role: "Propriétaire · Conducteur", phone: "+261 34 98 765 43", vehicles: "3 véhicules", sector: "Morafeno", status: "Vérifié", statusKey: "compliant" },
      { id: 5, name: "Lova Rakotondrabe", role: "Propriétaire", phone: "+261 32 10 234 56", vehicles: "1 véhicule", sector: "Bazary Kely", status: "Inactif", statusKey: "inactive" },
    ],
  },
  documents: {
    eyebrow: "CONFORMITÉ RÉGLEMENTAIRE",
    description: "Surveillez les pièces réglementaires et anticipez les échéances.",
    metrics: [
      { label: "Documents suivis", value: "4 986", note: "sur le parc recensé", icon: "Files", tone: "slate" },
      { label: "À renouveler sous 7 j", value: "12", note: "échéances proches", icon: "Clock3", tone: "yellow" },
      { label: "Expirés", value: "05", note: "action nécessaire", icon: "FileWarning", tone: "red" },
    ],
    columns: [
      { key: "document", label: "Document" },
      { key: "plate", label: "Immatriculation" },
      { key: "owner", label: "Propriétaire" },
      { key: "expires", label: "Date d'expiration" },
      { key: "status", label: "Statut" },
    ],
    rows: [
      { id: 1, document: "Carte professionnelle", plate: "TOA-2041-A", owner: "Hery Raveloson", expires: "08 déc. 2026", status: "À renouveler", statusKey: "review" },
      { id: 2, document: "Visite technique", plate: "TOA-1986-B", owner: "Tiana Randria", expires: "18 janv. 2027", status: "Valide", statusKey: "compliant" },
      { id: 3, document: "Assurance véhicule", plate: "TOA-2173-A", owner: "Mamy Rakoto", expires: "29 nov. 2026", status: "Expiré", statusKey: "expired" },
      { id: 4, document: "Carte professionnelle", plate: "TOA-1902-C", owner: "Fara Andriam", expires: "12 mars 2027", status: "Valide", statusKey: "compliant" },
      { id: 5, document: "Visite technique", plate: "TOA-2210-B", owner: "Lova Rakotondrabe", expires: "05 déc. 2026", status: "À renouveler", statusKey: "review" },
    ],
  },
  controls: {
    eyebrow: "OPÉRATIONS TERRAIN",
    description: "Suivez les contrôles de conformité et les signalements par secteur.",
    metrics: [
      { label: "Contrôles ce mois", value: "342", note: "+9,6 % vs. mois dernier", icon: "ScanLine", tone: "blue" },
      { label: "Anomalies relevées", value: "23", note: "sur les contrôles récents", icon: "ShieldAlert", tone: "red" },
      { label: "Agents mobilisés", value: "18", note: "sur le terrain", icon: "UsersRound", tone: "green" },
    ],
    columns: [
      { key: "reference", label: "Référence" },
      { key: "plate", label: "Véhicule" },
      { key: "agent", label: "Agent contrôleur" },
      { key: "sector", label: "Secteur" },
      { key: "date", label: "Date" },
      { key: "status", label: "Résultat" },
    ],
    rows: [
      { id: 1, reference: "CTL-0642", plate: "TOA-2173-A", agent: "Agent R. Andry", sector: "Tanambao V", date: "03 déc. 2026", status: "Non conforme", statusKey: "non-compliant" },
      { id: 2, reference: "CTL-0641", plate: "TOA-1986-B", agent: "Agent M. Hanta", sector: "Ankirihiry", date: "03 déc. 2026", status: "Conforme", statusKey: "compliant" },
      { id: 3, reference: "CTL-0640", plate: "TOA-2210-B", agent: "Agent S. Faly", sector: "Bazary Kely", date: "02 déc. 2026", status: "À vérifier", statusKey: "review" },
      { id: 4, reference: "CTL-0639", plate: "TOA-1902-C", agent: "Agent R. Andry", sector: "Morafeno", date: "02 déc. 2026", status: "Conforme", statusKey: "compliant" },
      { id: 5, reference: "CTL-0638", plate: "TOA-2041-A", agent: "Agent M. Hanta", sector: "Centre-ville", date: "01 déc. 2026", status: "Conforme", statusKey: "compliant" },
    ],
  },
  agents: {
    eyebrow: "ÉQUIPE MUNICIPALE",
    description: "Annuaire des agents et suivi de leur affectation opérationnelle.",
    metrics: [
      { label: "Agents enregistrés", value: "24", note: "tous services", icon: "UsersRound", tone: "slate" },
      { label: "En mission terrain", value: "18", note: "affectation active", icon: "MapPin", tone: "green" },
      { label: "Accès à vérifier", value: "02", note: "comptes inactifs", icon: "ShieldAlert", tone: "yellow" },
    ],
    columns: [
      { key: "name", label: "Agent" },
      { key: "role", label: "Fonction" },
      { key: "phone", label: "Téléphone" },
      { key: "sector", label: "Affectation" },
      { key: "lastActivity", label: "Dernière activité" },
      { key: "status", label: "Statut" },
    ],
    rows: [
      { id: 1, name: "R. Andry", role: "Contrôleur", phone: "+261 34 50 123 45", sector: "Tanambao V", lastActivity: "Aujourd'hui, 09:42", status: "Actif", statusKey: "compliant" },
      { id: 2, name: "M. Hanta", role: "Contrôleuse", phone: "+261 32 61 234 56", sector: "Centre-ville", lastActivity: "Aujourd'hui, 09:18", status: "Actif", statusKey: "compliant" },
      { id: 3, name: "S. Faly", role: "Agent de guichet", phone: "+261 33 72 345 67", sector: "Guichet central", lastActivity: "Aujourd'hui, 08:55", status: "Actif", statusKey: "compliant" },
      { id: 4, name: "V. Toky", role: "Administrateur", phone: "+261 34 83 456 78", sector: "Mairie", lastActivity: "Hier, 16:20", status: "Actif", statusKey: "compliant" },
      { id: 5, name: "L. Miora", role: "Contrôleuse", phone: "+261 32 94 567 89", sector: "Morafeno", lastActivity: "24 nov. 2026", status: "Inactif", statusKey: "inactive" },
    ],
  },
}

export const trafficBySector = {
  morning: [
    { sector: "Centre-ville", volume: 860 },
    { sector: "Ankirihiry", volume: 710 },
    { sector: "Tanambao V", volume: 640 },
    { sector: "Morafeno", volume: 480 },
    { sector: "Bazary Kely", volume: 550 },
  ],
  midday: [
    { sector: "Centre-ville", volume: 720 },
    { sector: "Ankirihiry", volume: 610 },
    { sector: "Tanambao V", volume: 790 },
    { sector: "Morafeno", volume: 520 },
    { sector: "Bazary Kely", volume: 670 },
  ],
  evening: [
    { sector: "Centre-ville", volume: 940 },
    { sector: "Ankirihiry", volume: 680 },
    { sector: "Tanambao V", volume: 760 },
    { sector: "Morafeno", volume: 590 },
    { sector: "Bazary Kely", volume: 810 },
  ],
}

export const forecastData = [
  { month: "Oct.", actual: 164, forecast: null },
  { month: "Nov.", actual: 193, forecast: 193 },
  { month: "Déc.", actual: null, forecast: 205 },
  { month: "Janv.", actual: null, forecast: 218 },
  { month: "Févr.", actual: null, forecast: 226 },
  { month: "Mars", actual: null, forecast: 241 },
]
