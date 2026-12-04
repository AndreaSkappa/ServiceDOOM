// Handlers for the ServiceDOOM incident REST API (src/fluent/incidents/incident-api.now.ts).
// GET  /api/x_475313_svcdoom/incidents/open              -> open incidents that become enemies
// POST /api/x_475313_svcdoom/incidents/{sys_id}/terminate -> resolve the incident whose enemy died
import { gs, GlideRecord } from '@servicenow/glide'
import { RESTAPIRequest, RESTAPIResponse } from '@servicenow/glide/sn_ws_int'

const PREFIX = 'x_475313_svcdoom.'
const DEFAULT_QUERY = 'active=true^state!=6'
const RESOLVED = '6'
const CLOSE_CODE = 'Solution provided'

function setError(response: RESTAPIResponse, status: number, message: string) {
    response.setStatus(status)
    response.setBody({ error: message } as any)
}

export function listIncidents(request: RESTAPIRequest, response: RESTAPIResponse) {
    const query = gs.getProperty(PREFIX + 'incident_query', DEFAULT_QUERY)
    const max = parseInt(gs.getProperty(PREFIX + 'max_incidents', '200'), 10) || 200

    const gr = new GlideRecord('incident')
    gr.addEncodedQuery(query)
    gr.orderBy('priority')
    gr.orderBy('opened_at')
    gr.setLimit(max)
    gr.query()

    const result: { sys_id: string; number: string; priority: number; short_description: string }[] = []
    while (gr.next()) {
        // Only incidents the user may see; ACLs aren't applied by GlideRecord in a module.
        if (!gr.canRead()) continue
        result.push({
            sys_id: gr.getUniqueValue(),
            number: gr.getValue('number'),
            priority: parseInt(gr.getValue('priority'), 10) || 5,
            short_description: gr.getValue('short_description') || '',
        })
    }
    response.setBody({
        incidents: result,
        can_resolve: gs.hasRole('itil'),
        dry_run: gs.getProperty(PREFIX + 'dry_run', 'false') === 'true',
    } as any)
}

export function terminateIncident(request: RESTAPIRequest, response: RESTAPIResponse) {
    if (!gs.hasRole('itil')) {
        setError(response, 403, 'Resolving incidents requires the itil role')
        return
    }

    const sysId = String(request.pathParams.sys_id || '')
    let map = ''
    try {
        // Reading data throws when the request has no JSON body.
        const body = request.body.data || {}
        map = String(body.map || '').replace(/[^A-Za-z0-9]/g, '').substring(0, 8)
    } catch (e) {
        map = ''
    }

    const gr = new GlideRecord('incident')
    if (!sysId || !gr.get(sysId)) {
        setError(response, 404, 'Incident not found')
        return
    }
    if (!gr.canWrite()) {
        setError(response, 403, 'Not allowed to update ' + gr.getValue('number'))
        return
    }

    const number = gr.getValue('number')
    if (gr.getValue('state') === RESOLVED || gr.getValue('active') === '0') {
        response.setBody({ number, state: 'already_resolved' } as any)
        return
    }

    const where = map ? ' on ' + map : ''
    const note = 'Terminated in ServiceDOOM' + where + ' by ' + gs.getUserName() + '.'
    const dryRun = gs.getProperty(PREFIX + 'dry_run', 'false') === 'true'

    if (dryRun) {
        gr.setValue('work_notes', note + ' (dry run: incident not resolved)')
    } else {
        gr.setValue('state', RESOLVED)
        gr.setValue('close_code', CLOSE_CODE)
        gr.setValue('close_notes', note)
    }
    if (!gr.update()) {
        setError(response, 500, 'Update failed: ' + gr.getLastErrorMessage())
        return
    }
    response.setBody({ number, state: dryRun ? 'dry_run' : 'resolved' } as any)
}
