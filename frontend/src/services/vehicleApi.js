import db from "../../db.json"; // fallback offline / simulation interne

const API_HOST = process.env.EXPO_PUBLIC_API_HOST?.replace(/\/$/, "");
const API_STYLE = process.env.EXPO_PUBLIC_API_STYLE || "json-server";
const USE_MOCK = !API_HOST;
const TIMEOUT_MS = 10000;

export class ApiError extends Error {
  // code : "NOT_FOUND" | "NETWORK" | "TIMEOUT" | "SERVER"
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ---------- 1. SIMULATION INTERNE ---------- */
async function mockVerify(hash) {
  await wait(1200);
  const vehicle = db.vehicles.find((item) => item.hash === hash);
  if (!vehicle) throw new ApiError("NOT_FOUND", "Véhicule introuvable");
  return { valid: true, vehicle };
}

/* ---------- 2. RÉSEAU LOCAL OU API RÉELLE ---------- */
async function remoteVerify(hash) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    let response;

    if (API_STYLE === "json-server") {
      response = await fetch(
        `${API_HOST}/vehicles?hash=${encodeURIComponent(hash)}`,
        { headers: { Accept: "application/json" }, signal: controller.signal },
      );

      if (!response.ok) {
        throw new ApiError("SERVER", `Erreur serveur (${response.status})`);
      }

      const vehicles = await response.json();
      if (!Array.isArray(vehicles) || vehicles.length === 0) {
        throw new ApiError("NOT_FOUND", "Véhicule introuvable");
      }
      return { valid: true, vehicle: vehicles[0] };
    }

    response = await fetch(`${API_HOST}/api/vehicles/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ hash }),
      signal: controller.signal,
    });

    if (response.status === 404) {
      throw new ApiError("NOT_FOUND", "Véhicule introuvable");
    }
    if (!response.ok) {
      throw new ApiError("SERVER", `Erreur serveur (${response.status})`);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === "AbortError") {
      throw new ApiError("TIMEOUT", "Le serveur met trop de temps à répondre");
    }
    throw new ApiError("NETWORK", "Impossible de joindre le serveur");
  } finally {
    clearTimeout(timer);
  }
}

export function verifyVehicle(hash) {
  return USE_MOCK ? mockVerify(hash) : remoteVerify(hash);
}

export const isMockMode = USE_MOCK;
