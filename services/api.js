import axios from "axios";
import { clearToken } from "./auth";
import { resetToAuth } from "../navigation/navigationRef";

//const BASE_URL = "http://192.168.1.218:8081"; // ← CHANGE THIS to your backend URL

const BASE_URL = "http://192.168.1.218:5000";

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Global response interceptor
api.interceptors.response.use(
  (response) => response, // return normal responses
  async (error) => {
    const status = error?.response?.status;

    // Handle expired or invalid token (401)
    if (status === 401) {
      console.log("Token expired or invalid. Logging out...");

      try {
        await SecureStore.deleteItemAsync("tappay_token");
      } catch (e) {
        console.log("Error clearing token:", e);
      }
      // IMPORTANT: defer navigation a tick so we don't navigate during render
      setTimeout(() => resetToAuth(), 0);
      // Optional: reset navigation to Auth screen if you have a navigationRef
      // Example:
      // navigationRef.current?.reset({
      //   index: 0,
      //   routes: [{ name: "Auth" }],
      // });
    }

    // Always reject to let caller catch it
    return Promise.reject(error);
  }
);

// Attach token automatically (we'll set getToken in auth.js)
let tokenGetter = null;
export const setTokenGetter = (fn) => (tokenGetter = fn);

api.interceptors.request.use(async (config) => {
  if (tokenGetter) {
    const token = await tokenGetter();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      // 👇 TEMP LOG: shows URL + first part of token
      console.log(
        "REQ:",
        (config.method || "GET").toUpperCase(),
        config.baseURL + (config.url || ""),
        "| token:",
        String(token).slice(0, 12) + "..."
      );
    } else {
      console.log(
        "REQ:",
        (config.method || "GET").toUpperCase(),
        config.baseURL + (config.url || ""),
        "| NO TOKEN"
      );
    }
  }
  return config;
});
