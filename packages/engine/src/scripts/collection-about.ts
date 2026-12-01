import { bindEach } from "../lib/client/bind";

bindEach<HTMLElement>("[data-collection-about]", (trigger) => {
  const dialog = document.querySelector<HTMLDialogElement>("[data-collection-about-dialog]");
  if (dialog === null) return undefined;

  const close = dialog.querySelector<HTMLButtonElement>("[data-collection-about-close]");
  trigger.addEventListener("click", () => dialog.showModal());
  close?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  return undefined;
});
