import { bindEach } from "../lib/client/bind";
import { scrollBehavior } from "../lib/client/scroll";
import { acceptTos, isTosAccepted } from "../lib/tos";
import { loadVibixSdkWhenIdle } from "./vibix-sdk";

bindEach<HTMLElement>("[data-watch-view]", (root, signal) => {
  const player = root.querySelector<HTMLElement>("[data-watch-player]");
  const iframe = root.querySelector<HTMLIFrameElement>("[data-watch-iframe]");
  const align = root.querySelector<HTMLButtonElement>("[data-watch-align]");
  const gate = root.querySelector<HTMLElement>("[data-watch-gate]");
  const gateAccept = root.querySelector<HTMLButtonElement>("[data-watch-gate-accept]");

  if (root.dataset.watchSdk === "vibix") loadVibixSdkWhenIdle();

  // The player stays behind the agreement gate until it is accepted: without
  // src the iframe is a black box, so say what is happening on top of it.
  const syncGate = (): void => {
    gate?.classList.toggle("hidden", isTosAccepted());
    gate?.classList.toggle("flex", !isTosAccepted());
  };

  const load = (): void => {
    // Astro swaps <html> on client navigation, so the head script does not
    // re-run and dataset.tos is briefly gone. The cookie is the only state
    // that survives the swap.
    const accepted = isTosAccepted();
    document.documentElement.dataset.tos = accepted ? "accepted" : "pending";
    syncGate();
    if (accepted && iframe !== null && iframe.src === "") {
      iframe.src = iframe.dataset.src ?? "";
    }
  };
  load();
  document.addEventListener("nw:tos-accepted", load, { signal });

  gateAccept?.addEventListener(
    "click",
    () => {
      acceptTos();
      document.documentElement.dataset.tos = "accepted";
      document.dispatchEvent(new Event("nw:tos-accepted"));
    },
    { signal },
  );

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
