import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

function DistributionTooltip({ active, payload }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-lg">
      <p className="text-xs font-semibold text-slate-700">{payload[0].name}</p>
      <p className="mt-1 text-xs text-slate-500">
        {new Intl.NumberFormat("fr-FR").format(payload[0].value)} véhicules
      </p>
    </div>
  )
}

export default function VehicleDistribution({ vehicules = [] }) {
  const totalTukTuks = vehicules.filter((v) => v.type === "TUK_TUK").length
  const totalCycloPousses = vehicules.filter((v) => v.type === "CYCLO_POUSSE").length
  const totalVehicles = totalTukTuks + totalCycloPousses

  const distributionData = [
    { name: "Bajaj / Tuk-tuk", value: totalTukTuks, color: "#FDE047" },
    { name: "Pousse-pousses", value: totalCycloPousses, color: "#60A5FA" },
  ]

  // Données de repli pour garder un anneau gris visible si la base contient 0 véhicule
  const chartData =
    totalVehicles > 0
      ? distributionData
      : [{ name: "Aucun véhicule", value: 1, color: "#E2E8F0" }]

  return (
    <section className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
      <div>
        <p className="text-sm font-bold text-[#334155]">Répartition du parc</p>
        <p className="mt-1 text-[11px] text-slate-400">Par type de véhicule recensé</p>
      </div>
      <div className="relative mx-auto mt-2 h-[190px] max-w-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              cx="50%"
              cy="50%"
              data={chartData}
              dataKey="value"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={totalVehicles > 0 ? 3 : 0}
              stroke="#FFFFFF"
              strokeWidth={3}
            >
              {chartData.map((item) => (
                <Cell fill={item.color} key={item.name} />
              ))}
            </Pie>
            {totalVehicles > 0 && <Tooltip content={<DistributionTooltip />} />}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-medium text-slate-400">Total recensé</span>
          <span className="mt-1 text-xl font-bold tracking-tight text-[#334155]">
            {new Intl.NumberFormat("fr-FR").format(totalVehicles)}
          </span>
        </div>
      </div>
      <div className="mt-1 space-y-3">
        {distributionData.map((item) => {
          const percentage =
            totalVehicles > 0 ? Math.round((item.value / totalVehicles) * 100) : 0
          return (
            <div className="flex items-center justify-between gap-3" key={item.name}>
              <div className="flex min-w-0 items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="truncate text-[11px] text-slate-500">{item.name}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <span className="text-[11px] font-semibold text-slate-700">
                  {new Intl.NumberFormat("fr-FR").format(item.value)}
                </span>
                <span className="w-8 text-right text-[10px] text-slate-400">{percentage}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
