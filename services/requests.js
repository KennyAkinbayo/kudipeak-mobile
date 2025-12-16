// tappay/services/requests.js
import { api } from "./api";

/**
 * Create a money request.
 * to: handle or email or phone
 * amount: number (₦)
 * note: optional string
 */
export async function createRequest({ to, amount, note }) {
  try {
    const payload = {
      to: String(to).trim(),
      amount: Number(amount),
      note: note ? String(note).trim() : undefined,
    };

    const res = await api.post("/api/requests", payload);
    return res.data;
  } catch (error) {
    console.log("createRequest error:", error.response?.data || error.message);
    const msg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "Failed to create request.";
    throw new Error(msg);
  }
}

/**
 * Load incoming + outgoing requests (if you want to use later).
 */
export async function getRequests() {
  try {
    const res = await api.get("/api/requests");
    return {
      incoming: Array.isArray(res.data?.incoming) ? res.data.incoming : [],
      outgoing: Array.isArray(res.data?.outgoing) ? res.data.outgoing : [],
    };
  } catch (error) {
    console.log("getRequests error:", error.response?.data || error.message);
    const msg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Failed to load requests.";
    throw new Error(msg);
  }
}

export async function acceptRequest(id, pin) {
  try {
    const body = pin ? { pin } : {};
    const res = await api.post(`/api/requests/${id}/accept`, body);
    return res.data;
  } catch (error) {
    console.log("acceptRequest error:", error.response?.data || error.message);
    const msg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Failed to accept request.";
    throw new Error(msg);
  }
}

export async function rejectRequest(id) {
  try {
    const res = await api.post(`/api/requests/${id}/reject`);
    return res.data;
  } catch (error) {
    console.log("rejectRequest error:", error.response?.data || error.message);
    const msg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Failed to reject request.";
    throw new Error(msg);
  }
}

export async function cancelRequest(id) {
  try {
    const res = await api.post(`/api/requests/${id}/cancel`);
    return res.data;
  } catch (error) {
    console.log("cancelRequest error:", error.response?.data || error.message);
    const msg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Failed to cancel request.";
    throw new Error(msg);
  }
}
