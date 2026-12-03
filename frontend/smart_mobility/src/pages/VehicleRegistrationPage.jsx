import { ArrowLeft, CarFront, Check, MapPin, UserRound } from "lucide-react"

const sectors = ["Centre-ville", "Ankirihiry", "Tanambao V", "Morafeno", "Bazary Kely"]
const vehicleStatuses = { "in-rule": "En règle", expired: "Expiré" }
const fieldClassName =
  "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"

function FormField({ children, label, name, required = false }) {
  return (
    <label className="block text-[11px] font-semibold text-slate-600" htmlFor={name}>
      {label}{required && <span className="ml-1 text-rose-500">*</span>}
      {children}
    </label>
  )
}

function SectionHeading({ Icon, number, title }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-xl bg-[#FEF7C3] text-[#334155]">
        <Icon size={17} />
      </span>
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Étape {number}</p>
        <h2 className="mt-0.5 text-sm font-bold text-[#334155]">{title}</h2>
      </div>
    </div>
  )
}

export default function VehicleRegistrationPage({ onCancel, onRegister }) {
  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    onRegister({
      plate: formData.get("plate").trim().toUpperCase(),
      municipalNumber: formData.get("municipalNumber").trim().toUpperCase(),
      chassis: formData.get("chassis").trim().toUpperCase(),
      type: formData.get("type"),
      statusKey: formData.get("status"),
      status: vehicleStatuses[formData.get("status")],
      owner: formData.get("owner").trim(),
      ownerCin: formData.get("ownerCin").trim(),
      phone: formData.get("phone").trim(),
      sector: formData.get("sector"),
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
        Retour au parc
      </button>

      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Guichet d'inscription</p>
        <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#334155]">Inscrire un véhicule</h2>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-500">
          Renseignez les informations du véhicule et de son propriétaire pour créer un dossier.
        </p>
      </div>

      <form className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3" onSubmit={handleSubmit}>
        <div className="space-y-5 xl:col-span-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
            <SectionHeading Icon={CarFront} number="01" title="Informations du véhicule" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Type de véhicule" name="type" required>
                <select className={fieldClassName} id="type" name="type" required defaultValue="">
                  <option disabled value="">Sélectionner un type</option>
                  <option>Bajaj / Tuk-tuk</option>
                  <option>Pousse-pousse</option>
                </select>
              </FormField>
              <FormField label="Immatriculation" name="plate" required>
                <input
                  autoComplete="off"
                  className={fieldClassName}
                  id="plate"
                  maxLength={20}
                  name="plate"
                  placeholder="Ex. TOA-2041-A"
                  required
                />
              </FormField>
              <FormField label="Numéro municipal" name="municipalNumber" required>
                <input
                  autoComplete="off"
                  className={fieldClassName}
                  id="municipalNumber"
                  maxLength={30}
                  name="municipalNumber"
                  placeholder="Ex. TMT-BJJ-2455"
                  required
                />
              </FormField>
              <FormField label="Numéro de châssis" name="chassis" required>
                <input
                  autoComplete="off"
                  className={fieldClassName}
                  id="chassis"
                  maxLength={40}
                  name="chassis"
                  placeholder="Numéro indiqué sur le véhicule"
                  required
                />
              </FormField>
              <FormField label="Statut du véhicule" name="status" required>
                <select className={fieldClassName} id="status" name="status" required defaultValue="">
                  <option disabled value="">Sélectionner un statut</option>
                  <option value="in-rule">En règle</option>
                  <option value="expired">Expiré</option>
                </select>
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
            <SectionHeading Icon={UserRound} number="02" title="Propriétaire" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Nom complet" name="owner" required>
                <input
                  autoComplete="name"
                  className={fieldClassName}
                  id="owner"
                  maxLength={100}
                  name="owner"
                  placeholder="Nom et prénoms"
                  required
                />
              </FormField>
              <FormField label="Numéro CIN" name="ownerCin" required>
                <input
                  autoComplete="off"
                  className={fieldClassName}
                  id="ownerCin"
                  inputMode="numeric"
                  maxLength={20}
                  name="ownerCin"
                  placeholder="Numéro de la carte d'identité"
                  required
                />
              </FormField>
              <FormField label="Téléphone" name="phone" required>
                <input
                  autoComplete="tel"
                  className={fieldClassName}
                  id="phone"
                  name="phone"
                  placeholder="+261 34 00 000 00"
                  type="tel"
                  required
                />
              </FormField>
              <FormField label="Secteur d'exploitation" name="sector" required>
                <select className={fieldClassName} id="sector" name="sector" required defaultValue="">
                  <option disabled value="">Sélectionner un secteur</option>
                  {sectors.map((sector) => <option key={sector}>{sector}</option>)}
                </select>
              </FormField>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3">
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
              Créer le dossier
            </button>
          </div>
        </div>

        <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-slate-100 text-[#334155]">
              <MapPin size={17} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#334155]">À savoir</h2>
              <p className="mt-1 text-[10px] text-slate-400">Avant de créer le dossier</p>
            </div>
          </div>
          <ul className="mt-5 space-y-3 text-[11px] leading-relaxed text-slate-500">
            <li className="flex gap-2"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#FDE047]" />Vérifiez que les numéros correspondent aux pièces du véhicule.</li>
            <li className="flex gap-2"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#FDE047]" />Les champs marqués d'un astérisque sont obligatoires.</li>
            <li className="flex gap-2"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#FDE047]" />Choisissez si le véhicule est « En règle » ou « Expiré ».</li>
          </ul>
          <p className="mt-5 rounded-xl bg-[#FFFDF9] p-3 text-[10px] leading-relaxed text-slate-500">
            Démonstration : les informations restent dans cette session et ne sont pas transmises à un serveur.
          </p>
        </aside>
      </form>
    </main>
  )
}
