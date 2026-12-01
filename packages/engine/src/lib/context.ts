import type { APIContext } from "astro";
import { createApi } from "./api";
import { resolveSession, type SessionInfo } from "./auth/session";
import { siteOrigin } from "./config";
import { features } from "./features";

export interface RequestContext {
  site: string;
  session: SessionInfo | null;
  favorites: Set<string>;
  api: ReturnType<typeof createApi>;
}

export async function requestContext({ cookies, request }: APIContext): Promise<RequestContext> {
  const anonymous = createApi();
  if (!features.account) {
    return { site: siteOrigin(request), session: null, favorites: new Set(), api: anonymous };
  }
  const session = await resolveSession(cookies, anonymous);
  if (!session) {
    return { site: siteOrigin(request), session: null, favorites: new Set(), api: anonymous };
  }

  const api = createApi(session.accessToken);
  let favorites = new Set<string>();
  try {
    const items = await api.account.favorites("media");
    favorites = new Set(items.map((item) => item.id));
  } catch {
    favorites = new Set();
  }
  return { site: siteOrigin(request), session, favorites, api };
}
