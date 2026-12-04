#!/usr/bin/env bash
# Compiles the DOOM engine (engine/, vendored from doomgeneric) to a single
# ES module with the WebAssembly binary inlined, for the ServiceDOOM UI page.
#
# Requires Emscripten (emcc on PATH, e.g. `source <emsdk>/emsdk_env.sh`).
# Output: ../../src/client/doom/doom-engine.js
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../../src/client/doom"
mkdir -p "$OUT"

SOURCES=$(ls "$HERE"/engine/*.c | grep -v -E '/(i_sound|i_cdmus)\.c$' || true)
SOURCES="$SOURCES $HERE/engine/i_sound.c $HERE/engine/i_cdmus.c $HERE/platform/doomgeneric_servicenow.c $HERE/platform/sound_servicenow.c $HERE/platform/incidents_servicenow.c"

emcc $SOURCES \
    -I"$HERE/engine" \
    -I"$HERE/platform/include" \
    -I"$HERE/platform" \
    -O2 \
    -Wno-everything \
    -DNORMALUNIX -DLINUX -DFEATURE_SOUND \
    -sMODULARIZE=1 \
    -sEXPORT_ES6=1 \
    -sEXPORT_NAME=createDoomEngine \
    -sENVIRONMENT=web \
    -sSINGLE_FILE=1 \
    -sFORCE_FILESYSTEM=1 \
    -sALLOW_MEMORY_GROWTH=1 \
    -sINITIAL_MEMORY=64MB \
    -sEXIT_RUNTIME=0 \
    -sEXPORTED_FUNCTIONS='["_main","_sn_start","_sn_push_key","_sn_screen_buffer","_sn_screen_width","_sn_screen_height","_sn_slot_x","_sn_slot_y","_sn_slot_type","_sn_slot_angle","_sn_slot_usable","_sn_slot_tagged","_sn_slot_distance","_sn_assign","_sn_tag","_sn_clear","_sn_message","_malloc","_free"]' \
    -sEXPORTED_RUNTIME_METHODS='["FS","HEAPU8","HEAPU32","stringToNewUTF8","UTF8ToString"]' \
    -o "$OUT/doom-engine.js"

echo "Built $OUT/doom-engine.js ($(du -h "$OUT/doom-engine.js" | cut -f1))"
