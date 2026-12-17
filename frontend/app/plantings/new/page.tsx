
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function NewPlanting() {
  const [form, setForm] = useState({ campaign: 1, species: "", location: "", district: "", photo_url: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      await apiFetch("/plantings/", { method: "POST", body: JSON.stringify(form) });
      router.push("/plantings");
    } catch (e: any) {
      try {
        const parsed = JSON.parse(e.message);
        setError(parsed.photo_url?.[0] || parsed.detail || "Something went wrong");
      } catch { setError("Something went wrong"); }
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="max-w-md mx-auto p-6 space-y-3">
      <h1 className="text-xl font-bold">New Planting</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <input className="border p-2 w-full" placeholder="Species" value={form.species} onChange={e => setForm({...form, species: e.target.value})} />
      <input className="border p-2 w-full" placeholder="Location" value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
      <input className="border p-2 w-full" placeholder="District" value={form.district} onChange={e => setForm({...form, district: e.target.value})} />
      <input className="border p-2 w-full" placeholder="Photo URL (required)" value={form.photo_url} onChange={e => setForm({...form, photo_url: e.target.value})} />
      <button disabled={busy} className="bg-green-600 text-white px-4 py-2 rounded w-full">
        {busy ? "Saving…" : "Save"}
      </button>
    </form>
  );
}