import { bindEach } from "../lib/client/bind";
import { scrollBehavior } from "../lib/client/scroll";

const SHOW_AFTER = 600;

// On phones the page scrolls inside .app-main, not the window, so the button
// has to watch whichever box actually scrolls.
function scrollBox(): HTMLElement | null {
  const main = document.querySelector<HTMLElement>(".app-main");
  if (main !== null && main.scrollHeight > main.clientHeight + 4) return main;
  return null;
}

function metrics(): { top: number; height: number; total: number } {
  const box = scrollBox();
  if (box !== null) return { top: box.scrollTop, height: box.clientHeight, total: box.scrollHeight };
  const root = document.scrollingElement ?? document.documentElement;
  return { top: root.scrollTop, height: window.innerHeight, total: root.scrollHeight };
}

bindEach<HTMLButtonElement>("[data-to-top]", (button, signal) => {
  const sync = (): void => {
    const { top, height, total } = metrics();
    const atBottom = top + height >= total - 100;
    const open = top > SHOW_AFTER && !atBottom;
    button.dataset.open = String(open);
    button.inert = !open;
  };

  sync();
  document.addEventListener("scroll", sync, { signal, passive: true, capture: true });
  window.addEventListener("resize", sync, { signal, passive: true });
  button.addEventListener(
    "click",
    () => {
      const box = scrollBox();
      if (box !== null) box.scrollTo({ top: 0, behavior: scrollBehavior() });
      else window.scrollTo({ top: 0, behavior: scrollBehavior() });
    },
    { signal },
  );
});
