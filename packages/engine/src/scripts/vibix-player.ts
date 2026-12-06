import { text } from "../lib/text";
import type { WatchPlayerView } from "../lib/watch/types";

export function playerElement(player: WatchPlayerView, preload: boolean): HTMLElement {
  if (player.kind === "vibix") {
    const ins = document.createElement("ins");
    for (const [name, value] of Object.entries(player.attributes)) ins.setAttribute(name, value);
    return ins;
  }
  const iframe = document.createElement("iframe");
  iframe.className = "absolute inset-0 h-full w-full border-0 bg-black";
  iframe.width = "1280";
  iframe.height = "720";
  iframe.title = text.watch.player;
  iframe.allow = "autoplay; fullscreen; picture-in-picture";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "unsafe-url";
  iframe.dataset.watchIframe = "";
  if (preload) iframe.src = player.url;
  else iframe.dataset.src = player.url;
  return iframe;
}

export function mountPlayer(mount: HTMLElement, player: HTMLElement): void {
  mount.replaceChildren(player);
}
