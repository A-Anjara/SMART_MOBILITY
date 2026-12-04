const TOKEN_REGEX = /^[A-Za-z0-9_-]{4,256}$/;

export function parseVehicleCode(raw) {
  if (!raw) return null;
  const text = String(raw).trim();

  // Cas 1 : un lien (https://...?code=HASH ou .../HASH)
  if (/^https?:\/\//i.test(text)) {
    const fromQuery = text.match(/[?&]code=([^&#]+)/i);
    if (fromQuery) {
      const value = decodeURIComponent(fromQuery[1]).trim();
      return TOKEN_REGEX.test(value) ? value : null;
    }
    const lastSegment = text.split(/[?#]/)[0].split("/").filter(Boolean).pop();
    return lastSegment && TOKEN_REGEX.test(lastSegment) ? lastSegment : null;
  }

  // Cas 2 : un hash seul (on ne change jamais la casse)
  return TOKEN_REGEX.test(text) ? text : null;
}