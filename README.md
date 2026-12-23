# Void Rush · Legendary Ascension

Survive a 20-minute run, defeat eight bosses and take your build into Endless mode. Pick from 19 abilities, upgrade each through ten levels and unlock their legendary forms. The shop lets you try an ability before spending coins.

## V4.4 · Worlds & Biomes

Open **WORLDS** to inspect a destination, choose a hero and press **SELECT**. The home screen shows the saved pair. Press **PLAY** to start. Every campaign schedules the original first seven bosses at 00:45, 02:00, 03:30, 05:00, 07:00, 10:00 and 13:00. The last boss arrives at 20:00. Defeat it, resolve any queued rewards and choose Endless to keep the current world, clock and build.

| World | Requirement | Final boss | Coins | First clear |
| --- | --- | --- | ---: | ---: |
| Original Arena | Always open | The Absolute One | 1.00× | — |
| Infernal Wasteland | Defeat The Juggernaut in Original Arena | Magma Colossus | 1.15× | 150 |
| Frozen Citadel | Clear Infernal Wasteland | Frost Monarch | 1.25× | 200 |
| Cyber Nexus | Clear Infernal Wasteland | Omega Sentinel | 1.25× | 200 |
| Toxic Abyss | Clear Frozen Citadel | Plague Leviathan | 1.40× | 260 |
| The Void | Clear Cyber Nexus | Abyssal Devourer | 1.50× | 280 |
| Celestial Sanctuary | Clear Toxic Abyss, The Void and Original Arena | The Celestial Architect | 1.75× | 400 |

Coins from time, kills, bosses and surviving events share a multiplier. Fractions carry forward within the run. The separate first-clear bonus is a fixed amount paid once. Worlds cost no coins. The version 2 profile keeps the previous storage key and imports version 1 coins, purchases, totals, best time and wins. Old aggregate boss counts cannot identify a Juggernaut kill. Defeat it in the arena to establish that unlock. Test runs leave the saved profile unchanged.

### Playing the routes

- **Vanguard** keeps the original gun and classic arena pacing. New worlds give an extra 0.08 to the gem XP factor.
- **Aegis** starts with 132 HP. Its short-range shield pulse hits a group and fires a focused bolt. Pull enemies into range before releasing a pulse.
- **Kage** trades the pulse for piercing kunai and moves at 247 units per second before upgrades. Line up targets and cut across laser paths.
- On ice, brake early. In the swamp, draw carriers away from gems before killing them. Gravity wells tug gently, so walk against the pull. Follow the open sector of sacred rings. The bright moving seams in the floor are scenery. Marked warning areas show the hazardous ground.

### Implementation and tuning

The repository base is the Phaser Edition at package version 4.1.0 plus its mobile-controls branch. It already contained 19 upgrade tracks with 19 final forms (ten legendary abilities and nine other evolutions). All remain available under their existing rules. The three loadouts, Chrome rarity treatment and frame limits were implemented here because the base lacked the described versions. They use the existing player sprite and weapon pipeline. Enemy attacks and biome bosses reuse the game's damage, fields, phase gates, beams and rewards. The new illustrations, cached floor tiles, shaders and synthesized ambience are procedural. All architecture is decorative. Only arena boundaries block movement.

- Edit `src/worlds/registry.ts` for spawn weights, enemies, hazards, boss cycles, event rewards and dependencies. A new pattern needs a handler in `boss.ts` or a matching hazard. Extend `art.ts` and `ambience.ts` for new themes.
- `environment.ts` advances on simulation ticks. The seed controls terrain and local hazard placement. Combat drops, regular waves and critical hits keep their own randomness. The event planner avoids scheduled encounters, suspends events during bosses and awards survival once. The existing field cleanup also removes expired hazards.
- FX sets a drawing limit of 30, 60, 120 or 240 FPS. Browser refresh and device capacity determine actual throughput. Adaptive particle density leaves warning geometry intact.
- In the development build, open **DEV → Worlds**. Pick a world and seed, regenerate, summon enemies or the final boss, trigger an event, test a hazard, display bounds and spawn bands or simulate unlocks. Changing the world starts a fresh test. **Unlock all worlds** and **Sblocca tutto** grant temporary access. Reset DEV restores the saved selection. Use the 20:00 checkpoint and invincibility to inspect phases.

Run `VITE_LONG_RUN=1 npm test` to include all seven accelerated campaigns. These use fixed randomness, invincibility, fully evolved builds and automatic choices. They check progression into Endless. They cannot establish normal-play difficulty, fair escape paths in every combination or frame rates on physical mobile and high-refresh displays.

## Play offline

Download **play.html** from [the latest release](https://github.com/bestibomb/legendary-ascension/releases/latest) and open it in a desktop browser. Keep the file in the same location and use the same browser to retain local progress. Some browsers restrict storage for local files.

| Key | Action |
| --- | --- |
| WASD or arrows | Move. Weapons fire automatically. |
| 1, 2, 3 | Choose an upgrade |
| Esc or P | Pause or resume |
| M | Toggle audio |

On a touchscreen, drag the bottom-left joystick during play. Weapons still fire automatically. Tap the upgrade cards to choose one and the pause button to suspend the run.

Use **FX** to change graphics quality, reduce flashes or adjust screen shake.

## Development

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

The development server includes a sandbox for testing abilities, bosses and effects. Test runs use temporary unlocks and currency.

Run `npm test` for the combat and progression tests. Run `npm run build` to check types and build the static site in `dist/`. The build also generates the standalone `dist/play.html`.

The game uses Phaser 3, TypeScript and Vite. Artwork and sound are generated in the browser. Combat runs at a fixed 60 Hz. WebGL adds local distortion, with Canvas rendering available as a fallback.

## License

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
