// ServiceDOOM incident enemies: turns the monsters of a level into ServiceNow
// incidents and reports their deaths to JavaScript.
//
// The engine (../engine) stays unmodified: everything here runs from
// DG_DrawFrame, between game tics, using the engine's own spawn/remove APIs.
//
// Flow, once per level start (new level, restart after death, loaded game):
//   1. collect the "slots": live monsters that count as kills
//   2. Module.snLevelStart(episode, map, count) lets JS inspect the slots
//      (sn_slot_*) and decide, synchronously, for each one:
//        sn_assign(slot, priority, handle)  replace it with an incident monster
//        sn_tag(slot, handle)               it already is one (loaded game)
//        sn_clear(slot)                     remove it
//      Slots JS does not touch keep their original monster.
//   3. every frame, tagged monsters whose health dropped to 0 are reported
//      once with Module.snIncidentKilled(handle).
//
// Copyright (C) 2026 ServiceDOOM contributors. Licensed under GPL-2.0-or-later,
// like the engine it links against (see ../LICENSE).

#include <emscripten.h>
#include <string.h>

#include "doomdef.h"
#include "doomstat.h"
#include "d_loop.h"
#include "d_player.h"
#include "info.h"
#include "p_local.h"
#include "p_mobj.h"

#include "incidents_servicenow.h"

// Free bit of mapthing_t.options, kept in savegames with mobj_t.spawnpoint.
// Marks monsters that were spawned for an incident.
#define SN_INCIDENT_FLAG 0x4000

#define SN_MAX_SLOTS 1024

typedef struct
{
    mobj_t *mo;
    int handle;   // JS incident handle, -1 if none
    int reported; // death already reported
    int boss;     // needed by the level's boss-death special: never touched
} sn_slot_t;

static sn_slot_t slots[SN_MAX_SLOTS];
static int slot_count = 0;
static int last_levelstarttic = -1;
static int in_level_start = 0;
static int level_changed = 0;

// HUD messages. The engine has a single message slot: a second message in the
// same tic, or an item pickup right after a kill, would overwrite ours before
// it is drawn. So messages are queued and shown one at a time, each for at
// least SN_MSG_MIN_TICS, and protected like the engine's "game saved" message.
#define SN_MSG_QUEUE 16
#define SN_MSG_LEN 64
#define SN_MSG_MIN_TICS (TICRATE * 3 / 2)

extern boolean message_dontfuckwithme; // hu_stuff.c

static char msg_queue[SN_MSG_QUEUE][SN_MSG_LEN];
static int msg_head = 0;  // next to show
static int msg_count = 0;
static int msg_shown_tic = -SN_MSG_MIN_TICS;
static char msg_display[SN_MSG_LEN];

// Fallback chains by incident priority (1 = critical). The first type that
// fits where the original monster stood is used.
static const mobjtype_t chain_p1[] = {MT_BRUISER, MT_HEAD, MT_SERGEANT, MT_TROOP, MT_POSSESSED, NUMMOBJTYPES};
static const mobjtype_t chain_p2[] = {MT_HEAD, MT_SERGEANT, MT_TROOP, MT_POSSESSED, NUMMOBJTYPES};
static const mobjtype_t chain_p3[] = {MT_TROOP, MT_POSSESSED, NUMMOBJTYPES};
static const mobjtype_t chain_p4[] = {MT_SERGEANT, MT_TROOP, MT_POSSESSED, NUMMOBJTYPES};
static const mobjtype_t chain_p5[] = {MT_POSSESSED, NUMMOBJTYPES};
static const mobjtype_t *chains[] = {chain_p1, chain_p2, chain_p3, chain_p4, chain_p5};

static int is_mobj(thinker_t *th)
{
    return th->function.acp1 == (actionf_p1)P_MobjThinker;
}

// Monsters whose deaths open the exit (A_BossDeath / A_KeenDie, tag 666).
// Replacing them would make the level impossible to finish.
static int is_boss(mobj_t *mo)
{
    if (gamemode == commercial)
    {
        if (mo->type == MT_KEEN)
            return 1;
        return gamemap == 7 && (mo->type == MT_FATSO || mo->type == MT_BABY);
    }
    if (gamemap != 6 && gamemap != 8)
        return 0;
    return mo->type == MT_BRUISER || mo->type == MT_CYBORG || mo->type == MT_SPIDER;
}

static int valid_slot(int i)
{
    return in_level_start && i >= 0 && i < slot_count && slots[i].mo && !slots[i].boss;
}

static void collect_slots(void)
{
    thinker_t *th;

    slot_count = 0;
    for (th = thinkercap.next; th != &thinkercap && slot_count < SN_MAX_SLOTS; th = th->next)
    {
        mobj_t *mo;
        if (!is_mobj(th))
            continue;
        mo = (mobj_t *)th;
        if (!(mo->flags & MF_COUNTKILL) || mo->health <= 0)
            continue;
        slots[slot_count].mo = mo;
        slots[slot_count].handle = -1;
        slots[slot_count].reported = 0;
        slots[slot_count].boss = is_boss(mo);
        slot_count++;
    }
}

// Recount kills after monsters were added or removed, so the intermission
// screen still shows 100% when every incident is terminated.
static void recount_kills(void)
{
    thinker_t *th;
    int total = 0;

    for (th = thinkercap.next; th != &thinkercap; th = th->next)
    {
        if (is_mobj(th) && (((mobj_t *)th)->flags & MF_COUNTKILL))
            total++;
    }
    totalkills = total;
}

static mobj_t *spawn_fitting(mobjtype_t type, fixed_t x, fixed_t y)
{
    fixed_t z = (mobjinfo[type].flags & MF_SPAWNCEILING) ? ONCEILINGZ : ONFLOORZ;
    mobj_t *mo = P_SpawnMobj(x, y, z, type);

    if (P_CheckPosition(mo, x, y) && tmceilingz - tmfloorz >= mo->height)
        return mo;
    P_RemoveMobj(mo);
    return NULL;
}

static void level_start(void)
{
    collect_slots();
    level_changed = 0;
    in_level_start = 1;
    EM_ASM({ if (Module.snLevelStart) Module.snLevelStart($0, $1, $2); },
           gameepisode, gamemap, slot_count);
    in_level_start = 0;
    if (level_changed)
        recount_kills();
}

static void check_kills(void)
{
    int i;

    for (i = 0; i < slot_count; i++)
    {
        sn_slot_t *s = &slots[i];
        if (s->handle < 0 || s->reported || !s->mo)
            continue;
        if (!is_mobj(&s->mo->thinker))
        {
            // Removed by the engine without dying: stop tracking it.
            s->mo = NULL;
            continue;
        }
        if (s->mo->health <= 0)
        {
            s->reported = 1;
            EM_ASM({ if (Module.snIncidentKilled) Module.snIncidentKilled($0); }, s->handle);
        }
    }
}

// Nightmare (-respawn): a killed incident monster comes back as a new mobj.
// The incident is already terminated, so remove it again.
static void remove_respawned(void)
{
    thinker_t *th;

    for (th = thinkercap.next; th != &thinkercap; th = th->next)
    {
        mobj_t *mo;
        int i, tracked = 0;
        if (!is_mobj(th))
            continue;
        mo = (mobj_t *)th;
        if (!(mo->spawnpoint.options & SN_INCIDENT_FLAG) || mo->health <= 0)
            continue;
        for (i = 0; i < slot_count && !tracked; i++)
            tracked = slots[i].mo == mo;
        if (!tracked)
            P_RemoveMobj(mo);
    }
}

static void show_messages(void)
{
    if (msg_count == 0 || gametic - msg_shown_tic < SN_MSG_MIN_TICS)
        return;
    memcpy(msg_display, msg_queue[msg_head], SN_MSG_LEN);
    msg_head = (msg_head + 1) % SN_MSG_QUEUE;
    msg_count--;
    players[consoleplayer].message = msg_display;
    message_dontfuckwithme = true;
    msg_shown_tic = gametic;
}

void SN_IncidentsFrame(void)
{
    // gamestate starts as GS_LEVEL (0) before any level exists, so also
    // require a spawned player. Title-screen demos are real levels too: never
    // touch them, or a demo kill would resolve a real incident.
    if (gamestate != GS_LEVEL || demoplayback || !players[consoleplayer].mo)
        return;
    if (levelstarttic != last_levelstarttic)
    {
        last_levelstarttic = levelstarttic;
        // Messages about the previous level are stale now.
        msg_count = 0;
        msg_shown_tic = gametic - SN_MSG_MIN_TICS;
        level_start();
    }
    check_kills();
    if (respawnmonsters)
        remove_respawned();
    show_messages();
}

// ---- Called from JS inside Module.snLevelStart ----

EMSCRIPTEN_KEEPALIVE
int sn_slot_x(int i)
{
    return valid_slot(i) ? slots[i].mo->spawnpoint.x : 0;
}

EMSCRIPTEN_KEEPALIVE
int sn_slot_y(int i)
{
    return valid_slot(i) ? slots[i].mo->spawnpoint.y : 0;
}

// DoomEd number of the monster the map placed here (stable across reloads).
EMSCRIPTEN_KEEPALIVE
int sn_slot_type(int i)
{
    return valid_slot(i) ? slots[i].mo->spawnpoint.type : 0;
}

EMSCRIPTEN_KEEPALIVE
int sn_slot_angle(int i)
{
    return valid_slot(i) ? slots[i].mo->spawnpoint.angle : 0;
}

// 1 if the slot can hold an incident (not a boss).
EMSCRIPTEN_KEEPALIVE
int sn_slot_usable(int i)
{
    return valid_slot(i);
}

// 1 if the monster already is an incident monster (from a loaded game).
EMSCRIPTEN_KEEPALIVE
int sn_slot_tagged(int i)
{
    return valid_slot(i) && (slots[i].mo->spawnpoint.options & SN_INCIDENT_FLAG) != 0;
}

// Current distance of the monster from the player, in map units.
EMSCRIPTEN_KEEPALIVE
int sn_slot_distance(int i)
{
    mobj_t *pmo = players[consoleplayer].mo;
    if (!valid_slot(i) || !pmo)
        return 0;
    return P_AproxDistance(slots[i].mo->x - pmo->x, slots[i].mo->y - pmo->y) >> FRACBITS;
}

EMSCRIPTEN_KEEPALIVE
void sn_assign(int i, int priority, int handle)
{
    mobj_t *old, *mo = NULL;
    mapthing_t spawnpoint;
    fixed_t x, y;
    angle_t angle;
    int ambush;
    const mobjtype_t *chain;

    if (!valid_slot(i))
        return;
    if (priority < 1)
        priority = 1;
    if (priority > 5)
        priority = 5;

    old = slots[i].mo;
    spawnpoint = old->spawnpoint;
    x = old->x;
    y = old->y;
    angle = old->angle;
    ambush = old->flags & MF_AMBUSH;
    mobjtype_t original = old->type;

    // Remove first, so the old monster doesn't block the fit check.
    P_RemoveMobj(old);

    for (chain = chains[priority - 1]; !mo && *chain != NUMMOBJTYPES; chain++)
        mo = spawn_fitting(*chain, x, y);
    if (!mo)
        mo = P_SpawnMobj(x, y, (mobjinfo[original].flags & MF_SPAWNCEILING) ? ONCEILINGZ : ONFLOORZ, original);

    spawnpoint.options |= SN_INCIDENT_FLAG;
    mo->spawnpoint = spawnpoint;
    mo->angle = angle;
    if (ambush)
        mo->flags |= MF_AMBUSH;

    slots[i].mo = mo;
    slots[i].handle = handle;
    level_changed = 1;
}

EMSCRIPTEN_KEEPALIVE
void sn_tag(int i, int handle)
{
    if (!valid_slot(i))
        return;
    slots[i].handle = handle;
}

EMSCRIPTEN_KEEPALIVE
void sn_clear(int i)
{
    if (!valid_slot(i))
        return;
    P_RemoveMobj(slots[i].mo);
    slots[i].mo = NULL;
    slots[i].handle = -1;
    level_changed = 1;
}

// Queues a line for the HUD message area (copied; the caller frees its string).
// When the queue is full the oldest message is dropped.
EMSCRIPTEN_KEEPALIVE
void sn_message(const char *text)
{
    int tail;

    if (msg_count == SN_MSG_QUEUE)
    {
        msg_head = (msg_head + 1) % SN_MSG_QUEUE;
        msg_count--;
    }
    tail = (msg_head + msg_count) % SN_MSG_QUEUE;
    strncpy(msg_queue[tail], text, SN_MSG_LEN - 1);
    msg_queue[tail][SN_MSG_LEN - 1] = 0;
    msg_count++;
}
