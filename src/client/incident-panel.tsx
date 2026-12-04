import React, { useSyncExternalStore } from 'react'
import { IncidentDirector, IncidentEntry, IncidentStatus } from './doom/incident-director'

const STATUS_LABEL: Record<IncidentStatus, string> = {
    open: 'open',
    pending: 'resolving…',
    resolved: 'resolved',
    dry_run: 'work note added (dry run)',
    failed: 'not resolved',
}

const RECENT = 4

// Score line and the last terminated incidents, under the game canvas.
export function IncidentPanel({ director }: { director: IncidentDirector }) {
    const snap = useSyncExternalStore(director.subscribe.bind(director), director.getSnapshot)
    const total = snap.entries.length
    const open = snap.entries.filter(e => e.status === 'open').length
    const terminated = snap.entries
        .filter(e => e.status !== 'open')
        .slice(-RECENT)
        .reverse()

    return (
        <div className="doom-incidents" aria-live="polite">
            <div className="doom-incidents-score">
                <strong>{total - open}</strong> / {total} incidents terminated
                {snap.map && ` · ${snap.onLevel} on ${snap.map}`}
                {snap.dryRun && ' · dry run'}
                {!snap.canResolve && total > 0 && ' · no itil role: incidents stay open'}
            </div>
            {terminated.length > 0 && (
                <ul className="doom-incidents-list">
                    {terminated.map((e: IncidentEntry) => (
                        <li key={e.sys_id} className={`doom-incident is-${e.status}`} title={e.error}>
                            <span className="doom-incident-number">{e.number}</span>
                            <span className="doom-incident-desc">{e.short_description}</span>
                            <span className="doom-incident-status">{STATUS_LABEL[e.status]}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
