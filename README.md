# LEGENDARY ASCENSION V5.1

Survive a 20-minute run, defeat eight bosses and take your build into Endless mode. Pick from 19 abilities, upgrade each through ten levels and unlock their legendary forms. The shop lets you try an ability before spending coins.

## V5.1 · Forged Edition

Browse the [candidate equipment interface](docs/v5.1-candidate/README.md) and [design conventions](UI_DESIGN_SYSTEM.md). Owner review is pending. The existing Dark Chrome baseline remains in force.

## Dark Chrome interface

Preserve the [Dark Chrome visual baseline and reference screenshots](docs/visual-baseline/README.md) when adding features. The V5.0.1 restoration uses the original interface from commit `844f161` with a fourth navigation row for Challenges and Modifiers.

Choose **Heroes** and **Worlds** before pressing **Play**. The caption beneath the character shows the active loadout and arena. **Statistiche** reads the existing profile and shows best times, boss defeats and clears per world. **FX** opens graphics and touch settings. On smaller screens, swipe the world list or ability names horizontally.

Use Tab and Shift+Tab to move between controls, Enter or Space to activate the focused button, and Escape to dismiss the top dialog. In the shop, check the item and Cosmic Coin price before choosing **Acquista**. Escape or **Annulla** leaves the balance unchanged.

The title renderer caches a softened city at viewport changes and draws the character separately at the current rendering resolution. The system reduced-motion preference freezes decorative movement on the title screen. Reduced flashes and low graphics also suppress foreground sparks and backdrop filters.

For a regression pass, run `npm run build` and `npm test`. Use `VITE_LONG_RUN=1 npm test` to include campaign simulations for all seven worlds. Serve `dist/` over HTTP to compare the bundled index and portable play page. Check keyboard focus after changing shop tabs, selecting a hero and changing gear. Rotate with a dialog open, return to the menu, then start and pause a run.

## V5.0 · MASTERY & REPLAYABILITY

Track 30 permanent challenges, combine up to three of eight optional difficulty modifiers for extra Cosmic Coins, and shape each build with four tactical actions. Reroll, Banish, Lock and Skip offer new ways to replay the same seven worlds. See the [V5.0 catalog and rules](MASTERY.md).

## V4.5 · Relics & Artifacts

See [the collection guide and tuning table](EQUIPMENT.md) for all 30 items, rewards, slots, migration and developer checks. Use Worlds to select one of seven arenas. The V4.3 notes below describe the earlier build.

## V4.3 · Heroes and signature weapons

Open **HEROES** on the title screen or **Shop → Heroes**. Preview any weapon on stationary or moving targets. **BUY** unlocks a hero and **SELECT** makes that hero the choice for subsequent runs. The title scene and button show the current selection. Combat remains automatic on keyboard, gamepad and touch.

| Hero | Signature weapon | Price | Starting HP | Movement (px/s) | Attacks/s | Crit | XP |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Vanguard | Pulse Blaster | Free | 100 | 217 | 4.14 | 9% | 115% |
| Aegis | Silver Greatsword | 1,500 | 140 | 195.3 | 1.55 | 9% | 100% |
| Kage | Shadow Kunai | 1,500 | 75 | 271.25 | 5.375 | 29% | 100% |

- Vanguard keeps the 18-damage, 485 px targeting, 3.6 attacks/s and 690 px/s plasma baseline. Passives multiply signature attack speed by 1.15, friendly projectile velocity by 1.10 (759 px/s for plasma) and XP after Magnet by 1.15.
- Aegis swings for 51 base damage across 2.76 radians (about 158°). His +20% area modifier scales eligible radii, lengths and widths, including the 136 px sword reach (163.2 px effective). It leaves acquisition distances for ranged attacks, gem pickup, collision size, enemy hazards and counts unchanged. A swing checks the sector swept each simulation tick and hits each enemy once. Evolved Bolt Damage adds one separate splash on first contact. The evolved rapid-fire window speeds up swings and multiplies their damage by 1.35.
- Kage throws 14-damage kunai at 940 px/s with 485 px targeting and a base cadence of 4.3 attacks/s before his 25% boost. The additional 20 percentage points of crit apply to both weapon and ability damage. Crit chance caps at 100%.
- Base weapon damage receives the original level and Bolt Damage increments. Fire Rate+ applies the original proportional rate increase to every weapon. Effective attack intervals are reciprocals of the resulting rates. Independent ability cooldowns retain their original timing. HP modifiers multiply the total after HP Boost and its evolution. Regeneration uses this final maximum. Aegis takes 85% incoming damage, or 69.7% with the 18% vitality resistance. Combined resistance caps at 90%.
- All proposed passives and hero prices are unchanged. Weapon parameters and prices live in `src/config/balance.json`. The hero definitions and modifier functions live in `src/heroes/registry.ts`. Signature attacks have no upgrade slots or cards. The 17 shop entries and two additional built-in evolutions remain available under existing unlock rules.
- The version 1 profile retains its key and adds `heroes`, `selectedHero` and `heroBest`. Vanguard is always available. Invalid or unowned choices fall back to Vanguard. Existing coins, upgrades, statistics and separate graphics preferences are preserved.

### Hero verification

In **DEV → Heroes · Armi e DPS**, select any hero, enable or disable passives for the next trial, display attack geometry and trajectories, or unlock the roster temporarily. **Seleziona e avvia** starts a fresh test. Open DEV during a test and choose **Prova DPS 10 s** to start a fresh measurement at 120 px. The panel retains the results for comparison until DEV reset. Critical hits can vary between trials.

The following results came from the fixed-seed V4.3 suite in `tests/parity.test.ts`. Each column is a separate simulation with fresh state. Damage excludes overkill.

| Hero | Weapon DPS, 20 s | Kills / HP remaining, 5 s | Juggernaut damage, 10 s | All evolutions, damage in 5 s |
| --- | ---: | ---: | ---: | ---: |
| Vanguard | 84.45 | 20 / 81 | 738 | 76,202 |
| Aegis | 85.50 | 20 / 140 | 902 | 57,986 |
| Kage | 90.50 | 17 / 45 | 936 | 102,313 |

The DPS target was stationary at 120 px. The wave comprised 20 approaching basic enemies around a stationary player. The first boss was fixed at 120 px. The last trial used The Absolute One with all evolutions active. Player damage was enabled in the wave test and suppressed in the other three trials. These short comparisons illustrate different strengths. Full campaign balance still needs longer play sessions.

All 34 tests passed, including profile migration, developer isolation, sword geometry, stat stacking, high-refresh parity and the previous fixed-seed trace with passives disabled. Type checking and the Vite production build passed. Local Chrome headless checks covered portrait and landscape layouts, preview, purchases, reload, joystick cancellation, developer tests, death, victory and restart. In brief 1280 × 800 WebGL stress samples with all evolutions and The Absolute One active, measured cadence was approximately 44–47 FPS across heroes. These figures do not predict performance on a physical phone or high-refresh display.

## V4.2 · Display, touch and Chrome Legendary

Use **FX → Display e prestazioni** from the title screen or during a run. Closing the panel resumes a run opened from combat. The original profile key and shop prices are unchanged. Display and control preferences use the existing separate graphics key. Keeping the same browser, origin and file path matters for local saves.

- **Auto** samples 60 visible Phaser frame intervals under light load. The estimated Hz value describes browser cadence. Auto chooses a 30, 60, 120 or 240 FPS cap and can lower it under sustained load. Manual limits override Auto. Unlimited accepts every browser frame.
- The display reports the target, measured frame cadence and mean milliseconds per frame separately. The game advances at 60 simulation ticks per second. Interpolation blends the previous and current poses, introducing up to one tick of visual latency. Long stalls are capped at 100 ms of recovery. Hidden tabs pause.
- Choose Low through Ultra, or override particle density, shader and trail quality individually. Dynamic resolution scales the internal canvas independently of the HUD. Automatic effects quality and dynamic resolution use three consecutive slow windows to step down and twelve good windows to recover. Each window lasts about 1.2 seconds. For battery saving, combine 30 FPS with **Risparmio energetico** to reduce effects and internal resolution. Fullscreen is available when supported.
- On touchscreens, drag in the lower part of the selected side. Choose floating (**Mobile**) or fixed (**Fisso**) controls, hand, diameter, opacity and dead zone. Tap the ability counter to expand the inventory. Touch, keyboard and standard gamepad left-stick movement share auto-fire. Landscape gives more room for combat. Portrait stacks upgrade cards. The layout override is independent of the current input.
- Chrome Legendary uses the platinum palette from `src/config/balance.json`, animated metallic text, ten-square tracks, reflective shop cards and silver evolution effects. The elemental colors and hostile warning cues remain visible.

## Play offline

Download **play.html** from [the latest release](https://github.com/bestibomb/legendary-ascension/releases/latest) and open it in a compatible browser. Keep the file in the same location and use the same browser to retain local progress. Some browsers restrict storage for local files.

| Key | Action |
| --- | --- |
| WASD or arrows | Move. Weapons fire automatically. |
| 1, 2, 3 | Choose an upgrade |
| Esc or P | Pause or resume |
| M | Toggle audio |

Use **FX** to change graphics quality, reduce flashes or adjust screen shake.

## Development

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Both the development server and built game include a sandbox for testing abilities, bosses and effects. Test runs use temporary unlocks and currency.

Run `npm test` for the combat and progression tests. Run `npm run build` to check types and build the static site in `dist/`. The build also generates the standalone `dist/play.html`.

The game uses Phaser 3, TypeScript and Vite. Artwork and sound are generated in the browser. Combat runs at a fixed 60 Hz. WebGL adds local distortion, with Canvas rendering available as a fallback.

### Developer checks

Open **DEV → Prestazioni e compatibilità** for target, cadence, current and average frame time, P95/P99, object counts, resolution, device capabilities and input. Portrait and landscape simulations resize the layout only. Use **VFX → Stress continuo** for the 17 shop entries plus the two built-in evolutions at level ten. Stress mode skips level-up and reward prompts in the test run. **Pulisci effetti** or a new test run ends the stress mode. **Reset DEV** restores saved preferences. The centralized flag in `src/game/config.ts` enables the laboratory in all builds, including offline play.

### V4.2 verification

The suite includes a seeded combat comparison at all five manual caps with a synthetic 360 Hz callback stream, swept hits, stall recovery, interpolated pose restoration, upgrades, saves and all eight boss schedules. Run `npm test` and `npm run build` to repeat the checks.

Local Chrome headless, WebGL, 1280 × 720, DPR 1, High, short samples. Each row shows one reported window from a light developer arena with enemies and spawning disabled.

| Target | Observed FPS | Mean ms | P95 ms |
| --- | ---: | ---: | ---: |
| 30 | 30.0 | 33.34 | 35.80 |
| 60 | 60.0 | 16.67 | 18.00 |
| 120 | 120.0 | 8.33 | 10.80 |
| 240 | 240.0 | 4.17 | 7.20 |
| Unlimited | 280.0 | 3.57 | 3.70 |

In a separate stress run with The Absolute One, all evolutions active, a 240 FPS target and adaptive quality and resolution disabled, four sampled windows ranged from 40.2 to 50.8 FPS. Browser timestamps measure frame callbacks accepted for rendering. These figures cannot establish sustained high-refresh performance on a physical display.

Browser checks included simulated phone and tablet viewports, orientation changes, multi-touch cancellation, fixed and floating joystick layouts, a purchase and reload in temporary storage, developer wallet isolation, WebGL loss and restoration, pause, restart and Endless. Physical mobile devices, controllers and other browser engines still need hardware testing.

## License

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
