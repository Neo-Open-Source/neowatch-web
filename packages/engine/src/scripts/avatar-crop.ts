interface Pic {
  x: number;
  y: number;
  scale: number;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Size {
  w: number;
  h: number;
}

interface Visible {
  l: number;
  t: number;
  r: number;
  b: number;
}

type Corner = "nw" | "ne" | "sw" | "se";
type Mode = Corner | "move" | "pan";

interface CropController {
  load: (src: string) => void;
  reload: () => void;
  zoom: (factor: number) => void;
  rotate: () => void;
  toBlob: () => Promise<Blob | null>;
}

const MIN_BOX = 64;
const MAX_ZOOM = 4;
const INITIAL_ZOOM = 1.25;
const MAX_OUTPUT = 1024;

const clamp = (value: number, lo: number, hi: number): number => Math.min(Math.max(value, lo), hi);

function fixPic(pic: Pic, area: Size, natural: Size): Pic {
  const w = natural.w * pic.scale;
  const h = natural.h * pic.scale;
  return {
    ...pic,
    x: w <= area.w ? (area.w - w) / 2 : clamp(pic.x, area.w - w, 0),
    y: h <= area.h ? (area.h - h) / 2 : clamp(pic.y, area.h - h, 0),
  };
}

function visibleRect(pic: Pic, area: Size, natural: Size): Visible {
  return {
    l: Math.max(pic.x, 0),
    t: Math.max(pic.y, 0),
    r: Math.min(pic.x + natural.w * pic.scale, area.w),
    b: Math.min(pic.y + natural.h * pic.scale, area.h),
  };
}

function fitBox(box: Box, visible: Visible): Box {
  const w = Math.min(box.w, visible.r - visible.l);
  const h = w / (box.w / box.h);
  return {
    w,
    h,
    x: clamp(box.x, visible.l, visible.r - w),
    y: clamp(box.y, visible.t, visible.b - h),
  };
}

function resizeBox(box: Box, corner: Corner, point: { x: number; y: number }, visible: Visible): Box {
  const aspect = box.w / box.h;
  const east = corner[1] === "e";
  const south = corner[0] === "s";
  const ax = east ? box.x : box.x + box.w;
  const ay = south ? box.y : box.y + box.h;
  const roomW = east ? visible.r - ax : ax - visible.l;
  const roomH = south ? visible.b - ay : ay - visible.t;
  const size = clamp(
    Math.max(Math.abs(point.x - ax), Math.abs(point.y - ay) * aspect),
    MIN_BOX,
    Math.min(roomW, roomH * aspect),
  );
  const w = size;
  const h = size / aspect;
  return { w, h, x: east ? ax : ax - w, y: south ? ay : ay - h };
}

export function createAvatarCrop(area: HTMLElement, signal: AbortSignal, aspect = 1): CropController | null {
  const img = area.querySelector<HTMLImageElement>("[data-crop-img]");
  const boxEl = area.querySelector<HTMLElement>("[data-crop-box]");
  const dimEl = area.querySelector<HTMLElement>("[data-crop-dim]");
  if (!img || !boxEl || !dimEl) return null;

  let areaSize: Size = { w: 0, h: 0 };
  let natural: Size = { w: 0, h: 0 };
  let pic: Pic | null = null;
  let box: Box | null = null;
  let drag: { id: number; mode: Mode; x: number; y: number } | null = null;
  const pointers = new Map<number, { x: number; y: number }>();

  const fit = (): number => (natural.w ? Math.max(areaSize.w / natural.w, areaSize.h / natural.h) : 0);

  const render = (): void => {
    if (!pic || !box) return;
    img.style.left = `${pic.x}px`;
    img.style.top = `${pic.y}px`;
    img.style.width = `${natural.w * pic.scale}px`;
    img.style.height = `${natural.h * pic.scale}px`;
    for (const el of [boxEl, dimEl]) {
      el.style.left = `${box.x}px`;
      el.style.top = `${box.y}px`;
      el.style.width = `${box.w}px`;
      el.style.height = `${box.h}px`;
    }
  };

  const applyPic = (next: Pic): void => {
    pic = fixPic(next, areaSize, natural);
    if (box) box = fitBox(box, visibleRect(pic, areaSize, natural));
    render();
  };

  const zoomBy = (factor: number, ax: number, ay: number): void => {
    if (!pic || !fit()) return;
    const scale = clamp(pic.scale * factor, fit(), fit() * MAX_ZOOM);
    const k = scale / pic.scale;
    applyPic({ scale, x: ax - (ax - pic.x) * k, y: ay - (ay - pic.y) * k });
  };

  const init = (): void => {
    if (!img.naturalWidth) return;
    natural = { w: img.naturalWidth, h: img.naturalHeight };
    const scale = clamp(fit() * INITIAL_ZOOM, fit(), fit() * MAX_ZOOM);
    const w = natural.w * scale;
    const h = natural.h * scale;
    const x = (areaSize.w - w) / 2;
    const y = (areaSize.h - h) / 2;
    const bw = Math.min(w, h * aspect, areaSize.w, areaSize.h * aspect);
    const bh = bw / aspect;
    pic = { x, y, scale };
    box = { x: x + (w - bw) / 2, y: y + (h - bh) / 2, w: bw, h: bh };
    render();
  };

  const measure = (): void => {
    areaSize = { w: area.clientWidth, h: area.clientHeight };
    if (natural.w) init();
    else render();
  };
  const observer = new ResizeObserver(measure);
  observer.observe(area);
  signal.addEventListener("abort", () => observer.disconnect());

  img.addEventListener("load", init, { signal });
  if (img.complete) init();

  area.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const rect = area.getBoundingClientRect();
      const dy = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      zoomBy(Math.exp(-dy * (event.ctrlKey ? 0.01 : 0.002)), event.clientX - rect.left, event.clientY - rect.top);
    },
    { signal, passive: false },
  );

  area.addEventListener(
    "pointerdown",
    (event) => {
      if (!box) return;
      event.preventDefault();
      try {
        area.setPointerCapture(event.pointerId);
      } catch {
        // synthetic pointers (tests) have no active pointer to capture
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size > 1) {
        drag = null;
        return;
      }
      const target = event.target;
      const mode: Mode =
        target instanceof HTMLElement && target.dataset.corner
          ? (target.dataset.corner as Corner)
          : target instanceof Element && target.closest("[data-crop-box]")
            ? "move"
            : "pan";
      drag = { id: event.pointerId, mode, x: event.clientX, y: event.clientY };
    },
    { signal },
  );

  area.addEventListener(
    "pointermove",
    (event) => {
      if (!pointers.has(event.pointerId)) return;
      if (pointers.size === 2) {
        const before = [...pointers.values()];
        const first = before[0];
        const second = before[1];
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const [a, b] = [...pointers.values()];
        if (!first || !second || !a || !b) return;
        const was = Math.hypot(first.x - second.x, first.y - second.y);
        const now = Math.hypot(a.x - b.x, a.y - b.y);
        const rect = area.getBoundingClientRect();
        if (was > 0) zoomBy(now / was, (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top);
        return;
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (!drag || drag.id !== event.pointerId || !pic) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      const visible = visibleRect(pic, areaSize, natural);
      if (drag.mode === "move") {
        if (box) box = fitBox({ ...box, x: box.x + dx, y: box.y + dy }, visible);
        render();
      } else if (drag.mode === "pan") {
        applyPic({ ...pic, x: pic.x + dx, y: pic.y + dy });
      } else {
        const rect = area.getBoundingClientRect();
        const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        if (box) box = resizeBox(box, drag.mode, point, visible);
        render();
      }
    },
    { signal },
  );

  const release = (event: PointerEvent): void => {
    pointers.delete(event.pointerId);
    if (drag?.id === event.pointerId) drag = null;
  };
  area.addEventListener("pointerup", release, { signal });
  area.addEventListener("pointercancel", release, { signal });

  return {
    load(src) {
      img.src = src;
    },
    reload() {
      measure();
    },
    zoom(factor) {
      zoomBy(factor, areaSize.w / 2, areaSize.h / 2);
    },
    rotate() {
      if (!img.naturalWidth) return;
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalHeight;
      canvas.height = img.naturalWidth;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      img.src = canvas.toDataURL("image/jpeg", 0.95);
    },
    async toBlob() {
      if (!pic || !box) return null;
      const sw = box.w / pic.scale;
      const sh = box.h / pic.scale;
      const sx = clamp((box.x - pic.x) / pic.scale, 0, natural.w - sw);
      const sy = clamp((box.y - pic.y) / pic.scale, 0, natural.h - sh);
      const outW = Math.max(1, Math.min(MAX_OUTPUT, Math.round(sw)));
      const outH = Math.max(1, Math.round(outW / aspect));
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      canvas.getContext("2d")?.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
      return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    },
  };
}
