import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Star } from "lucide-react";
import { getTMDBData, hasTmdbApiKey } from "../api/tmdbclient";

const filters = [
  { value: "all", label: "All" },
  { value: "tv", label: "Series" },
  { value: "movie", label: "Movies" },
];

const mergeUniqueByMediaTypeAndId = (existingItems, incomingItems) => {
  const itemsByKey = new Map();
  [...existingItems, ...incomingItems].forEach((item) => {
    if (item?.id != null && item?.media_type) {
      itemsByKey.set(`${item.media_type}-${item.id}`, item);
    }
  });
  return Array.from(itemsByKey.values()).sort(
    (first, second) => (second.popularity || 0) - (first.popularity || 0)
  );
};

const Anime = () => {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [titles, setTitles] = useState([]);
  const [sentinel, setSentinel] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
    setTitles([]);
    setHasMore(true);
    setError("");
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchAnime = async () => {
      if (!hasTmdbApiKey) {
        setError("Anime results require a configured TMDB API key.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const mediaTypes =
          filter === "all" ? ["movie", "tv"] : [filter];
        const resultsByType = await Promise.all(
          mediaTypes.map((mediaType) =>
            getTMDBData(`discover/${mediaType}`, {
              with_genres: "16",
              with_origin_country: "JP",
              sort_by: "popularity.desc",
              language: "en-US",
              page,
            })
          )
        );

        if (cancelled) return;

        const incomingTitles = resultsByType.flatMap((results, index) =>
          (Array.isArray(results) ? results : []).map((item) => ({
            ...item,
            media_type: mediaTypes[index],
          }))
        );

        setTitles((previousTitles) =>
          page === 1
            ? mergeUniqueByMediaTypeAndId([], incomingTitles)
            : mergeUniqueByMediaTypeAndId(previousTitles, incomingTitles)
        );
        setHasMore(incomingTitles.length > 0);
      } catch (fetchError) {
        console.error("Could not load anime titles.", fetchError);
        if (!cancelled) {
          setError("Anime titles could not be loaded. Please try again.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchAnime();
    return () => {
      cancelled = true;
    };
  }, [filter, page]);

  useEffect(() => {
    if (!sentinel || isLoading || !hasMore || titles.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setPage((currentPage) => currentPage + 1);
        }
      },
      { threshold: 1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [sentinel, isLoading, hasMore, titles.length]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-black px-4 py-8 text-white">
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-orange-900/20 via-black to-yellow-900/20" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(251,146,60,0.1),transparent_50%)]" />

      <main className="relative z-10 mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-6 px-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-5xl font-black sm:text-7xl">
              <span className="bg-linear-to-r from-yellow-500 via-orange-500 to-red-500 bg-clip-text text-transparent">
                Anime
              </span>
            </h1>
            <p className="mt-3 max-w-xl text-sm text-gray-400 sm:text-base">
              Explore anime series and movies, all in one place.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter anime by type"
          >
            {filters.map((option) => (
              <button
                type="button"
                key={option.value}
                onClick={() => changeFilter(option.value)}
                aria-pressed={filter === option.value}
                className={`rounded-full border px-5 py-2.5 text-sm font-bold transition ${
                  filter === option.value
                    ? "border-orange-400 bg-orange-500 text-black"
                    : "border-white/15 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </header>

        {error && (
          <p role="alert" className="mb-6 rounded-xl bg-red-950/60 p-4 text-red-200">
            {error}
          </p>
        )}

        {titles.length > 0 && (
          <div className="mb-5 text-sm text-gray-400">
            {filter === "all"
              ? "Anime movies and series"
              : filter === "tv"
                ? "Anime series"
                : "Anime movies"}
          </div>
        )}

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {titles.map((item) => {
            const title = item.title || item.name || "Untitled";
            const date = item.release_date || item.first_air_date;
            const year = date ? new Date(date).getFullYear() : "N/A";

            return (
              <Link
                key={`${item.media_type}-${item.id}`}
                to={`/alldetails/${item.media_type}/${item.id}`}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gray-900/60 transition hover:scale-[1.03] hover:border-orange-500/60 hover:shadow-xl hover:shadow-orange-500/20"
              >
                <div className="relative">
                  <img
                    src={
                      item.poster_path
                        ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
                        : "https://via.placeholder.com/342x513?text=No+Image"
                    }
                    alt={title}
                    className="h-72 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-80"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black via-black/10 to-transparent" />
                  {item.vote_average > 0 && (
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full border border-yellow-500/50 bg-black/80 px-2 py-1 text-xs font-bold text-white">
                      <Star size={12} fill="currentColor" className="text-yellow-400" />
                      {item.vote_average.toFixed(1)}
                    </span>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-200">
                    {item.media_type === "tv" ? "Series" : "Movie"}
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black via-black/90 to-transparent p-3 pt-10">
                  <h2 className="line-clamp-2 text-sm font-bold text-white transition-colors group-hover:text-orange-300 sm:text-base">
                    {title}
                  </h2>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                    <Calendar size={12} />
                    {year}
                  </div>
                </div>
              </Link>
            );
          })}
          <div ref={setSentinel} className="h-1" />
        </div>

        {isLoading && (
          <div className="py-12 text-center text-gray-300" role="status">
            Loading anime...
          </div>
        )}

        {!isLoading && !error && titles.length === 0 && (
          <div className="py-16 text-center">
            <h2 className="text-2xl font-bold">No anime found</h2>
            <p className="mt-2 text-gray-400">
              There are no matching titles available right now.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Anime;
