export type Season = "winter" | "none";

export function useSeason(): Season {
  const month = new Date().getMonth();
  return month === 11 || month === 0 || month === 1 ? "winter" : "none";
}
