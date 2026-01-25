// tappay/services/banks.js
import { api } from "./api";

/** Linked banks in your DB */
export async function getLinkedBanks() {
  const res = await api.get("/api/banks");
  // Supports: { banks: [...] } OR just [...]
  return res.data?.banks ?? res.data ?? [];
}

export async function removeLinkedBank(bankId) {
  const res = await api.delete(`/api/banks/${bankId}`);
  return res.data;
}

/** Nigerian banks list from Paystack */
export async function fetchNigerianBanks() {
  const res = await api.get("/api/paystack/ng");
  return res.data?.banks ?? [];
}

/**
 * Resolve account name from Paystack via backend.
 * Returns a normalized object:
 * { accountName, accountNumber, bankCode, raw }
 */
export async function resolveBankAccount(accountNumber, bankCode) {
  const res = await api.post("/api/paystack/resolve", {
    accountNumber,
    bankCode,
  });

  const raw = res.data;
  const accountName =
    raw?.data?.account_name || raw?.data?.accountName || raw?.accountName || "";

  return {
    accountName: String(accountName || "").trim(),
    accountNumber: String(accountNumber || "").trim(),
    bankCode: String(bankCode || "").trim(),
    raw,
  };
}

/**
 * Link bank in your DB.
 * IMPORTANT:
 * - Success create returns 201
 * - Duplicate returns 409 { error: "Bank already linked", duplicate: true, bank?: {...} }
 */
export async function addLinkedBank({
  bankName,
  bankCode,
  accountName,
  accountNumber,
}) {
  try {
    const res = await api.post("/api/banks", {
      bankName,
      bankCode,
      accountName,
      accountNumber,
    });

    return {
      bank: res.data?.bank ?? null,
      duplicate: !!res.data?.duplicate, // if backend sends it
      message: res.data?.message || "Bank linked",
    };
  } catch (e) {
    const status = e?.response?.status;

    // ✅ Duplicate (409) -> return a clean, UI-friendly object (no throw)
    if (status === 409) {
      return {
        bank: e?.response?.data?.bank ?? null,
        duplicate: true,
        message: e?.response?.data?.error || "Bank already linked",
      };
    }

    // ✅ For ALL other errors: do NOT wrap/replace the error.
    // This preserves e.response.data.error so the UI can show real messages.
    throw e;
  }
}

/** Optional UI feature */
export async function setDefaultBank(bankId) {
  const res = await api.patch(`/api/banks/${bankId}/default`, {});
  return res.data;
}
