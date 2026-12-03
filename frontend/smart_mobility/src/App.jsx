import { useState } from "react"
import Header from "./components/Header"
import Sidebar from "./components/Sidebar"
import Dashboard from "./pages/Dashboard"
import EntityManagementPage from "./pages/EntityManagementPage"
import ForecastsPage from "./pages/ForecastsPage"
import SettingsPage from "./pages/SettingsPage"
import SimulationPage from "./pages/SimulationPage"
import TrafficPage from "./pages/TrafficPage"
import VehicleRegistrationPage from "./pages/VehicleRegistrationPage"
import { navigationGroups } from "./data/dashboardData"
import { entityModules } from "./data/moduleData"

const sectionSubtitles = {
  traffic: "Analyse des flux et des secteurs de circulation",
  forecasts: "Projections indicatives pour la mobilité urbaine",
  simulation: "Évaluez des scénarios de régulation",
  settings: "Préférences de l'espace administratif",
}

function App() {
  const [activeSection, setActiveSection] = useState("dashboard")
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [registeredVehicles, setRegisteredVehicles] = useState([])
  const activeItem = navigationGroups.flatMap((group) => group.items).find((item) => item.id === activeSection)
  const pageTitle =
    activeSection === "dashboard"
      ? "Tableau de bord"
      : activeSection === "vehicleRegistration"
        ? "Inscription d'un véhicule"
        : activeItem?.label ?? "Tableau de bord"
  const pageSubtitle =
    activeSection === "dashboard"
      ? "Vue globale de la mobilité urbaine de Toamasina"
      : activeSection === "vehicleRegistration"
        ? "Création d'un dossier de véhicule"
        : entityModules[activeSection]?.description ?? sectionSubtitles[activeSection] ?? "Espace d’administration SMART MOBILITY 501"

  function navigateTo(section) {
    setActiveSection(section)
    setMobileOpen(false)
    setNotificationsOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#334155]">
      <Sidebar
        activeSection={activeSection === "vehicleRegistration" ? "vehicles" : activeSection}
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
          subtitle={pageSubtitle}
          title={pageTitle}
        />

        {activeSection === "dashboard" ? (
          <Dashboard onNavigate={navigateTo} searchTerm={searchTerm} />
        ) : activeSection === "vehicleRegistration" ? (
          <VehicleRegistrationPage
            onCancel={() => navigateTo("vehicles")}
            onRegister={(vehicle) => {
              const registrationDate = new Intl.DateTimeFormat("fr-FR", {
                dateStyle: "medium",
                timeZone: "Indian/Antananarivo",
              }).format(new Date())
              setRegisteredVehicles((current) => [{
                ...vehicle,
                id: Date.now(),
                registrationDate,
              }, ...current])
              navigateTo("vehicles")
            }}
          />
        ) : entityModules[activeSection] ? (
          <EntityManagementPage
            additionalRows={activeSection === "vehicles" ? registeredVehicles : []}
            key={activeSection}
            onNavigate={navigateTo}
            section={activeSection}
            searchTerm={searchTerm}
          />
        ) : activeSection === "traffic" ? (
          <TrafficPage />
        ) : activeSection === "forecasts" ? (
          <ForecastsPage />
        ) : activeSection === "simulation" ? (
          <SimulationPage />
        ) : (
          <SettingsPage />
        )}
      </div>
    </div>
  )
}

export default App
