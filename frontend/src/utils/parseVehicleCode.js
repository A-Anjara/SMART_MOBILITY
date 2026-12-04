/**
 * Sérialise un objet JSON de manière déterministe (clés triées récursivement, sans espaces)
 * pour correspondre exactement à `json.dumps(payload, sort_keys=True, separators=(",", ":"))` côté Django.
 */
export function canonicalJsonStringify(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJsonStringify(item)).join(",")}]`;
  }
  const sortedKeys = Object.keys(value).sort();
  const entries = sortedKeys.map(
    (k) => `${JSON.stringify(k)}:${canonicalJsonStringify(value[k])}`
  );
  return `{${entries.join(",")}}`;
}

/**
 * Parse le contenu brut scanné par la caméra.
 * Retourne { payloadSansSignature, signatureBase64, rawPayload } ou null si invalide.
 */
export function parseVehicleCode(raw) {
  if (!raw) return null;
  const text = String(raw).trim();

  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object") return null;

    const { sig, ...dataWithoutSig } = parsed;

    // Vérification minimale des champs attendus du ticket SMART MOBILITY 501
    if (!sig || typeof sig !== "string" || !dataWithoutSig.num || !dataWithoutSig.cin) {
      return null;
    }

    return {
      payload: dataWithoutSig,
      signatureBase64: sig,
      canonicalMessage: canonicalJsonStringify(dataWithoutSig),
    };
  } catch {
    return null;
  }
}
