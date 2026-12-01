import { bindEach } from "../lib/client/bind";

bindEach<HTMLElement>("[data-expand]", (block) => {
  const text = block.querySelector<HTMLElement>("[data-description]");
  const button = block.querySelector<HTMLButtonElement>("[data-read-more]");
  if (!text || !button) return undefined;

  const more = button.dataset.labelMore ?? "";
  const less = button.dataset.labelLess ?? "";

  const clamp = button.dataset.clamp ?? 'line-clamp-4';

  const sync = (): void => {
    const open = button.getAttribute("aria-expanded") === "true";
    button.hidden = open ? false : text.scrollHeight <= text.clientHeight + 1;
    button.textContent = open ? less : more;
  };

  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(open ? "false" : "true"));
    text.classList.toggle(clamp, open);
    sync();
  });

  const observer = new ResizeObserver(sync);
  observer.observe(text);
  sync();

  return () => observer.disconnect();
});

bindEach<HTMLElement>("[data-chips]", (list) => {
  const more = list.querySelector<HTMLButtonElement>("[data-chips-more]");
  const less = list.querySelector<HTMLButtonElement>("[data-chips-less]");
  if (!more || !less) return undefined;

  const show = (open: boolean): void => {
    for (const item of list.querySelectorAll<HTMLElement>("[data-extra]")) {
      item.hidden = !open;
    }
    more.closest("li")?.toggleAttribute("hidden", open);
    less.closest("li")?.toggleAttribute("hidden", !open);
    more.setAttribute("aria-expanded", String(open));
  };

  more.addEventListener("click", () => show(true));
  less.addEventListener("click", () => show(false));
  return undefined;
});

