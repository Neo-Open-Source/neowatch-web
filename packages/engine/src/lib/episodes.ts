type SeasonPlayer = {
  season: number | null;
  episode: number | null;
};

export function playersForSeason<T extends SeasonPlayer>(
  players: readonly T[],
  season: number | null,
): T[] {
  if (season === null) return [...players];
  return [
    ...players.filter((player) => player.season === season),
    ...players.filter((player) => player.season === null),
  ];
}

export function episodeNumbers(players: readonly SeasonPlayer[]): number[] {
  return [
    ...new Set(
      players.flatMap((player) =>
        player.episode === null || player.episode <= 0 ? [] : [player.episode],
      ),
    ),
  ].sort((a, b) => a - b);
}
