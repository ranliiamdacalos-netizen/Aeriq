const ANILIST_URL = "https://graphql.anilist.co";
const CACHE_TTL = 10 * 60 * 1000;

const MEDIA_FIELDS = `
  id
  title {
    romaji
    english
    native
  }
  coverImage {
    extraLarge
    large
    color
  }
  bannerImage
  averageScore
  format
  status
  episodes
  duration
  season
  seasonYear
  genres
  description(asHtml: false)
  studios(isMain: true) {
    nodes {
      name
    }
  }
  trailer {
    id
    site
  }
  nextAiringEpisode {
    episode
    timeUntilAiring
  }
`;

function getCached(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { data, expires } = JSON.parse(raw);
    if (Date.now() > expires) {
      sessionStorage.removeItem(key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function setCached(key, data) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({ data, expires: Date.now() + CACHE_TTL })
    );
  } catch {
    // Ignore storage quota errors
  }
}

async function queryAniList(query, variables = {}) {
  const cacheKey = `aeriq_v3_${JSON.stringify(variables)}_${query.replace(/\s+/g, " ").trim()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const res = await fetch(ANILIST_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (res.status === 429) {
    throw new Error("AniList rate limit reached. Please wait 30 seconds and try again.");
  }

  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(json.errors?.[0]?.message || "Failed to fetch from AniList");
  }

  setCached(cacheKey, json.data);
  return json.data;
}

export async function fetchHomeSections() {
  const query = `
    query {
      trending: Page(page: 1, perPage: 12) {
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
          ${MEDIA_FIELDS}
        }
      }
      popular: Page(page: 1, perPage: 12) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
          ${MEDIA_FIELDS}
        }
      }
      topRated: Page(page: 1, perPage: 12) {
        media(type: ANIME, sort: SCORE_DESC, isAdult: false) {
          ${MEDIA_FIELDS}
        }
      }
      upcoming: Page(page: 1, perPage: 12) {
        media(type: ANIME, status: NOT_YET_RELEASED, sort: POPULARITY_DESC, isAdult: false) {
          ${MEDIA_FIELDS}
        }
      }
      airingSoon: Page(page: 1, perPage: 10) {
        media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC, isAdult: false) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `;
  return queryAniList(query);
}

export async function searchAndFilterAnime({ search = "", genre = "", perPage = 18 } = {}) {
  const trimmedSearch = search.trim();
  const hasSearch = trimmedSearch.length > 0;
  const hasGenre = genre && genre !== "All";

  const varDefs = ["$perPage: Int"];
  const mediaArgs = [
    "type: ANIME",
    `sort: ${hasSearch ? "SEARCH_MATCH" : "POPULARITY_DESC"}`,
    "isAdult: false",
  ];
  const variables = { perPage };

  if (hasSearch) {
    varDefs.push("$search: String");
    mediaArgs.push("search: $search");
    variables.search = trimmedSearch;
  }

  if (hasGenre) {
    varDefs.push("$genre: String");
    mediaArgs.push("genre: $genre");
    variables.genre = genre;
  }

  const query = `
    query (${varDefs.join(", ")}) {
      Page(page: 1, perPage: $perPage) {
        media(${mediaArgs.join(", ")}) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `;

  const data = await queryAniList(query, variables);
  return data.Page.media || [];
}

export async function fetchAnimeById(id) {
  const numericId = Number(id);
  if (!numericId || Number.isNaN(numericId)) {
    throw new Error(`Invalid anime ID: ${id}`);
  }

  const query = `
    query ($id: Int) {
      Page(page: 1, perPage: 1) {
        media(id: $id, type: ANIME) {
          ${MEDIA_FIELDS}
          startDate {
            year
            month
            day
          }
          characters(sort: [ROLE, RELEVANCE, ID], perPage: 8) {
            edges {
              role
              node {
                id
                name {
                  full
                }
                image {
                  medium
                }
              }
              voiceActors(language: JAPANESE, sort: [RELEVANCE, ID]) {
                id
                name {
                  full
                }
                image {
                  medium
                }
              }
            }
          }
          recommendations(perPage: 6, sort: RATING_DESC) {
            nodes {
              mediaRecommendation {
                id
                title {
                  romaji
                  english
                }
                coverImage {
                  large
                }
                averageScore
                format
                seasonYear
                isAdult
              }
            }
          }
        }
      }
    }
  `;

  const data = await queryAniList(query, { id: numericId });
  const anime = data?.Page?.media?.[0];

  if (!anime) {
    throw new Error("This anime is unavailable or restricted on AniList.");
  }

  if (anime.recommendations?.nodes) {
    anime.recommendations.nodes = anime.recommendations.nodes.filter(
      (n) => n.mediaRecommendation && !n.mediaRecommendation.isAdult
    );
  }

  return anime;
}

export function getDisplayTitle(anime) {
  return anime?.title?.english || anime?.title?.romaji || "Untitled Anime";
}

export function formatCountdown(seconds) {
  if (!seconds) return null;
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  return days > 0 ? `${days}d ${hours}h` : `${hours}h`;
}