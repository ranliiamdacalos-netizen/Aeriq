"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getDisplayTitle } from "../lib/anilist";

export default function HeroSpotlight({ items = [], watchlistIds = [], onToggleWatchlist, onOpenTrailer }) {
  const featured = items.filter((a) => a.bannerImage).slice(0, 5);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (featured.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % featured.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [featured.length]);

  if (featured.length === 0) return null;

  const current = featured[index];
  const title = getDisplayTitle(current);
  const isSaved = watchlistIds.includes(String(current.id));
  const cleanDesc = (current.description || "").replace(/<[^>]*>?/gm, "");

  return (
    <section className="relative mb-12 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 shadow-2xl">
      {/* Background Banner */}
      <div className="relative h-[380px] w-full md:h-[440px]">
        <img
          src={current.bannerImage}
          alt={title}
          className="h-full w-full object-cover object-center transition-all duration-700"
        />
        {/* Cinematic Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-black/30" />
      </div>

      {/* Content Overlay */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:justify-center md:p-12">
        <div className="max-w-2xl">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-violet-600/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
              #{index + 1} Spotlight
            </span>
            {current.averageScore && (
              <span className="rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs font-semibold text-yellow-400 backdrop-blur-md">
                ★ {(current.averageScore / 10).toFixed(1)}
              </span>
            )}
            <span className="rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs text-zinc-300 backdrop-blur-md">
              {current.format || "TV"} · {current.seasonYear || "2026"}
            </span>
          </div>

          <h2 className="line-clamp-2 text-2xl font-bold tracking-tight text-white md:text-4xl">
            {title}
          </h2>

          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-300 md:line-clamp-3 md:text-sm">
            {cleanDesc}
          </p>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/anime/${current.id}`}
              className="rounded-xl bg-violet-600 px-5 py-3 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500 md:text-sm"
            >
              Explore Details
            </Link>

            {current.trailer?.site === "youtube" && (
              <button
                type="button"
                onClick={() => onOpenTrailer(current)}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 md:text-sm"
              >
                <span>▶</span> Watch Trailer
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleWatchlist(current)}
              className={`rounded-xl border px-4 py-3 text-xs font-semibold backdrop-blur-md transition md:text-sm ${
                isSaved
                  ? "border-violet-500/50 bg-violet-500/20 text-violet-300"
                  : "border-white/15 bg-black/40 text-zinc-200 hover:border-white/30"
              }`}
            >
              {isSaved ? "✓ In Watchlist" : "+ Watchlist"}
            </button>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="mt-6 flex items-center gap-2 md:absolute md:bottom-6 md:right-8 md:mt-0">
          {featured.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === index ? "w-8 bg-violet-500" : "w-2 bg-white/30 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}