import { ITEMS } from "./items.js";

export const RANKS = [
  { id: "cinema", min: 80 },
  { id: "main", min: 60 },
  { id: "lore", min: 40 },
  { id: "dev", min: 20 },
  { id: "npc", min: 0 },
];

export const visibleItems = (adult) =>
  ITEMS.filter(([, , flag]) => adult || flag !== "adult");

export function score(checked, adult) {
  const items = visibleItems(adult);
  const total = items.length;
  const completed = items.filter(([id]) => checked.includes(id)).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const rank = RANKS.find((r) => percent >= r.min).id;

  return {
    percent,
    verdict: rank,
    messages: rank,
  };
}

export function pickMessage(list, seed) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return list[h % list.length];
}
