# LEGENDARY ASCENSION V5.0
## MASTERY & REPLAYABILITY

Use **Challenges** on the title screen to inspect progress, filter by category or completion, and collect rewards. Claim All collects every completed reward across filters. **Modifiers** remembers the next campaign's selection. Pause to inspect active effects. Results include the actual extra coins already in the run total. All three screens use the existing HTML overlay and Dark Chrome styling.

## Final challenge catalog

All original thresholds and rewards are retained. The final column is Cosmic Coins.

| Category | Challenge | Objective | CC |
|---|---|---|---:|
| Combat | First Blood | Defeat 1,000 enemies | 250 |
| Combat | Mass Destruction | Defeat 10,000 enemies | 750 |
| Combat | Extinction | Defeat 50,000 enemies | 1,500 |
| Combat | Annihilation | Defeat 100,000 enemies | 3,000 |
| Bosses | Boss Hunter | Defeat 10 bosses | 300 |
| Bosses | Legendary Hunter | Defeat 50 bosses | 750 |
| Bosses | God Slayer | Defeat 200 bosses | 2,000 |
| Abilities and Evolutions | First Ascension | Obtain your first legendary evolution | 250 |
| Abilities and Evolutions | Evolution Master | Obtain 25 legendary evolutions across runs | 750 |
| Abilities and Evolutions | Ultimate Power | Obtain 5 legendary evolutions in one run | 1,000 |
| Abilities and Evolutions | Legendary Collector | Unlock 5 native Legendary Abilities | 750 |
| Abilities and Evolutions | Cosmic Master | Unlock all 10 native Legendary Abilities | 2,000 |
| Survival | Survivor | Survive 10 minutes in one run | 250 |
| Survival | Eternal Survivor | Complete a campaign | 500 |
| Survival | Beyond Infinity | Reach 40 minutes in Endless Mode | 1,500 |
| Survival | Endless Legend | Reach 60 minutes in Endless Mode | 2,500 |
| Survival | Untouchable | Survive the first 5 minutes without taking damage | 500 |
| Survival | Last Stand | Defeat a boss while below 10% maximum HP | 750 |
| Hero Mastery | Vanguard Master | Complete 5 campaigns using Vanguard | 750 |
| Hero Mastery | Iron Champion | Complete 5 campaigns using Aegis | 750 |
| Hero Mastery | Shadow Master | Complete 5 campaigns using Kage | 750 |
| World Exploration | Infernal Conqueror | Complete Infernal Wasteland | 500 |
| World Exploration | Frozen Conqueror | Complete Frozen Citadel | 750 |
| World Exploration | Cyber Conqueror | Complete Cyber Nexus | 750 |
| World Exploration | Toxic Conqueror | Complete Toxic Abyss | 1,000 |
| World Exploration | Void Conqueror | Complete The Void | 1,250 |
| World Exploration | Celestial Conqueror | Complete Celestial Sanctuary | 2,000 |
| World Exploration | World Conqueror | Complete all seven biomes | 2,500 |
| Ascension Mastery | Ascension Challenger | Complete a campaign with one active modifier | 500 |
| Ascension Mastery | Absolute Mastery | Complete a campaign with three active modifiers | 2,000 |

Shared counters satisfy every reached threshold. The one-modifier milestone means at least one. Campaign completion follows the existing final-boss award. Last Stand checks health before kill healing. Shields that absorb all damage preserve Untouchable. Endless goals use the displayed run clock and require that Endless is active. Standard ascensions and native level-ten transformations count only when acquired. Five in a run requires unlocking additional options beyond the two free evolutions.

## Final modifiers

| Modifier | Effect | Extra CC |
|---|---|---:|
| Blood Moon | Non-boss HP ×1.30, including elite scaling | 15% |
| Frenzy | Enemy movement ×1.25, including bosses and charges | 15% |
| Glass Cannon | Maximum HP ×0.50 after hero, vitality and equipment factors | 25% |
| Overpopulation | Regular wave quantity ×1.40, carrying fractional enemies across waves | 20% |
| Boss Fury | Boss timeline HP ×1.50 with unchanged percentage phase gates | 25% |
| Mortal Curse | Suppress passive regeneration, timed regen pulses and regen offers | 20% |
| Elite Invasion | Add 20 percentage points to existing elite rolls after 65 seconds, effectively capped at 100% | 25% |
| Legendary Drought | Halve random Legendary outcomes when lower rarities are available | 30% |

Blood Moon and Boss Fury cover separate groups to avoid compounding boss HP. Overpopulation keeps the 260-enemy safeguard. It leaves scripted summons, starting packs and splits unchanged. Elite Invasion uses the existing eligibility and time ramp. Frenzy leaves projectile speeds, attack timers and hazard schedules unchanged. Mortal Curse keeps kill, boss, equipment, Skip and instant healing. Drought redistributes suppressed results using the available equipment-adjusted lower tiers, including on rerolls. Guaranteed boss caches and all-Legendary pools stay valid.

Up to three unique selections are copied at run start. The next campaign starts with refreshed charges. Choosing Endless continues the current run without a second payout.

## Tactical controls

| Action | Uses | Rule |
|---|---:|---|
| Reroll | 3 | Redraw unlocked slots. An identical set costs nothing. |
| Banish | 2 | Exclude an ability for this run. Confirm again for an owned ability. Existing levels stay active. |
| Lock | 2 | Protect one ability through rerolls and carry it into the next eligible draw. Protection expires on arrival. Picking it directly clears the lock. |
| Skip | 3 | Consume the pick and heal 10% of maximum HP through the existing healing function. |

Select a target by button or number key. Cancel with Escape or the active tactic. Instant cards cannot be locked or banished. A guaranteed cache can defer an ordinary lock. Empty slots draw distinct instant bonuses. Pending picks resolve before combat resumes.

## Economy and saves

The one-time pool totals **32,800 CC**. All ten native abilities cost **45,500 CC** together. Thunder God and Black Hole each remain locked at 7,500 CC for fresh profiles. No prices changed. Rewards tied to late collection and world clears spread the grants across progression.

Eligible event earnings use one biome factor and one additive modifier bonus, up to +80%. Fractional coins carry within the run. At ×1.50 with +60%, 1,000 base coins yield 2,400. At the highest biome factor of ×1.75, the maximum combined factor is ×3.15. Fixed first clears, duplicate compensation, challenge claims, Shop and developer grants are excluded. Earned coins follow the existing immediate award rules on failure and abandonment. Overpopulation can increase kill and XP income in addition to the bonus. Long-term earning rates with stacked modifiers need player testing.

The existing profile key and version 3 shape gain an optional mastery section. Versions 1–3 hydrate from recorded kills, bosses, best times, wins, world clears and validated native purchases. Historical completions receive their first recognition time during migration. Migration grants no currency. Missing hero wins, evolution counts, damage history, modifier clears and Endless records start at zero. Completion timestamps and claimed IDs are separate. Counts and percentages are derived from these records. The latest ten run snapshots retain biome, hero, modifiers, elapsed seconds, clear and Endless flags and bonus coins. Repeated flushes update the same run. No active effects, charges or pending cards are restored. Persistence requires working browser storage on the same origin.

Developer Mode uses its own temporary mastery data and wallet. The V5.0 lab previews notifications, simulates and claims challenges, selects the next test configuration, inspects active effects and eligible cards, refills tactics and opens a test draw. Reset DEV discards test changes.

## Files

- Added `src/ascension/{catalog,mastery,run,pool,tactics,ui}.ts`, `src/styles/mastery.css`, `tests/mastery.test.ts` and this report.
- Updated `index.html`, `package.json`, `package-lock.json`, `README.md`, `src/types.d.ts`, `src/game/{setup,lifecycle,simulation}.ts`, `src/save/profile.ts`, `src/shop/store.ts`, `src/systems/{combat,health,progression}.ts`, `src/heroes/registry.ts`, `src/enemies/roster.ts`, `src/bosses/campaign.ts`, `src/dev/panel.ts`, `src/equipment/ui.ts` and `src/render/title.ts`.
- Regenerated the Phaser project's `dist/` site and direct-open `dist/play.html`. The standalone HTML outside this project is unchanged.

## Verification

- TypeScript and the production build passed. Vitest with VITE_LONG_RUN and VITE_ECONOMY enabled passed 122 tests in four files, including 17 new cases. All seven powered-up developer simulations reached victory and entered Endless. Twelve scripted fresh Arena samples earned 50–605 CC each before challenge claims.
- Headless Chrome exercised the offline build at desktop, phone portrait and landscape, and tablet viewport sizes. Checks included modifier selection, pause details, mouse and keyboard tactical actions, developer isolation, category status display, a legacy save, individual claiming, Claim All and reload. The migrated 21 CC wallet ended at 1,321 CC with three claimed rewards and no additional payout available.
- The simulations do not establish normal-player clear rates. Physical devices, sustained frame rates at every cap, all modifier combinations and full real-time 40/60-minute Endless playthroughs remain unverified.
