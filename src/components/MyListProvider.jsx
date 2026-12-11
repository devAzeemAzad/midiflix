import { useState } from "react";
import MyListContext from "../contexts/MyListContext";

const STORAGE_KEY = "midiflix.my-list.v1";

const readMyList = () => {
  if (typeof window === "undefined") return { items: [], error: "" };

  try {
    const storedItems = window.localStorage.getItem(STORAGE_KEY);
    const items = storedItems ? JSON.parse(storedItems) : [];

    if (!Array.isArray(items)) {
      throw new Error("Saved list data is not an array.");
    }

    return { items, error: "" };
  } catch (error) {
    console.error("Could not read the saved list from local storage.", error);
    return {
      items: [],
      error: "Your saved list could not be read from this browser.",
    };
  }
};

const MyListProvider = (props) => {
  const [listState, setListState] = useState(readMyList);

  const persistItems = (items) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setListState({ items, error: "" });
      return true;
    } catch (error) {
      console.error("Could not update the saved list in local storage.", error);
      setListState((current) => ({
        ...current,
        error:
          "Your saved list could not be updated. Check browser storage and try again.",
      }));
      return false;
    }
  };

  const saveTitle = (item) => {
    const type =
      item?.media_type || item?.type || (item?.title ? "movie" : "tv");

    if (!item?.id || !["movie", "tv"].includes(type)) {
      setListState((current) => ({
        ...current,
        error: "This title cannot be added to your list.",
      }));
      return false;
    }

    const alreadySaved = listState.items.some(
      (savedItem) => savedItem.id === item.id && savedItem.type === type
    );
    if (alreadySaved) return true;

    const savedItem = {
      id: item.id,
      type,
      title: item.title || item.name || "Untitled",
      poster_path: item.poster_path || null,
      backdrop_path: item.backdrop_path || null,
      overview: item.overview || "",
      vote_average: item.vote_average || 0,
      release_date: item.release_date || "",
      first_air_date: item.first_air_date || "",
      addedAt: new Date().toISOString(),
    };

    return persistItems([savedItem, ...listState.items]);
  };

  const removeTitle = (type, id) =>
    persistItems(
      listState.items.filter(
        (item) => !(item.type === type && String(item.id) === String(id))
      )
    );

  const hasSaved = (type, id) =>
    listState.items.some(
      (item) => item.type === type && String(item.id) === String(id)
    );

  const clearError = () =>
    setListState((current) => ({ ...current, error: "" }));

  return (
    <MyListContext.Provider
      value={{
        items: listState.items,
        error: listState.error,
        saveTitle,
        removeTitle,
        hasSaved,
        clearError,
      }}
    >
      {props.children}
      {listState.error && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 z-[1000] flex w-[min(90%,32rem)] -translate-x-1/2 items-center justify-between gap-4 rounded-xl border border-red-400/40 bg-red-950 px-4 py-3 text-sm text-red-100 shadow-xl"
        >
          <span>{listState.error}</span>
          <button
            type="button"
            onClick={clearError}
            className="shrink-0 font-bold hover:text-white"
            aria-label="Dismiss saved list error"
          >
            Dismiss
          </button>
        </div>
      )}
    </MyListContext.Provider>
  );
};

export default MyListProvider;
