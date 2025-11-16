// services/deposits.js
import { api } from "./api";

/**
 * Fund wallet (aka "Add Cash")
 * body: { amount:number, note?:string }
 * server: POST /api/wallet/fund → { message, newBalance }
 */
export async function fundWallet({ amount, note }) {
  const payload = { amount, note };
  const res = await api.post("/api/wallet/fund", payload);
  // res.data: { message: "Wallet funded successfully", newBalance: number }
  return res.data;
}
