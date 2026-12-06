"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const statuses = [
  "All",
  "Plan to Watch",
  "Watching",
  "Completed",
  "On Hold",
  "Dropped",
];

export default function Watchlist() {
  const [animeList, setAnimeList] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    try {
      const savedAnime = JSON.parse(
        localStorage.getItem("aeriq-watchlist") || "[]"
      );

      // Give existing anime a default status if missing
      const updatedAnime = (Array.isArray(savedAnime) ? savedAnime : []).map(
        (anime) => ({
          ...anime,
          status: anime.status || "Plan to Watch",
        })
      );

      setAnimeList(updatedAnime);

      localStorage.setItem(
        "aeriq-watchlist",
        JSON.stringify(updatedAnime)
      );
    } catch {
      setAnimeList([]);
    }
  }, []);

  function updateStatus(id, newStatus) {
    const updatedList = animeList.map((anime) =>
      String(anime.id) === String(id)
        ? { ...anime, status: newStatus }
        : anime
    );

    setAnimeList(updatedList);

    localStorage.setItem(
      "aeriq-watchlist",
      JSON.stringify(updatedList)
    );
  }

  function removeAnime(id) {
    const updatedList = animeList.filter(
      (anime) => String(anime.id) !== String(id)
    );

    setAnimeList(updatedList);

    localStorage.setItem(
      "aeriq-watchlist",
      JSON.stringify(updatedList)
    );
  }

  const filteredAnime =
    activeFilter === "All"
      ? animeList
      : animeList.filter(
          (anime) => anime.status === activeFilter
        );

  function getCount(status) {
    if (status === "All") return animeList.length;

    return animeList.filter(
      (anime) => anime.status === status
    ).length;
  }

  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-10 text-white md:px-10">
      <Link
  href="/"
  className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 text-zinc-400 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-violet-400"
  >
    <path
      fillRule="evenodd"
      d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
      clipRule="evenodd"
    />
  </svg>
  <span>Back to Discover</span>
</Link>
      {/* Header */}
      <div className="mt-10">
        <p className="text-xs font-semibold uppercase tracking-[3px] text-violet-400">
          Aeriq / Collection
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-tight">
          My Anime List
        </h1>

        <p className="mt-2 text-zinc-400">
          Keep track of your anime journey.
        </p>
      </div>

      {/* Statistics */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {statuses.map((status) => (
          <div
            key={status}
            className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
          >
            <p className="text-xs text-zinc-500">{status}</p>
            <p className="mt-2 text-2xl font-bold">
              {getCount(status)}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-10 flex flex-wrap gap-2">
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveFilter(status)}
            className={`rounded-lg px-4 py-2 text-sm transition ${
              activeFilter === status
                ? "bg-violet-600 text-white"
                : "border border-white/10 text-zinc-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Anime Collection */}
      {filteredAnime.length === 0 ? (
        <div className="mt-20 text-center">
          <h2 className="text-xl font-semibold">
            {animeList.length === 0
              ? "Your anime list is empty"
              : `No anime in ${activeFilter}`}
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            {animeList.length === 0
              ? "Explore anime and start building your collection."
              : "Try selecting another category."}
          </p>

          {animeList.length === 0 && (
            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-white px-5 py-2 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              Explore Anime
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filteredAnime.map((anime) => (
            <div key={anime.id} className="group min-w-0">
              <Link href={`/anime/${anime.id}`}>
                <div className="overflow-hidden rounded-xl bg-zinc-900">
                  {anime.image ? (
                    <img
                      src={anime.image}
                      alt={anime.title}
                      className="aspect-[2/3] w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex aspect-[2/3] w-full items-center justify-center text-xs text-zinc-500">
                      No image
                    </div>
                  )}
                </div>

                <h3 className="mt-3 line-clamp-1 font-medium transition group-hover:text-violet-400">
                  {anime.title}
                </h3>
              </Link>

              {/* Status Dropdown */}
              <select
                value={anime.status || "Plan to Watch"}
                onChange={(e) =>
                  updateStatus(anime.id, e.target.value)
                }
                className="mt-3 w-full rounded-lg border border-white/10 bg-[#18181b] px-2 py-2 text-xs text-zinc-300 outline-none focus:border-violet-500"
              >
                {statuses.slice(1).map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              {/* Remove Button */}
              <button
                type="button"
                onClick={() => removeAnime(anime.id)}
                className="mt-3 text-xs text-red-400 transition hover:text-red-300"
              >
                Remove from list
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}