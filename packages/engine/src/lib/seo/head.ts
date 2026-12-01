import { text } from "../text";

export interface MetaInput {
  site: string;
  siteName: string;
  path: string;
  title: string;
  description: string;
  image?: string | null | undefined;
  noindex?: boolean;
  ogType?: "website" | "article" | "video.other";
}

export interface MetaResult {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  og: Record<string, string>;
}

export function buildMeta(input: MetaInput): MetaResult {
  const site = input.site.replace(/\/$/, "");
  const canonical = `${site}/${input.path.replace(/^\//, "").replace(/\/$/, "")}`;
  const description = `${input.description} ${text.seo.legalSuffix}`;
  const suffix = `: ${input.siteName}`;
  const title = input.title === input.siteName || input.title.endsWith(suffix)
    ? input.title
    : `${input.title}${suffix}`;
  const og: Record<string, string> = {
    "og:title": title,
    "og:description": description,
    "og:type": input.ogType ?? "website",
    "og:url": canonical,
    "og:site_name": input.siteName,
    "og:locale": "ru_RU",
    "twitter:card": input.image ? "summary_large_image" : "summary",
  };
  const image = input.image
    ? input.image.startsWith("http")
      ? input.image
      : `${site}${input.image}`
    : `${site}/og.png`;
  og["og:image"] = image;
  og["twitter:image"] = image;

  return {
    title,
    description,
    canonical,
    robots: input.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    og,
  };
}
