import { useEffect, useState } from "react"
import { ArrowLeft, CarFront, Check, MapPin, UserRound } from "lucide-react"
import { API_URL } from "../config/api"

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

const initialIdentity = {
  owner: { nom: "", prenom: "", cin: "", telephone: "" },
  driver: { nom: "", prenom: "", cin: "", telephone: "" },
}

export default function VehicleRegistrationPage({ onCancel, onRegister }) {
  const [category, setCategory] = useState("")
  const [licenceType, setLicenceType] = useState("")
  const [samePerson, setSamePerson] = useState(false)
  const [identity, setIdentity] = useState(initialIdentity)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [localites, setLocalites] = useState([])
  const [localitesError, setLocalitesError] = useState("")
  const [arrondissement, setArrondissement] = useState("")
  const [fokontany, setFokontany] = useState("")

  useEffect(() => {
    let cancelled = false
    fetch(`${API_URL}/api/localites/`, { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.headers.get("content-type")?.includes("application/json")) {
          throw new Error(`Réponse inattendue de l'API localités (HTTP ${response.status}).`)
        }
        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status} lors du chargement des localités.`)
        }
        return response.json()
      })
      .then((data) => {
        if (!Array.isArray(data.localites)) {
          throw new Error("La réponse de l'API ne contient pas la liste des localités.")
        }
        if (!cancelled) {
          setLocalites(data.localites)
          if (data.localites.length === 0) {
            setLocalitesError("Aucun arrondissement ou fokontany n'est enregistré dans la base.")
          }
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
  }, [])

  function updateIdentity(role, field, value) {
    setIdentity((current) => ({
      ...current,
      [role]: { ...current[role], [field]: value },
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage("")
    setIsSubmitting(true)
    const formData = new FormData(event.currentTarget)

    try {
      const csrfResponse = await fetch(`${API_URL}/api/csrf/`, {
        credentials: "same-origin",
      })
      if (!csrfResponse.ok) {
        throw new Error(`Impossible d'initialiser la protection du formulaire (HTTP ${csrfResponse.status}).`)
      }
      if (!csrfResponse.headers.get("content-type")?.includes("application/json")) {
        throw new Error("L'API CSRF a renvoyé une réponse inattendue. Vérifiez le proxy vers Django.")
      }
      const { csrfToken } = await csrfResponse.json()
      const response = await fetch(`${API_URL}/api/vehicules/inscription/`, {
        method: "POST",
        body: formData,
        credentials: "same-origin",
        headers: { "X-CSRFToken": csrfToken },
      })
      if (!response.headers.get("content-type")?.includes("application/json")) {
        throw new Error(`L'API a renvoyé une réponse inattendue (HTTP ${response.status}). Vérifiez la configuration CSRF de Django.`)
      }
      const result = await response.json()

      if (!response.ok) {
        const fieldErrors = Object.values(result.errors ?? {})
          .flat()
          .map((error) => typeof error === "string" ? error : error.message)
          .filter(Boolean)
        throw new Error(fieldErrors.join(" ") || result.error || `L'inscription a échoué (HTTP ${response.status}).`)
      }

      onRegister(result.vehicle)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Une erreur inattendue est survenue.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const isTukTuk = category === "TUK_TUK"
  const isDefinitive = licenceType === "DEFINITIVE"
  const arrondissements = [...new Set(localites.map((localite) => localite.arrondissement))]
  const fokontanyOptions = localites.filter(
    (localite) => localite.arrondissement === arrondissement,
  )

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
          Créez le dossier du véhicule, du propriétaire et du conducteur avec leurs autorisations.
        </p>
      </div>

      <form className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3" onSubmit={handleSubmit}>
        <div className="space-y-5 xl:col-span-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
            <SectionHeading Icon={CarFront} number="01" title="Véhicule et autorisations" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Catégorie" name="categorie" required>
                <select
                  className={fieldClassName}
                  id="categorie"
                  name="categorie"
                  onChange={(event) => {
                    setCategory(event.target.value)
                    setLicenceType("")
                  }}
                  required
                  value={category}
                >
                  <option value="">Sélectionner une catégorie</option>
                  <option value="TUK_TUK">Tuk-Tuk / Bajaj</option>
                  <option value="CYCLO_POUSSE">Cyclo-pousse</option>
                </select>
              </FormField>
              <FormField label="Numéro de châssis" name="numero_chassis" required>
                <input
                  autoComplete="off"
                  className={fieldClassName}
                  id="numero_chassis"
                  maxLength={50}
                  name="numero_chassis"
                  required
                />
              </FormField>

              {isTukTuk && (
                <>
                  <FormField label="Immatriculation" name="plaque_immatriculation" required>
                    <input className={fieldClassName} id="plaque_immatriculation" maxLength={20} name="plaque_immatriculation" required />
                  </FormField>
                  <FormField label="Numéro de carte grise" name="numero_carte_grise" required>
                    <input className={fieldClassName} id="numero_carte_grise" maxLength={50} name="numero_carte_grise" required />
                  </FormField>
                  <FormField label="Type de licence" name="type_licence" required>
                    <select
                      className={fieldClassName}
                      id="type_licence"
                      name="type_licence"
                      onChange={(event) => setLicenceType(event.target.value)}
                      required
                      value={licenceType}
                    >
                      <option value="">Sélectionner une licence</option>
                      <option value="PROVISOIRE_1">1ère licence provisoire</option>
                      <option value="PROVISOIRE_2">2ème licence provisoire</option>
                      <option value="DEFINITIVE">Licence définitive</option>
                    </select>
                  </FormField>
                  <FormField label="Expiration de la licence" name="date_expiration_licence" required>
                    <input className={fieldClassName} id="date_expiration_licence" name="date_expiration_licence" type="date" required />
                  </FormField>
                  <FormField label="Expiration de l'assurance" name="date_expiration_assurance" required>
                    <input className={fieldClassName} id="date_expiration_assurance" name="date_expiration_assurance" type="date" required />
                  </FormField>
                  <FormField label="Expiration de la visite technique" name="date_expiration_visite_technique" required>
                    <input className={fieldClassName} id="date_expiration_visite_technique" name="date_expiration_visite_technique" type="date" required />
                  </FormField>
                  <FormField label="Année de patente" name="annee_patente" required>
                    <input className={fieldClassName} id="annee_patente" min="1" name="annee_patente" type="number" required />
                  </FormField>
                  <FormField label="Numéro du permis A" name="numero_permis_a" required>
                    <input className={fieldClassName} id="numero_permis_a" maxLength={50} name="numero_permis_a" required />
                  </FormField>
                  {isDefinitive && (
                    <>
                      <FormField label="Numéro de carte violette" name="numero_carte_violette" required>
                        <input className={fieldClassName} id="numero_carte_violette" maxLength={50} name="numero_carte_violette" required />
                      </FormField>
                      <FormField label="Attestation de conformité validée ?" name="attestation_conformite" required>
                        <select className={fieldClassName} id="attestation_conformite" name="attestation_conformite" required defaultValue="">
                          <option value="">Choisir</option>
                          <option value="true">Oui</option>
                          <option value="false">Non</option>
                        </select>
                      </FormField>
                    </>
                  )}
                  <FormField label="Cahier des charges particulier signé ?" name="cahier_charges_particulier_signe" required>
                    <select className={fieldClassName} id="cahier_charges_particulier_signe" name="cahier_charges_particulier_signe" required defaultValue="">
                      <option value="">Choisir</option>
                      <option value="true">Oui</option>
                      <option value="false">Non</option>
                    </select>
                  </FormField>
                </>
              )}

              {category === "CYCLO_POUSSE" && (
                <>
                  <FormField label="Année de vignette communale" name="annee_vignette_communale" required>
                    <input className={fieldClassName} id="annee_vignette_communale" min="1" name="annee_vignette_communale" type="number" required />
                  </FormField>
                  <FormField label="Expiration de la visite communale" name="date_expiration_visite_communale" required>
                    <input className={fieldClassName} id="date_expiration_visite_communale" name="date_expiration_visite_communale" type="date" required />
                  </FormField>
                </>
              )}

              <FormField label="Cahier des charges général signé ?" name="cahier_charges_general_signe" required>
                <select className={fieldClassName} id="cahier_charges_general_signe" name="cahier_charges_general_signe" required defaultValue="">
                  <option value="">Choisir</option>
                  <option value="true">Oui</option>
                  <option value="false">Non</option>
                </select>
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
            <SectionHeading Icon={UserRound} number="02" title="Propriétaire et conducteur" />
            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["nom", "Nom", "proprietaire_nom"],
                ["prenom", "Prénom(s)", "proprietaire_prenom"],
                ["cin", "Numéro CIN", "proprietaire_cin"],
                ["telephone", "Téléphone", "proprietaire_telephone"],
              ].map(([field, label, name]) => (
                <FormField key={name} label={`Propriétaire — ${label}`} name={name} required>
                  <input
                    autoComplete={field === "telephone" ? "tel" : "off"}
                    className={fieldClassName}
                    id={name}
                    maxLength={field === "cin" ? 20 : field === "telephone" ? 20 : 100}
                    name={name}
                    onChange={(event) => updateIdentity("owner", field, event.target.value)}
                    required
                    value={identity.owner[field]}
                  />
                </FormField>
              ))}
            </div>

            <label className="mb-4 flex items-start gap-2 rounded-xl bg-[#FFFDF9] p-3 text-[11px] font-medium text-slate-600">
              <input
                checked={samePerson}
                className="mt-0.5 accent-[#334155]"
                name="conducteur_identique"
                onChange={(event) => setSamePerson(event.target.checked)}
                type="checkbox"
              />
              Le propriétaire est également le conducteur
            </label>

            <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Conducteur principal</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["nom", "Nom"],
                ["prenom", "Prénom(s)"],
                ["cin", "Numéro CIN"],
                ["telephone", "Téléphone"],
              ].map(([field, label]) => {
                const name = `conducteur_${field}`
                return (
                  <FormField key={name} label={label} name={name} required>
                    <input
                      autoComplete={field === "telephone" ? "tel" : "off"}
                      className={fieldClassName}
                      disabled={samePerson}
                      id={name}
                      maxLength={field === "cin" ? 20 : field === "telephone" ? 20 : 100}
                      name={name}
                      onChange={(event) => updateIdentity("driver", field, event.target.value)}
                      required={!samePerson}
                      value={samePerson ? identity.owner[field] : identity.driver[field]}
                    />
                  </FormField>
                )
              })}
              <FormField label="Photo du conducteur" name="photo_conducteur" required>
                <input
                  accept="image/*"
                  className={`${fieldClassName} pt-2`}
                  id="photo_conducteur"
                  name="photo_conducteur"
                  required
                  type="file"
                />
              </FormField>
              <FormField label="Numéro du certificat de capacité" name="numero_certificat_capacite" required>
                <input className={fieldClassName} id="numero_certificat_capacite" maxLength={50} name="numero_certificat_capacite" required />
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(51,65,85,0.035)] sm:p-6">
            <SectionHeading Icon={MapPin} number="03" title="Localisation du propriétaire" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Arrondissement" name="arrondissement">
                <select
                  className={fieldClassName}
                  id="arrondissement"
                  name="arrondissement"
                  onChange={(event) => {
                    setArrondissement(event.target.value)
                    setFokontany("")
                  }}
                  value={arrondissement}
                >
                  <option value="">Choisir un arrondissement</option>
                  {arrondissements.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </FormField>
              <FormField label="Fokontany" name="fokontany">
                <select
                  className={fieldClassName}
                  disabled={!arrondissement}
                  id="fokontany"
                  name="localite_id"
                  onChange={(event) => setFokontany(event.target.value)}
                  value={fokontany}
                >
                  <option value="">Choisir un fokontany</option>
                  {fokontanyOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.fokontSany}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Adresse exacte" name="adresse_exacte">
                <input className={fieldClassName} id="adresse_exacte" maxLength={255} name="adresse_exacte" />
              </FormField>
            </div>
            {localitesError && (
              <p className="mt-3 text-[10px] font-medium text-rose-600" role="alert">{localitesError}</p>
            )}
          </section>

          {errorMessage && (
            <p className="rounded-lg bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700" role="alert">
              {errorMessage}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              onClick={onCancel}
              type="button"
            >
              Annuler
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-lg bg-[#334155] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              <Check size={15} />
              {isSubmitting ? "Enregistrement..." : "Enregistrer dans la base"}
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
            <li className="flex gap-2"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#FDE047]" />Le numéro municipal est attribué automatiquement.</li>
            <li className="flex gap-2"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#FDE047]" />La conformité détermine le statut « En règle » ou « Expiré ».</li>
            <li className="flex gap-2"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#FDE047]" />La photo du conducteur et ses pièces sont obligatoires.</li>
          </ul>
          <p className="mt-5 rounded-xl bg-[#FFFDF9] p-3 text-[10px] leading-relaxed text-slate-500">
            Les informations et la photo seront enregistrées dans la base de données du serveur.
          </p>
        </aside>
      </form>
    </main>
  )
}
