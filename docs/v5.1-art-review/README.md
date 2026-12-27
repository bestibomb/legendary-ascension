# V5.1 artistic review

**Candidate only.** The owner has not promoted these images. Retain the [approved V5.0.1 baseline](../visual-baseline/README.md) and [previous V5.1 review](../v5.1-candidate/README.md). The earlier screenshots correspond to the starting branch at fdba268. Compare captures for composition and interaction. Particle positions, offers, selected heroes and temporary profile contents can differ.

## Visual review

| View | Before | Current build |
| --- | --- | --- |
| Title | [Menu](../v5.1-candidate/after/home-1280.png) | [Menu](home-1280.png) |
| Shop | [Product cards](../v5.1-candidate/after/shop.png) | [Abilities](shop.png) · [Black Hole](hole.png) · [Evolutions](evolutions.png) · [Confirmation](confirm.png) · [Purchased](purchased.png) |
| Heroes | [Three cards](../v5.1-candidate/after/heroes.png) | [Vanguard](heroes.png) · [Aegis](aegis.png) · [Kage](kage.png) · [Practice](practice.png) |
| Equipment | [Collection](../v5.1-candidate/after/inventory.png) | [All 30 pieces and loadout](inventory.png) · [Undiscovered](locked.png) · [Comparison](cursed.png) · [Landscape](landscape.png) |
| Tactical draw | [Old draw](../v5.1-candidate/after/level.png) | [Desktop](level.png) · [Portrait](level-mobile.png) · [Landscape](level-wide.png) |
| In play | [HUD](../v5.1-candidate/after/hud.png) | [HUD](hud.png) · [Reverse orbit](combat.png) · [Boss](boss.png) · [Thunder preview](thunder.png) |
| Touch | [Vault](../v5.1-candidate/after/mobile.png) | [Vault](mobile.png) · [Heroes](heroes-mobile.png) · [320](shop-320.png) · [390](shop-390.png) · [568](shop-568.png) · [768](shop-768.png) · [844](shop-844.png) |
| Progression | [Challenges](../v5.1-candidate/after/challenges.png) | [Challenges](challenges.png) · [Modifiers](modifiers.png) · [Developer tools](developer.png) · [Post-run](results.png) |

![Base and evolved abilities with four instant effects](abilities.png)

![Menu review including worlds, catalog, settings, statistics and pause](gallery.png)

## Findings and scope

The previous Shop repeated bright outlines, sparkle motifs, full level tracks and product descriptions. It made locked items look fully upgraded. The new list keeps only the illustration, name and cost or ownership marker. The selected item explains progression, keeps purchase and preview controls visible and shows the wallet shortfall. On short screens, scroll the detail body for the second stage. The included Magnet and Bolt Damage+ forms are now visible alongside the seven purchasable evolutions.

The previous roster used the same frame and background for three different fighters. The inspector stages the existing animated game models against individual backgrounds and groups weapon, role, trade-offs and record. The existing vault already fit the requested desktop and mobile layouts. Its object faces and loadout controls were retained, with 30 reworked silhouettes and backings, three seal treatments and an illustrated comparison.

Repeated metallic effects were competing with the upgrade decision. The new drawings carry the ability identity, while the tier edge and level track communicate state. The art set uses 19 pairs and four instant effects. Combat changes cover projectile direction, lightning, ice, meteors, gravity and time distortion, atomic fields, orbit direction, impact intensity, damage labels and drawing order. Existing enemy telegraphs, biome effects, poison, healing and equipment trigger logic remain in place. The title menu, biome navigation and underlying progression were intentionally preserved.

## Checks and boundaries

Run the commands in [the design guide](../../UI_DESIGN_SYSTEM.md) after building. Capture into dist only. The art check uses Chrome touch emulation with an isolated wallet, verifies the hero and evolution purchase flow and checks uniqueness of all 42 drawings. The contact sheet uses rendered catalog entries and the source SVG helper for the four instant rewards. The vault check exercises all 30 pieces. The Chrome check covers the protected layout at 11 sizes, the 4 px blur, navigation, cancellation, purchase and save reload. These are behavioral and layout checks with human screenshot review, not pixel equality tests.

The game's monitor reported 240 FPS and 4.17 ms in one 1280 × 760 headless Chrome boss sample on Auto. The browser delivered 386 animation callbacks over a separate 1502 ms interval. Callbacks do not count rendered frames. This is a short development sample with no matched performance baseline. Physical devices, sustained late-game GPU load, all display targets, every boss phase, every reward combination and the victory transition were not individually verified in the browser. The automated simulation suite covers all seven worlds through Endless. Existing mixed Italian and English game copy remains.

If the owner approves, record the approved commit and selected captures in the baseline documentation in a separate change. Keep the existing preservation policy.
