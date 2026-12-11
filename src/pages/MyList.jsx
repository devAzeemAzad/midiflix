import { BookmarkMinus, Play, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useMyList } from "../hooks/useMyList";

const MyList = () => {
  const { items, removeTitle } = useMyList();

  return (
    <section className="relative min-h-screen overflow-hidden bg-black px-4 py-10 text-white sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-red-950/30 via-black to-orange-950/20" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.3em] text-red-400">
            Your collection
          </p>
          <h1 className="text-5xl font-black sm:text-6xl">My List</h1>
          <p className="mt-3 text-gray-400">
            {items.length} {items.length === 1 ? "title" : "titles"} saved on this device
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-16 text-center">
            <h2 className="text-2xl font-bold">Your list is empty</h2>
            <p className="mt-2 text-gray-400">
              Add a movie or series and it will appear here.
            </p>
            <Link
              to="/movie/now_playing"
              className="mt-6 inline-flex rounded-xl bg-red-600 px-5 py-3 font-bold transition hover:bg-red-500"
            >
              Browse movies
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <article
                key={`${item.type}-${item.id}`}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/5"
              >
                <Link
                  to={`/alldetails/${item.type}/${item.id}`}
                  className="group relative block aspect-[2/3] overflow-hidden bg-gray-900"
                >
                  <img
                    src={
                      item.poster_path
                        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                        : "https://via.placeholder.com/500x750?text=No+Poster"
                    }
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black via-black/10 to-transparent" />
                  <div className="absolute bottom-0 p-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-red-300">
                      {item.type === "tv" ? "Series" : "Movie"}
                    </span>
                    <h2 className="mt-1 text-xl font-bold">{item.title}</h2>
                    {item.vote_average > 0 && (
                      <span className="mt-2 inline-flex items-center gap-1 text-sm text-yellow-300">
                        <Star size={14} fill="currentColor" />
                        {Number(item.vote_average).toFixed(1)}
                      </span>
                    )}
                  </div>
                </Link>

                <div className="space-y-3 p-4">
                  <p className="text-xs text-gray-400">
                    Added {new Date(item.addedAt).toLocaleString()}
                  </p>
                  <div className="flex gap-2">
                    <Link
                      to={`/watch/${item.type}/${item.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-bold transition hover:bg-red-500"
                    >
                      <Play size={16} fill="currentColor" />
                      Watch
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeTitle(item.type, item.id)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold text-gray-200 transition hover:border-red-400/50 hover:text-red-300"
                      aria-label={`Remove ${item.title} from My List`}
                    >
                      <BookmarkMinus size={16} />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default MyList;
