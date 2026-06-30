// tappay/services/user.js
import { api } from "./api";

/**
 * 🔹 Get minimal auth user info (basic)
 * GET /api/auth/me
 */
export async function meApi() {
  const res = await api.get("/api/auth/me");
  return res.data; // { id, email, ... }
}

/**
 * 🔹 Get extended user info (full profile)
 * GET /api/user/me
 */
export async function getMeUser() {
  const res = await api.get("/api/user/me");
  return res.data; // { email, handle, firstName, middleName, lastName, ... }
}

/**
 * 🔹 Update name fields
 * PUT /api/auth/me
 */
export async function updateNameSplit({ firstName, middleName, lastName }) {
  const res = await api.put("/api/auth/me", {
    firstName,
    middleName,
    lastName,
  });
  return res.data;
}

/**
 * 🔹 Update email
 * PUT /api/auth/me
 *
 * NOTE: Backend must accept { email } and enforce uniqueness.
 * If it returns 409 or message like "email already in use", the UI will show it.
 */
export async function updateEmail({ email, firstName, middleName, lastName }) {
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();

  const res = await api.put("/api/auth/me", {
    email: cleanEmail,
    firstName: String(firstName || "").trim(),
    middleName: middleName ? String(middleName).trim() : null,
    lastName: String(lastName || "").trim(),
  });

  return res.data;
}

/**
 * 🔹 Check handle (CashTag) availability
 * GET /api/user/handle/check?handle=...
 */
export async function checkHandleAvailability(handle) {
  const clean = String(handle || "")
    .trim()
    .replace(/^[@$]+/, "");
  const res = await api.get(`/api/user/handle/check?handle=${clean}`);
  return res.data; // { ok: boolean, reason?: 'taken'|'revert'|'invalid'|'same'|'historical' }
}

/**
 * 🔹 Update @handle (CashTag)
 * PATCH /api/user/handle
 */
export async function updateHandle(handle) {
  const clean = String(handle || "")
    .trim()
    .replace(/^[@$]+/, "");
  const res = await api.patch("/api/user/handle", { handle: clean });
  return res.data;
}

/**
 * 🔹 Recent recipients
 * GET /api/user/recipients/recent
 */
export async function getRecentRecipients() {
  const res = await api.get("/api/user/recipients/recent");
  return res.data?.recent || [];
}

export async function searchRecipients(query) {
  const res = await api.get("/api/user/search", {
    params: { q: query },
  });

  return res.data?.results || [];
}
