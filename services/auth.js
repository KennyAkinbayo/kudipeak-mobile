// tappay/services/auth.js
import { api, setTokenGetter } from "./api";
import { deleteItem, getItem, setItem } from "./storage";

// ✅ one single token key used everywhere
const TOKEN_KEY = "tappay_token";

// save token after login
export async function saveToken(token) {
  if (!token) return;
  await setItem(TOKEN_KEY, token);
}

// read token (api.js interceptor calls this automatically)
export async function getToken() {
  return getItem(TOKEN_KEY);
}

// clear token for logout
export async function clearToken() {
  await deleteItem(TOKEN_KEY);
}

// make api client able to read token automatically
setTokenGetter(getToken);

// --- API calls ---
export async function loginApi({ email, password }) {
  const res = await api.post("/api/auth/login", { email, password });
  return res.data; // expects { token, ... }
}

export async function registerApi({ email, password, firstName, lastName }) {
  // ✅ remove middleName completely
  const res = await api.post("/api/auth/register", {
    email,
    password,
    firstName,
    lastName,
  });
  return res.data;
}

// ✅ THIS IS WHAT YOUR APP IS MISSING (Activity/Profile/Balance depend on it)
export async function meApi() {
  const res = await api.get("/api/user/me");
  return res.data;
}

export async function verifyEmailApi({ email, code }) {
  const res = await api.post("/api/auth/verify-email", {
    email,
    code,
  });

  return res.data;
}

export async function resendVerificationApi(email) {
  const res = await api.post("/api/auth/resend-verification", { email });

  return res.data;
}
