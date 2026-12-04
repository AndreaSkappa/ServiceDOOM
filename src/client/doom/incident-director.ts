// Decides which incident each monster of a level becomes, and resolves the
// incident when its monster dies. The engine side lives in
// components/doom/platform/incidents_servicenow.c.
//
// Rules:
// - Every level start (new level, restart after death, loaded game) places the
//   incidents that are still open. Incidents left alive on a previous level
//   follow the player to the next one.
// - Most critical incidents go to the monsters farthest from the player.
//   Priority picks the monster: P1 Baron, P2 Cacodemon, P3 Imp, P4 Demon,
//   P5 Zombieman (smaller ones when the bigger one doesn't fit).
// - Monsters without an incident are removed. If no incident is left, the
//   level keeps its original monsters.
// - Boss monsters that open the exit are never touched (handled in C).
import { Incident, IncidentList, TerminateError, terminateIncident } from '../services/incidents'

export type IncidentStatus = 'open' | 'pending' | 'resolved' | 'dry_run' | 'failed'

export interface IncidentEntry extends Incident {
    handle: number
    status: IncidentStatus
    error?: string
    map?: string
}

export interface IncidentSnapshot {
    entries: IncidentEntry[]
    canResolve: boolean
    dryRun: boolean
    // Incidents placed on the current level, still alive.
    onLevel: number
    map: string
}

// The subset of the Emscripten module the director drives.
export interface IncidentEngine {
    _sn_slot_x(i: number): number
    _sn_slot_y(i: number): number
    _sn_slot_type(i: number): number
    _sn_slot_angle(i: number): number
    _sn_slot_usable(i: number): number
    _sn_slot_tagged(i: number): number
    _sn_slot_distance(i: number): number
    _sn_assign(i: number, priority: number, handle: number): void
    _sn_tag(i: number, handle: number): void
    _sn_clear(i: number): void
    _sn_message(ptr: number): void
    _free(ptr: number): void
    stringToNewUTF8(s: string): number
}

interface Slot {
    index: number
    key: string
    tagged: boolean
    distance: number
}

const RETRY_DELAYS_MS = [2000, 5000, 15000]

export class IncidentDirector {
    private readonly entries: IncidentEntry[]
    private readonly canResolve: boolean
    private readonly dryRun: boolean
    // map name -> slot key -> incident handle, from the last time the map started
    private readonly plans = new Map<string, Map<string, number>>()
    private currentMap = ''
    private engine: IncidentEngine | null = null
    private listeners = new Set<() => void>()
    private snapshot: IncidentSnapshot

    constructor(list: IncidentList) {
        this.entries = list.incidents.map((inc, handle) => ({ ...inc, handle, status: 'open' }))
        this.canResolve = list.can_resolve
        this.dryRun = list.dry_run
        this.snapshot = this.buildSnapshot()
    }

    attach(engine: IncidentEngine) {
        this.engine = engine
    }

    subscribe(listener: () => void): () => void {
        this.listeners.add(listener)
        return () => this.listeners.delete(listener)
    }

    getSnapshot = (): IncidentSnapshot => this.snapshot

    // Module.snLevelStart: called synchronously from the engine.
    levelStart(episode: number, map: number, count: number) {
        const engine = this.engine
        if (!engine) return
        this.currentMap = `E${episode}M${map}`

        const slots = this.readSlots(engine, count)
        const previous = this.plans.get(this.currentMap) ?? new Map<string, number>()
        const assigned = new Map<number, number>() // slot index -> handle
        const used = new Set<number>()

        // Same incident in the same place as last time (restart, loaded game).
        for (const slot of slots) {
            const handle = previous.get(slot.key)
            if (handle !== undefined && this.isOpen(handle) && !used.has(handle)) {
                assigned.set(slot.index, handle)
                used.add(handle)
            }
        }

        // The rest: most critical incident to the farthest monster. The server
        // returns incidents ordered by priority, then opening date.
        const queue = this.entries.filter(e => e.status === 'open' && !used.has(e.handle))
        const free = slots.filter(s => !assigned.has(s.index)).sort((a, b) => b.distance - a.distance)
        for (let i = 0; i < free.length && i < queue.length; i++) {
            assigned.set(free[i].index, queue[i].handle)
        }

        const hasIncidents = assigned.size > 0
        const plan = new Map<string, number>()
        for (const slot of slots) {
            const handle = assigned.get(slot.index)
            if (handle === undefined) {
                // Keep the original monsters only on levels without incidents.
                // A stale incident monster from a loaded game always goes.
                if (hasIncidents || slot.tagged) engine._sn_clear(slot.index)
                continue
            }
            plan.set(slot.key, handle)
            if (slot.tagged && previous.get(slot.key) === handle) {
                engine._sn_tag(slot.index, handle)
            } else {
                engine._sn_assign(slot.index, this.entries[handle].priority, handle)
            }
        }
        this.plans.set(this.currentMap, plan)

        for (const e of this.entries) {
            if (e.status === 'open') e.map = undefined
        }
        for (const handle of plan.values()) this.entries[handle].map = this.currentMap

        if (hasIncidents) {
            const left = this.entries.filter(e => e.status === 'open').length - plan.size
            this.message(`${plan.size} INCIDENTS HERE` + (left > 0 ? `, ${left} MORE AHEAD` : ''))
        }
        this.emit()
    }

    // Module.snIncidentKilled: called from the engine when a monster dies.
    incidentKilled(handle: number) {
        const entry = this.entries[handle]
        if (!entry || entry.status !== 'open') return
        entry.status = 'pending'
        entry.map = this.currentMap
        this.message(`${entry.number} TERMINATED`)
        this.emit()

        if (!this.canResolve) {
            this.fail(entry, 'Resolving incidents requires the itil role')
            return
        }
        void this.resolve(entry, 0)
    }

    private async resolve(entry: IncidentEntry, attempt: number) {
        try {
            const state = await terminateIncident(entry.sys_id, entry.map ?? '')
            entry.status = state === 'dry_run' ? 'dry_run' : 'resolved'
            entry.error = undefined
            this.emit()
        } catch (e) {
            const message = e instanceof Error ? e.message : String(e)
            const permanent = e instanceof TerminateError && e.permanent
            if (!permanent && attempt < RETRY_DELAYS_MS.length) {
                setTimeout(() => void this.resolve(entry, attempt + 1), RETRY_DELAYS_MS[attempt])
                return
            }
            this.fail(entry, message)
        }
    }

    private fail(entry: IncidentEntry, error: string) {
        entry.status = 'failed'
        entry.error = error
        console.warn(`[doom] ${entry.number} not resolved: ${error}`)
        this.emit()
    }

    private isOpen(handle: number) {
        return this.entries[handle]?.status === 'open'
    }

    private readSlots(engine: IncidentEngine, count: number): Slot[] {
        const slots: Slot[] = []
        const seen = new Map<string, number>()
        for (let i = 0; i < count; i++) {
            if (!engine._sn_slot_usable(i)) continue
            const base = [engine._sn_slot_x(i), engine._sn_slot_y(i), engine._sn_slot_type(i), engine._sn_slot_angle(i)].join(',')
            const n = seen.get(base) ?? 0
            seen.set(base, n + 1)
            slots.push({
                index: i,
                key: n ? `${base}#${n}` : base,
                tagged: engine._sn_slot_tagged(i) !== 0,
                distance: engine._sn_slot_distance(i),
            })
        }
        return slots
    }

    private message(text: string) {
        const engine = this.engine
        if (!engine) return
        const ptr = engine.stringToNewUTF8(text.toUpperCase())
        engine._sn_message(ptr)
        engine._free(ptr)
    }

    private buildSnapshot(): IncidentSnapshot {
        return {
            entries: this.entries.map(e => ({ ...e })),
            canResolve: this.canResolve,
            dryRun: this.dryRun,
            onLevel: this.entries.filter(e => e.status === 'open' && e.map === this.currentMap).length,
            map: this.currentMap,
        }
    }

    private emit() {
        this.snapshot = this.buildSnapshot()
        for (const listener of this.listeners) listener()
    }
}
