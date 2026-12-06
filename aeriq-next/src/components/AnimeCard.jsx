"use client";

import Link from "next/link";
import { getDisplayTitle, formatCountdown } from "../lib/anilist";

export default function AnimeCard({ anime, isSaved = false, onToggleWatchlist, fluid = false }) {
  const title = getDisplayTitle(anime);
  const image = anime.coverImage?.extraLarge || anime.coverImage?.large;
  const rating = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null;
  const countdown = formatCountdown(anime.nextAiringEpisode?.timeUntilAiring);

  return (
    <div className={`group relative flex flex-col ${fluid ? "w-full" : "min-w-[175px] max-w-[175px]"}`}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/5 bg-zinc-900 shadow-lg transition duration-300 group-hover:-translate-y-1 group-hover:border-violet-500/40 group-hover:shadow-violet-950/30">
        <Link href={`/anime/${anime.id}`} className="block h-full w-full">
          {image ? (
            <img
              src={image}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-zinc-500">
              No image
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
        </Link>

        {/* Quick Watchlist Button */}
        {onToggleWatchlist && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleWatchlist(anime);
            }}
            title={isSaved ? "Remove from Watchlist" : "Add to Watchlist"}
            className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-xl border text-xs font-bold backdrop-blur-md transition ${
              isSaved
                ? "border-violet-400 bg-violet-600 text-white shadow-lg"
                : "border-white/15 bg-black/60 text-white opacity-90 hover:border-violet-400 hover:bg-violet-600"
            }`}
          >
            {isSaved ? "✓" : "+"}
          </button>
        )}

        {/* Airing Countdown Badge */}
        {countdown && (
          <div className="absolute left-2.5 top-2.5 rounded-lg bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-zinc-950 shadow">
            Ep {anime.nextAiringEpisode.episode} · {countdown}
          </div>
        )}

        {/* Bottom Score & Format */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
          {rating ? (
            <span className="rounded-lg bg-black/75 px-2 py-1 text-xs font-semibold text-yellow-400 backdrop-blur-sm">
              ★ {rating}
            </span>
          ) : (
            <span />
          )}
          <span className="rounded-lg bg-black/75 px-2 py-1 text-[10px] font-medium text-zinc-300 backdrop-blur-sm">
            {anime.format || "TV"}
          </span>
        </div>
      </div>

      <Link href={`/anime/${anime.id}`} className="mt-3 block">
        <h3 className="line-clamp-2 text-sm font-semibold text-zinc-100 transition group-hover:text-violet-400">
          {title}
        </h3>
        <p className="mt-1 truncate text-xs text-zinc-500">
          {anime.genres?.slice(0, 2).join(" · ") || anime.seasonYear || "Anime"}
        </p>
      </Link>
    </div>
  );
}