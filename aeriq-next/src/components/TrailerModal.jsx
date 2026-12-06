"use client";

import { getDisplayTitle } from "../lib/anilist";

export default function TrailerModal({ anime, onClose }) {
  if (!anime || anime.trailer?.site !== "youtube") return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#111114] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h3 className="truncate text-sm font-semibold text-white md:text-base">
            {getDisplayTitle(anime)} — Official Trailer
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/5 px-3 py-1 text-xs text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            ✕ Close
          </button>
        </div>

        <div className="aspect-video w-full bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${anime.trailer.id}?autoplay=1`}
            title={getDisplayTitle(anime)}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
      </div>
    </div>
  );
}