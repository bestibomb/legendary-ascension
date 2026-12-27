# Legendary Ascension · Dark Chrome

The [V5.0.1 visual baseline](docs/visual-baseline/README.md) at [a84b560](https://github.com/bestibomb/legendary-ascension/commit/a84b560) remains authoritative. Its preservation instructions apply to future changes. Keep the cached title scene, two-column navigation, hero platform, character dialog blur, keyboard focus, touch behavior and reduced effects. Keep the original references intact.

## V5.1 Forged Edition · pending owner approval

[Review the candidate screenshots](docs/v5.1-candidate/README.md). Only explicit owner approval can promote these references. Keep review captures separate from the protected directory.

### Illustration conventions

- Use original inline SVG with a transparent 64 × 64 view box. Keep the silhouette inside the view box. Check every object at the 26 px gameplay size, the grid size and the inspection size.
- Build the silhouette first, with a dark keyline and light from the upper left. Use steel and brass facets, warm parchment, colored enamel, mineral or spectral accents. Avoid per-tile filters and loops. Reserve thin monochrome strokes for controls.
- `src/equipment/art.ts` holds the palette, reusable drawing primitives and one composition per stable equipment ID. Use `glyph(id, known)` in every context. The closed lock hides undiscovered art. Keep effects and equipment data in `catalog.ts`.
- Common items use a gray edge, Rare blue, Epic violet and Legendary a double platinum edge and corner. Selection outlines the whole tile. A check identifies equipped items. Cursed items carry a crimson warning and separate drawback text. Preserve item-specific colors independently of tier.

### Equipment management

The desktop view places three hero-specific slots beside a six-column collection and an inspector. On narrower screens, the hero selector and slots form a compact strip. Portrait phones place the scrollable inspector beneath the collection. Short landscape screens put it alongside the grid. The inspector retains acquisition hints, status, comparisons, applicable actions and access to collection totals.

Select an item, then select a compatible occupied slot to compare. Selecting the comparison slot again inspects its current item. Equip and Replace target the labeled slot. Unequip removes the inspected item. The original `fits`, `equip`, vault and save functions govern all changes. The default order shows owned items first. Name sorting leaves hidden names undisclosed.

### Shared controls

Use the tokens from `src/styles/chrome.css` for graphite surfaces, borders, silver and platinum text, control depth, motion and focus. Scope inventory rules to `src/styles/vault.css`. Reuse existing menu dimensions. Use tabular numerals for costs, counters and results. Shop cards retain elemental and evolution colors with less idle animation. Keep the light Play treatment separate from secondary controls.

### Verification

Run the build and Vitest suite. With Chrome and a resolvable `playwright-core`, run the following against the offline build in isolated profiles.

```sh
node scripts/check-vault.cjs dist/vault-review
node scripts/check-chrome.cjs dist/ui-review
```

The vault check seeds a temporary full inventory, inspects all 30 items, exercises filters, sorting, touch comparison, replacement, removal, hero switching and reload, and checks HUD icons. The Chrome check covers the shared menus, including the protected layout. Review the resulting images at actual size before proposing a new baseline.
