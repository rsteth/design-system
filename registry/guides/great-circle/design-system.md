# Great Circle design system

## Direction

- **Product:** Draw a circle, then find a rideable loop close to it.
- **Character:** Precise, playful and high-contrast.
- **World:** Violet on light lavender; electric lime on dark ink.
- **Moments:** Landing lap becomes a route; Ring and S handles on the planner
- **Signature:** The glowing route ring and outward Size chevron. Buttons stay flat.

Draft, not yet reviewed by the owner. Treat it as a starting point.

Great Circle’s redesign uses violet for focus and wayfinding on a light lavender surface. The dark mode uses an ink surface and a lime accent. The ring, directional chevron and start marker link the landing illustration to the planner.

Foundations shows the two standard modes. The real Appearance control in fixtures retains the app’s four color-presentation choices, including high contrast. Those options do not change the actual map tiles.

The offline workbench renders the app’s landing, route planner and controls with synthetic search, map tiles and route geometry. It is not for navigation and does not call live providers or save selections.

Supported study/app themes: light, dark. Contract schema: 1.

Keep semantic controls, visible keyboard focus, meaningful labels and reduced-motion behavior. Sample fixtures are presentation evidence, not live service acceptance.

## Tokens

| Theme | CSS variable | Type | Value |
| --- | --- | --- | --- |
| light | --ds-type-font-family | fontFamily | 'Jost Variable', 'Jost', 'Futura', 'Century Gothic', ui-sans-serif, system-ui, sans-serif |
| light | --ds-color-background | color | #f1eff8 |
| light | --ds-color-surface | color | #ffffff |
| light | --ds-color-raised | color | #e6e3f1 |
| light | --ds-color-text | color | #0d0b14 |
| light | --ds-color-text-muted | color | #55506b |
| light | --ds-color-border | color | #77718f |
| light | --ds-color-hairline | color | #d9d5e8 |
| light | --ds-color-accent | color | #4a2bd6 |
| light | --ds-color-on-accent | color | #ffffff |
| light | --ds-color-accent-bg | color | #e8e3ff |
| light | --ds-color-pop | color | #0d0b14 |
| light | --ds-color-on-pop | color | #d4ff3d |
| light | --ds-color-start | color | #c2134f |
| light | --ds-color-warning | color | #7a4b00 |
| light | --ds-color-warning-bg | color | #fff0c4 |
| light | --ds-color-danger | color | #a3142f |
| light | --ds-color-danger-bg | color | #ffe5ea |
| light | --ds-color-map-bg | color | #e4e2ec |
| light | --ds-color-map-ink | color | #0d0b14 |
| light | --ds-color-map-halo | color | #d4ff3d |
| light | --ds-color-map-start | color | #c2134f |
| light | --ds-effect-lift | string | 0 1px 2px rgb(13 11 20 / .08), 0 10px 30px rgb(13 11 20 / .1) |
| light | --ds-effect-tile-filter | string | grayscale(.55) contrast(.96) brightness(1.03) |
| light | --ds-color-brand-volt | color | #d4ff3d |
| light | --ds-color-brand-infrared | color | #ff4f87 |
| light | --ds-color-brand-ultraviolet | color | #6a4dff |
| dark | --ds-type-font-family | fontFamily | 'Jost Variable', 'Jost', 'Futura', 'Century Gothic', ui-sans-serif, system-ui, sans-serif |
| dark | --ds-color-background | color | #0d0b14 |
| dark | --ds-color-surface | color | #16131f |
| dark | --ds-color-raised | color | #221e30 |
| dark | --ds-color-text | color | #f6f4ff |
| dark | --ds-color-text-muted | color | #b9b4d0 |
| dark | --ds-color-border | color | #807aa6 |
| dark | --ds-color-hairline | color | #2c2740 |
| dark | --ds-color-accent | color | #d4ff3d |
| dark | --ds-color-on-accent | color | #0d0b14 |
| dark | --ds-color-accent-bg | color | #283112 |
| dark | --ds-color-pop | color | #d4ff3d |
| dark | --ds-color-on-pop | color | #0d0b14 |
| dark | --ds-color-start | color | #ff6b9a |
| dark | --ds-color-warning | color | #ffd36b |
| dark | --ds-color-warning-bg | color | #3a2e12 |
| dark | --ds-color-danger | color | #ff9aa8 |
| dark | --ds-color-danger-bg | color | #3d1620 |
| dark | --ds-color-map-bg | color | #14121c |
| dark | --ds-color-map-ink | color | #d4ff3d |
| dark | --ds-color-map-halo | color | #0d0b14 |
| dark | --ds-color-map-start | color | #ff6b9a |
| dark | --ds-effect-lift | string | 0 1px 2px rgb(0 0 0 / .5), 0 16px 40px rgb(0 0 0 / .45) |
| dark | --ds-effect-tile-filter | string | invert(1) hue-rotate(180deg) saturate(.5) brightness(1.15) contrast(.85) |
| dark | --ds-color-brand-volt | color | #d4ff3d |
| dark | --ds-color-brand-infrared | color | #ff4f87 |
| dark | --ds-color-brand-ultraviolet | color | #6a4dff |

## Fixtures

| Name | Section | States |
| --- | --- | --- |
| Landing | screens | light, dark, desktop, mobile |
| Appearance | components | light, dark, accessibility palettes, dialog open, keyboard focus, dismiss, desktop, mobile |
| Numeric input | components | default, invalid, focus, commit, Escape restore |
| Radius editor | components | default, editing, invalid, disabled, focus, commit, cancel, repeated edit |
| Disabled radius | components | default, editing, invalid, disabled, focus, commit, cancel, repeated edit |
| Empty planner | screens | desktop sidebar, mobile drawer, focus trap, Escape, Done, close, reopen, empty, populated, loading, error, desktop, mobile, preferences, cardinal buttons, route invalidation, eight theme/palette combinations |
| Route and metrics | screens | offline tiles, circle guide, Start, Size, center locked, center preview, cancel, commit, ideal layer visible/hidden, disabled locate, empty, populated, loading, error, desktop, mobile, preferences, cardinal buttons, route invalidation, metrics, snap note, details, distance warning, export, download again, eight theme/palette combinations |
| Larger-loop warning | screens | offline tiles, circle guide, Start, Size, center locked, center preview, cancel, commit, ideal layer visible/hidden, disabled locate, empty, populated, loading, error, desktop, mobile, preferences, cardinal buttons, route invalidation, metrics, snap note, details, distance warning, export, download again |
| Service error | screens | empty, populated, loading, error, desktop, mobile, preferences, cardinal buttons, route invalidation |
| Generation and cancellation | patterns | pending, cancel, Escape, repeated open, focus return, background inert, empty, populated, loading, error, desktop, mobile, preferences, cardinal buttons, route invalidation |
| Mobile route settings | patterns | desktop sidebar, mobile drawer, focus trap, Escape, Done, close, reopen |
| Coordinate validation | patterns | collapsed, expanded, invalid, valid apply |
| Map handles and layers | patterns | offline tiles, circle guide, Start, Size, center locked, center preview, cancel, commit, ideal layer visible/hidden, disabled locate |
| Place results | patterns | empty input, disabled submit, populated, no results, 503, loading, cancel, Escape, select |
| No places found | patterns | empty input, disabled submit, populated, no results, 503, loading, cancel, Escape, select |
| Search service error | patterns | empty input, disabled submit, populated, no results, 503, loading, cancel, Escape, select |
| Pending search and cancellation | patterns | empty input, disabled submit, populated, no results, 503, loading, cancel, Escape, select |
| No eligible loop | screens | error, status, retry, empty metrics |
| Circle fit unavailable | screens | error, status, retry, empty metrics |
| Search budget stopped | screens | error, status, retry, empty metrics |
| Planning budget stopped | screens | error, status, retry, empty metrics |
| Map service error | screens | error, status, retry, empty metrics |
| Map download stopped | screens | error, status, retry, empty metrics |

[Open this workbench](../../../apps/studio/?collection=great-circle)
