export default defineEventHandler((event) => {
  const proto = getRequestHeader(event, "x-forwarded-proto");
  if (proto !== "http") return;
  const host = getRequestHeader(event, "host");
  if (host === undefined) return;
  return sendRedirect(event, `https://${host}${event.path}`, 301);
});
