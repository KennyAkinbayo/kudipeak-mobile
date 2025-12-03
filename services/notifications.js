// tappay/services/notifications.js
import { api } from "./api";

/**
 * GET /api/user/notifications
 * -> { txIncoming, txOutgoing, txFailed, security, marketing }
 */
export async function getNotificationSettings() {
  const res = await api.get("/api/user/notifications");
  return res.data; // return the whole object
}

/**
 * PUT /api/user/notifications
 * body can be partial:
 * { txIncoming?, txOutgoing?, txFailed?, security?, marketing? }
 * -> returns updated settings
 */
export async function updateNotificationSettings(patch) {
  const res = await api.put("/api/user/notifications", patch);
  return res.data;
}
