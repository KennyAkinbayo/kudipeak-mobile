// services/profile.js
import { api } from "./api";

function guessFileType(uri) {
  const u = String(uri || "").toLowerCase();
  if (u.endsWith(".png")) return { type: "image/png", name: "profile.png" };
  if (u.endsWith(".webp")) return { type: "image/webp", name: "profile.webp" };
  if (u.endsWith(".heic")) return { type: "image/heic", name: "profile.heic" };
  if (u.endsWith(".heif")) return { type: "image/heif", name: "profile.heif" };
  return { type: "image/jpeg", name: "profile.jpg" };
}

export async function uploadProfilePhoto(uri) {
  if (!uri) throw new Error("No image selected");

  const { type, name } = guessFileType(uri);

  const form = new FormData();
  form.append("photo", {
    uri,
    name,
    type,
  });

  // IMPORTANT:
  // - On React Native, keep multipart header, but do NOT manually set boundary.
  // - Axios will handle boundary.
  const res = await api.post("/api/user/photo", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data; // { message, photoUrl }
}
export async function getIdentity() {
  const res = await api.get("/api/user/me");
  return res.data;
}

export async function updateIdentity(data) {
  const res = await api.patch("/api/user/identity", data);
  return res.data;
}
