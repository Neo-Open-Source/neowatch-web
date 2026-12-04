export type WatchProviderView = {
  id: string;
  label: string;
};

export type WatchTrackView = {
  id: string;
  label: string;
  kind: "voice" | "subtitle";
  urls: Record<string, string>;
};

export type WatchEpisodeView = {
  number: number;
  image?: string | null;
  original?: string | null;
  available: boolean;
};
