const TRANSLIT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
  и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh",
  щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[а-яё]/g, (char) => TRANSLIT[char] ?? char)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function mediaUrl(id: string, ...titles: (string | null | undefined)[]): string {
  for (const title of titles) {
    const slug = slugify(title ?? "");
    if (slug) return `/${id}-${slug}`;
  }
  return `/${id}`;
}

export function mediaId(param: string | undefined): string | undefined {
  return param?.match(/^\d+/)?.[0];
}
