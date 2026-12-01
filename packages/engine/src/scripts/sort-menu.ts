import { bindEach } from "../lib/client/bind";
import { attachPopover } from "../lib/client/popover";

bindEach<HTMLElement>("[data-sort]", (root, signal) => {
  const trigger = root.querySelector<HTMLButtonElement>("[data-sort-button]");
  const panel = root.querySelector<HTMLElement>("[data-sort-menu]");
  if (!trigger || !panel) return undefined;

  const popover = attachPopover({
    trigger,
    panel,
    signal,
    align: "right",
    items: () => [...panel.querySelectorAll<HTMLElement>('[role="menuitem"]')],
  });

  const handle = panel.querySelector<HTMLElement>("[data-sheet-handle]");
  if (handle !== null) {
    let startY = 0;
    let delta = 0;
    handle.addEventListener("pointerdown", (event) => {
      if (window.innerWidth >= 1024) return;
      startY = event.clientY;
      delta = 0;
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener("pointermove", (event) => {
      if (window.innerWidth >= 1024 || startY === 0) return;
      delta = Math.max(0, event.clientY - startY);
      panel.style.transform = `translateY(${delta}px)`;
    });
    handle.addEventListener("pointerup", () => {
      panel.style.transform = "";
      if (window.innerWidth < 1024 && delta > 80) popover.close();
      startY = 0;
      delta = 0;
    });
  }

  return undefined;
});
