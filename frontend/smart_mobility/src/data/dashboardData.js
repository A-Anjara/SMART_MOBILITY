export const navigationGroups = [
  {
    label: "GESTION",
    items: [
      { id: "dashboard", label: "Tableau de bord", icon: "LayoutDashboard" },
      { id: "vehicles", label: "Véhicules", icon: "CarFront" },
      { id: "applications", label: "Demandes d'inscription", icon: "ClipboardList" },
      { id: "people", label: "Propriétaires et conducteurs", icon: "UsersRound" },
      { id: "documents", label: "Documents réglementaires", icon: "Files" },
      { id: "controls", label: "Contrôles", icon: "ScanLine" },
    ],
  },
  {
    label: "PILOTAGE",
    items: [
      { id: "traffic", label: "Analyse des flux", icon: "ChartNoAxesCombined" },
      { id: "forecasts", label: "Prévisions IA", icon: "BrainCircuit" },
      { id: "simulation", label: "Simulation et recommandations", icon: "SlidersHorizontal" },
    ],
  },
  {
    label: "ADMINISTRATION",
    items: [
      { id: "agents", label: "Utilisateurs et agents", icon: "ContactRound" },
      { id: "settings", label: "Paramètres", icon: "Settings2" },
    ],
  },
]

export const stats = [
  {
    title: "Véhicules recensés",
    value: 2450,
    change: "+12,4 %",
    comparison: "vs. mois dernier",
    trend: "positive",
    icon: "CarFront",
    color: "#334155",
    tint: "#F1F5F9",
  },
  {
    title: "Anomalies détectées",
    value: 23,
    change: "+8,2 %",
    comparison: "vs. mois dernier",
    trend: "negative",
    icon: "ShieldAlert",
    color: "#F87171",
    tint: "#FEF0EF",
  },
  {
    title: "Contrôles réalisés ce mois",
    value: 342,
    change: "+9,6 %",
    comparison: "vs. mois dernier",
    trend: "positive",
    icon: "ScanLine",
    color: "#60A5FA",
    tint: "#EFF6FF",
  },
  {
    title: "Véhicules expirés",
    value: 85,
    change: "−4,1 %",
    comparison: "vs. mois dernier",
    trend: "positive",
    icon: "TriangleAlert",
    color: "#F87171",
    tint: "#FEF0EF",
  },
]

export const registrationData = [
  { month: "Déc.", registrations: 82 },
  { month: "Jan.", registrations: 94 },
  { month: "Fév.", registrations: 105 },
  { month: "Mars", registrations: 98 },
  { month: "Avr.", registrations: 120 },
  { month: "Mai", registrations: 115 },
  { month: "Juin", registrations: 132 },
  { month: "Juil.", registrations: 126 },
  { month: "Août", registrations: 140 },
  { month: "Sept.", registrations: 151 },
  { month: "Oct.", registrations: 164 },
  { month: "Nov.", registrations: 193 },
]

export const vehicleDistribution = [
  { name: "Bajaj / Tuk-tuk", value: 1720, color: "#FDE047" },
  { name: "Pousse-pousses", value: 730, color: "#60A5FA" },
]

export const alerts = [
  {
    id: 1,
    category: "DOCUMENT",
    title: "Documents bientôt expirés",
    description: "12 cartes professionnelles arrivent à échéance sous 7 jours.",
    time: "Il y a 18 min",
    tone: "warning",
    icon: "FileClock",
  },
  {
    id: 2,
    category: "VALIDATION",
    title: "Demandes à valider",
    description: "185 dossiers attendent une vérification administrative.",
    time: "Il y a 42 min",
    tone: "info",
    icon: "ClipboardCheck",
  },
  {
    id: 3,
    category: "CONFORMITÉ",
    title: "Véhicules expirés",
    description: "8 véhicules nécessitent une mise à jour de leur dossier.",
    time: "Il y a 1 h",
    tone: "danger",
    icon: "ShieldAlert",
  },
  {
    id: 4,
    category: "ANOMALIE",
    title: "Anomalie de circulation",
    description: "Activité inhabituelle détectée dans le secteur Bazar Be.",
    time: "Il y a 2 h",
    tone: "warning",
    icon: "MapPin",
  },
]
