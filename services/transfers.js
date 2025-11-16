// tappay/services/transfers.js
import "react-native-get-random-values";
import { api } from "./api";
import * as SecureStore from "expo-secure-store";
import { v4 as uuidv4 } from "uuid";

/**
 * Send funds between wallets
 * @param {Object} payload - { to, amount, note, pin }
 * @returns {Promise<Object>} response data or throws error
 */
export async function sendMoney({ to, amount, note, pin }) {
  try {
    // Retrieve saved JWT token
    const token = await SecureStore.getItemAsync("tappay_token");
    if (!token) throw new Error("No token found. Please log in again.");

    // Generate unique Idempotency-Key for this transfer
    const idempotencyKey = uuidv4();

    // Explicitly construct request body
    const body = {
      to,
      amount,
      note,
      pin, // include user's PIN for backend verification
    };

    // Send POST request
    const res = await api.post("/api/wallet/transfer", body, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Idempotency-Key": idempotencyKey,
      },
    });

    // Return backend response
    return res.data;
  } catch (error) {
    // Log full error for debugging
    console.log("SendMoney error:", error.response?.data || error.message);

    // Normalize and rethrow a user-friendly error
    throw (
      error.response?.data ||
      new Error("Unable to complete transfer. Please try again later.")
    );
  }
}
