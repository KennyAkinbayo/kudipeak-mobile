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
    return Boolean(res?.data?.hasPin ?? res?.data?.data?.hasPin);
  } catch (e) {
    throw asError(e, "Unable to load PIN status");
  }
}

/**
 * POST /api/user/pin/set
 * - If user already has a PIN: { currentPin, newPin }
 * - If user has no PIN: { newPin }
 */
export async function setPin({ currentPin, newPin }) {
  try {
    const body = {};
    if (currentPin != null && String(currentPin).trim() !== "") {
      body.currentPin = String(currentPin).trim();
    }
    body.newPin = String(newPin).trim();

    if (!/^\d{4}$/.test(body.newPin)) throw new Error("PIN must be 4 digits.");
    if (body.currentPin && !/^\d{4}$/.test(body.currentPin))
      throw new Error("Current PIN must be 4 digits.");

    const res = await api.post("/api/user/pin/set", body);
    return res.data;
  } catch (e) {
    throw asError(e, "Failed to save PIN");
  }
}

/** POST /api/user/pin/verify */
export async function verifyPin(pin) {
  try {
    const value = String(pin).trim();
    if (!/^\d{4}$/.test(value)) throw new Error("PIN must be 4 digits.");
    const res = await api.post("/api/user/pin/verify", { pin: value });
    return Boolean(res?.data?.ok === true);
  } catch (e) {
    throw asError(e, "PIN verification failed");
  }
}

/** PATCH /api/user/pin/require */
export async function toggleRequirePin(requirePin) {
  try {
    const res = await api.patch("/api/user/pin/require", {
      requirePin: !!requirePin,
    });
    return res.data;
  } catch (e) {
    throw asError(e, "Failed to update PIN requirement");
  }
}

/**
 * ✅ Forgot PIN (SECURE)
 * POST /api/pin/forgot
 * Auth-bound: backend sends code to the LOGGED-IN user's email on file.
 * No email is accepted from the client.
 */
export async function requestPinResetCode() {
  try {
    const res = await api.post("/api/pin/forgot", {}); // no body needed
    return res?.data;
  } catch (e) {
    throw asError(e, "Could not request PIN reset code");
  }
}

/**
 * ✅ Reset PIN with code (SECURE)
 * POST /api/pin/reset
 * Auth-bound: identifies user from token; body: { code, newPin }
 */
export async function resetPinWithCode({ code, newPin }) {
  try {
    const cleanCode = String(code || "").trim();
    const cleanPin = String(newPin || "").trim();

    if (!/^\d{6}$/.test(cleanCode)) throw new Error("Code must be 6 digits.");
    if (!/^\d{4}$/.test(cleanPin)) throw new Error("PIN must be 4 digits.");

    const res = await api.post("/api/pin/reset", {
      code: cleanCode,
      newPin: cleanPin,
    });
    return res?.data;
  } catch (e) {
    throw asError(e, "Could not reset PIN");
  }
}

/**
 * PUT /api/auth/change-password
 * body: { currentPassword, newPassword }
 */
export async function changePassword({ currentPassword, newPassword }) {
  try {
    const res = await api.put("/api/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return res.data;
  } catch (e) {
    throw asError(e, "Could not change password");
  }
}
