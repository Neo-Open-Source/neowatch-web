import { attachStatusSelect } from "../lib/detail/status-select";
import { bindEach } from "../lib/client/bind";
import { lockScroll, unlockScroll } from "../lib/client/scroll-lock";
import {
  type Entry,
  type PlanButtonRefs,
  clearEntry,
  paintPlanButton,
  readEntry,
} from "../lib/detail/entry";
import type { EntryStatus } from "../lib/text";
import "./detail/steppers";

bindEach<HTMLElement>("[data-detail-entry]", (scope, signal) => {
  const q = <T extends HTMLElement>(name: string): T | null =>
    scope.querySelector<T>(`[data-${name}]`);
  const byId = <T extends HTMLElement>(id: string): T | null =>
    document.getElementById(id) as T | null;

  const total = Number(scope.dataset.total ?? 0);
  const entry: Entry = readEntry(scope);

  const menu = q<HTMLElement>("plans-menu");
  const plansButton = q<HTMLButtonElement>("plans-button");
  const buttonLabel = q<HTMLElement>("plans-label");
  const iconAdd = q<HTMLElement>("icon-add");
  const iconBookmark = q<HTMLElement>("icon-bookmark");
  const removeMenuButton = q<HTMLButtonElement>("entry-remove-menu");

  const dialog = q<HTMLDialogElement>("entry-dialog");
  const namesDialog = q<HTMLDialogElement>("names-dialog");
  const commentsDialog = q<HTMLDialogElement>("comments-dialog");

  const scoreInput = byId<HTMLInputElement>("entry-score-input");
  const epsInput = byId<HTMLInputElement>("entry-eps-input");
  const rewatchInput = byId<HTMLInputElement>("entry-rewatch-input");
  const startInput = byId<HTMLInputElement>("entry-start-input");
  const finishInput = byId<HTMLInputElement>("entry-finish-input");
  const notesInput = byId<HTMLTextAreaElement>("entry-notes-input");
  const likeButton = q<HTMLButtonElement>("entry-like");
  const favoriteButton = q<HTMLButtonElement>("entry-favorite");
  let draftFavorite = false;

  if (!menu || !plansButton || !buttonLabel || !iconAdd || !iconBookmark) return undefined;

  const refs: PlanButtonRefs = {
    menu,
    label: buttonLabel,
    iconAdd,
    iconBookmark,
    remove: removeMenuButton,
    progress: q<HTMLElement>("watch-progress"),
    total,
    baseLabel: buttonLabel.textContent ?? "",
  };
  const renderEntry = (): void => paintPlanButton(refs, entry);

  const statusRoot = scope.querySelector<HTMLElement>("[data-status-select]");
  const statusSelect = statusRoot
    ? attachStatusSelect({
        root: statusRoot,
        signal,
        get: () => entry.status,
        set: (status) => {
          entry.status = status;
        },
      })
    : null;

  const setLikePressed = (button: HTMLButtonElement | null): void => {
    if (!button) return;
    const on = button === favoriteButton ? draftFavorite : entry.favorite;
    button.setAttribute("aria-pressed", String(on));
    button.classList.toggle("text-danger", on);
  };

  const syncControls = (): void => {
    statusSelect?.sync();
    if (scoreInput) scoreInput.value = String(entry.score);
    if (epsInput) epsInput.value = String(entry.eps);
    if (rewatchInput) rewatchInput.value = String(entry.rewatch);
    if (startInput) startInput.value = entry.started;
    if (finishInput) finishInput.value = entry.finished;
    if (notesInput) {
      notesInput.value = entry.notes;
      notesInput.dataset.filled = String(entry.notes.length > 0);
    }
    setLikePressed(likeButton);
    setLikePressed(favoriteButton);
  };

  let menuOpen = false;
  const setMenuOpen = (next: boolean): void => {
    menuOpen = next;
    menu.dataset.open = String(next);
    plansButton.setAttribute("aria-expanded", String(next));
  };

  const openDialog = (target: HTMLDialogElement | null): void => {
    if (!target) return;
    if (target === dialog) {
      draftFavorite = entry.favorite;
      syncControls();
    }
    lockScroll();
    target.showModal();
    target.scrollTop = 0;
  };

  for (const target of [dialog, namesDialog, commentsDialog]) {
    if (!target) continue;
    target.addEventListener("close", unlockScroll);
    target.addEventListener("click", (event) => {
      if (event.target === target) target.close();
    });
  }

  plansButton.addEventListener("click", (event) => {
    event.stopPropagation();
    setMenuOpen(!menuOpen);
  });

  for (const item of menu.querySelectorAll<HTMLElement>("[data-status]")) {
    item.addEventListener("click", () => {
      entry.status = item.dataset.status as EntryStatus;
      renderEntry();
      setMenuOpen(false);
    });
  }

  q("entry-edit-menu")?.addEventListener("click", () => {
    setMenuOpen(false);
    openDialog(dialog);
  });
  removeMenuButton?.addEventListener("click", () => {
    clearEntry(entry);
    renderEntry();
    setMenuOpen(false);
  });

  q("edit-button")?.addEventListener("click", () => openDialog(dialog));
  likeButton?.addEventListener("click", () => {
    entry.favorite = !entry.favorite;
    draftFavorite = entry.favorite;
    syncControls();
  });
  q("notify-button")?.addEventListener("click", (event) => {
    const button = event.currentTarget as HTMLElement;
    const on = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!on));
    button.classList.toggle("text-accent", !on);
  });
  q("comments-button")?.addEventListener("click", () => openDialog(commentsDialog));
  q("comments-close")?.addEventListener("click", () => commentsDialog?.close());
  for (const button of scope.querySelectorAll<HTMLButtonElement>("[data-names-button]")) {
    button.addEventListener("click", () => openDialog(namesDialog));
  }
  q("names-close")?.addEventListener("click", () => namesDialog?.close());

  favoriteButton?.addEventListener("click", () => {
    draftFavorite = !draftFavorite;
    setLikePressed(favoriteButton);
  });

  q("entry-save")?.addEventListener("click", () => {
    entry.status = (statusRoot?.dataset.value || null) as EntryStatus | null;
    entry.score = Math.min(10, Math.max(0, Number(scoreInput?.value) || 0));
    entry.eps = Math.max(0, Number(epsInput?.value) || 0);
    if (total) entry.eps = Math.min(entry.eps, total);
    entry.rewatch = Math.max(0, Number(rewatchInput?.value) || 0);
    entry.started = startInput?.value ?? "";
    entry.finished = finishInput?.value ?? "";
    entry.notes = notesInput?.value ?? "";
    entry.favorite = draftFavorite;
    renderEntry();
    setLikePressed(likeButton);
    dialog?.close();
  });
  q("entry-remove")?.addEventListener("click", () => {
    clearEntry(entry);
    renderEntry();
    dialog?.close();
  });
  q("entry-close")?.addEventListener("click", () => dialog?.close());
  notesInput?.addEventListener("input", () => {
    notesInput.dataset.filled = String(notesInput.value.length > 0);
  });

  document.addEventListener(
    "click",
    (event) => {
      if (!menuOpen || !(event.target instanceof Node)) return;
      if (menu.contains(event.target) || plansButton.contains(event.target)) return;
      setMenuOpen(false);
    },
    { signal },
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (!menuOpen) return;
      if (event.key === "Escape") {
        setMenuOpen(false);
        plansButton.focus();
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const items = [...menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].filter(
        (item) => !item.classList.contains("hidden"),
      );
      if (items.length === 0) return;
      event.preventDefault();
      const current = items.indexOf(document.activeElement as HTMLButtonElement);
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next =
        current < 0 ? (step > 0 ? 0 : items.length - 1) : (current + step + items.length) % items.length;
      items[next]?.focus();
    },
    { signal },
  );

  renderEntry();
  return undefined;
});
