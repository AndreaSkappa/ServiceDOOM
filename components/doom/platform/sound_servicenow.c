// ServiceDOOM sound and music modules for doomgeneric (browser / WebAssembly).
//
// The engine decides what to play; JavaScript (src/client/doom/doom-audio.ts)
// does the playing through Web Audio. Sound effects are DMX lumps (8-bit PCM),
// music lumps are MIDI or MUS. This file only hands the lump bytes over.
//
// Copyright (C) 2026 ServiceDOOM contributors. Licensed under GPL-2.0-or-later,
// like the engine it links against (see ../LICENSE).

#include <emscripten.h>
#include <stdint.h>
#include <stdio.h>

#include "doomtype.h"
#include "i_sound.h"
#include "m_misc.h"
#include "w_wad.h"
#include "z_zone.h"

static boolean sfx_prefix;

// Config variables that i_sound.c binds; upstream they belong to the SDL
// sound module. Resampling is left to Web Audio, so they are unused here.
int use_libsamplerate = 0;
float libsamplerate_scale = 0.65f;

static snddevice_t sound_devices[] = {
    SNDDEVICE_SB, SNDDEVICE_PAS, SNDDEVICE_GUS,
    SNDDEVICE_WAVEBLASTER, SNDDEVICE_SOUNDCANVAS, SNDDEVICE_AWE32,
};

static snddevice_t music_devices[] = {
    SNDDEVICE_PAS, SNDDEVICE_GUS, SNDDEVICE_WAVEBLASTER,
    SNDDEVICE_SOUNDCANVAS, SNDDEVICE_GENMIDI, SNDDEVICE_AWE32,
    SNDDEVICE_SB, SNDDEVICE_ADLIB,
};

// --- Sound effects --------------------------------------------------------

static boolean SN_InitSound(boolean use_sfx_prefix)
{
    sfx_prefix = use_sfx_prefix;
    return EM_ASM_INT({ return Module.snAudio ? 1 : 0; });
}

static void SN_ShutdownSound(void)
{
}

static int SN_GetSfxLumpNum(sfxinfo_t *sfx)
{
    char name[9];

    if (sfx->link != NULL)
    {
        sfx = sfx->link;
    }

    if (sfx_prefix)
    {
        M_snprintf(name, sizeof(name), "ds%s", sfx->name);
    }
    else
    {
        M_StringCopy(name, sfx->name, sizeof(name));
    }

    return W_CheckNumForName(name);
}

static void SN_UpdateSound(void)
{
}

static void SN_UpdateSoundParams(int channel, int vol, int sep)
{
    EM_ASM({ Module.snAudio.sfxParams($0, $1, $2); }, channel, vol, sep);
}

static int SN_StartSound(sfxinfo_t *sfx, int channel, int vol, int sep)
{
    int lump = sfx->lumpnum;

    if (lump < 0)
    {
        return -1;
    }

    // JS decodes each lump once and keeps the AudioBuffer, so it only needs
    // the bytes the first time it sees a lump.
    if (!EM_ASM_INT({ return Module.snAudio.hasSfx($0) ? 1 : 0; }, lump))
    {
        byte *data = W_CacheLumpNum(lump, PU_STATIC);
        EM_ASM({ Module.snAudio.loadSfx($0, $1, $2); },
               lump, data, W_LumpLength(lump));
        W_ReleaseLumpNum(lump);
    }

    EM_ASM({ Module.snAudio.sfxStart($0, $1, $2, $3); }, channel, lump, vol, sep);
    return channel;
}

static void SN_StopSound(int channel)
{
    EM_ASM({ Module.snAudio.sfxStop($0); }, channel);
}

static boolean SN_SoundIsPlaying(int channel)
{
    return EM_ASM_INT({ return Module.snAudio.sfxPlaying($0) ? 1 : 0; }, channel);
}

static void SN_CacheSounds(sfxinfo_t *sounds, int num_sounds)
{
    (void)sounds;
    (void)num_sounds;
}

sound_module_t DG_sound_module = {
    sound_devices,
    arrlen(sound_devices),
    SN_InitSound,
    SN_ShutdownSound,
    SN_GetSfxLumpNum,
    SN_UpdateSound,
    SN_UpdateSoundParams,
    SN_StartSound,
    SN_StopSound,
    SN_SoundIsPlaying,
    SN_CacheSounds,
};

// --- Music ----------------------------------------------------------------

static boolean SN_InitMusic(void)
{
    return EM_ASM_INT({ return Module.snAudio ? 1 : 0; });
}

static void SN_ShutdownMusic(void)
{
    EM_ASM({ if (Module.snAudio) Module.snAudio.musicStop(); });
}

static void SN_SetMusicVolume(int volume)
{
    EM_ASM({ if (Module.snAudio) Module.snAudio.musicVolume($0); }, volume);
}

static void SN_PauseMusic(void)
{
    EM_ASM({ if (Module.snAudio) Module.snAudio.musicPause(); });
}

static void SN_ResumeMusic(void)
{
    EM_ASM({ if (Module.snAudio) Module.snAudio.musicResume(); });
}

// Handles are small positive integers owned by JS (0 = not playable).
static void *SN_RegisterSong(void *data, int len)
{
    int handle = EM_ASM_INT({ return Module.snAudio ? Module.snAudio.musicRegister($0, $1) : 0; }, data, len);
    return (void *)(intptr_t)handle;
}

static void SN_UnRegisterSong(void *handle)
{
    EM_ASM({ if (Module.snAudio) Module.snAudio.musicUnregister($0); }, (int)(intptr_t)handle);
}

static void SN_PlaySong(void *handle, boolean looping)
{
    EM_ASM({ if (Module.snAudio) Module.snAudio.musicPlay($0, $1); }, (int)(intptr_t)handle, looping);
}

static void SN_StopSong(void)
{
    EM_ASM({ if (Module.snAudio) Module.snAudio.musicStop(); });
}

static boolean SN_MusicIsPlaying(void)
{
    return EM_ASM_INT({ return Module.snAudio && Module.snAudio.musicPlaying() ? 1 : 0; });
}

music_module_t DG_music_module = {
    music_devices,
    arrlen(music_devices),
    SN_InitMusic,
    SN_ShutdownMusic,
    SN_SetMusicVolume,
    SN_PauseMusic,
    SN_ResumeMusic,
    SN_RegisterSong,
    SN_UnRegisterSong,
    SN_PlaySong,
    SN_StopSong,
    SN_MusicIsPlaying,
    NULL,
};
