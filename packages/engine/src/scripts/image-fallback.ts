import { proxiedImageUrl } from "../lib/image-path";

document.addEventListener(
  "error",
  (event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    const fallback = target.dataset.fallback;
    if (fallback === undefined || fallback === "" || target.dataset.fallbackApplied === "true") {
      return;
    }
    target.dataset.fallbackApplied = "true";
    target.src = proxiedImageUrl(fallback, "full") ?? fallback;
  },
  true,
);
