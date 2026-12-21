# Void Rush · Legendary Ascension

Survive a 20-minute run, defeat eight bosses and take your build into Endless mode. Pick from 19 abilities, upgrade each through ten levels and unlock their legendary forms. The shop lets you try an ability before spending coins.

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
