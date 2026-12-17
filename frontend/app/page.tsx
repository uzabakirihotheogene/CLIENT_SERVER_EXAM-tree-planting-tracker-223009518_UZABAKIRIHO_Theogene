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

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        setLoading(true);
        setError(null);

        const { data: sessionData } = await supabase.auth.getSession();
        if (active) {
          setUserEmail(sessionData.session?.user?.email ?? null);
        }

        const data = await apiFetch("/plantings/");
        if (active) {
          setPlantings(Array.isArray(data) ? data : data.results ?? []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to connect to API"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    init();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (active) {
          setUserEmail(session?.user?.email ?? null);
        }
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
          <span className="text-sm text-gray-500">
            Total: {plantings.length}
          </span>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading plantings from backend...</p>
        ) : error ? (
          <div className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800 space-y-2">
            <p className="font-medium">Backend response:</p>
            <p className="font-mono break-all">{error}</p>
            {!userEmail && (
              <p>
                Kanda <strong>Login</strong> hejuru kugira ngo winjire muri
                Supabase maze wohereze token kuri Django.
              </p>
            )}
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
