"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function StatsPage() {
  const [watchlist, setWatchlist] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("aeriq-watchlist") || "[]");
      setWatchlist(Array.isArray(saved) ? saved : []);
    } catch {
      setWatchlist([]);
    }
  }, []);

  const total = watchlist.length;
  const watching = watchlist.filter((item) => item.status === "Watching").length;
  const completed = watchlist.filter((item) => item.status === "Completed").length;
  const planToWatch = watchlist.filter(
    (item) => !item.status || item.status === "Plan to Watch"
  ).length;
  const dropped = watchlist.filter((item) => item.status === "Dropped").length;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const breakdown = [
    { label: "Watching", count: watching, color: "bg-violet-500" },
    { label: "Completed", count: completed, color: "bg-emerald-500" },
    { label: "Plan to Watch", count: planToWatch, color: "bg-sky-500" },
    { label: "Dropped", count: dropped, color: "bg-rose-500" },
  ];

  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-10 text-white md:px-14">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="text-xs font-medium text-violet-400 hover:underline">
              ← Back to Discover
            </Link>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Anime Dashboard</h1>
            <p className="mt-1 text-sm text-zinc-500">
              Your personal watchlist analytics and progress overview.
            </p>
          </div>

          <Link
            href="/watchlist"
            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-violet-500/40 hover:text-white"
          >
            Manage Watchlist →
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#121216] p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Total Saved
            </p>
            <p className="mt-3 text-4xl font-bold text-white">{total}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121216] p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Watching
            </p>
            <p className="mt-3 text-4xl font-bold text-violet-400">{watching}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121216] p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Completed
            </p>
            <p className="mt-3 text-4xl font-bold text-emerald-400">{completed}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121216] p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Completion Rate
            </p>
            <p className="mt-3 text-4xl font-bold text-sky-400">{completionRate}%</p>
          </div>
        </div>

        {/* Status Distribution */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#121216] p-7">
          <h2 className="text-lg font-semibold">Watchlist Breakdown</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Distribution of anime across your tracking categories.
          </p>

          <div className="mt-6 space-y-5">
            {breakdown.map((item) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-zinc-300">{item.label}</span>
                    <span className="text-xs text-zinc-400">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}