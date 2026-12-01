import type { APIRoute } from "astro";
import { clearSession } from "../../lib/auth/session";
import { features } from "../../lib/features";

export const prerender = false;

export const POST: APIRoute = ({ cookies, redirect }) => {
  if (!features.account) return new Response(null, { status: 404 });
  clearSession(cookies);
  return redirect("/", 302);
};
