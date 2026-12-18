function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function mediaUrl(id: string, ...titles: (string | null | undefined)[]): string {
  for (const title of titles) {
    const slug = slugify(title ?? "");
    if (slug) return `/${id}--${slug}`;
  }
  return `/${id}`;
}

export function mediaId(param: string | undefined): string | undefined {
  return param?.match(/^\d+/)?.[0];
}
