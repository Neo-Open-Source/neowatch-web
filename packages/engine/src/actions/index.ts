import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { createApi } from "../lib/api";
import { resolveSession } from "../lib/auth/session";
import { features } from "../lib/features";
import { entryStatuses } from "../lib/entry-status";

export const server = {
  catalog: {
    description: defineAction({
      accept: "json",
      input: z.object({ id: z.string().regex(/^\d{1,12}$/) }),
      handler: async ({ id }) => {
        const detail = await createApi().catalog.detail(id);
        return { description: detail.description };
      },
    }),

    toggleFavorite: defineAction({
      accept: "json",
      input: z.object({
        key: z.string(),
        title: z.string(),
        poster: z.string().optional(),
        subtitle: z.string().optional(),
      }),
      handler: async (input, context) => {
        if (!features.favorites) return { signedIn: false, favorite: false };
        const session = await resolveSession(context.cookies, createApi());
        if (!session) return { signedIn: false, favorite: false };

        const api = createApi(session.accessToken);
        const favorites = await api.account.favorites("media");
        if (favorites.some((favorite) => favorite.id === input.key)) {
          await api.account.removeFavorite("media", input.key);
          return { signedIn: true, favorite: false };
        }

        await api.account.addFavorite("media", input.key, {
          title: input.title,
          ...(input.poster ? { image: input.poster } : {}),
          ...(input.subtitle ? { subtitle: input.subtitle } : {}),
        });
        return { signedIn: true, favorite: true };
      },
    }),

    setEntryStatus: defineAction({
      accept: "json",
      input: z.object({
        key: z.string(),
        kind: z.string(),
        title: z.string(),
        poster: z.string().optional(),
        status: z.enum(entryStatuses),
      }),
      handler: async (input, context) => {
        if (!features.entries) return { signedIn: false, status: null };
        const session = await resolveSession(context.cookies, createApi());
        if (!session) return { signedIn: false, status: null };

        const api = createApi(session.accessToken);
        const entry = await api.account.upsertEntry(input.key, {
          status: input.status,
          kind: input.kind,
          title: input.title,
          poster: input.poster,
        });
        return { signedIn: true, status: entry.status };
      },
    }),

    search: defineAction({
      accept: "json",
      input: z.object({
        q: z.string().min(2).max(120),
        page: z.number().int().min(1).max(50).optional(),
        filters: z
          .object({
            yearFrom: z.number().optional(),
            yearTo: z.number().optional(),
            genres: z.array(z.string()).optional(),
            countries: z.array(z.string()).optional(),
            tags: z.array(z.string()).optional(),
            ageRating: z.string().optional(),
            status: z.string().optional(),
            format: z.string().optional(),
          })
          .optional(),
      }),
      handler: async (input) => {
        const api = createApi();
        const page = input.page ?? 1;
        const result = await api.catalog.search(input.q, page, input.filters ?? {});
        return {
          page: result.page,
          hasMore: result.hasMore,
          totalResults: result.totalResults,
          items: result.items,
        };
      },
    }),
  },
};
