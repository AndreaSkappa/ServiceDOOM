// Empty stand-in for SDL_mixer.h. engine/i_sound.c includes it when
// FEATURE_SOUND is defined, but ServiceDOOM plays audio through Web Audio
// (see ../sound_servicenow.c) and uses nothing from SDL_mixer.
