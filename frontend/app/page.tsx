"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { supabase } from "@/lib/supabase";

interface PlantingItem {
  id: number | string;
  [key: string]: unknown;
}

export default function HomePage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [plantings, setPlantings] = useState<PlantingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadPlantings(hasSession: boolean) {
    if (!hasSession) {
      setPlantings([]);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await apiFetch("/plantings/");
      setPlantings(Array.isArray(data) ? data : data.results ?? []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load plantings";
      if (message.includes("401") || message.includes("403")) {
        setError("Your session expired or was rejected. Please sign in again.");
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function init() {
      const { data: sessionData } = await supabase.auth.getSession();
      const email = sessionData.session?.user?.email ?? null;
      if (active) {
        setUserEmail(email);
        await loadPlantings(Boolean(sessionData.session));
      }
    }

    init();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;
        setUserEmail(session?.user?.email ?? null);
        loadPlantings(Boolean(session));
      }
    );

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    setPlantings([]);
    setError(null);
  }

  return (
    <main className="mx-auto max-w-4xl p-6 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold text-green-800">
            Tree Planting Tracker
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {userEmail ? `Signed in as ${userEmail}` : "Not signed in"}
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-3">
          <Link
            href="/plantings"
            className="rounded bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
          >
            Plantings
          </Link>
          <Link
            href="/leaderboard"
            className="rounded border border-green-700 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50"
          >
            Leaderboard
          </Link>
          {userEmail ? (
            <button
              onClick={handleSignOut}
              className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Sign Out
            </button>
          ) : (
            <Link
              href="/login"
              className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Login
            </Link>
          )}
        </nav>
      </header>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Recent Plantings</h2>
          {userEmail && (
            <span className="text-sm text-gray-500">
              Total: {plantings.length}
            </span>
          )}
        </div>

        {loading ? (
          <p className="text-gray-500">Loading plantings...</p>
        ) : !userEmail ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold">Sign in to view plantings</p>
              <p className="text-amber-800 mt-0.5">
                Log in with your account to fetch planting records from the
                API.
              </p>
            </div>
            <Link
              href="/login"
              className="rounded bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800"
            >
              Go to Login
            </Link>
          </div>
        ) : error ? (
          <div className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-medium">Could not load plantings</p>
            <p className="font-mono text-xs mt-1 break-all">{error}</p>
          </div>
        ) : plantings.length === 0 ? (
          <p className="text-gray-500">No plantings found yet.</p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {plantings.map((item, idx) => (
              <li key={String(item.id ?? idx)} className="p-3 text-sm">
                <pre className="whitespace-pre-wrap font-mono text-xs">
                  {JSON.stringify(item, null, 2)}
                </pre>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
