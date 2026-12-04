import { useState } from "react"
import Header from "./components/Header"
import Sidebar from "./components/Sidebar"
import Accueil from "./pages/Accueil"
import ControlsPage from "./pages/ControlsPage"
import Dashboard from "./pages/Dashboard"
import EntityManagementPage from "./pages/EntityManagementPage"
import SettingsPage from "./pages/SettingsPage"
import VehicleEditPage from "./pages/VehicleEditPage"
import VehicleRegistrationPage from "./pages/VehicleRegistrationPage"

const pageMetadata = {
  dashboard: {
    title: "Tableau de bord",
    subtitle: "Vue globale de la mobilité urbaine de Toamasina",
  },
  vehicles: {
    title: "Parc de véhicules",
    subtitle: "Registre officiel des Tuk-Tuks et Cyclo-pousses de Toamasina",
  },
  vehicleRegistration: {
    title: "Inscription d'un véhicule",
    subtitle: "Création d'un dossier de véhicule, propriétaire et conducteur",
  },
  vehicleEdit: {
    title: "Modifier un véhicule",
    subtitle: "Mise à jour et renouvellement des autorisations du dossier",
  },
  controls: {
    title: "Contrôles & Alertes",
    subtitle: "Suivi des non-conformités et vérifications terrain",
  },
  settings: {
    title: "Paramètres",
    subtitle: "Préférences de l'espace administratif CUT",
  },
}

function App() {
  // Démarre sur la page d'accueil 3D ; passe à "dashboard" au clic sur "Accès administration"
  const [activeSection, setActiveSection] = useState("accueil")
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState(null)

  function navigateTo(section) {
    setActiveSection(section)
    if (section !== "vehicleEdit") setEditingVehicle(null)
    setMobileOpen(false)
    setNotificationsOpen(false)
  }

  function editVehicle(vehicle) {
    setEditingVehicle(vehicle)
    navigateTo("vehicleEdit")
  }

  // Affichage plein écran de la page d'accueil 3D avant d'entrer dans l'administration
  if (activeSection === "accueil") {
    return <Accueil onEnter={() => navigateTo("dashboard")} />
  }

  const currentMeta = pageMetadata[activeSection] ?? pageMetadata.dashboard
  const sidebarActiveSection = ["vehicleRegistration", "vehicleEdit"].includes(activeSection)
    ? "vehicles"
    : activeSection

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#334155]">
      <Sidebar
        activeSection={sidebarActiveSection}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCollapse={() => setCollapsed((value) => !value)}
        onCloseMobile={() => setMobileOpen(false)}
        onNavigate={navigateTo}
      />
      <div
        className="main-shell min-h-screen transition-[padding] duration-200"
        style={{ "--sidebar-width": collapsed ? "84px" : "272px" }}
      >
        <Header
          notificationsOpen={notificationsOpen}
          onMenuClick={() => setMobileOpen(true)}
          onNavigateToAlerts={() => navigateTo("controls")}
          onSearchChange={setSearchTerm}
          onToggleNotifications={() => setNotificationsOpen((value) => !value)}
          searchTerm={searchTerm}
          subtitle={currentMeta.subtitle}
          title={currentMeta.title}
        />

        {activeSection === "dashboard" ? (
          <Dashboard onNavigate={navigateTo} searchTerm={searchTerm} />
        ) : activeSection === "vehicles" ? (
          <EntityManagementPage
            onEditVehicle={editVehicle}
            onNavigate={navigateTo}
            searchTerm={searchTerm}
          />
        ) : activeSection === "vehicleRegistration" ? (
          <VehicleRegistrationPage
            onCancel={() => navigateTo("vehicles")}
            onRegister={() => navigateTo("vehicles")}
          />
        ) : activeSection === "vehicleEdit" ? (
          <VehicleEditPage
            onCancel={() => navigateTo("vehicles")}
            onSave={() => navigateTo("vehicles")}
            vehicle={editingVehicle}
          />
        ) : activeSection === "controls" ? (
          <ControlsPage searchTerm={searchTerm} />
        ) : (
          <SettingsPage />
        )}
      </div>
    </div>
  )
}

export default App
