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
    // supports either {hasPin:true} or { data: { hasPin:true } }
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
 * PUT /api/auth/change-password
 * body: { currentPassword, newPassword }
 * -> returns { ok: true } (or whatever your backend returns)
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
