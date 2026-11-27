# DOOM engine for ServiceDOOM

This folder holds the DOOM engine used by the `x_475313_svcdoom_play.do` UI page.

| Part | Source | License |
|------|--------|---------|
| `engine/` | [doomgeneric](https://github.com/ozkl/doomgeneric) @ `e257a09`: the id Software DOOM source (1997), via Chocolate Doom. Vendored unmodified, minus the SDL/Allegro/OS platform files | GPL-2.0 (`LICENSE`) |
| `platform/doomgeneric_servicenow.c` | ServiceDOOM browser platform layer (canvas, keys, timers) | GPL-2.0-or-later |
| Game data (`src/fluent/doom/wad/freedoom1/`) | [Freedoom](https://freedoom.github.io) 0.13.0 Phase 1 IWAD | BSD-3-Clause (`FREEDOOM-COPYING.txt`) |

Because the engine is GPL, `components/doom/` and the generated
`src/client/doom/doom-engine.js` are distributed under GPL-2.0-or-later, like the
rest of the project (see the root `LICENSE`). The commercial
`doom.wad` / `doom2.wad` files are copyrighted by id Software and must not be committed.

## Rebuild the engine

Requires [Emscripten](https://emscripten.org) on `PATH`:

```bash
components/doom/build.sh
```

This writes `src/client/doom/doom-engine.js`, an ES module with the WebAssembly inlined,
because the UI page build can't ship `.wasm` files. Commit the result.

## Re-pack the game data

```bash
components/doom/fetch-freedoom.sh
```

This downloads Freedoom, checks its SHA-256, and runs `pack-wad.sh`. That splits the
gzip+base64 WAD into ~1 MB `x_475313_svcdoom_wad_chunk` records and regenerates
`src/fluent/doom/wad-freedoom1.now.ts`. At runtime the page reads the chunks back
through the Table API and decompresses them with `DecompressionStream`.

## How it runs

1. `src/client/app.tsx`: the Play button loads the WAD (`services/wad.ts`).
2. `src/client/doom/doom-player.ts` writes the WAD into the Emscripten FS, calls `sn_start`,
   blits `DG_ScreenBuffer` to the canvas on each frame and forwards keyboard events.
3. Sound and music are not wired up yet.
