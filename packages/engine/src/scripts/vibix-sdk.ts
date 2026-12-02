const PRIMARY = "https://graphicslab.io/sdk/v2/rendex-sdk.min.js";
const MIRROR = "https://alt.graphicslab.io/sdk/v2/rendex-sdk.min.js";

function inject(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener(
      "error",
      () => {
        script.remove();
        reject(new Error(src));
      },
      { once: true },
    );
    document.head.append(script);
  });
}

let started = false;

export function loadVibixSdk(): void {
  if (started) return;
  started = true;
  inject(PRIMARY)
    .catch(() => inject(MIRROR))
    .catch(() => {
      started = false;
    });
}

export function loadVibixSdkWhenIdle(): void {
  const run = (): void => loadVibixSdk();
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(run, { timeout: 4000 });
    return;
  }
  window.setTimeout(run, 1500);
}
