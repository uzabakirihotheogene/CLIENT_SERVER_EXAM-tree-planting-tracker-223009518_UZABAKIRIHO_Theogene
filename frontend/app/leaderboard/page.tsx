"use client";

import Link from "next/link";
import useSWR from "swr";
import { apiFetch } from "@/lib/api";

interface LeaderboardRow {
  district: string;
  verified_trees: number;
}

export default function Leaderboard() {
  const { data, error, isLoading } = useSWR(
    "/analytics/verified-per-district/",
    apiFetch
  );

  if (isLoading) return <p className="p-6 text-gray-500">Loading…</p>;

  if (error) {
    const message = error instanceof Error ? error.message : String(error);
    const isAuthError = message.includes("401") || message.includes("403");

    return (
      <div className="max-w-md mx-auto p-6 space-y-4">
        <div className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">Could not load leaderboard</p>
          <p className="font-mono text-xs mt-1 break-all">{message}</p>
        </div>
        {isAuthError && (
          <Link
            href="/login"
            className="inline-block rounded bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
          >
            Go to Login
          </Link>
        )}
      </div>
    );
  }

  const rows: LeaderboardRow[] = Array.isArray(data)
    ? data
    : Array.isArray(data?.results)
    ? data.results
    : [];

  return (
    <div className="max-w-md mx-auto p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Verified Trees per District</h1>
        <Link href="/" className="text-sm underline text-gray-700">
          Home
        </Link>
      </div>

      {rows.length === 0 ? (
        <p className="text-gray-500">No leaderboard data available.</p>
      ) : (
        <ol className="space-y-2">
          {rows.map((row, i) => (
            <li
              key={row.district ?? i}
              className="border p-3 rounded flex justify-between"
            >
              <span>
                #{i + 1} {row.district}
              </span>
              <strong>{row.verified_trees}</strong>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
