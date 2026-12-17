import { supabase } from "./supabase";

const RAW_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://client-server-exam-tree-planting-tracker-09ze.onrender.com"
).replace(/\/+$/, "");

// Niba RAW_BASE itararangira na /api, twongeraho /api
const API = RAW_BASE.endsWith("/api") ? RAW_BASE : `${RAW_BASE}/api`;

export async function apiFetch(path: string, init: RequestInit = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const res = await fetch(`${API}${normalizedPath}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Error ${res.status}: ${text}`);
  }

  return res.json();
}
