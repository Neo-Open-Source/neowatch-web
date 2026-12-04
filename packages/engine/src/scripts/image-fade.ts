type ImageElement = HTMLImageElement;

const mark = (image: ImageElement): void => {
  image.dataset.imageReady = "";
};

document.documentElement.dataset.imageFade = "";

document.addEventListener(
  "load",
  (event) => {
    if (event.target instanceof HTMLImageElement) mark(event.target);
  },
  true,
);

document.addEventListener(
  "error",
  (event) => {
    if (event.target instanceof HTMLImageElement) mark(event.target);
  },
  true,
);

const scan = (): void => {
  for (const image of document.images) {
    if (image.complete) mark(image);
  }
};

scan();
document.addEventListener("astro:page-load", scan);
