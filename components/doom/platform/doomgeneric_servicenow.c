// ServiceDOOM platform layer for doomgeneric (browser / WebAssembly).
//
// The engine renders into DG_ScreenBuffer (32-bit XRGB). JavaScript owns the
// <canvas>, the keyboard and the WAD file; this file only bridges the two.
//
// Copyright (C) 2026 ServiceDOOM contributors. Licensed under GPL-2.0-or-later,
// like the engine it links against (see ../LICENSE).

#include <emscripten.h>
#include <stdint.h>

#include "doomgeneric.h"
#include "incidents_servicenow.h"

#define KEYQUEUE_SIZE 64

static uint16_t key_queue[KEYQUEUE_SIZE];
static unsigned int key_write = 0;
static unsigned int key_read = 0;

// Called from JS with an already translated DOOM key code (see doomkeys.h).
EMSCRIPTEN_KEEPALIVE
void sn_push_key(int pressed, int doom_key)
{
    key_queue[key_write] = (uint16_t)((pressed ? 0x100 : 0) | (doom_key & 0xff));
    key_write = (key_write + 1) % KEYQUEUE_SIZE;
}

EMSCRIPTEN_KEEPALIVE
uint32_t *sn_screen_buffer(void)
{
    return DG_ScreenBuffer;
}

EMSCRIPTEN_KEEPALIVE
int sn_screen_width(void)
{
    return DOOMGENERIC_RESX;
}

EMSCRIPTEN_KEEPALIVE
int sn_screen_height(void)
{
    return DOOMGENERIC_RESY;
}

void DG_Init(void)
{
}

void DG_DrawFrame(void)
{
    SN_IncidentsFrame();
    EM_ASM({ if (Module.snDrawFrame) Module.snDrawFrame(); });
}

void DG_SleepMs(uint32_t ms)
{
    // The browser main loop paces frames; never block the UI thread.
    (void)ms;
}

uint32_t DG_GetTicksMs(void)
{
    return (uint32_t)emscripten_get_now();
}

int DG_GetKey(int *pressed, unsigned char *doom_key)
{
    if (key_read == key_write)
    {
        return 0;
    }

    uint16_t data = key_queue[key_read];
    key_read = (key_read + 1) % KEYQUEUE_SIZE;

    *pressed = data >> 8;
    *doom_key = data & 0xff;
    return 1;
}

void DG_SetWindowTitle(const char *title)
{
    EM_ASM({ if (Module.snSetTitle) Module.snSetTitle(UTF8ToString($0)); }, title);
}

// JS calls this after writing the IWAD into the virtual filesystem.
EMSCRIPTEN_KEEPALIVE
void sn_start(const char *iwad_path)
{
    static char *argv[4];
    argv[0] = "servicedoom";
    argv[1] = "-iwad";
    argv[2] = (char *)iwad_path;
    argv[3] = 0;

    doomgeneric_Create(3, argv);
    emscripten_set_main_loop(doomgeneric_Tick, 0, 0);
}

int main(void)
{
    // Wait for sn_start(); the WAD is not available yet.
    return 0;
}
