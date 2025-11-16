// tappay/services/withdrawals.js
import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";
import { api } from "./api";

/**
 * POST /api/wallet/withdraw
 * @param {Object} payload - { amount:number, note?:string, pin?:string }
 * @returns {Promise<{message:string, newBalance?:number}>}
 */
export async function withdraw({ amount, note, pin }) {
  const idempotencyKey = uuidv4();

  try {
    const res = await api.post(
      "/api/wallet/withdraw",
      { amount, note, pin },
      {
        headers: {
          "Idempotency-Key": idempotencyKey,
          "Cache-Control": "no-store",
        },
      }
    );
    return res.data;
  } catch (e) {
    // Normalize common server messages
    const raw =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      e?.message ||
      "Withdraw failed";
    throw new Error(raw);
  }
}
