# V4.5 · Relics & Artifacts

Open **Relics & Artifacts** before a run. Pick an owned hero, inspect a discovery, select a slot for comparison, then equip or replace. Each hero keeps two different relics (including curses) and one artifact. The hero selector here edits presets. Select the active hero under Heroes or Worlds. Gear is automatic and fixed for the run, including Endless.

## Discovery

Reach level 5 for Dawn Seed, defeat 100 enemies in one run for Hunter’s Mark, finish a boss at full HP for Echo Shell and survive 60 seconds in Endless for Temporal Paradox. Each challenge pays once. Other nonfinal bosses roll at 35%, completed biome events at 30%. Final bosses and each three minutes of Endless guarantee a roll. The first V4.5 clear of a world also awards its exclusive, including on profiles that cleared it before upgrading.

| World | Exclusive |
|---|---|
| Original Arena | Phoenix Heart |
| Infernal Wasteland | Infernal Fang |
| Frozen Citadel | Frost Sigil |
| Cyber Nexus | Infinity Engine |
| Toxic Abyss | Unstable Core |
| The Void | Heart of the Void |
| Celestial Sanctuary | Celestial Singularity |

Random rolls exclude challenge items and other worlds’ exclusives. They prefer undiscovered items, weighted 8/5/3/1 per item from common to legendary. Duplicates pay 25/50/90/150 Cosmic Coins in that order. No new currencies.

## Initial tuning

| Equipment | Category | Rarity | Effect |
|---|---|---|---|
| Chrono Core | Relic | Epic | Critical hits trim 0.18 s from active attack cooldowns, once per 0.8 s. |
| Blood Crown | Relic | Rare | Gain up to 36% damage in proportion to missing HP. |
| Void Crystal | Relic | Epic | Every 12th kill by a normal attack pulls enemies within 145 px inward and deals 65 damage. |
| Titan Armor | Relic | Rare | Area pulses, blasts, flame and sword sweeps gain damage equal to 6% of max HP per target. |
| Celestial Dice | Relic | Epic | Rare, epic and legendary card weights increase by 20%, 45% and 70%. Ownership rules still apply. |
| Storm Fragment | Relic | Rare | Every 14 hits discharge 54 damage within 98 px of the target. Cooldown 1 s. |
| Frost Sigil | Relic | Rare | Deal 28% more damage to slowed or frozen foes. |
| Infernal Fang | Relic | Epic | Burning kills ignite enemies within 135 px for 2.4 s. Cooldown 0.6 s. |
| Phantom Eye | Relic | Epic | Every third critical hit fires a 60 damage seeker. Cooldown 1 s. |
| Gravity Stone | Relic | Common | Gem attraction radius +40%, gem XP +8%. |
| Hunter’s Mark | Relic | Rare | Consecutive signature hits on one foe add 5% damage each, up to 25%. |
| Soul Collector | Relic | Epic | Every 30 kills grant +28% damage for 5 s. |
| Wind Spurs | Relic | Common | Moving continuously for 2 s grants +16% speed until you stop. |
| Echo Shell | Relic | Rare | When hurt, retaliate for 75 damage within 150 px. Cooldown 5 s. |
| Dawn Seed | Relic | Common | Heal 5% of maximum HP on player level-up. |
| Far Prism | Relic | Common | Deal 18% more damage beyond 260 px. |
| Last Bastion | Relic | Rare | Below 35% HP, reduce incoming damage by 24%. |
| Astral Mint | Relic | Common | Every 75 kills award 8 extra Cosmic Coins before biome bonuses. |
| Cursed Mirror | Cursed relic | Epic | Every fourth signature hit echoes against a surviving target for 80% of base damage. Take 22% more damage. |
| Glass Heart | Cursed relic | Epic | Damage +42%. Maximum HP −35%. |
| Blood Pact | Cursed relic | Legendary | Damage +22%, attack speed +16%. Healing −55%. |
| Forbidden Knowledge | Cursed relic | Rare | Gem XP +35%. Enemy movement +20%. |
| Heavy Soul | Cursed relic | Rare | Max HP +35%, incoming damage −12%. Movement −19%. |
| Unstable Core | Cursed relic | Legendary | Every 9 s burst for 260 damage within 220 px. Take 40% more damage for the next 3 s. |
| Phoenix Heart | Artifact | Legendary | Once per run after other rescues, revive at 45% HP, gain 3 s immunity and blast for 300 within 240 px. |
| Infinity Engine | Artifact | Legendary | Every sixth attack ability cast adds a 175 damage pulse within 180 px. |
| Crown of Elements | Artifact | Epic | Combine fire (Dragon or Meteor), Frost and lightning (Bolt or Thunder). Two schools grant +20% damage, three grant +34%. |
| Heart of the Void | Artifact | Legendary | Elite and boss kills create a 3 s vortex, pulling and dealing 55 damage per 0.5 s within 190 px. Two active. |
| Temporal Paradox | Artifact | Epic | Every 12 s, attack cooldowns recover twice as fast for 3 s. |
| Celestial Singularity | Artifact | Legendary | Each evolved skill adds 1 energy/s, up to 6/s. At 30 energy deal 420 damage within 360 px. |

## Runtime and saves

The fixed 60 Hz simulation snapshots each loadout on reset. Gear adds flat area damage first. Percentage damage bonuses add up to at most +100%, before normal defenses, critical hits and phase gates. Incoming damage and max HP factors multiply. Immortal Heart resolves before Phoenix. Power cooldown changes apply to Bolt, Nova and timed legendary attacks except Atom. They never refund an activation, revive or charge cost. The Infinity Engine counts Bolt chains, Nova and legendary casts, regardless of projectile count.

Queued hit effects drain on the next simulation step with at most 12 pending. Generated hits respect defenses and phase gates, cannot crit, echo, charge Atom or recursively trigger hit effects. Kills still earn rewards. The results count discrete activations and damage directly attributed to equipment hits. Passive amplification, secondary burn ticks and mitigation are excluded. Victory reports only once, then Endless reports the difference.

The profile stays under legendary_ascension_phaser_v1 and moves to schema 3. V1 retains owned heroes, abilities and coins. V2 profiles without hero ownership lists retain all three previously selectable heroes. World records and existing graphics preferences remain separate from gear. Missing or invalid slots become empty. DEV uses a temporary vault. Open DEV → Relics & Artifacts to unlock, simulate, inspect, force active triggers and test incoming damage. Start a new test after changing a preset. Reset DEV discards temporary progress.

## Files

- src/equipment/catalog.ts, loadouts.ts, rewards.ts, modifiers.ts, runtime.ts and ui.ts define content, validation, acquisition, stats, events and presentation.
- src/styles/vault.css and index.html provide the collection, notification and HUD surfaces.
- src/save/profile.ts, src/types.d.ts, src/game, src/heroes, src/systems, src/abilities, src/bosses/campaign.ts, src/worlds/environment.ts and src/ui/hud.ts integrate run and save events. The audio cue reuses the gem pickup in src/audio/synth.ts.
- src/worlds and supporting rendering, menu and enemy modules integrate the GitHub V4.4 branch with local controls, heroes, graphics and Chrome UI.
- tests/equipment.test.ts, tests/worlds.test.ts and tests/parity.test.ts cover the expansion and integration. Run npm test with VITE_LONG_RUN=1 for all seven accelerated campaign checks.
