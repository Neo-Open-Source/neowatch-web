export function scrollRail(element: HTMLElement | null, direction: 1 | -1, smooth: boolean): void {
  if (element === null) return;
  const item = element.firstElementChild;
  const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
  const step = item ? item.getBoundingClientRect().width + gap : 0;
  const pages = step > 0 ? Math.max(1, Math.floor(element.clientWidth / step)) : 0;
  element.scrollBy({
    left:
      step > 0
        ? direction * pages * step
        : direction * Math.round(element.clientWidth * 0.85),
    behavior: smooth ? "smooth" : "auto",
  });
}

export function railWheel(element: HTMLElement | null, event: WheelEvent): void {
  if (!event.shiftKey || !event.altKey) return;
  const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
  if (delta === 0) return;
  event.preventDefault();
  if (element !== null) element.scrollLeft += delta;
}
