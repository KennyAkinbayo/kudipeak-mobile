// tappay/services/limits.js
import { api } from "./api";

/**
 * GET /api/user/limits
 * Backend returns something like: { send: number, cashout: number }
 * or sometimes { sendLimit, cashoutLimit } depending on version.
 */
export async function getLimits() {
  const res = await api.get("/api/user/limits");
  const data = res.data || {};

  const send = Number(data.send ?? data.sendLimit ?? 0) || 0;

  const cashout = Number(data.cashout ?? data.cashoutLimit ?? 0) || 0;

  return { send, cashout };
}

/**
 * PUT /api/user/limits
 * body: { send?: number, cashout?: number }
 *
 * - 0 or empty ⇒ means “no limit”
 */
export async function updateLimits({ send, cashout }) {
  const body = {};
  if (send !== undefined && send !== null && send !== "") {
    body.send = Number(send);
  }
  if (cashout !== undefined && cashout !== null && cashout !== "") {
    body.cashout = Number(cashout);
  }

  const res = await api.put("/api/user/limits", body);
  return res.data; // { message: "Limits updated", send, cashout } (per backend)
}
