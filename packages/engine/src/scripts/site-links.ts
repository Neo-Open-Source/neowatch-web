const DEV_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]"]);

// The site origins are baked at build time. In development they fall back to
// localhost with the other site's port, which breaks as soon as the pages are
// opened from another host (phone, LAN, tunnel). Keep the fallback, but swap in
// the host the reader actually used.
function localizeSiteLinks(): void {
  if (DEV_HOSTS.has(location.hostname)) return;
  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-site-link]")) {
    let url: URL;
    try {
      url = new URL(link.href, location.href);
    } catch {
      continue;
    }
    if (!DEV_HOSTS.has(url.hostname)) continue;
    url.hostname = location.hostname;
    link.href = url.toString();
  }
}

document.addEventListener("astro:page-load", localizeSiteLinks);
localizeSiteLinks();
