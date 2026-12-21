# UI/UX Guidelines

These rules define NeoWatch/NeoAni's product experience independently of any UI framework or rendering stack. Preserve the existing brand and behavior; do not introduce a component library or redesign unrelated surfaces by default.

## Product and visual direction
- Treat the catalogs and title artwork as the primary content; interface chrome supports discovery and playback without competing for attention.
- Keep NeoWatch and NeoAni visually related. Use the active product identity, existing palette, typography, icon style, and theme rather than inventing a second visual language.
- Use color semantically: neutral surfaces for structure, the brand accent for selected/current/primary actions, and status colors only for meaningful states.
- Maintain a restrained surface hierarchy. Prefer spacing and typography to nested borders; reserve shadows and stronger surfaces for overlays or genuinely elevated content.
- Use a deliberate, limited radius scale. Do not make every control pill-shaped or round cards without a content or interaction reason.
- Avoid decorative gradients, glow, blur, animation, badges, separators, and icons that do not communicate product meaning.

## Responsive behavior
- Design mobile and desktop as equal supported experiences; adapt information hierarchy and interaction patterns, not just element widths.
- Prevent horizontal page overflow. Reflow long text, controls, cards, and filter groups; preserve readable content and usable actions at narrow widths.
- On mobile, prioritize the title, artwork, essential metadata, and primary actions. Hide or defer secondary descriptions and dense metadata when they obstruct scanning.
- Keep mobile navigation and headers compact. Put page-specific high-frequency controls near the relevant header; avoid duplicated toolbars, unexplained gaps, and oversized menu spacing.
- Make touch controls comfortably tappable (target about 44×44 CSS px where practical), with enough separation to avoid accidental activation.
- Use sheets/drawers for dense mobile filters or secondary navigation when they preserve context. Provide a clear close action, backdrop dismissal where appropriate, and prevent background interaction while modal.
- On desktop, use available space for useful parallel content and persistent filters/navigation; do not stretch content merely to fill width.
- Keep page content and footer spacing intentional at each breakpoint. Empty space must support hierarchy, breathing room, or page-height behavior—not be an accidental spacer.

## Navigation and discovery
- Keep global navigation, search, catalog filters, and collection search conceptually distinct; state in one surface must not unexpectedly alter another.
- Clearly indicate the current destination and selected view/filter without relying on color alone.
- Prefer English or original title text for title links where available; URLs must remain readable and canonical, without requiring localized-script slugs.
- Keep grid/list view selection persistent for the relevant catalog context and ensure the displayed layout matches the selected state.
- Search and filters must produce visible, current results. Preserve useful query state in the URL when it supports sharing, reload, or browser navigation.
- Apply catalog filters without a full-page reload when supported by the product architecture. Keep pagination/infinite loading synchronized with the filtered result set.
- A reset action must have a clear scope: reset only the current filter group or surface, and do not erase unrelated search, sort, or catalog state.
- Show an empty-results state that explains the outcome and offers a relevant recovery action, such as clearing filters.

## Interaction and states
- Every visible control must perform the action its label and appearance promise. Remove dead or placeholder controls.
- Distinguish navigation links from actions; label icon-only controls accessibly and expose expanded, selected, pressed, and current states where applicable.
- Provide consistent default, hover, focus-visible, pressed, disabled, loading, success, and error feedback appropriate to each control.
- Keyboard users must be able to reach and operate all interactive elements in a logical order. Never remove focus indication without an equally visible replacement.
- Dialogs, menus, and drawers must support expected dismissal, preserve focus appropriately, and prevent interaction with hidden/inactive content.
- Do not rely on hover for essential actions; all hover affordances must have touch and keyboard equivalents.
- Respect reduced-motion preferences. Motion should clarify state or spatial change, remain brief, and never loop decoratively.
- Loading states should preserve layout and communicate what is loading. Errors should say what failed and what the user can do next.

## Content, media, and accessibility
- Use concise, localized interface copy consistent with the product voice. Do not hardcode user-facing strings when the product has a localization mechanism.
- Keep titles, labels, and metadata readable at narrow widths; truncate only when the full value remains available through an accessible or navigable path.
- Preserve artwork proportions and reserve its layout space before loading to avoid shifts. Provide meaningful alternative text when an image conveys information; use empty alternative text for decorative imagery.
- Meet WCAG 2.2 AA as the baseline: sufficient text and non-text contrast, keyboard operation, visible focus, semantic structure, and accessible names/states.
- Do not communicate status, selection, or errors by color alone. Support zoom and text resizing without loss of content or functionality.

## Change and verification expectations
- Before changing a shared pattern, inspect its use across mobile and desktop, themes, and relevant states; keep behavior consistent across both products.
- Prefer the smallest coherent change that addresses the requested user need. Do not apply broad visual changes to unrelated pages.
- Verify the actual interaction affected, not only static rendering; include narrow and wide layouts, keyboard/focus behavior, and reduced motion when relevant.
- Run the repository's applicable checks and builds after UI changes; report any unverified behavior or known limitation.
