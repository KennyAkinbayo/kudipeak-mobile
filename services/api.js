// tappay/services/api.js
import axios from "axios";
import { resetToAuth } from "../navigation/navigationRef";
import { clearToken } from "./auth";

// ✅ keep one base url
export const BASE_URL = "http://192.168.1.218:5000";

// Build absolute URL for images if backend returns relative path
export function toAbsoluteUrl(maybeRelative) {
  if (!maybeRelative) return null;
  const s = String(maybeRelative);
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `${BASE_URL}${s.startsWith("/") ? "" : "/"}${s}`;
}

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attach token automatically (set by auth.js)
let tokenGetter = null;
export const setTokenGetter = (fn) => {
  tokenGetter = fn;
};

api.interceptors.request.use(async (config) => {
  if (tokenGetter) {
    const token = await tokenGetter();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(
        "REQ:",
        (config.method || "GET").toUpperCase(),
        (config.baseURL || "") + (config.url || ""),
        "| token:",
        String(token).slice(0, 12) + "..."
      );
    } else {
      console.log(
        "REQ:",
        (config.method || "GET").toUpperCase(),
        (config.baseURL || "") + (config.url || ""),
        "| NO TOKEN"
      );
    }
  }
  return config;
});

// ✅ Global response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;

    // Only force logout on 401 (expired/invalid token)
    if (status === 401) {
      console.log("Token expired/invalid (401). Logging out...");

      try {
        await clearToken();
      } catch (e) {
        console.log("Error clearing token:", e?.message || e);
      }

      // Defer navigation a tick
      setTimeout(() => resetToAuth(), 0);
    }

    return Promise.reject(error);
  }
);
