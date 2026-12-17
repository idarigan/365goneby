const KEY = "365pastdays:v1";

export const EMPTY = {
  lang: "fa",
  screen: "start",
  name: "",
  occasion: "newyear",
  adult: false,
  checked: [],
  page: 0,
};

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.checked)) return { ...EMPTY, ...saved };
  } catch {
    /* private mode or corrupted data: start fresh */
  }
  return EMPTY;
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: the app still works, it just won't survive a refresh */
  }
}
