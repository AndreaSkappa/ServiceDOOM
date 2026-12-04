import { Acl, CrossScopePrivilege, Property, RestApi } from '@servicenow/sdk/core'
import { listIncidents, terminateIncident } from '../../server/incident-api'
import { playerRole } from '../workspace/roles.now'

// Open incidents become enemies in the game; killing one resolves it.
// Base path: /api/x_475313_svcdoom/incidents

export const incidentQuery = Property({
    $id: Now.ID['incident-query-property'],
    name: 'x_475313_svcdoom.incident_query',
    type: 'string',
    value: 'active=true^state!=6',
    description: 'Encoded query on incident selecting the incidents that become enemies',
    roles: { read: [playerRole], write: ['admin'] },
})

export const maxIncidents = Property({
    $id: Now.ID['max-incidents-property'],
    name: 'x_475313_svcdoom.max_incidents',
    type: 'integer',
    value: 200,
    description: 'Maximum number of incidents loaded into one game',
    roles: { read: [playerRole], write: ['admin'] },
})

export const dryRun = Property({
    $id: Now.ID['dry-run-property'],
    name: 'x_475313_svcdoom.dry_run',
    type: 'boolean',
    // Safe default: set to false on the instance to really resolve incidents.
    value: true,
    description: 'If true, killing an enemy only adds a work note instead of resolving the incident',
    roles: { read: [playerRole], write: ['admin'] },
})

CrossScopePrivilege({
    $id: Now.ID['incident-read-privilege'],
    targetScope: 'global',
    targetName: 'incident',
    targetType: 'sys_db_object',
    operation: 'read',
    status: 'allowed',
})

CrossScopePrivilege({
    $id: Now.ID['incident-write-privilege'],
    targetScope: 'global',
    targetName: 'incident',
    targetType: 'sys_db_object',
    operation: 'write',
    status: 'allowed',
})

const listAcl = Acl({
    $id: Now.ID['incident-api-list-acl'],
    type: 'rest_endpoint',
    name: 'ServiceDOOM incidents list',
    operation: 'execute',
    roles: [playerRole],
    description: 'ServiceDOOM players can load the incidents that become enemies',
})

const terminateAcl = Acl({
    $id: Now.ID['incident-api-terminate-acl'],
    type: 'rest_endpoint',
    name: 'ServiceDOOM incidents terminate',
    operation: 'execute',
    roles: ['itil'],
    description: 'Only itil users can resolve incidents by killing their enemy',
})

RestApi({
    $id: Now.ID['incident-api'],
    name: 'ServiceDOOM incidents',
    serviceId: 'incidents',
    shortDescription: 'Open incidents as DOOM enemies',
    consumes: 'application/json',
    produces: 'application/json',
    routes: [
        {
            $id: Now.ID['incident-api-list'],
            name: 'List open incidents',
            method: 'GET',
            path: '/open',
            script: listIncidents,
            enforceAcl: [listAcl],
        },
        {
            $id: Now.ID['incident-api-terminate'],
            name: 'Terminate incident',
            method: 'POST',
            path: '/{sys_id}/terminate',
            script: terminateIncident,
            enforceAcl: [terminateAcl],
        },
    ],
})
