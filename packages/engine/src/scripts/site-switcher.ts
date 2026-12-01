import { bindEach } from "../lib/client/bind";
import { attachPopover } from "../lib/client/popover";

bindEach<HTMLElement>("[data-site-switcher]", (root, signal) => {
  const trigger = root.querySelector<HTMLElement>("[data-site-trigger]");
  const panel = root.querySelector<HTMLElement>("[data-site-menu]");
  if (trigger === null || panel === null) return undefined;

  attachPopover({
    trigger,
    panel,
    signal,
    align: "left",
    items: () => [...panel.querySelectorAll<HTMLElement>("[role='menuitem']")],
  });
  return undefined;
});
