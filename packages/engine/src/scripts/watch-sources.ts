import { bindEach } from "../lib/client/bind";
import { isTosAccepted } from "../lib/tos";
import type { WatchPlayerView } from "../lib/watch/types";
import { rememberVoice } from "../lib/watch/voice";
import { mountPlayer, playerElement } from "./vibix-player";

type Tab = "voice" | "subtitle";

bindEach<HTMLElement>("[data-watch-view]", (root, signal) => {
  const mediaId = root.dataset.mediaId ?? "";
  const sourceButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-watch-source]")];
  const trackButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-watch-track]")];
  const tabButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-watch-tab]")];
  const lists = [...root.querySelectorAll<HTMLElement>("[data-watch-list]")];
  if (sourceButtons.length === 0) return undefined;

  let activeSource =
    sourceButtons.find((button) => button.getAttribute("aria-pressed") === "true")?.dataset.watchSource ??
    sourceButtons[0]?.dataset.watchSource ??
    "";
  let selectedTrack = trackButtons.find((button) => button.getAttribute("aria-pressed") === "true")?.dataset.watchTrack ?? "";
  let kind: Tab =
    lists.find((list) => !list.hidden)?.dataset.watchList === "subtitle" ? "subtitle" : "voice";

  const playersFor = (button: HTMLButtonElement | undefined): Record<string, WatchPlayerView> => {
    if (button === undefined) return {};
    try {
      return JSON.parse(button.dataset.players ?? "{}") as Record<string, WatchPlayerView>;
    } catch {
      return {};
    }
  };

  const trackOpen = (provider: string): void => {
    document.dispatchEvent(
      new CustomEvent("nw:player-open", { detail: { provider, mediaId } }),
    );
  };

  const setPlayer = (player: WatchPlayerView | undefined): void => {
    if (player === undefined) return;
    const mount = root.querySelector<HTMLElement>("[data-watch-player-mount]");
    if (mount !== null) mountPlayer(mount, playerElement(player, isTosAccepted()));
  };

  const renderTabs = (): void => {
    for (const button of tabButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.watchTab === kind));
    }
    for (const list of lists) list.hidden = list.dataset.watchList !== kind;
  };

  const currentTrackLabel = root.querySelector<HTMLElement>("[data-watch-current-track]");
  const currentSourceLabel = root.querySelector<HTMLElement>("[data-watch-current-source]");

  const render = (): void => {
    const current = trackButtons.find((button) => button.dataset.watchTrack === selectedTrack);
    const available = Object.keys(playersFor(current));
    if (!available.includes(activeSource) && available.length > 0) {
      activeSource = available[0] ?? activeSource;
      setPlayer(playersFor(current)[activeSource]);
    }
    for (const button of sourceButtons) {
      button.hidden = !available.includes(button.dataset.watchSource ?? "");
      button.setAttribute("aria-pressed", String(button.dataset.watchSource === activeSource));
    }
    for (const button of trackButtons)
      button.setAttribute("aria-pressed", String(button.dataset.watchTrack === selectedTrack));
    if (currentTrackLabel) currentTrackLabel.textContent = current?.textContent.trim() ?? "";
    if (currentSourceLabel) {
      const source = sourceButtons.find((button) => button.dataset.watchSource === activeSource);
      currentSourceLabel.textContent = source?.textContent.trim() ?? "";
    }
    renderTabs();
  };

  render();
  const initialTrack = trackButtons.find((button) => button.dataset.watchTrack === selectedTrack);
  if (Object.keys(playersFor(initialTrack)).length > 0) trackOpen(activeSource);

  root.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const source = target.closest<HTMLButtonElement>("[data-watch-source]");
      if (source !== null) {
        activeSource = source.dataset.watchSource ?? "";
        const current = trackButtons.find((button) => button.dataset.watchTrack === selectedTrack);
        setPlayer(playersFor(current)[activeSource]);
        trackOpen(activeSource);
        render();
        return;
      }

      const track = target.closest<HTMLButtonElement>("[data-watch-track]");
      if (track !== null) {
        selectedTrack = track.dataset.watchTrack ?? "";
        rememberVoice(track.textContent?.trim() ?? "");
        kind = track.closest<HTMLElement>("[data-watch-list]")?.dataset.watchList === "subtitle" ? "subtitle" : "voice";
        setPlayer(playersFor(track)[activeSource]);
        trackOpen(activeSource);
        render();
        return;
      }

      const tab = target.closest<HTMLButtonElement>("[data-watch-tab]");
      if (tab !== null) {
        kind = tab.dataset.watchTab === "subtitle" ? "subtitle" : "voice";
        renderTabs();
      }
    },
    { signal },
  );

  return undefined;
});
