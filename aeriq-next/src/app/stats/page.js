"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  fetchHomeSections,
  searchAndFilterAnime,
  getDisplayTitle,
  formatCountdown,
} from "../lib/anilist";
import HeroSpotlight from "../components/HeroSpotlight";
import AnimeCard from "../components/AnimeCard";
import TrailerModal from "../components/TrailerModal";

const GENRES = [
  "All",
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
];

function AnimeSection({ title, description, anime, watchlistIds, onToggleWatchlist }) {
  const rowRef = useRef(null);

  function scrollRow(direction) {
    if (!rowRef.current) return;
    rowRef.current.scrollBy({
      left: direction === "left" ? -560 : 560,
      behavior: "smooth",
    });
  }

  if (!anime || anime.length === 0) return null;

  return (
    <section className="mb-12">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <p className="mt-1 text-xs text-zinc-500 md:text-sm">{description}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollRow("left")}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scrollRow("right")}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white"
          >
            ›
          </button>
        </div>
      </div>

      <div
        ref={rowRef}
        className="aeriq-scroll flex gap-5 overflow-x-auto pb-4 scroll-smooth"
      >
        {anime.map((item) => (
          <AnimeCard
            key={item.id}
            anime={item}
            isSaved={watchlistIds.includes(String(item.id))}
            onToggleWatchlist={onToggleWatchlist}
          />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const [sections, setSections] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Watchlist synced with your existing /watchlist & /stats pages!
  const [watchlist, setWatchlist] = useState([]);

  // Genre & Search states
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [search, setSearch] = useState("");
  const [filteredResults, setFilteredResults] = useState(null);
  const [filterLoading, setFilterLoading] = useState(false);

  // Trailer Modal state
  const [trailerAnime, setTrailerAnime] = useState(null);

  // Load watchlist from localStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("aeriq-watchlist") || "[]");
      setWatchlist(Array.isArray(saved) ? saved : []);
    } catch {
      setWatchlist([]);
    }
  }, []);

  function toggleWatchlist(anime) {
    const idStr = String(anime.id);
    const exists = watchlist.some((item) => String(item.id) === idStr);
    const updated = exists
      ? watchlist.filter((item) => String(item.id) !== idStr)
      : [
          ...watchlist,
          {
            id: idStr,
            title: getDisplayTitle(anime),
            image: anime.coverImage?.large || "",
            status: "Plan to Watch",
          },
        ];

    setWatchlist(updated);
    localStorage.setItem("aeriq-watchlist", JSON.stringify(updated));
  }

  const watchlistIds = watchlist.map((item) => String(item.id));

  // Single-request fetch for all homepage sections
  useEffect(() => {
    let active = true;
    fetchHomeSections()
      .then((data) => {
        if (active) {
          setSections({
            trending: data.trending.media,
            popular: data.popular.media,
            topRated: data.topRated.media,
            upcoming: data.upcoming.media,
            airingSoon: data.airingSoon.media,
          });
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Handle Genre pill click or Search input
  useEffect(() => {
    const trimmed = search.trim();
    if (!trimmed && selectedGenre === "All") {
      setFilteredResults(null);
      return;
    }

    let cancelled = false;
    setFilterLoading(true);

    const timer = setTimeout(async () => {
      try {
        const results = await searchAndFilterAnime({
          search: trimmed,
          genre: selectedGenre,
        });
        if (!cancelled) setFilteredResults(results);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setFilterLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, selectedGenre]);

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <style jsx global>{`
        .aeriq-scroll::-webkit-scrollbar {
          height: 6px;
        }
        .aeriq-scroll::-webkit-scrollbar-track {
          background: #121215;
          border-radius: 9999px;
        }
        .aeriq-scroll::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 9999px;
        }
        .aeriq-scroll::-webkit-scrollbar-thumb:hover {
          background: #7c3aed;
        }
      `}</style>

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/5 bg-[#09090b] px-7 py-8 md:flex md:flex-col md:justify-between">
        <div>
          <Link href="/" className="inline-block">
            <h1 className="text-2xl font-bold tracking-tight">
              aeriq<span className="text-violet-500">.</span>
            </h1>
          </Link>
          <p className="mt-1 text-xs text-zinc-500">Next-gen anime discovery</p>

          <nav className="mt-12 space-y-2">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[2px] text-zinc-600">
              Menu
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedGenre("All");
              }}
              className="flex w-full items-center gap-3 rounded-xl bg-violet-600/15 px-4 py-3 text-left text-sm font-medium text-violet-300"
            >
              <span>◈</span> Discover
            </button>

            <Link
              href="/watchlist"
              className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
            >
              <span className="flex items-center gap-3">
                <span>♡</span> My Watchlist
              </span>
              {watchlist.length > 0 && (
                <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[11px] font-bold text-white">
                  {watchlist.length}
                </span>
              )}
            </Link>

            <Link
              href="/stats"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
            >
              <span>▤</span> Dashboard
            </Link>
          </nav>
        </div>

        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-xs text-zinc-500">
          <p className="font-semibold text-zinc-300">Aeriq v2.0</p>
          <p className="mt-1">Powered by AniList GraphQL</p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="mx-auto max-w-[1550px] px-6 py-8 md:ml-64 md:px-10 lg:px-14">
        {/* Top Search & Mobile Nav Bar */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between md:hidden">
            <Link href="/" className="text-xl font-bold">
              aeriq<span className="text-violet-500">.</span>
            </Link>
            <div className="flex gap-4 text-xs text-zinc-400">
              <Link href="/watchlist">Watchlist ({watchlist.length})</Link>
              <Link href="/stats">Dashboard</Link>
            </div>
          </div>

          <div className="relative w-full max-w-xl">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search any anime title..."
              className="w-full rounded-2xl border border-white/10 bg-[#121216] px-5 py-3.5 pr-10 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-violet-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Interactive Genre Filter Pills */}
        <div className="aeriq-scroll mb-8 flex gap-2 overflow-x-auto pb-2">
          {GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                selectedGenre === genre
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-600/25"
                  : "border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Filtered / Search Grid */}
        {filteredResults !== null ? (
          <section className="mb-12">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {search ? `Results for "${search}"` : `${selectedGenre} Anime`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedGenre("All");
                }}
                className="text-xs text-violet-400 hover:underline"
              >
                Reset filters
              </button>
            </div>

            {filterLoading ? (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-zinc-900" />
                ))}
              </div>
            ) : filteredResults.length > 0 ? (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
                {filteredResults.map((anime) => (
                  <AnimeCard
                    key={anime.id}
                    anime={anime}
                    fluid
                    isSaved={watchlistIds.includes(String(anime.id))}
                    onToggleWatchlist={toggleWatchlist}
                  />
                ))}
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-zinc-500">No anime matched your filter.</p>
            )}
          </section>
        ) : loading ? (
          <div className="space-y-10">
            <div className="h-[380px] w-full animate-pulse rounded-3xl bg-zinc-900" />
            <div className="flex gap-5 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 min-w-[175px] animate-pulse rounded-2xl bg-zinc-900" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Cinematic Spotlight Hero */}
            <HeroSpotlight
              items={sections?.trending || []}
              watchlistIds={watchlistIds}
              onToggleWatchlist={toggleWatchlist}
              onOpenTrailer={(anime) => setTrailerAnime(anime)}
            />

            {/* Live Airing Countdown Strip */}
            {sections?.airingSoon?.length > 0 && (
              <section className="mb-12 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
                    Airing Schedule · Dropping Soon
                  </h2>
                </div>
                <div className="aeriq-scroll flex gap-4 overflow-x-auto pb-2">
                  {sections.airingSoon
                    .filter((a) => a.nextAiringEpisode)
                    .map((anime) => (
                      <Link
                        key={anime.id}
                        href={`/anime/${anime.id}`}
                        className="flex min-w-[260px] items-center gap-3 rounded-xl border border-white/5 bg-[#121216] p-3 transition hover:border-violet-500/40"
                      >
                        <img
                          src={anime.coverImage?.large}
                          alt={getDisplayTitle(anime)}
                          className="h-14 w-10 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-white">
                            {getDisplayTitle(anime)}
                          </p>
                          <p className="mt-1 text-[11px] font-medium text-emerald-400">
                            Ep {anime.nextAiringEpisode.episode} in{" "}
                            {formatCountdown(anime.nextAiringEpisode.timeUntilAiring)}
                          </p>
                        </div>
                      </Link>
                    ))}
                </div>
              </section>
            )}

            <AnimeSection
              title="Trending Now"
              description="Most talked-about series right now."
              anime={sections?.trending}
              watchlistIds={watchlistIds}
              onToggleWatchlist={toggleWatchlist}
            />

            <AnimeSection
              title="All-Time Popular"
              description="Fan favorites with massive communities."
              anime={sections?.popular}
              watchlistIds={watchlistIds}
              onToggleWatchlist={toggleWatchlist}
            />

            <AnimeSection
              title="Highest Rated"
              description="Critically acclaimed masterpieces."
              anime={sections?.topRated}
              watchlistIds={watchlistIds}
              onToggleWatchlist={toggleWatchlist}
            />

            <AnimeSection
              title="Upcoming Hype"
              description="Most anticipated upcoming releases."
              anime={sections?.upcoming}
              watchlistIds={watchlistIds}
              onToggleWatchlist={toggleWatchlist}
            />
          </>
        )}

        {/* Footer with Group Members */}
        <footer className="mt-16 border-t border-white/5 py-8 text-xs text-zinc-500 flex flex-col sm:flex-row justify-between gap-2">
          <span>© 2026 Aeriq · Built with Next.js & AniList API</span>
          <span>Group Members: [Member 1], [Member 2], [Member 3]</span>
        </footer>
      </div>

      {/* Embedded YouTube Trailer Modal */}
      <TrailerModal anime={trailerAnime} onClose={() => setTrailerAnime(null)} />
    </main>
  );
}