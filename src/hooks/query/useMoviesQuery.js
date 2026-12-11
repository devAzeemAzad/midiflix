import { useQuery } from "@tanstack/react-query";
import { getTMDBData, hasTmdbApiKey } from "../../api/tmdbclient";

const fetchMovies = async ({ category, genre, page }) => {
  const isGenreMode = Boolean(genre);
  const endpoint = isGenreMode ? "discover/movie" : `movie${category}`;
  const params = isGenreMode
    ? { with_genres: genre, language: "en-US", page }
    : { language: "en-US", page };

  const response = await getTMDBData(endpoint, params);
  return Array.isArray(response) ? response : [];
};

export const useMoviesQuery = ({ category, genre, page }) => {
  return useQuery({
    queryKey: ["movies", category, genre, page],
    queryFn: () => fetchMovies({ category, genre, page }),
    enabled: hasTmdbApiKey,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: 1,
  });
};
