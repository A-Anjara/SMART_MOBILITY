import { useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import EntityManagementPage from "./pages/EntityManagementPage";
import ForecastsPage from "./pages/ForecastsPage";
import SettingsPage from "./pages/SettingsPage";
import SimulationPage from "./pages/SimulationPage";
import TrafficPage from "./pages/TrafficPage";
import VehicleRegistrationPage from "./pages/VehicleRegistrationPage";
import Accueil from "./pages/Accueil";
import { navigationGroups } from "./data/dashboardData";
import { entityModules } from "./data/moduleData";

const sectionSubtitles = {
  traffic: "Analyse des flux et des secteurs de circulation",
  forecasts: "Projections indicatives pour la mobilité urbaine",
  simulation: "Évaluez des scénarios de régulation",
  settings: "Préférences de l'espace administratif",
};

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const sectionFromPath = {
    "/": "dashboard",
    "/dashboard": "dashboard",
    "/vehicles": "vehicles",
    "/vehicles/new": "vehicleRegistration",
    "/applications": "applications",
    "/people": "people",
    "/documents": "documents",
    "/controls": "controls",
    "/traffic": "traffic",
    "/forecasts": "forecasts",
    "/simulation": "simulation",
    "/agents": "agents",
    "/settings": "settings",
  };

  const pathFromSection = {
    dashboard: "/dashboard",
    vehicles: "/vehicles",
    vehicleRegistration: "/vehicles/new",
    applications: "/applications",
    people: "/people",
    documents: "/documents",
    controls: "/controls",
    traffic: "/traffic",
    forecasts: "/forecasts",
    simulation: "/simulation",
    agents: "/agents",
    settings: "/settings",
  };

  const activeSection = sectionFromPath[location.pathname] ?? "dashboard";

  const activeItem = navigationGroups
    .flatMap((group) => group.items)
    .find((item) => item.id === activeSection);
  const pageTitle =
    activeSection === "dashboard"
      ? "Tableau de bord"
      : activeSection === "vehicleRegistration"
        ? "Inscription d'un véhicule"
        : (activeItem?.label ?? "Tableau de bord");
  const pageSubtitle =
    activeSection === "dashboard"
      ? "Vue globale de la mobilité urbaine de Toamasina"
      : activeSection === "vehicleRegistration"
        ? "Création d'un dossier de véhicule"
        : (entityModules[activeSection]?.description ??
          sectionSubtitles[activeSection] ??
          "Espace d’administration SMART MOBILITY 501");

  function navigateTo(section) {
    navigate(pathFromSection[section]);
    setMobileOpen(false);
    setNotificationsOpen(false);
  }

  if (location.pathname === "/") {
    return <Accueil onEnter={() => navigate("/dashboard")} />;
  }

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#334155]">
      <Sidebar
        activeSection={
          activeSection === "vehicleRegistration" ? "vehicles" : activeSection
        }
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

        <Routes>
          <Route
            path="/"
            element={<Accueil onEnter={() => navigate("/dashboard")} />}
          />
          <Route
            path="/dashboard"
            element={
              <Dashboard onNavigate={navigateTo} searchTerm={searchTerm} />
            }
          />
          <Route
            path="/vehicles/new"
            element={
              <VehicleRegistrationPage
                onCancel={() => navigateTo("vehicles")}
                onRegister={() => navigateTo("vehicles")}
              />
            }
          />
          {[
            "vehicles",
            "applications",
            "people",
            "documents",
            "controls",
            "agents",
          ].map((section) => (
            <Route
              key={section}
              path={pathFromSection[section]}
              element={
                <EntityManagementPage
                  key={section}
                  onNavigate={navigateTo}
                  section={section}
                  searchTerm={searchTerm}
                />
              }
            />
          ))}
          <Route path="/traffic" element={<TrafficPage />} />
          <Route path="/forecasts" element={<ForecastsPage />} />
          <Route path="/simulation" element={<SimulationPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
