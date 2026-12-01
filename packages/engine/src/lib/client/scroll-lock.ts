let holders = 0;

export function lockScroll(): void {
  holders += 1;
  if (holders > 1) return;
  const width = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
  document.documentElement.style.overflow = "hidden";
  if (width > 0) document.body.style.paddingRight = `${width}px`;
}

export function unlockScroll(): void {
  holders = Math.max(0, holders - 1);
  if (holders > 0) return;
  document.documentElement.style.overflow = "";
  document.body.style.paddingRight = "";
}
