import type {
  WatchPlayerView,
  WatchProviderView,
  WatchTrackView,
} from "../../shared/lib/watch/types";
import { rememberVoice } from "../../shared/lib/watch/voice";

export function useWatchSources(providers: WatchProviderView[], tracks: WatchTrackView[]) {
  const initialTrack = tracks[0];

  const activeSource = ref(providers[0]?.id ?? "");
  const selectedTrack = ref(initialTrack?.id ?? "");
  const kind = ref<"voice" | "subtitle">(initialTrack?.kind ?? "voice");
  const player = ref<WatchPlayerView | null>(
    initialTrack?.players[providers[0]?.id ?? ""] ??
      Object.values(initialTrack?.players ?? {})[0] ??
      null,
  );

  const currentTrack = computed(() => tracks.find((track) => track.id === selectedTrack.value));
  const available = computed(() => new Set(Object.keys(currentTrack.value?.players ?? {})));
  const currentTrackLabel = computed(() => currentTrack.value?.label ?? "");
  const currentSourceLabel = computed(
    () => providers.find((provider) => provider.id === activeSource.value)?.label ?? "",
  );

  function applyPlayer(): void {
    const next = currentTrack.value?.players[activeSource.value];
    if (next !== undefined) player.value = next;
  }

  function normalizeSource(): void {
    const keys = [...available.value];
    if (!keys.includes(activeSource.value) && keys.length > 0) {
      activeSource.value = keys[0] ?? activeSource.value;
      applyPlayer();
    }
  }

  function selectSource(id: string): void {
    activeSource.value = id;
    applyPlayer();
  }

  function selectTrack(id: string): void {
    const track = tracks.find((item) => item.id === id);
    if (track === undefined) return;
    selectedTrack.value = id;
    kind.value = track.kind;
    rememberVoice(track.label);
    normalizeSource();
    applyPlayer();
  }

  function setKind(value: "voice" | "subtitle"): void {
    kind.value = value;
  }

  onMounted(normalizeSource);

  return {
    activeSource,
    selectedTrack,
    kind,
    player,
    currentTrackLabel,
    currentSourceLabel,
    selectSource,
    selectTrack,
    setKind,
  };
}
