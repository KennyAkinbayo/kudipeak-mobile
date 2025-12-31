// tappay/services/banks.js
import { api } from "./api";

/** Linked banks in your DB */
export async function getLinkedBanks() {
  const res = await api.get("/api/banks");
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
 * - Duplicate returns 409 { error: "Bank already linked" }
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

    // Created successfully (201)
    return {
      bank: res.data?.bank ?? null,
      duplicate: false,
      message: "Bank linked",
    };
  } catch (e) {
    const status = e?.response?.status;
    const errorMsg = e?.response?.data?.error || e?.message || "Failed";

    // Duplicate (409) -> normalize so UI can show friendly message
    if (status === 409) {
      return {
        bank: e?.response?.data?.bank ?? null,
        duplicate: true,
        message: "Bank already linked",
      };
    }

    // Other errors should still throw so caller can show real error
    throw new Error(errorMsg);
  }
}

/** Optional UI feature */
export async function setDefaultBank(bankId) {
  const res = await api.patch(`/api/banks/${bankId}/default`, {});
  return res.data;
}
