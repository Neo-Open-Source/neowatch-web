import { createAvatarCrop } from "./avatar-crop";
import { bindEach } from "../lib/client/bind";

const toDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });

bindEach<HTMLElement>("[data-settings-profile]", (root, signal) => {
  const dialogs = [...root.querySelectorAll<HTMLDialogElement>("[data-edit-dialog]")];
  if (dialogs.length === 0) return undefined;

  const overlays = [...root.querySelectorAll<HTMLElement>("[data-crop-overlay]")];
  for (const overlay of overlays) document.body.append(overlay);
  const crops = new Map<string, ReturnType<typeof createAvatarCrop>>();
  for (const overlay of overlays) {
    const kind = overlay.dataset.kind ?? "";
    const area = overlay.querySelector<HTMLElement>("[data-crop-area]");
    const crop = area ? createAvatarCrop(area, signal, kind === "banner" ? 7 : 1) : null;
    crops.set(kind, crop);
  }

  const avatarTarget = root.querySelector<HTMLImageElement>("[data-profile-avatar]");
  const bannerTarget = root.querySelector<HTMLImageElement>("[data-profile-banner]");
  const avatarPreview = dialogs
    .find((item) => item.dataset.editDialog === "avatar")
    ?.querySelector<HTMLImageElement>("[data-edit-preview]");
  let selectedSrc = avatarPreview?.src ?? "/default_avatar.jpg";

  const setParam = (kind: string | null): void => {
    const next = new URL(window.location.href);
    if (kind) next.searchParams.set("edit", kind);
    else next.searchParams.delete("edit");
    history.replaceState(null, "", next);
  };
  const open = (kind: string): void => {
    const dialog = dialogs.find((item) => item.dataset.editDialog === kind);
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setParam(kind);
  };
  const finish = (dialog: HTMLDialogElement): void => {
    dialog.close();
    setParam(null);
  };

  const overlayOf = (kind: string): HTMLElement | undefined => overlays.find((item) => item.dataset.kind === kind);
  const openCrop = (kind: string, src: string): void => {
    const overlay = overlayOf(kind);
    const crop = crops.get(kind);
    if (!overlay) return;
    overlay.classList.remove("hidden");
    overlay.classList.add("flex");
    crop?.load(src);
    crop?.reload();
    window.setTimeout(() => crop?.reload(), 60);
  };
  const closeCrop = (kind: string): void => {
    const overlay = overlayOf(kind);
    if (!overlay) return;
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
  };

  for (const kind of ["avatar", "banner"]) {
    const crop = crops.get(kind);
    overlayOf(kind)?.querySelector("[data-crop-cancel]")?.addEventListener("click", () => closeCrop(kind), { signal });
    overlayOf(kind)?.addEventListener(
      "click",
      (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (target.closest("[data-crop-area]")) return;
        if (target.hasAttribute("data-crop-scrim") || target.hasAttribute("data-crop-overlay")) closeCrop(kind);
      },
      { signal },
    );
    overlayOf(kind)?.querySelector("[data-crop-zoom-in]")?.addEventListener("click", () => crop?.zoom(1.25), { signal });
    overlayOf(kind)?.querySelector("[data-crop-zoom-out]")?.addEventListener("click", () => crop?.zoom(1 / 1.25), { signal });
    overlayOf(kind)?.querySelector("[data-crop-rotate]")?.addEventListener("click", () => crop?.rotate(), { signal });
    overlayOf(kind)?.querySelector("[data-crop-save]")?.addEventListener(
      "click",
      async () => {
        const blob = await crop?.toBlob();
        if (!blob) {
          closeCrop(kind);
          return;
        }
        const dataUrl = await toDataUrl(blob);
        if (kind === "avatar") {
          if (avatarPreview) avatarPreview.src = dataUrl;
          selectedSrc = dataUrl;
          closeCrop(kind);
          open("avatar");
          return;
        }
        if (bannerTarget) bannerTarget.src = dataUrl;
        closeCrop(kind);
        setParam(null);
      },
      { signal },
    );
  }

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape") return;
      closeCrop("avatar");
      closeCrop("banner");
    },
    { signal },
  );

  for (const dialog of dialogs) {
    const kind = dialog.dataset.editDialog;
    const file = dialog.querySelector<HTMLInputElement>("[data-edit-file]");
    const preview = dialog.querySelector<HTMLImageElement>("[data-edit-preview]");
    dialog.addEventListener("close", () => setParam(null), { signal });
    dialog.addEventListener(
      "click",
      (event) => {
        if (event.target === dialog) finish(dialog);
      },
      { signal },
    );
    file?.addEventListener(
      "change",
      () => {
        const chosen = file.files?.[0];
        if (!chosen || !kind) return;
        const url = URL.createObjectURL(chosen);
        finish(dialog);
        openCrop(kind, url);
      },
      { signal },
    );
    for (const closer of dialog.querySelectorAll("[data-edit-close]")) {
      closer.addEventListener("click", () => finish(dialog), { signal });
    }
    dialog.querySelector("[data-edit-save]")?.addEventListener(
      "click",
      () => {
        if (kind === "avatar" && avatarTarget) avatarTarget.src = selectedSrc;
        else if (kind === "banner" && preview && bannerTarget) bannerTarget.src = preview.src;
        finish(dialog);
      },
      { signal },
    );
  }

  root.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const opener = target.closest<HTMLElement>("[data-edit-open]");
      if (opener?.dataset.editOpen) open(opener.dataset.editOpen);
      if (target.closest("[data-info-save]")) {
        const saved = root.querySelector<HTMLElement>("[data-info-saved]");
        if (saved) {
          saved.hidden = false;
          window.setTimeout(() => {
            saved.hidden = true;
          }, 1600);
        }
      }
    },
    { signal },
  );

  const initial = new URL(window.location.href).searchParams.get("edit");
  if (initial) open(initial);
  return undefined;
});
