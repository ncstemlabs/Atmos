# Atmos

**Find your atmosphere.**

Live app: [atmos-qualitysound.vercel.app](https://atmos-qualitysound.vercel.app) (also served at [atmos-psi-one.vercel.app](https://atmos-psi-one.vercel.app))

Atmos is a calm ambient soundscape app. Explore curated atmospheres, layer real recordings into your own mix, and save the ones you love — all in the browser, with no account and no backend.

## Highlights

- **Player** — artwork, large title, transport controls, master volume, mute, favorites, sleep timer, per-layer controls and an **Immersive** fullscreen mode.
- **Discover** — a featured soundscape, 14 curated presets across 9 categories, search by soundscape or sound name, favorites and saved-mix filters.
- **Mixer** — a 29-sound library (26 recordings + 3 Web Audio noise beds), a live console, reset with Undo, and local saving, editing, duplicating and deleting of custom mixes.
- **Everywhere** — light, dark and system themes; keyboard-friendly dialogs, sliders and menus; responsive desktop, tablet and mobile layouts; reduced-motion support.
- **Reliable audio** — every layer has its own gain, fade and loop. Failed loads show an inline Retry action and a toast instead of failing silently.

## Run locally

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build on http://localhost:4173
```

Requires Node.js 20.19+ or 22.12+ (the Vite 8 requirement, declared in `package.json`). The app is built with Vite, React, TypeScript and Lucide icons; audio is handled with the Web Audio API.

## Project layout

```
public/
  audio/       normalized 96 kbps stereo MP3 recordings (44.1 kHz)
  artwork/     generated WebP artwork in two sizes (full and 640w)
  fonts/       InterVariable.woff2 (fallback for SF Pro)
src/
  audio/       AtmosAudioEngine: context, gain graph, looping, synth noise, retries
  components/  header, navigation, cards, layer rows, immersive player, dialogs, UI primitives
  data/        sound library, presets and artwork credits
  integration/ typed optional bridge for a future companion app (FocusFlow)
  lib/         storage, soundscape builders, helpers
  pages/       Player, Discover, Mixer
  state/       single AppContext (theme, session, favorites, mixes, timer, dialogs, toasts)
  styles/      design tokens + base, layout, components, pages, dialogs
```

### Audio engine

```
layer gain (per sound) → master gain → play/pause fade → soft limiter → output
```

- Each layer owns one `AudioBufferSourceNode` and one `GainNode`. Layers start, fade and stop independently, so editing one layer never restarts the others.
- Recordings are normalized and level-matched ahead of time; at runtime each decoded buffer is trimmed with an equal-power crossfade (`makeLoopable`) so the loop point is click-free.
- White, pink and brown noise are synthesized in the browser. Real recordings are used for weather, water, fire, places and everything else.
- Play/pause and layer changes are ramped (with a "Gentle fades" setting), a compressor limits peaks, and decoded buffers are cached in a small working set to keep memory in check.
- A layer that fails to load shows **Couldn't load** with **Retry**; the rest of the mix keeps playing.

### Local data

Everything is stored in `localStorage` under the `atmos:v1:` namespace and validated on read:

| Key | Contents |
| --- | --- |
| `atmos:v1:theme` | `system`, `light` or `dark` |
| `atmos:v1:preferences` | master volume, mute, gentle fades |
| `atmos:v1:favorites` | favorite preset and mix ids |
| `atmos:v1:mixes` | saved custom soundscapes |
| `atmos:v1:session` | current soundscape, layers and last screen |

**Settings → Reset local data** clears all of it after a confirmation. Nothing leaves the browser.

### Routes

`/` (Player), `/discover` and `/mixer` use the History API. `vercel.json` rewrites app routes to `index.html`, so deep links work in production.

## Future integration (FocusFlow)

Atmos is fully independent, but it ships a small, typed event bridge in `src/integration/`. A future FocusFlow build can start or pause playback, read state, share saved mixes in both directions and set a sleep timer without touching Atmos internals. No integration code or UI is included yet.

```js
// Start a curated soundscape in an open Atmos tab
window.dispatchEvent(
  new CustomEvent('atmos:command', { detail: { type: 'play-preset', presetId: 'deep-focus' } }),
);

// Pause or resume with a focus session
window.dispatchEvent(new CustomEvent('atmos:command', { detail: { type: 'pause' } }));

// Read the current state, or receive the saved mixes
window.addEventListener('atmos:state', (event) => console.log(event.detail));
window.addEventListener('atmos:mixes', (event) => console.log(event.detail.mixes));
window.dispatchEvent(new CustomEvent('atmos:command', { detail: { type: 'request-mixes' } }));

// Save a soundscape configuration shared by another app into My mixes
window.dispatchEvent(
  new CustomEvent('atmos:command', {
    detail: {
      type: 'import-mix',
      mix: {
        name: 'Library Morning',
        description: 'A quiet place to read.',
        accent: ['#6d7cf5', '#37b3a5'],
        layers: [
          { soundId: 'rain-on-window', volume: 0.5, muted: false },
          { soundId: 'library-ambience', volume: 0.7, muted: false },
        ],
      },
    },
  }),
);
```

Commands: `play-preset`, `play-mix`, `pause`, `resume`, `toggle`, `set-sleep-timer`, `request-state`, `request-mixes`, `import-mix`. Events: `atmos:state` (start and every playback or session change), `atmos:mixes` (start, every saved-mix change and each `request-mixes`). Payloads carry a `bridge` version (`1`). Incoming shared mixes are validated: unknown sounds are dropped, duplicate layers collapse and values are clamped. Starting audio from outside still depends on the browser's autoplay rules, so the Atmos tab needs one prior user gesture before its audio context can resume.

## Audio credits and licenses

Full credits with source and license links are available in the app under **Audio credits & licenses**.

- **BigSoundBank** (5 recordings) and **Freesound** (1 recording, by Cinetony): CC0 1.0 public domain.
- **Moodist** (20 recordings): published under CC0 1.0 and the Pixabay Content License as documented in the Moodist repository; its code is MIT-licensed and none of its code is bundled.
- **Noise beds**: synthesized with the Web Audio API in Atmos.
- **Artwork**: created for Atmos. **Type**: SF Pro on Apple devices; Inter (SIL Open Font License) is bundled as a fallback.

## Deploying

The repository is ready for Vercel as a Vite project (`vercel.json` sets the build command, output directory, SPA rewrites and long-lived cache headers for static assets). Import the repo in Vercel, or run `npx vercel --prod` from the project root.
