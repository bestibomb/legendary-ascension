# Dark Chrome visual baseline · V5.0.1

The source of record is [844f161](https://github.com/bestibomb/legendary-ascension/commit/844f16135949afbdc513a726ac4fcf5eb6db72ca), merged in fe6dbb8 before the c7cb441 economy update. The V5.0 working tree had legacy title code and lacked both the shared chrome stylesheet and the menu component. This directory contains new captures of the restored V5.0.1 build.

## Preserve this interface

- Keep the cached grayscale city, sharp animated hero, metallic Void Rush artwork, rings, sparks and motion preferences in `src/render/title.ts`. Preserve the active hero and world caption.
- Keep `src/styles/chrome.css` loaded from `src/main.ts`. It owns the visual tokens, home layout, uniform navigation, dialog frames and focus states. The end of the file accommodates the fourth row. Keep feature styles scoped to their screen. Avoid home overrides in game, heroes, vault or mastery styles.
- Extend the two-column `#homeNav` in `index.html` and the SVG symbols in `src/ui/menu.ts`. Keep Play prominent and the six original entries in order. Challenges and Modifiers share the fourth row. Update badge spans without replacing icons. Preserve the single purchase confirmation and account checks.
- Keep the Heroes dialog backdrop at 4px blur on normal settings. Low graphics and reduced flashes intentionally suppress backdrop filters. Preserve the separate cached title blur. Keep rarity, biome and hero accents inside content.
- Preserve the responsive `verticalMenu`, `short` and `compact` modes. Verify safe areas and keyboard focus. The shortest landscape layouts reduce button height to fit the additional row.

## References

[Desktop](home-1280.png) · [Portrait](home-390.png) · [Landscape](home-667.png) · [Heroes](heroes.png) · [Mobile Heroes](heroes-mobile.png) · [Tactical level-up](level.png)

## Checking a change

Run `npm run build` and `npm test` from the Phaser project. The optional browser check uses Chrome and a Node-resolvable installation of `playwright-core`. It adds no game dependency. Use `NODE_PATH` for an external installation if needed.

```sh
node scripts/check-chrome.cjs dist/ui-review
```

This launches an isolated browser profile, checks eleven viewport sizes for matching button dimensions, graphite color, icon coverage, hit testing and overlap, then exercises the dialogs, pause, level-up, developer defeat, purchase confirmation, touch rotation and save reload. The optional output directory receives screenshots. Compare them to the references visually. The automatic assertions check layout and behavior and do not compare pixel hashes. Keep reference updates separate from routine test output.
