import { bindEach } from "../lib/client/bind";
import { scrollBehavior } from "../lib/client/scroll";
import { loadVibixSdkWhenIdle } from "./vibix-sdk";

bindEach<HTMLElement>("[data-watch-view]", (root, signal) => {
  const player = root.querySelector<HTMLElement>("[data-watch-player]");
  const iframe = root.querySelector<HTMLIFrameElement>("[data-watch-iframe]");
  const align = root.querySelector<HTMLButtonElement>("[data-watch-align]");

  if (root.dataset.watchSdk === "vibix") loadVibixSdkWhenIdle();

  const load = (): void => {
    if (document.documentElement.dataset.tos === "accepted" && iframe !== null && iframe.src === "") {
      iframe.src = iframe.dataset.src ?? "";
    }
  };
  load();
  document.addEventListener("nw:tos-accepted", load, { signal });

  const playerTop = (): number => (player ? player.getBoundingClientRect().top + window.scrollY : 0);

  if (location.hash === "#player") {
    requestAnimationFrame(() => window.scrollTo({ top: playerTop(), behavior: "auto" }));
  }

  align?.addEventListener(
    "click",
    () => {
      if (!player) return;
      window.scrollTo({ top: playerTop(), behavior: scrollBehavior() });
    },
    { signal },
  );

  return undefined;
});
