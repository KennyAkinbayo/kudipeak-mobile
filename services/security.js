// tappay/services/security.js
import { api } from "./api";

/** Normalize backend errors → throw Error(message) */
function asError(e, fallback = "Request failed") {
  const msg =
    e?.response?.data?.error ??
    e?.response?.data?.message ??
    e?.message ??
    fallback;
  return new Error(String(msg));
}

/** GET /api/user/pin/status → boolean (hasPin) */
export async function getPinStatus() {
  try {
    const res = await api.get("/api/user/pin/status");
    return Boolean(res?.data?.hasPin);
  } catch (e) {
    throw asError(e, "Unable to load PIN status");
  }
}

/**
 * POST /api/user/pin/set
 * - If user already has a PIN: { currentPin, newPin }
 * - If user has no PIN: { newPin }
 * Returns: { message, hasPin }
 */
export async function setPin({ currentPin, newPin }) {
  try {
    const body = {};
    if (currentPin != null && currentPin !== "") {
      body.currentPin = String(currentPin).trim();
    }
    body.newPin = String(newPin).trim();

    // client guard (exactly 4 digits as per server)
    if (!/^\d{4}$/.test(body.newPin)) {
      throw new Error("PIN must be exactly 4 digits.");
    }
    if (body.currentPin && !/^\d{4}$/.test(body.currentPin)) {
      throw new Error("Current PIN must be exactly 4 digits.");
    }

    const res = await api.post("/api/user/pin/set", body);
    return res.data; // { message: "PIN saved.", hasPin: true }
  } catch (e) {
    throw asError(e, "Failed to save PIN");
  }
}

/**
 * POST /api/user/pin/verify { pin }
 * Returns: boolean (true if ok)
 */
export async function verifyPin(pin) {
  try {
    const value = String(pin).trim();
    if (!/^\d{4}$/.test(value)) {
      throw new Error("PIN must be 4 digits.");
    }
    const res = await api.post("/api/user/pin/verify", { pin: value });
    return Boolean(res?.data?.ok === true);
  } catch (e) {
    // If backend returns {ok:false, error:"..."} as 200, we still map it above.
    throw asError(e, "PIN verification failed");
  }
}

// add (if missing):
export async function toggleRequirePin(requirePin) {
  const res = await api.patch("/api/user/pin/require", {
    requirePin: !!requirePin,
  });
  return res.data; // { message, requirePin }
}
