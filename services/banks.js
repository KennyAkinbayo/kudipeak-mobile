// tappay/services/banks.js
import { api } from "./api";

/** Get all linked banks for the current user */
export async function getLinkedBanks() {
  const res = await api.get("/api/banks"); // GET /api/banks
  return res.data?.banks || res.data || [];
}

/** Directory of supported banks for selection (code + display name) */
export async function getBankDirectory() {
  // Try common endpoints; adjust to match your server router:
  // e.g. /api/banks/list  OR  /api/banks/directory  OR  /api/banks/providers
  const res = await api.get("/api/banks/list");
  // expected: [{ name: "Access Bank", code: "044" }, ...]
  const raw = res.data?.banks || res.data || [];
  return raw
    .map((b) => ({
      name: b.name || b.bankName || "",
      code: b.code || b.bankCode || "",
    }))
    .filter((b) => b.name && b.code);
}

/** Optional: resolve account name given bank code + account number */
export async function resolveAccountName({ accountNumber, bankCode }) {
  // Adjust path to your server’s resolver if different:
  // e.g. /api/banks/resolve?accountNumber=xxx&bankCode=yyy
  const res = await api.get(`/api/banks/resolve`, {
    params: {
      accountNumber: String(accountNumber),
      bankCode: String(bankCode),
    },
  });
  // expected: { accountName: "Kehinde Akinola" }
  return res.data;
}

/** Link a new bank (now includes bankCode from picker) */
export async function linkBank({
  bankName,
  bankCode,
  accountName,
  accountNumber,
}) {
  const body = {
    bankName: String(bankName || "").trim(),
    bankCode: String(bankCode || "").trim(),
    accountName: String(accountName || "").trim(),
    accountNumber: String(accountNumber || "").trim(),
  };
  const res = await api.post("/api/banks/link", body); // POST /api/banks/link
  return res.data; // { message, bank }
}

/** Remove a linked bank by id */
export async function unlinkBank(bankId) {
  const res = await api.delete(`/api/banks/${bankId}`); // DELETE /api/banks/:id
  return res.data; // { message }
}

/** Optional: set a default bank */
export async function setDefaultBank(bankId) {
  const res = await api.patch(`/api/banks/${bankId}/default`, {}); // PATCH /api/banks/:id/default
  return res.data; // { message }
}

export async function addLinkedBank({ bankName, accountNumber }) {
  const res = await api.post("/api/user/banks", {
    bankName,
    accountNumber,
  });
  return res.data; // whatever your backend returns (e.g. { id, bankName, ... })
}
