// tappay/services/transactions.js
import { api } from "./api";

export async function getTransactions({ page = 1, limit = 20 } = {}) {
  const res = await api.get("/api/wallet/history", { params: { page, limit } });
  const data = res.data;

  console.log(
    "HISTORY DEBUG:",
    Array.isArray(data) ? "array" : "object",
    Array.isArray(data) ? `len=${data.length}` : Object.keys(data || {})
  );

  // 👇 include .transactions here
  const items = Array.isArray(data)
    ? data
    : data.transactions ||
      data.items ||
      data.history ||
      data.data ||
      data.records ||
      [];
  // 👇 ADD THIS BLOCK (Option 2)
  if (Array.isArray(items) && items.length > 0) {
    console.log(
      "HISTORY SAMPLE:",
      JSON.stringify(items[0]).slice(0, 200) + "..."
    );
  }

  const hasMore =
    typeof data?.hasMore === "boolean" ? data.hasMore : items.length === limit;

  return { items, page, hasMore };
}
