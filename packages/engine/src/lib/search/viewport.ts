// iOS Safari does not shrink dvh (or any layout-viewport unit) when the soft
// keyboard opens, and ignores interactive-widget. Only the visual viewport
// reports the actually visible area, so publish its height and offset and let
// the full-screen search overlay size itself to them. Recomputed on every
// event: some iOS 26 builds leave a stale offsetTop after dismissal.
export function trackViewport(): void {
  const vv = window.visualViewport;
  if (!vv) return;

  const update = (): void => {
    const root = document.documentElement.style;
    root.setProperty("--vv-height", `${Math.round(vv.height)}px`);
    root.setProperty("--vv-top", `${Math.round(vv.offsetTop)}px`);
  };

  vv.addEventListener("resize", update);
  vv.addEventListener("scroll", update);
  update();
}
