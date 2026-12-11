# Anime Catalog Design

## Intent

Make the existing Anime navigation links useful by adding a catalog for anime
series and anime movies. Users can browse all titles or filter to one media
type, then open a title's existing details page.

## Goals

- Add a working `/anime` route.
- Show anime TV series and movies from TMDB.
- Provide All, Series, and Movies filters.
- Reuse existing catalog styling, loading states, and infinite-scroll behavior.
- Preserve the correct `tv` or `movie` type when opening title details.

## Non-goals

- Add a new video source or player.
- Add backend storage, accounts, or cross-device synchronization.
- Add anime-specific metadata beyond TMDB.

## Constraints

- Use the existing TMDB client and configured API key.
- Do not add dependencies.
- Existing navbar and footer links already target `/anime`.

## Approaches

- **One filtered catalog (chosen):** A single `/anime` page with All, Series, and
  Movies filters. This keeps Anime discoverable as one destination while
  allowing users to narrow the results.
- **Separate movie and series pages:** This duplicates the existing Movies and
  Series navigation and fragments the Anime catalog.
- **Series-only catalog:** This omits anime movies, contrary to the requested
  scope.

## Design

Use TMDB Discover for both TV and movie titles, filtered to animation and
Japanese-origin titles and sorted by popularity. Normalize results with an
explicit media type, combine them for the All filter, and route each card to
`/alldetails/:type/:id`. The media-type filters show only the corresponding
Discover results. Follow the existing catalog layout and load additional pages
as the user scrolls. Include clear loading and empty states.

## Builder decisions

- Use the existing React, Tailwind, and TMDB patterns.
- Keep the page in `src/pages/Anime.jsx` and register it in `src/App.jsx`.
- No new dependencies or API abstraction are needed.
