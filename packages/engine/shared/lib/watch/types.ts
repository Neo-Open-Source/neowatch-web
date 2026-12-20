export type WatchProviderView = {
  id: string;
  label: string;
};

export type WatchPlayerView = {
  url: string;
  sourceId?: string | null;
};

export type WatchTrackView = {
  id: string;
  label: string;
  kind: "voice" | "subtitle";
  players: Record<string, WatchPlayerView>;
};

export type WatchEpisodeView = {
  number: number;
  image?: string | null;
  original?: string | null;
  available: boolean;
};
