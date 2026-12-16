import { supabase } from "./supabase"; 
 
const API = "http://localhost:8000/api"; 
 
export async function apiFetch(path: string, init: RequestInit = {}) { 
  const { data } = await supabase.auth.getSession(); 
  const token = data.session?.access_token; 
  const res = await fetch(`${API}${path}`, { 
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
