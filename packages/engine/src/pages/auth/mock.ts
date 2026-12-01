import type { APIRoute } from "astro";
import { writeSession } from "../../lib/auth/session";
import { mockSession } from "../../lib/auth/mock";
import { features } from "../../lib/features";

export const prerender = false;

export const GET: APIRoute = ({ cookies, redirect, url }) => {
  if (!features.account) return new Response(null, { status: 404 });
  writeSession(cookies, mockSession);
  const next = url.searchParams.get("next");
  const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/profile";
  return redirect(target, 302);
};
