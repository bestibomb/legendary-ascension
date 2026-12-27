# Legendary Ascension · Dark Chrome

The [V5.0.1 visual baseline](docs/visual-baseline/README.md) at [a84b560](https://github.com/bestibomb/legendary-ascension/commit/a84b560) remains authoritative. Its preservation instructions apply to future changes. Keep the cached title scene, two-column navigation, hero platform, character dialog blur, keyboard focus, touch behavior and reduced effects. Keep the original references intact.

## V5.1 Artistic Identity · pending owner approval

[Review the artistic candidate](docs/v5.1-art-review/README.md) against the earlier V5.1 proposal. The historical comparison below remains available. Keep both sets separate from the protected references until the project owner approves a replacement.

### Navigation and materials

Use the graphite and platinum tokens in `chrome.css`. The progression surfaces in `forge.css` use a 1 px gunmetal seam, 4 px corners, a charcoal reading surface and an obsidian action strip. Keep the title menu's existing button material and focus behavior. Reserve amber for cost, mint for gains and coral for drawbacks. Show the selected row with both a light left edge and a change of surface. Mark selected tabs with an underline. Preserve the inset keyboard outline, visible disabled prices and text explaining shortfalls.

Use the existing system sans for names and prose and Consolas with a monospace fallback for levels, currency and records. Names carry the strongest weight at 23–36 px in the inspector. Use 14–15 px body copy, 12–13 px metadata and 44 px action heights. Start with 8 px gaps and increase to 16 or 24 px between groups. Keep price and state visible without hover.

### Shop and roster

Use `renderShop` and `inspect` for the shared list and one active detail view. Bind confirmation to the selected product's title and existing wallet checks. Keep preview separate from purchase and selection. Pair both stages in chronological order. Give more space to the stage being acquired and identify automatic level 10 transformations separately from Ascension draws. Included forms use existing ownership rules.

Keep the hero's own model, weapon, passive bonuses, difficulty and record together. Vanguard uses a calibrated sight line, Aegis a grounded battlement and Kage diagonal cuts across a moon. Keep the 4 px dialog backdrop blur. Use a horizontal scrolling list on portrait phones and a vertical list in landscape. The detail body scrolls independently of its actions.

### Skills, combat and motion

Use `icon(key, evolved)` for the catalog, offers, announcements and kit. Compose the 19 pairs and four instant effects in `src/abilities/art.ts`. Preserve the central mechanic through a change in structure, such as a second orbit, crossed lightning branches or a squad. Keep tier colors on edges and labels. Do not recolor the artwork with filters. Keep one-shot transitions short, with no delay before input, and respect reduced motion and reduced flash.

Keep friendly shockwaves and fallback particles behind threats. Draw hostile cues, the player and incoming orbs above them. Match arcs and contours to existing simulation coordinates. Limit displacement, flash and damage-number density without touching hit detection, timing or the simulation random stream. Verify on low detail as well as with shaders active.

### Earlier V5.1 Forged Edition proposal

[Review the candidate screenshots](docs/v5.1-candidate/README.md). Only explicit owner approval can promote these references. Keep review captures separate from the protected directory.

### Illustration conventions

- Use original inline SVG with a transparent 64 × 64 view box. Keep the silhouette inside the view box. Check every object at the 26 px gameplay size, the grid size and the inspection size.
- Build the silhouette first, with a dark keyline and light from the upper left. Use steel and brass facets, warm parchment, colored enamel, mineral or spectral accents. Avoid per-tile filters and loops. Reserve thin monochrome strokes for controls.
- `src/ui/illustration.ts` holds the shared palette and drawing primitives. `src/equipment/art.ts` pairs the face of each item with its structural backing by stable equipment ID. Use `glyph(id, known)` in every context. The closed lock hides undiscovered art. Keep effects and equipment data in `catalog.ts`.
- Common items use a gray edge, Rare blue, Epic violet and Legendary a double platinum edge and corner. Selection outlines the whole tile. A check identifies equipped items. Cursed items carry a crimson warning and separate drawback text. Preserve item-specific colors independently of tier.

### Equipment management

The desktop view places three hero-specific slots beside a six-column collection and an inspector. On narrower screens, the hero selector and slots form a compact strip. Portrait phones place the scrollable inspector beneath the collection. Short landscape screens put it alongside the grid. The inspector retains acquisition hints, status, comparisons, applicable actions and access to collection totals.

Select an item, then select a compatible occupied slot to compare. Selecting the comparison slot again inspects its current item. Equip and Replace target the labeled slot. Unequip removes the inspected item. The original `fits`, `equip`, vault and save functions govern all changes. The default order shows owned items first. Name sorting leaves hidden names undisclosed.

### Shared controls

Use the tokens from `src/styles/chrome.css` for graphite surfaces, borders, silver and platinum text, control depth, motion and focus. Scope inventory rules to `src/styles/vault.css`. Reuse existing menu dimensions. Use tabular numerals for costs, counters and results. Shop rows use object colors and a fixed selection edge. Keep the light Play treatment separate from secondary controls.

### Verification

Run the build and Vitest suite. With Chrome and a resolvable `playwright-core`, run the following against the offline build in isolated profiles.

```sh
node scripts/check-art.cjs dist/art
node scripts/check-vault.cjs dist/vault-review
node scripts/check-chrome.cjs dist/ui-review
```

The vault check seeds a temporary full inventory, inspects all 30 items, exercises filters, sorting, touch comparison, replacement, removal, hero switching and reload, and checks HUD icons. The Chrome check covers the shared menus, including the protected layout. Review the resulting images at actual size before proposing a new baseline.
