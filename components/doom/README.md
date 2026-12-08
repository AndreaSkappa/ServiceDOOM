# DOOM engine for ServiceDOOM

This folder holds the DOOM engine used by the `x_475313_svcdoom_play.do` UI page.

| Part | Source | License |
|------|--------|---------|
| `engine/` | [doomgeneric](https://github.com/ozkl/doomgeneric) @ `e257a09`: the id Software DOOM source (1997), via Chocolate Doom. Vendored unmodified, minus the SDL/Allegro/OS platform files | GPL-2.0 (`LICENSE`) |
| `platform/doomgeneric_servicenow.c` | ServiceDOOM browser platform layer (canvas, keys, timers) | GPL-2.0-or-later |
| `platform/incidents_servicenow.c` | ServiceDOOM incident enemies: replaces a level's monsters and reports their deaths | GPL-2.0-or-later |
| `platform/sound_servicenow.c` | ServiceDOOM sound and music modules: hand SFX and music lumps to Web Audio | GPL-2.0-or-later |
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
3. Sound: the engine is built with `FEATURE_SOUND`, and `platform/sound_servicenow.c`
   provides `DG_sound_module` / `DG_music_module`. They pass lump bytes to
   `src/client/doom/doom-audio.ts` (`Module.snAudio`), which plays sound effects
   (DMX 8-bit PCM) as AudioBuffers and music (MIDI or MUS lumps) through a small
   oscillator synthesizer with synthesized drums. It is not an OPL/GUS emulation,
   so music sounds different from DOS DOOM. `platform/include/SDL_mixer.h` is an
   empty stand-in for the header `engine/i_sound.c` includes under `FEATURE_SOUND`.
   The `AudioContext` is created in the Play click handler because browsers only
   allow audio to start from a user gesture; key presses and clicks on the canvas
   resume it if it was suspended.

## Incident enemies

Each open incident (`active=true^state!=6`, configurable in the
`x_475313_svcdoom.incident_query` property) becomes a monster. Killing it resolves the
incident.

1. `src/client/app.tsx` loads the incidents from the app's REST API
   (`GET /api/x_475313_svcdoom/incidents/open`, `src/fluent/incidents/incident-api.now.ts`)
   while the WAD downloads.
2. `platform/incidents_servicenow.c` runs from `DG_DrawFrame`, between game tics, and
   leaves `engine/` untouched. At each level start (new level, restart after death,
   loaded game, but never during title-screen demos) it collects the live monsters that
   count as kills and calls `Module.snLevelStart`.
3. `src/client/doom/incident-director.ts` answers synchronously through `sn_assign` /
   `sn_tag` / `sn_clear`. The most critical incidents go to the monsters farthest from
   the player. Priority picks the monster: P1 Baron, P2 Cacodemon, P3 Imp, P4 Demon,
   P5 Zombieman. If the bigger one doesn't fit (`P_CheckPosition`), a smaller one is used.
   Monsters without an incident are removed. Incidents that don't fit, or that are left
   alive, move on to the next level. Levels with no incident left keep their original
   monsters. Boss monsters whose deaths open the exit (E1M8 Barons and the like) are
   never replaced.
4. Replaced monsters carry bit `0x4000` in `spawnpoint.options`, which savegames keep,
   so a loaded game finds its incident monsters again. Each frame, a tagged monster whose
   health drops to 0 is reported once through `Module.snIncidentKilled`, and the director
   calls `POST /api/x_475313_svcdoom/incidents/{sys_id}/terminate`. The endpoint requires
   the `itil` role, sets the incident to Resolved with close code "Solution provided",
   and only adds a work note when `x_475313_svcdoom.dry_run` is true.
5. HUD messages ("N INCIDENTS HERE", "INC… TERMINATED") go through a queue in
   `incidents_servicenow.c`. The engine has a single message slot, so kills in the same
   frame would otherwise overwrite them. Each one is shown for at least 1.5 seconds. They are
   written straight into the HUD widget (`HU_ShowProtectedMessage`, added to `hu_stuff.c`)
   instead of `players[].message`, which an item pickup in the next tic would overwrite
   before the HUD shows it; once shown, engine messages can't replace them.
