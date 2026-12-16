
"use client";
import useSWR from "swr";
import Link from "next/link";
import { useState } from "react";
import { apiFetch } from "@/lib/api";

const fetcher = (url: string) => apiFetch(url);

export default function PlantingsPage() {
  const [page, setPage] = useState(1);
  const { data, error, isLoading } = useSWR(`/plantings/?page=${page}`, fetcher);

  if (isLoading) return <p className="p-6">Loading…</p>;
  if (error) return <p className="p-6 text-red-600">Error: {String(error.message)}</p>;
  if (!data?.results?.length) return <p className="p-6">No plantings yet.</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Plantings</h1>
        <Link href="/plantings/new" className="bg-green-600 text-white px-4 py-2 rounded">+ New</Link>
      </div>
      <ul className="space-y-2">
        {data.results.map((p: any) => (
          <li key={p.id} className="border p-3 rounded">
            <Link href={`/plantings/${p.id}`} className="font-semibold">{p.species}</Link>
            <div className="text-sm text-gray-600">{p.district} — {p.location} {p.verified && "✅"}</div>
          </li>
        ))}
      </ul>
      <div className="flex gap-2 mt-4">
        <button onClick={() => setPage(p => Math.max(1, p - 1))} className="border px-3 py-1 rounded">Prev</button>
        <span>Page {page}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={!data.next} className="border px-3 py-1 rounded">Next</button>
      </div>
    </div>
  );
}