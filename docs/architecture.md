# Architecture

Two products (NeoAni, NeoWatch) on one codebase. SSR on Cloudflare Workers with
client-side navigation; nothing is prerendered by default.

## Layers

| Layer | Owns | Must not |
|-------|------|----------|
| `packages/engine/shared/lib` | Upstream API client, text, media helpers | Import Vue, Nuxt or `app/` |
| `packages/engine/shared/data` | Shared wire/DTO types | Contain behaviour |
| `packages/engine/server/api` | The only HTTP boundary to the upstream API | Render UI |
| `packages/engine/app/composables` | Reactive app state and data access (`useSearch`, `useFilterState`, `useCatalogUi`) | Touch the upstream API directly |
| `packages/engine/app/components/ui` | Design-system primitives on Reka UI | Know about pages or routes |
| `packages/engine/app/components` | Product presentation | Fetch data |
| `packages/engine/app/pages`, `app/layouts` | Composition and routing | Hold reusable logic |
| `packages/engine/app/utils` | Pure template helpers | Hold state |
| `apps/*` | Site config only (`app.config.ts`, `nuxt.config.ts`) | Duplicate pages or components |

## Rules

1. Data flows one way: upstream API → `server/api` → composable → page → component.
2. One owner per state. Lift state to the nearest shared owner instead of copying it into children.
3. Prefer the library primitive: Reka UI for dialogs, menus, dropdowns and switches; VueUse for media queries, storage, scroll and observers; Vue `Transition` for view changes. Do not hand-roll focus traps, portals, persistence or resize handling.
4. Design values are tokens in `app/assets/css/theme.css` (colors, radii, control sizes). Do not scatter the same literal across components.
5. Put a value where it can change: environment values in `runtimeConfig`, per-site differences in `app.config.ts`, design values in `theme.css`.
6. Every control performs its promised action. Every async surface has loading, empty and error states.
7. Shared code never imports from `app/`; `app/` may import from `shared/`.

## Extending

- **New site**: add `apps/<site>` with `package.json`, `nuxt.config.ts` and `app.config.ts`. Pages, components and server routes come from the layer.
- **New page**: page in `app/pages`, data endpoint in `server/api`, state in a composable. Do not add a new global script.
- **New filter group**: extend `CatalogFilterState` and `FilterMenu`; catalog and search reuse the same state helpers.
- **New design primitive**: wrap the Reka UI part once in `app/components/ui`, then reuse it.

## Themes

Three modes (system, dark, light) via VueUse `useColorMode` on `data-theme`.
The inline head script exists only to prevent a flash before hydration.

## Verification

`npm run typecheck:anime`, `npm run typecheck:movies`, `npm run build:anime`,
`npm run build:movies`, plus a runtime smoke of the changed surface.
