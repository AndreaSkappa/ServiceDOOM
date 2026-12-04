// Client for the ServiceDOOM incident REST API (src/fluent/incidents/incident-api.now.ts).

const BASE = '/api/x_475313_svcdoom/incidents'

export interface Incident {
    sys_id: string
    number: string
    priority: number
    short_description: string
}

export interface IncidentList {
    incidents: Incident[]
    // The user has itil, so killing an enemy can resolve its incident.
    can_resolve: boolean
    // The instance only adds a work note instead of resolving (x_475313_svcdoom.dry_run).
    dry_run: boolean
}

export type TerminateState = 'resolved' | 'already_resolved' | 'dry_run'

function headers(): HeadersInit {
    return {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-UserToken': window.g_ck ?? '',
    }
}

async function errorMessage(res: Response): Promise<string> {
    try {
        const body = await res.json()
        const msg = body?.result?.error ?? body?.error?.message ?? body?.error
        if (typeof msg === 'string' && msg) return msg
    } catch {
        // not JSON
    }
    return `HTTP ${res.status}`
}

export async function fetchIncidents(): Promise<IncidentList> {
    const res = await fetch(`${BASE}/open`, { headers: headers() })
    if (!res.ok) throw new Error(`Loading incidents failed: ${await errorMessage(res)}`)
    return (await res.json()).result
}

export class TerminateError extends Error {
    constructor(
        message: string,
        // 4xx: retrying won't help
        readonly permanent: boolean
    ) {
        super(message)
    }
}

export async function terminateIncident(sysId: string, map: string): Promise<TerminateState> {
    const res = await fetch(`${BASE}/${encodeURIComponent(sysId)}/terminate`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ map }),
    })
    if (!res.ok) throw new TerminateError(await errorMessage(res), res.status >= 400 && res.status < 500)
    return (await res.json()).result.state
}
