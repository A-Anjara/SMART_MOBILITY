import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CarFront,
  CheckCircle2,
  FileWarning,
  Search,
  Wrench,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ModuleMetricCard from "../components/ModuleMetricCard";
import { API_URL } from "../config/api";

const MOTION_CSS = `
@import url("https://googleapis.com");
.sm-titre { font-family: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif; font-variation-settings: "opsz" 96; }
.sm-grille {
  background-image: radial-gradient(rgba(11,43,51,0.14) 1px, transparent 1.2px);
  background-size: 28px 28px;
  -webkit-mask-image: radial-gradient(ellipse 80% 55% at 50% 25%, #000 5%, transparent 75%);
  mask-image: radial-gradient(ellipse 80% 55% at 50% 25%, #000 5%, transparent 75%);
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes sm-rise { from { opacity: 0; transform: translateY(14px); } }
  .sm-rise { animation: sm-rise 600ms cubic-bezier(0.22, 1, 0.36, 1) backwards; }
}
`;

const chartColors = ["#0E7490", "#F59E0B"];
const metricIcons = { CarFront, AlertTriangle, CheckCircle2 };

function AlertChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-2xl border border-white/80 bg-white/85 px-3 py-2.5 shadow-lg backdrop-blur-md">
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-bold text-[#0B2B33]">
        {payload[0].value} véhicule{payload[0].value !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

export default function ControlsPage({ searchTerm = "", onEditVehicle }) {
  const [vehicles, setVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [localSearch, setLocalSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/vehicules/`, { credentials: "same-origin" })
      .then(async (response) => {
        if (
          !response.headers.get("content-type")?.includes("application/json")
        ) {
          throw new Error(
            `Réponse inattendue de l’API véhicules (HTTP ${response.status}).`,
          );
        }
        if (!response.ok) {
          throw new Error(
            `Erreur HTTP ${response.status} lors du chargement des véhicules.`,
          );
        }
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data.vehicules)) {
          throw new Error(
            "La réponse de l’API ne contient pas la liste des véhicules.",
          );
        }
        if (!cancelled) setVehicles(data.vehicules);
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Impossible de charger les alertes.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const expiredVehicles = vehicles.filter(
    (vehicle) => vehicle.estBloque || vehicle.statusKey === "expired",
  );
  const compliantCount = vehicles.filter(
    (vehicle) => !vehicle.estBloque && vehicle.statusKey === "in-rule",
  ).length;
  const complianceRate = vehicles.length
    ? Math.round((compliantCount / vehicles.length) * 100)
    : 0;
  const chartData = [
    { name: "En règle", total: compliantCount },
    { name: "Expiré / non conforme", total: expiredVehicles.length },
  ];

  const filteredAlerts = useMemo(() => {
    const query = `${searchTerm} ${localSearch}`.trim().toLocaleLowerCase("fr");
    return expiredVehicles.filter((vehicle) =>
      [
        vehicle.municipalNumber,
        vehicle.plate,
        vehicle.type_label,
        vehicle.owner,
        vehicle.ownerCin,
        vehicle.sector,
        vehicle.status,
        ...(vehicle.conformityErrors || []),
      ]
        .join(" ")
        .toLocaleLowerCase("fr")
        .includes(query),
    );
  }, [expiredVehicles, localSearch, searchTerm]);

  const metrics = [
    {
      label: "Véhicules contrôlés",
      value: isLoading || errorMessage ? "—" : vehicles.length,
      note: errorMessage
        ? "données indisponibles"
        : "dossiers dans le registre",
      icon: "CarFront",
      tone: "slate",
    },
    {
      label: "Expirés / non conformes",
      value: isLoading || errorMessage ? "—" : expiredVehicles.length,
      note: errorMessage
        ? "données indisponibles"
        : "à vérifier ou régulariser",
      icon: "AlertTriangle",
      tone: "red",
    },
    {
      label: "Taux en règle",
      value: isLoading || errorMessage ? "—" : `${complianceRate} %`,
      note: errorMessage
        ? "données indisponibles"
        : `${compliantCount} véhicule${compliantCount !== 1 ? "s" : ""} conforme${compliantCount !== 1 ? "s" : ""}`,
      icon: "CheckCircle2",
      tone: "green",
    },
  ];

  return (
    <div className="relative isolate min-h-full overflow-hidden bg-transparent font-sans text-slate-800 antialiased">
      <style>{MOTION_CSS}</style>
      <main className="sm-rise mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
        <div className="mb-6">
          <p className="text-[0.8125rem] font-semibold text-teal-800">
            Conformité du parc
          </p>
          <h2 className="sm-titre mt-1.5 text-[clamp(1.75rem,4vw,2.75rem)] font-extralight leading-[1.08] tracking-[-0.03em] text-[#0B2B33]">
            Contrôles et alertes
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-500">
            Suivi des véhicules expirés ou signalés non conformes dans le
            registre.
          </p>
        </div>

        <section
          aria-label="Indicateurs de contrôle"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 [&>*]:rounded-3xl [&>*]:border [&>*]:border-white/80 [&>*]:bg-white/70 [&>*]:backdrop-blur-md [&>*]:shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_14px_32px_-18px_rgba(11,43,51,0.35)]"
        >
          {metrics.map((metric) => (
            <ModuleMetricCard
              Icon={metricIcons[metric.icon]}
              key={metric.label}
              metric={metric}
            />
          ))}
        </section>

        <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-5">
          <div className="rounded-3xl border border-white/80 bg-white/70 backdrop-blur-md shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_14px_32px_-18px_rgba(11,43,51,0.35)] p-5 sm:p-6 xl:col-span-2">
            <div>
              <h2 className="text-sm font-bold text-[#0B2B33]">
                État de conformité
              </h2>
              <p className="mt-1 text-[11px] text-slate-400">
                Répartition selon le statut du registre
              </p>
            </div>
            <div className="mt-5 h-[260px] w-full">
              {isLoading ? (
                <p className="flex h-full items-center justify-center text-xs text-slate-400">
                  Chargement du graphique...
                </p>
              ) : errorMessage ? (
                <p className="flex h-full items-center justify-center text-center text-xs text-rose-600">
                  Graphique indisponible : {errorMessage}
                </p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 8, right: 8, bottom: 4, left: -20 }}
                  >
                    <CartesianGrid
                      stroke="rgba(11,43,51,0.09)"
                      strokeDasharray="3 5"
                      vertical={false}
                    />
                    <XAxis
                      axisLine={false}
                      dataKey="name"
                      tick={{ fill: "#64748B", fontSize: 10 }}
                      tickLine={false}
                      tickMargin={10}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tick={{ fill: "#94A3B8", fontSize: 10 }}
                      tickLine={false}
                      width={36}
                    />
                    <Tooltip
                      content={<AlertChartTooltip />}
                      cursor={{ fill: "rgba(14,116,144,0.07)" }}
                    />
                    <Bar dataKey="total" radius={[7, 7, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell fill={chartColors[index]} key={entry.name} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <section className="rounded-3xl border border-white/80 bg-white/70 backdrop-blur-md shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_14px_32px_-18px_rgba(11,43,51,0.35)] p-5 sm:p-6 xl:col-span-3">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-[#0B2B33]">
                  Véhicules à contrôler
                </h2>
                <p className="mt-1 text-[11px] text-slate-400">
                  {isLoading
                    ? "Chargement..."
                    : `${filteredAlerts.length} alerte${filteredAlerts.length !== 1 ? "s" : ""}`}
                </p>
              </div>
                            <label className="relative min-w-[190px] flex-1 sm:flex-none">
                <span className="sr-only">Rechercher une alerte</span>
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={14}
                />
                <input
                  className="h-9 w-full rounded-full border border-slate-200/90 bg-white/80 pl-9 pr-3 text-[11px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                  onChange={(event) => setLocalSearch(event.target.value)}
                  placeholder="Plaque, numéro, motif..."
                  value={localSearch}
                />
              </label>
            </div>

            <div className="mt-3 divide-y divide-[#0B2B33]/10">
              {isLoading ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  Chargement des alertes...
                </p>
              ) : errorMessage ? (
                <p className="py-10 text-center text-xs text-rose-600">
                  {errorMessage}
                </p>
              ) : filteredAlerts.length ? (
                filteredAlerts.map((vehicle) => {
                  const errors = vehicle.conformityErrors || [];
                  return (
                    <article
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                      key={vehicle.id}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#FFE9ED] text-[#BE123C]">
                          <AlertTriangle size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-xs font-semibold text-[#0B2B33]">
                              {vehicle.municipalNumber}
                              {vehicle.plate && vehicle.plate !== "—"
                                ? ` · ${vehicle.plate}`
                                : ""}
                            </p>
                            {vehicle.date_expiration_estimee && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                Échéance : {vehicle.date_expiration_estimee}
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-[10px] text-slate-500">
                            {vehicle.type_label} · {vehicle.owner} ·{" "}
                            {vehicle.sector}
                          </p>

                          {errors.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {errors.map((err, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700"
                                >
                                  <FileWarning size={12} className="shrink-0" />
                                  {err}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {onEditVehicle && (
                        <button
                          type="button"
                          onClick={() => onEditVehicle(vehicle)}
                          className="inline-flex shrink-0 items-center gap-1.5 self-end rounded-xl bg-[#FDE047] px-3 py-1.5 text-[11px] font-extrabold text-[#334155] transition hover:brightness-95 sm:self-center"
                        >
                          <Wrench size={13} />
                          Régulariser
                        </button>
                      )}
                    </article>
                  );
                })
              ) : (
                <div className="py-10 text-center">
                  <CheckCircle2
                    className="mx-auto text-emerald-500"
                    size={22}
                  />
                  <p className="mt-2 text-xs font-semibold text-slate-600">
                    {expiredVehicles.length
                      ? "Aucune alerte ne correspond à la recherche."
                      : "Aucune alerte de conformité."}
                  </p>
                </div>
              )}
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

