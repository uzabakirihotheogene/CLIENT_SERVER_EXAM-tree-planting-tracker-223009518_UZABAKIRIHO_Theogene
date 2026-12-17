"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { supabase } from "@/lib/supabase";

interface PlantingRecord {
  id: number | string;
  [key: string]: unknown;
}

export default function PlantingsPage() {
  const [plantings, setPlantings] = useState<PlantingRecord[]>([]);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);

      const { data: sessionData } = await supabase.auth.getSession();
      const hasSession = Boolean(sessionData.session);

      if (!active) return;
      setSignedIn(hasSession);

      if (!hasSession) {
        setPlantings([]);
        setLoading(false);
        return;
      }

      try {
        const res = await apiFetch("/plantings/");
        if (!active) return;
        const rows = Array.isArray(res) ? res : res?.results ?? [];
        setPlantings(rows);
      } catch (err) {
        if (!active) return;
        const msg = err instanceof Error ? err.message : "Failed to load plantings";
        if (msg.includes("401") || msg.includes("403")) {
          setSignedIn(false);
          setError("Please sign in to view plantings.");
        } else {
          setError(msg);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <h1 className="text-2xl font-bold text-green-800">Plantings</h1>
        <div className="flex gap-3">
          <Link href="/" className="text-sm underline text-gray-700">
            Home
          </Link>
          <Link href="/leaderboard" className="text-sm underline text-green-700">
            Leaderboard
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading plantings...</p>
      ) : signedIn === false ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-amber-900">Authentication required</p>
            <p className="text-sm text-amber-800">
              {error || "Sign in with your account to access /plantings."}
            </p>
          </div>
          <Link
            href="/login"
            className="rounded bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
          >
            Login
          </Link>
        </div>
      ) : error ? (
        <div className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      ) : plantings.length === 0 ? (
        <p className="text-gray-500">No plantings found.</p>
      ) : (
        <ul className="space-y-3">
          {plantings.map((item, idx) => (
            <li key={String(item.id ?? idx)} className="border rounded p-4">
              <pre className="text-xs whitespace-pre-wrap font-mono">
                {JSON.stringify(item, null, 2)}
              </pre>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
