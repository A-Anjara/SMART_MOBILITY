import { useEffect, useState } from "react"
import { ArrowLeft, Check } from "lucide-react"
import { API_URL } from "../config/api"

const inputClassName =
  "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-slate-400"

function dateInputValue(value = "") {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const [day, month, year] = value.split("/")
  return day && month && year ? `${year}-${month}-${day}` : ""
}

function displayDate(value) {
  const [year, month, day] = value.split("-")
  return year && month && day ? `${day}/${month}/${year}` : ""
}

function createFormValues(vehicle) {
  return {
    typeCode: vehicle?.typeCode ?? "TUK_TUK",
    plate: vehicle?.plate === "—" ? "" : vehicle?.plate ?? "",
    chassis: vehicle?.chassis ?? "",
    owner: vehicle?.owner ?? "",
    ownerCin: vehicle?.ownerCin ?? "",
    phone: vehicle?.phone ?? "",
    registrationDate: dateInputValue(vehicle?.registrationDate),
    statusKey: vehicle?.statusKey ?? "in-rule",
  }
}

function ReadOnlyField({ label, value }) {
  return (
    <label className="block text-[11px] font-semibold text-slate-600">
      {label}
      <input
        className={`${inputClassName} bg-slate-50 text-slate-500`}
        readOnly
        value={value ?? ""}
      />
    </label>
  )
}

export default function VehicleEditPage({ onCancel, onSave, vehicle }) {
  const [localites, setLocalites] = useState([])
  const [arrondissement, setArrondissement] = useState("")
  const [localiteId, setLocaliteId] = useState("")
  const [localitesError, setLocalitesError] = useState("")
  const [formValues, setFormValues] = useState(() => createFormValues(vehicle))

  useEffect(() => {
    setFormValues(createFormValues(vehicle))
  }, [vehicle])

  useEffect(() => {
    if (!vehicle) return undefined

    let cancelled = false
    fetch(`${API_URL}/api/localites/`, { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.headers.get("content-type")?.includes("application/json")) {
          throw new Error("Réponse inattendue de l’API des localités.")
        }
        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status} lors du chargement des localités.`)
        }
        return response.json()
      })
      .then((data) => {
        if (!Array.isArray(data.localites)) {
          throw new Error("La réponse de l’API ne contient pas la liste des localités.")
        }
        if (cancelled) return

        setLocalites(data.localites)
        const selectedLocalite = data.localites.find(
          (localite) => `${localite.arrondissement} - ${localite.fokontany}` === vehicle?.sector,
        )
        if (selectedLocalite) {
          setArrondissement(selectedLocalite.arrondissement)
          setLocaliteId(String(selectedLocalite.id))
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLocalitesError(error instanceof Error ? error.message : "Impossible de charger les localités.")
        }
      })

    return () => {
      cancelled = true
    }
  }, [vehicle])

  if (!vehicle) {
    return (
      <main className="mx-auto max-w-[1120px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
        <p className="rounded-xl bg-rose-50 p-4 text-xs text-rose-700">
          Aucun dossier véhicule n’a été sélectionné.
        </p>
        <button
          className="mt-4 inline-flex items-center gap-2 rounded-lg py-2 text-xs font-semibold text-slate-500 transition hover:text-[#334155]"
          onClick={onCancel}
          type="button"
        >
          <ArrowLeft size={15} />
          Retour au registre
        </button>
      </main>
    )
  }

  const editableFields = [
    { key: "plate", label: "Immatriculation" },
    { key: "chassis", label: "N° de châssis" },
    { key: "owner", label: "Propriétaire" },
    { key: "ownerCin", label: "CIN du propriétaire" },
    { key: "phone", label: "Téléphone" },
  ]
  const arrondissements = [...new Set(localites.map((localite) => localite.arrondissement))]
  const fokontanyOptions = localites.filter(
    (localite) => localite.arrondissement === arrondissement,
  )

  function updateField(field, value) {
    setFormValues((current) => ({ ...current, [field]: value }))
  }

  function handleSave(event) {
    event.preventDefault()
    const selectedLocalite = localites.find((localite) => String(localite.id) === localiteId)
    const status = formValues.statusKey === "expired" ? "Expiré" : "En règle"
    const type = formValues.typeCode === "TUK_TUK" ? "Tuk-Tuk / Bajaj" : "Cyclo-pousse"
    const sector = selectedLocalite
      ? `${selectedLocalite.arrondissement} - ${selectedLocalite.fokontany}`
      : vehicle.sector

    onSave({
      ...vehicle,
      typeCode: formValues.typeCode,
      type,
      plate: formValues.plate || "—",
      chassis: formValues.chassis,
      owner: formValues.owner,
      ownerCin: formValues.ownerCin,
      phone: formValues.phone,
      sector,
      district: sector,
      registrationDate: displayDate(formValues.registrationDate),
      status,
      statusKey: formValues.statusKey,
    })
  }

  return (
    <main className="mx-auto max-w-[1120px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <button
        className="mb-5 inline-flex items-center gap-2 rounded-lg py-2 text-xs font-semibold text-slate-500 transition hover:text-[#334155]"
        onClick={onCancel}
        type="button"
      >
        <ArrowLeft size={15} />
        Retour au registre
      </button>

      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
          Dossier véhicule · {vehicle.municipalNumber}
        </p>
        <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#334155]">
          Modifier le véhicule
        </h2>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
        <form onSubmit={handleSave}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-[11px] font-semibold text-slate-600">
              Catégorie
              <select
                className={inputClassName}
                onChange={(event) => updateField("typeCode", event.target.value)}
                value={formValues.typeCode}
              >
                <option value="TUK_TUK">Tuk-Tuk / Bajaj</option>
                <option value="CYCLO_POUSSE">Cyclo-pousse</option>
              </select>
            </label>
            <ReadOnlyField label="N° municipal" value={vehicle.municipalNumber} />
            {editableFields.map(({ key, label }) => (
              <label className="block text-[11px] font-semibold text-slate-600" key={key}>
                {label}
                <input
                  className={inputClassName}
                  onChange={(event) => updateField(key, event.target.value)}
                  value={formValues[key]}
                />
              </label>
            ))}
            <label className="block text-[11px] font-semibold text-slate-600">
              Arrondissement
              <select
                className={inputClassName}
                id="arrondissement"
                onChange={(event) => {
                  setArrondissement(event.target.value)
                  setLocaliteId("")
                }}
                value={arrondissement}
              >
                <option value="">Choisir un arrondissement</option>
                {arrondissements.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="block text-[11px] font-semibold text-slate-600">
              Fokontany
              <select
                className={inputClassName}
                disabled={!arrondissement}
                id="fokontany"
                onChange={(event) => setLocaliteId(event.target.value)}
                value={localiteId}
              >
                <option value="">Choisir un fokontany</option>
                {fokontanyOptions.map((option) => (
                  <option key={option.id} value={option.id}>{option.fokontany}</option>
                ))}
              </select>
            </label>
            {localitesError && (
              <p className="text-[10px] font-medium text-rose-600" role="alert">{localitesError}</p>
            )}
            <label className="block text-[11px] font-semibold text-slate-600">
              Date d’inscription
              <input
                className={inputClassName}
                onChange={(event) => updateField("registrationDate", event.target.value)}
                type="date"
                value={formValues.registrationDate}
              />
            </label>
            <label className="block text-[11px] font-semibold text-slate-600">
              Statut
              <select
                className={inputClassName}
                onChange={(event) => updateField("statusKey", event.target.value)}
                value={formValues.statusKey}
              >
                <option value="in-rule">En règle</option>
                <option value="expired">Expiré</option>
              </select>
            </label>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              onClick={onCancel}
              type="button"
            >
              Annuler
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-lg bg-[#334155] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700"
              type="submit"
            >
              <Check size={15} />
              Enregistrer
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}
