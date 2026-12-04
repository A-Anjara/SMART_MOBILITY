import nacl from "tweetnacl";

// Mettez ici la clé publique générée par votre backend (ou via .env EXPO_PUBLIC_ED25519_PUBLIC_KEY)
const PUBLIC_KEY_B64 ="ABijmNt2nwiQHRQ4GgJJcG1oaL2QeZ2wJQyTXL1EP7U=";

function base64ToUint8Array(base64) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, "");
  const len = clean.length;
  let bufferLength = (len * 3) / 4;
  if (clean[len - 1] === "=") bufferLength--;
  if (clean[len - 2] === "=") bufferLength--;

  const bytes = new Uint8Array(bufferLength);
  let p = 0;

  for (let i = 0; i < len; i += 4) {
    const encoded1 = chars.indexOf(clean[i]);
    const encoded2 = chars.indexOf(clean[i + 1]);
    const encoded3 = chars.indexOf(clean[i + 2]);
    const encoded4 = chars.indexOf(clean[i + 3]);

    bytes[p++] = (encoded1 << 2) | (encoded2 >> 4);
    if (encoded3 !== 64 && encoded3 !== -1) {
      bytes[p++] = ((encoded2 & 15) << 4) | (encoded3 >> 2);
    }
    if (encoded4 !== 64 && encoded4 !== -1) {
      bytes[p++] = ((encoded3 & 3) << 6) | (encoded4 & 63);
    }
  }
  return bytes;
}

function stringToUtf8Bytes(str) {
  const encoded = unescape(encodeURIComponent(str));
  const bytes = new Uint8Array(encoded.length);
  for (let i = 0; i < encoded.length; i++) {
    bytes[i] = encoded.charCodeAt(i);
  }
  return bytes;
}

function isDateExpired(dateStr) {
  if (!dateStr) return true;
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  return String(dateStr) < today;
}

/**
 * Vérifie hors-ligne la signature Ed25519 du QR code et contrôle toutes les dates d'expiration.
 */
export async function verifyVehicle(parsedQr) {
  if (!parsedQr || !parsedQr.canonicalMessage || !parsedQr.signatureBase64) {
    throw new Error("Format de QR code invalide.");
  }

  let isAuthentic = false;
  try {
    const messageBytes = stringToUtf8Bytes(parsedQr.canonicalMessage);
    const signatureBytes = base64ToUint8Array(parsedQr.signatureBase64);
    const publicKeyBytes = base64ToUint8Array(PUBLIC_KEY_B64);

    if (publicKeyBytes.length !== 32 || signatureBytes.length !== 64) {
      throw new Error("Clé publique ou signature mal formée.");
    }

    isAuthentic = nacl.sign.detached.verify(
      messageBytes,
      signatureBytes,
      publicKeyBytes
    );
  } catch {
    isAuthentic = false;
  }

  // Si la signature ne correspond pas aux données du QR code -> QR code falsifié !
  if (!isAuthentic) {
    return {
      authentic: false,
      expired: true,
      errors: ["Signature cryptographique invalide : ce QR code est falsifié ou non officiel."],
      vehicle: parsedQr.payload,
    };
  }

  // Vérification des dates d'expiration encodées dans le QR code
  const p = parsedQr.payload;
  const docs = p.docs || {};
  const errors = [];
  const currentYear = new Date().getFullYear();

  if (p.exp && isDateExpired(p.exp)) {
    errors.push(`Validité globale expirée depuis le ${p.exp}`);
  }

  if (p.cat === "TUK_TUK") {
    if (!docs.lic || isDateExpired(docs.lic)) {
      errors.push(`Licence municipale expirée (${docs.lic || "manquante"})`);
    }
    if (!docs.ass || isDateExpired(docs.ass)) {
      errors.push(`Assurance transport expirée (${docs.ass || "manquante"})`);
    }
    if (!docs.vt || isDateExpired(docs.vt)) {
      errors.push(`Visite technique expirée (${docs.vt || "manquante"})`);
    }
    if (!docs.pat || Number(docs.pat) < currentYear) {
      errors.push(`Patente annuelle non à jour (${docs.pat || "manquante"})`);
    }
  } else if (p.cat === "CYCLO_POUSSE") {
    if (!docs.vig || Number(docs.vig) < currentYear) {
      errors.push(`Vignette communale non à jour (${docs.vig || "manquante"})`);
    }
    if (!docs.vc || isDateExpired(docs.vc)) {
      errors.push(`Visite communale expirée (${docs.vc || "manquante"})`);
    }
  }

  return {
    authentic: true,
    expired: errors.length > 0,
    errors,
    vehicle: p,
  };
}
