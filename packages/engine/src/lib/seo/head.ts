import { text } from "../text";

export interface MetaInput {
  site: string;
  siteName: string;
  path: string;
  canonicalPath?: string | undefined;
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
  const target = input.canonicalPath ?? input.path;
  const canonical = `${site}/${target.replace(/^\//, "").replace(/\/$/, "")}`;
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
  // A stock preview image made every link look the same, so a page without its
  // own artwork simply has no og:image.
  if (input.image !== null && input.image !== undefined && input.image !== "") {
    const image = input.image.startsWith("http") ? input.image : `${site}${input.image}`;
    og["og:image"] = image;
    og["twitter:image"] = image;
  }

  return {
    title,
    description,
    canonical,
    robots: input.noindex ? "noindex, follow" : "index, follow, max-image-preview:large",
    og,
  };
}
