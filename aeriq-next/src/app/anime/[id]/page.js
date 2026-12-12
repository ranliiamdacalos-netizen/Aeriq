"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { fetchAnimeById, getDisplayTitle, formatCountdown } from "../../../lib/anilist";

function AnimeDetailsContent() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [anime, setAnime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    let active = true;
    if (!id) return;

    setLoading(true);
    fetchAnimeById(id)
      .then((data) => {
        if (active) setAnime(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Anime not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!id) return;
    try {
      const saved = JSON.parse(localStorage.getItem("aeriq-watchlist") || "[]");
      setIsSaved(saved.some((item) => String(item.id) === String(id)));
    } catch {
      setIsSaved(false);
    }
  }, [id]);

  function toggleWatchlist() {
    if (!anime || !id) return;
    const saved = JSON.parse(localStorage.getItem("aeriq-watchlist") || "[]");
    const updated = isSaved
      ? saved.filter((item) => String(item.id) !== String(id))
      : [
          ...saved,
          {
            id: String(id),
            title: getDisplayTitle(anime),
            image: anime.coverImage?.large || "",
            status: "Plan to Watch",
          },
        ];

    localStorage.setItem("aeriq-watchlist", JSON.stringify(updated));
    setIsSaved(!isSaved);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09090b] text-zinc-400">
        Loading anime details...
      </main>
    );
  }

  if (error || !anime) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#09090b] text-white">
        <h1 className="text-2xl font-semibold">Anime not found</h1>
        <p className="text-sm text-zinc-500">{error}</p>
        <Link
          href="/"
          className="rounded-xl border border-zinc-800 bg-[#121215] px-4 py-2 text-sm text-zinc-300 hover:text-white"
        >
          Back to Discover
        </Link>
      </main>
    );
  }

  const title = getDisplayTitle(anime);
  const poster = anime.coverImage?.extraLarge || anime.coverImage?.large;
  const banner = anime.bannerImage || poster;
  const rating = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : "N/A";
  const studio = anime.studios?.nodes?.[0]?.name || "Unknown";
  const cleanSynopsis = (anime.description || "No synopsis available.").replace(/<[^>]*>?/gm, "");
  const countdown = formatCountdown(anime.nextAiringEpisode?.timeUntilAiring);
  const cast = anime.characters?.edges || [];
  const recommendations = (anime.recommendations?.nodes || [])
    .map((n) => n.mediaRecommendation)
    .filter(Boolean);

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="relative h-[300px] overflow-hidden md:h-[380px]">
        {banner && (
          <img
            src={banner}
            alt=""
            className="h-full w-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-black/20" />

        <div className="absolute left-6 top-8 z-10 md:left-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-[#121215]/90 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-rose-500/40 hover:text-white"
          >
            Back to Discover
          </Link>
        </div>
      </div>

      <div className="relative mx-auto -mt-36 max-w-6xl px-6 pb-20 md:-mt-44">
        <div className="flex flex-col gap-8 md:flex-row md:items-start">
          <div className="w-48 shrink-0 md:w-64">
            <img
              src={poster}
              alt={title}
              className="w-full rounded-2xl border border-zinc-800 shadow-2xl"
            />
          </div>

          <div className="flex-1 pt-2 md:pt-10">
            <p className="text-xs font-semibold uppercase tracking-[3px] text-rose-400">
              Aeriq / {studio}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-5xl">{title}</h1>
            {anime.title?.native && (
              <p className="mt-1 text-sm text-zinc-500">{anime.title.native}</p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="rounded-lg bg-yellow-500/10 px-3 py-1.5 text-sm font-semibold text-yellow-400">
                ★ {rating}
              </span>
              <span className="rounded-lg border border-zinc-800 bg-[#121215] px-3 py-1.5 text-sm text-zinc-300">
                {anime.format || "TV"}
              </span>
              <span className="rounded-lg border border-zinc-800 bg-[#121215] px-3 py-1.5 text-sm capitalize text-zinc-300">
                {anime.status?.replace(/_/g, " ").toLowerCase()}
              </span>
              {countdown && (
                <span className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-sm font-medium text-emerald-400">
                  Ep {anime.nextAiringEpisode.episode} in {countdown}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={toggleWatchlist}
              className={`mt-6 rounded-xl px-6 py-3 text-sm font-semibold transition ${
                isSaved
                  ? "border border-rose-500/40 bg-rose-500/15 text-rose-300"
                  : "bg-rose-600 text-white hover:bg-rose-500"
              }`}
            >
              {isSaved ? "✓ Added to Watchlist" : "+ Add to Watchlist"}
            </button>

            {anime.genres?.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {anime.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-zinc-800 bg-[#121215] px-3 py-1 text-xs text-zinc-400"
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-4">
              <div>
                <p className="text-xs text-zinc-500">Episodes</p>
                <p className="mt-1 text-sm font-medium">{anime.episodes ?? "Ongoing"}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Duration</p>
                <p className="mt-1 text-sm font-medium">
                  {anime.duration ? `${anime.duration} min` : "Unknown"}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Season</p>
                <p className="mt-1 text-sm font-medium capitalize">
                  {anime.season ? `${anime.season.toLowerCase()} ${anime.seasonYear}` : "Unknown"}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Studio</p>
                <p className="mt-1 text-sm font-medium">{studio}</p>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-12 max-w-4xl">
          <h2 className="text-xl font-semibold">Synopsis</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-zinc-400">
            {cleanSynopsis}
          </p>
        </section>

        {cast.length > 0 && (
          <section className="mt-12">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Characters & Voice Cast</h2>
              <span className="text-xs text-zinc-500">Japanese Cast</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {cast.map((edge) => {
                const char = edge.node;
                const va = edge.voiceActors?.[0];

                return (
                  <div
                    key={char.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#121215] p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {char.image?.medium && (
                        <img
                          src={char.image.medium}
                          alt={char.name?.full}
                          className="h-12 w-12 shrink-0 rounded-lg bg-zinc-900 object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-zinc-100">
                          {char.name?.full}
                        </p>
                        <p className="mt-0.5 text-[11px] capitalize text-rose-400">
                          {edge.role?.toLowerCase()}
                        </p>
                      </div>
                    </div>

                    {va && (
                      <div className="flex min-w-0 items-center gap-2 text-right">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-zinc-300">
                            {va.name?.full}
                          </p>
                          <p className="mt-0.5 text-[10px] text-zinc-500">JP VA</p>
                        </div>
                        {va.image?.medium && (
                          <img
                            src={va.image.medium}
                            alt={va.name?.full}
                            className="h-12 w-12 shrink-0 rounded-lg bg-zinc-900 object-cover"
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {anime.trailer?.site === "youtube" && (
          <section className="mt-12 max-w-4xl">
            <h2 className="mb-4 text-xl font-semibold">Official Trailer</h2>
            <div className="aspect-video overflow-hidden rounded-2xl border border-zinc-800 bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${anime.trailer.id}`}
                title={title}
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </section>
        )}

        {recommendations.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-xl font-semibold">Recommended Next</h2>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-6">
              {recommendations.map((rec) => (
                <Link key={rec.id} href={`/anime/${rec.id}`} className="group">
                  <div className="aspect-[3/4] overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
                    <img
                      src={rec.coverImage?.large}
                      alt={getDisplayTitle(rec)}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs font-medium text-zinc-300 group-hover:text-rose-400">
                    {getDisplayTitle(rec)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function AnimeDetails() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090b]" />}>
      <AnimeDetailsContent />
    </Suspense>
  );
}