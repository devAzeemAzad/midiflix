import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getMovieDetails, getTMDBData } from "../api/tmdbclient";

const Watch = () => {
  const { type, id } = useParams();
  const [details, setDetails] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingEpisodes, setIsLoadingEpisodes] = useState(false);
  const [error, setError] = useState("");

  const seasons = useMemo(
    () => (details?.seasons || []).filter((season) => season.season_number > 0),
    [details]
  );
  const currentEpisodeIndex = episodes.findIndex(
    (episode) => episode.episode_number === selectedEpisode
  );

  useEffect(() => {
    let cancelled = false;

    const loadDetails = async () => {
      setIsLoading(true);
      setError("");

      if (!["movie", "tv"].includes(type)) {
        setError("This title type cannot be played.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await getMovieDetails(type, id);
        if (cancelled) return;
        if (!response) {
          setError("Title details could not be loaded.");
          setDetails(null);
          return;
        }

        setDetails(response);
        const firstSeason = response.seasons?.find(
          (season) => season.season_number > 0
        )?.season_number;
        setSelectedSeason(firstSeason || 1);
        setSelectedEpisode(1);
      } catch (loadError) {
        console.error("Could not load watch page details.", loadError);
        if (!cancelled) setError("Title details could not be loaded.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadDetails();
    return () => {
      cancelled = true;
    };
  }, [type, id]);

  useEffect(() => {
    if (type !== "tv" || !id || !selectedSeason || !details) {
      setEpisodes([]);
      return undefined;
    }

    let cancelled = false;
    const loadEpisodes = async () => {
      setIsLoadingEpisodes(true);
      setEpisodes([]);
      try {
        const response = await getTMDBData(
          `tv/${id}/season/${selectedSeason}`,
          { language: "en-US" }
        );
        if (cancelled) return;
        const seasonEpisodes = Array.isArray(response?.episodes)
          ? response.episodes
          : [];
        setEpisodes(seasonEpisodes);

      } catch (loadError) {
        console.error("Could not load TV season episodes.", loadError);
        if (!cancelled) setError("Episodes could not be loaded.");
      } finally {
        if (!cancelled) setIsLoadingEpisodes(false);
      }
    };

    loadEpisodes();
    return () => {
      cancelled = true;
    };
  }, [type, id, selectedSeason, details]);

  const selectSeason = (event) => {
    setSelectedSeason(Number(event.target.value));
    setSelectedEpisode(1);
  };

  const goToNextEpisode = () => {
    const nextEpisode = episodes[currentEpisodeIndex + 1];
    if (nextEpisode) {
      setSelectedEpisode(nextEpisode.episode_number);
      return;
    }

    const seasonIndex = seasons.findIndex(
      (season) => season.season_number === selectedSeason
    );
    const nextSeason = seasons[seasonIndex + 1];
    if (nextSeason) {
      setSelectedSeason(nextSeason.season_number);
      setSelectedEpisode(1);
    }
  };

  const title = details?.title || details?.name || "Title";
  const playerUrl =
    type === "tv"
      ? `https://www.vidking.net/embed/tv/${id}/${selectedSeason}/${selectedEpisode}?color=e50914&autoPlay=true&episodeSelector=false`
      : `https://www.vidking.net/embed/movie/${id}?color=e50914&autoPlay=true`;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-gray-300">
        Loading player...
      </div>
    );
  }

  if (!details) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-black px-4 text-center text-white">
        <p className="text-xl font-bold">{error || "This title is unavailable."}</p>
        <Link to="/" className="text-red-400 hover:text-red-300">
          Return home
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-black px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          to={`/alldetails/${type}/${id}`}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-300 transition hover:text-white"
        >
          <ChevronLeft size={18} />
          Back to details
        </Link>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(18rem,0.8fr)]">
          <section>
            <div className="aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
              <iframe
                key={`${type}-${id}-${selectedSeason}-${selectedEpisode}`}
                src={playerUrl}
                title={`${title} video player`}
                className="h-full w-full"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                  {type === "tv" ? "Now playing" : "Movie"}
                </p>
                <h1 className="mt-1 text-3xl font-black">{title}</h1>
                {type === "tv" && (
                  <p className="mt-1 text-gray-400">
                    Season {selectedSeason}, Episode {selectedEpisode}
                    {episodes[currentEpisodeIndex]?.name
                      ? ` · ${episodes[currentEpisodeIndex].name}`
                      : ""}
                  </p>
                )}
              </div>

              {type === "tv" && (
                <button
                  type="button"
                  onClick={goToNextEpisode}
                  disabled={
                    currentEpisodeIndex < 0 ||
                    (currentEpisodeIndex === episodes.length - 1 &&
                      !seasons.some(
                        (season) => season.season_number > selectedSeason
                      ))
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-bold transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next episode
                  <ChevronRight size={18} />
                </button>
              )}
            </div>

            {error && (
              <p role="alert" className="mt-4 text-sm text-red-300">
                {error}
              </p>
            )}
          </section>

          <aside className="space-y-5">
            {details.backdrop_path && (
              <img
                src={`https://image.tmdb.org/t/p/w780${details.backdrop_path}`}
                alt=""
                className="aspect-video w-full rounded-xl object-cover"
              />
            )}
            <div>
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <span>
                  {(details.release_date || details.first_air_date || "").slice(
                    0,
                    4
                  ) || "Year unavailable"}
                </span>
                {details.vote_average > 0 && (
                  <span>★ {details.vote_average.toFixed(1)}</span>
                )}
              </div>
              <p className="mt-3 leading-relaxed text-gray-300">
                {details.overview || "No description available."}
              </p>
            </div>

            {type === "tv" && (
              <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Episodes</h2>
                  <label className="sr-only" htmlFor="season-select">
                    Select season
                  </label>
                  <select
                    id="season-select"
                    value={selectedSeason}
                    onChange={selectSeason}
                    className="max-w-40 rounded-lg border border-white/15 bg-gray-900 px-3 py-2 text-sm text-white focus:border-red-400 focus:outline-none"
                  >
                    {seasons.map((season) => (
                      <option
                        key={season.season_number}
                        value={season.season_number}
                      >
                        Season {season.season_number}
                      </option>
                    ))}
                  </select>
                </div>

                {isLoadingEpisodes ? (
                  <p className="py-4 text-sm text-gray-400">
                    Loading episodes...
                  </p>
                ) : episodes.length > 0 ? (
                  <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                    {episodes.map((episode) => (
                      <button
                        type="button"
                        key={episode.id}
                        onClick={() =>
                          setSelectedEpisode(episode.episode_number)
                        }
                        aria-current={
                          episode.episode_number === selectedEpisode
                            ? "true"
                            : undefined
                        }
                        className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${
                          episode.episode_number === selectedEpisode
                            ? "bg-red-600/25 ring-1 ring-red-400/60"
                            : "bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/40 text-sm font-bold text-red-300">
                          {episode.episode_number}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">
                            {episode.name || `Episode ${episode.episode_number}`}
                          </span>
                          {episode.overview && (
                            <span className="mt-1 block line-clamp-2 text-xs text-gray-400">
                              {episode.overview}
                            </span>
                          )}
                        </span>
                        {episode.episode_number === selectedEpisode && (
                          <Play size={16} fill="currentColor" />
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-sm text-gray-400">
                    Episodes are not available for this season.
                  </p>
                )}
              </section>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
};

export default Watch;
