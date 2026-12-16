
"use client";
import useSWR from "swr";
import { apiFetch } from "@/lib/api";

export default function Leaderboard() {
  const { data, error, isLoading } = useSWR("/analytics/verified-per-district/", apiFetch);
  if (isLoading) return <p className="p-6">Loading…</p>;
  if (error) return <p className="p-6 text-red-600">Error</p>;
  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Verified Trees per District</h1>
      <ol className="space-y-2">
        {data.map((row: any, i: number) => (
          <li key={row.district} className="border p-3 rounded flex justify-between">
            <span>#{i + 1} {row.district}</span>
            <strong>{row.verified_trees}</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}