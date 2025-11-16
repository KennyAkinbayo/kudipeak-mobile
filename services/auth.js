import { api, setTokenGetter } from "./api";
import { setItem, getItem, deleteItem } from "./storage";

// ✅ one single token key used everywhere
const TOKEN_KEY = "tappay_token";

// save token after login
export async function saveToken(token) {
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
  // IMPORTANT: leading slash
  const res = await api.post("/api/auth/login", { email, password });
  return res.data; // expects { token, ... }
}

export async function meApi() {
  const res = await api.get("/api/auth/me");
  return res.data;
}

// POST /api/auth/register
export async function registerApi({
  email,
  password,
  firstName,
  middleName,
  lastName,
}) {
  const res = await api.post("/api/auth/register", {
    email,
    password,
    firstName,
    middleName, // may be null
    lastName,
  });
  return res.data; // { message, userId, user: { ... } }
}
