import { useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, Check, Download } from "lucide-react";
import { API_URL } from "../config/api";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-xl border border-slate-200/90 bg-white/80 px-3 text-xs text-slate-700 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15";

function ReadOnlyField({ label, value }) {
  return (
    <label className="block text-[11px] font-semibold text-slate-600">
      {label}
      <input
        className={`${inputClassName} !bg-[#E7F2F2]/70 text-slate-500`}
        readOnly
        value={value ?? ""}
      />
    </label>
  );
}

function downloadTicketImage(base64DataUrl, municipalNumber) {
  if (!base64DataUrl) return;
  const link = document.createElement("a");
  link.href = base64DataUrl;
  link.download = `Ticket-${municipalNumber || "SMART-MOBILITY-501"}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function VehicleEditPage({ onCancel, onSave, vehicle }) {
  const [localites, setLocalites] = useState([]);
  const [arrondissement, setArrondissement] = useState("");
  const [localiteId, setLocaliteId] = useState("");
  const [loadingDetail, setLoadingDetail] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [conformityErrors, setConformityErrors] = useState(
    vehicle?.conformityErrors || []
  );

  const [formValues, setFormValues] = useState({
    typeCode: vehicle?.type || vehicle?.typeKey || "TUK_TUK",
    plate: vehicle?.plate === "—" ? "" : (vehicle?.plate ?? ""),
    chassis: vehicle?.chassis ?? "",
    ownerNom: "",
    ownerPrenom: "",
    phone: vehicle?.phone ?? "",
    adresseExacte: "",
    permisA: "",
    certificatCapacite: "",
    cahierChargesGeneral: true,
    cahierChargesParticulier: true,
    carteGrise: "",
    carteViolette: "",
    attestationConformite: false,
    typeLicence: "",
    dateExpirationLicence: "",
    dateExpirationAssurance: "",
    dateExpirationVisite: "",
    anneePatente: "",
    anneeVignette: "",
    dateExpirationVisiteCommunale: "",
  });

  useEffect(() => {
    if (!vehicle?.id) return undefined;
    let cancelled = false;

    Promise.all([
      fetch(`${API_URL}/api/localites/`).then((r) => r.json()),
      fetch(`${API_URL}/api/vehicules/${vehicle.id}/`).then((r) => r.json()),
    ])
      .then(([locData, detail]) => {
        if (cancelled) return;
        const locs = Array.isArray(locData.localites) ? locData.localites : [];
        setLocalites(locs);

        if (detail.error) {
          setErrorMessage(detail.error);
          return;
        }

        setConformityErrors(detail.conformityErrors || []);

        if (detail.localiteId) {
          const found = locs.find((l) => l.id === detail.localiteId);
          if (found) {
            setArrondissement(found.arrondissement);
            setLocaliteId(String(found.id));
          }
        }

        const raw = detail.rawDates || {};
        const docs = detail.documents || {};

        setFormValues({
          typeCode: detail.typeKey || "TUK_TUK",
          plate: detail.plate === "—" ? "" : detail.plate,
          chassis: detail.chassis || "",
          ownerNom: detail.ownerNom || "",
          ownerPrenom: detail.ownerPrenom || "",
          phone: detail.phone || "",
          adresseExacte: detail.adresseExacte || "",
          permisA: detail.permisA === "—" ? "" : detail.permisA,
          certificatCapacite:
            detail.certificatCapacite === "—" ? "" : detail.certificatCapacite,
          cahierChargesGeneral: Boolean(detail.cahierChargesGeneral),
          cahierChargesParticulier: Boolean(detail.cahierChargesParticulier),
          carteGrise: docs.carteGrise === "—" ? "" : docs.carteGrise,
          carteViolette: docs.carteViolette === "—" ? "" : docs.carteViolette,
          attestationConformite: Boolean(detail.attestationConformite),
          typeLicence: raw.typeLicence || "",
          dateExpirationLicence: raw.expirationLicence || "",
          dateExpirationAssurance: raw.expirationAssurance || "",
          dateExpirationVisite: raw.expirationVisite || "",
          anneePatente: raw.anneePatente || "",
          anneeVignette: raw.anneeVignette || "",
          dateExpirationVisiteCommunale: raw.expirationVisiteCommunale || "",
        });
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMessage("Impossible de charger les détails complets du dossier.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [vehicle?.id]);

  if (!vehicle) {
    return (
      <div className="relative isolate min-h-full overflow-hidden bg-transparent font-sans text-slate-800 antialiased">
        <main className="sm-rise mx-auto max-w-[1120px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <p className="rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-700">
            Aucun dossier véhicule n’a été sélectionné.
          </p>
          <button
            className="mt-4 inline-flex items-center gap-2 -ml-3 rounded-full px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white/70 hover:text-[#0B2B33]"
            onClick={onCancel}
            type="button"
          >
            <ArrowLeft size={15} />
            Retour au registre
          </button>
        </main>
      </div>
    );
  }

  const isTukTuk = formValues.typeCode === "TUK_TUK";
  const arrondissements = [
    ...new Set(localites.map((localite) => localite.arrondissement)),
  ];
  const fokontanyOptions = localites.filter(
    (localite) => localite.arrondissement === arrondissement
  );

  function updateField(field, value) {
    setFormValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSaving(true);

    try {
      const response = await fetch(`${API_URL}/api/vehicules/${vehicle.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formValues,
          localite_id: localiteId ? Number(localiteId) : null,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `Erreur HTTP ${response.status}`);
      }

      // Téléchargement automatique du nouveau ticket QR signé avec les nouvelles dates
      if (result.ticket?.ticketImageBase64) {
        downloadTicketImage(
          result.ticket.ticketImageBase64,
          vehicle.municipalNumber
        );
      }

      onSave(result);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Erreur lors de la sauvegarde."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="relative isolate min-h-full overflow-hidden bg-transparent font-sans text-slate-800 antialiased">
      <main className="sm-rise mx-auto max-w-[1120px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
        <button
          className="mb-5 inline-flex items-center gap-2 -ml-3 rounded-full px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white/70 hover:text-[#0B2B33]"
          onClick={onCancel}
          type="button"
        >
          <ArrowLeft size={15} />
          Retour au registre
        </button>

        <div className="mb-6">
          <p className="text-[0.8125rem] font-semibold text-teal-800">
            Dossier véhicule · {vehicle.municipalNumber}
          </p>
          <h2 className="sm-titre mt-1.5 text-[clamp(1.75rem,4vw,2.75rem)] font-extralight leading-[1.08] tracking-[-0.03em] text-[#0B2B33]">
            Renouveler et modifier le dossier
          </h2>
        </div>

        {/* Rappel des anomalies détectées à régulariser */}
        {conformityErrors.length > 0 && (
          <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50/90 p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-rose-800">
              <AlertTriangle size={16} />
              <span>Anomalies à régulariser ({conformityErrors.length})</span>
            </div>
            <ul className="mt-2 space-y-1 pl-6 text-xs text-rose-700 list-disc">
              {conformityErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <section className="rounded-3xl border border-white/80 bg-white/70 backdrop-blur-md shadow-[0_1px_0_0_rgba(255,255,255,0.95)_inset,0_14px_32px_-18px_rgba(11,43,51,0.35)] p-5 sm:p-6">
          {loadingDetail ? (
            <p className="py-12 text-center text-xs text-slate-500">
              Chargement des dates et documents du dossier…
            </p>
          ) : (
            <form onSubmit={handleSave} className="space-y-6">
              {/* Section 1 : Renouvellement des documents & autorisations */}
              <div>
                <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                  1. Autorisations & Renouvellement des documents
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <ReadOnlyField
                    label="Catégorie"
                    value={isTukTuk ? "Tuk-Tuk / Bajaj" : "Cyclo-pousse"}
                  />
                                    <ReadOnlyField
                    label="N° municipal"
                    value={vehicle.municipalNumber}
                  />
                  <label className="block text-[11px] font-semibold text-slate-600">
                    N° de châssis
                    <input
                      className={inputClassName}
                      onChange={(e) => updateField("chassis", e.target.value)}
                      value={formValues.chassis}
                    />
                  </label>

                  {isTukTuk ? (
                    <>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Immatriculation
                        <input
                          className={inputClassName}
                          onChange={(e) => updateField("plate", e.target.value)}
                          value={formValues.plate}
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        N° Carte grise
                        <input
                          className={inputClassName}
                          onChange={(e) =>
                            updateField("carteGrise", e.target.value)
                          }
                          value={formValues.carteGrise}
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Type de licence
                        <select
                          className={inputClassName}
                          onChange={(e) =>
                            updateField("typeLicence", e.target.value)
                          }
                          value={formValues.typeLicence}
                        >
                          <option value="">Sélectionner</option>
                          <option value="PROVISOIRE_1">
                            1ère Licence Provisoire
                          </option>
                          <option value="PROVISOIRE_2">
                            2ème Licence Provisoire
                          </option>
                          <option value="DEFINITIVE">Licence Définitive</option>
                        </select>
                      </label>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Expiration Licence municipale
                        <input
                          className={inputClassName}
                          onChange={(e) =>
                            updateField("dateExpirationLicence", e.target.value)
                          }
                          type="date"
                          value={formValues.dateExpirationLicence}
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Expiration Assurance transport
                        <input
                          className={inputClassName}
                          onChange={(e) =>
                            updateField(
                              "dateExpirationAssurance",
                              e.target.value
                            )
                          }
                          type="date"
                          value={formValues.dateExpirationAssurance}
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Expiration Visite technique
                        <input
                          className={inputClassName}
                          onChange={(e) =>
                            updateField("dateExpirationVisite", e.target.value)
                          }
                          type="date"
                          value={formValues.dateExpirationVisite}
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Année de patente payée
                        <input
                          className={inputClassName}
                          onChange={(e) =>
                            updateField("anneePatente", e.target.value)
                          }
                          placeholder="ex. 2026"
                          type="number"
                          value={formValues.anneePatente}
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        N° Permis A (Chauffeur)
                        <input
                          className={inputClassName}
                          onChange={(e) =>
                            updateField("permisA", e.target.value)
                          }
                          value={formValues.permisA}
                        />
                      </label>
                      {formValues.typeLicence === "DEFINITIVE" && (
                        <>
                          <label className="block text-[11px] font-semibold text-slate-600">
                            N° Carte violette
                            <input
                              className={inputClassName}
                              onChange={(e) =>
                                updateField("carteViolette", e.target.value)
                              }
                              value={formValues.carteViolette}
                            />
                          </label>
                          <label className="block text-[11px] font-semibold text-slate-600">
                            Attestation de conformité
                            <select
                              className={inputClassName}
                              onChange={(e) =>
                                updateField(
                                  "attestationConformite",
                                  e.target.value === "true"
                                )
                              }
                              value={String(formValues.attestationConformite)}
                            >
                              <option value="true">Validée (Oui)</option>
                              <option value="false">Non validée (Non)</option>
                            </select>
                          </label>
                        </>
                      )}
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Cahier des charges particulier
                        <select
                          className={inputClassName}
                          onChange={(e) =>
                            updateField(
                              "cahierChargesParticulier",
                              e.target.value === "true"
                            )
                          }
                          value={String(formValues.cahierChargesParticulier)}
                        >
                          <option value="true">Signé (Oui)</option>
                          <option value="false">Non signé (Non)</option>
                        </select>
                      </label>
                    </>
                  ) : (
                    <>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Année Vignette communale
                        <input
                          className={inputClassName}
                          onChange={(e) =>
                            updateField("anneeVignette", e.target.value)
                          }
                          placeholder="ex. 2026"
                          type="number"
                          value={formValues.anneeVignette}
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Expiration Visite communale
                        <input
                          className={inputClassName}
                          onChange={(e) =>
                            updateField(
                              "dateExpirationVisiteCommunale",
                              e.target.value
                            )
                          }
                          type="date"
                          value={formValues.dateExpirationVisiteCommunale}
                        />
                      </label>
                    </>
                  )}

                  <label className="block text-[11px] font-semibold text-slate-600">
                    N° Certificat de capacité
                    <input
                      className={inputClassName}
                      onChange={(e) =>
                        updateField("certificatCapacite", e.target.value)
                      }
                      value={formValues.certificatCapacite}
                    />
                  </label>

                  <label className="block text-[11px] font-semibold text-slate-600">
                    Cahier des charges général
                    <select
                      className={inputClassName}
                      onChange={(e) =>
                        updateField(
                          "cahierChargesGeneral",
                          e.target.value === "true"
                        )
                      }
                      value={String(formValues.cahierChargesGeneral)}
                    >
                                            <option value="true">Signé (Oui)</option>
                      <option value="false">Non signé (Non)</option>
                    </select>
                  </label>
                </div>
              </div>

              {/* Section 2 : Propriétaire & Localisation */}
              <div className="border-t border-slate-200/80 pt-5">
                <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                  2. Propriétaire et localisation
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Nom du propriétaire
                    <input
                      className={inputClassName}
                      onChange={(e) => updateField("ownerNom", e.target.value)}
                      value={formValues.ownerNom}
                    />
                  </label>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Prénom(s) du propriétaire
                    <input
                      className={inputClassName}
                      onChange={(e) =>
                        updateField("ownerPrenom", e.target.value)
                      }
                      value={formValues.ownerPrenom}
                    />
                  </label>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Téléphone
                    <input
                      className={inputClassName}
                      onChange={(e) => updateField("phone", e.target.value)}
                      value={formValues.phone}
                    />
                  </label>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Arrondissement
                    <select
                      className={inputClassName}
                      onChange={(e) => {
                        setArrondissement(e.target.value);
                        setLocaliteId("");
                      }}
                      value={arrondissement}
                    >
                      <option value="">Choisir un arrondissement</option>
                      {arrondissements.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Fokontany
                    <select
                      className={inputClassName}
                      disabled={!arrondissement}
                      onChange={(e) => setLocaliteId(e.target.value)}
                      value={localiteId}
                    >
                      <option value="">Choisir un fokontany</option>
                      {fokontanyOptions.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.fokontany}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Adresse exacte
                    <input
                      className={inputClassName}
                      onChange={(e) =>
                        updateField("adresseExacte", e.target.value)
                      }
                      value={formValues.adresseExacte}
                    />
                  </label>
                </div>
              </div>

              {errorMessage && (
                <p
                  className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
                  role="alert"
                >
                  {errorMessage}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  className="rounded-full border border-slate-200 bg-white/80 px-5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-white"
                  onClick={onCancel}
                  type="button"
                >
                  Annuler
                </button>
                <button
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B2B33] px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-teal-900/20 transition hover:bg-teal-700 disabled:opacity-60"
                  disabled={isSaving}
                  type="submit"
                >
                  <Check size={15} />
                  {isSaving
                    ? "Enregistrement..."
                    : "Enregistrer & Télécharger le nouveau Ticket"}
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
