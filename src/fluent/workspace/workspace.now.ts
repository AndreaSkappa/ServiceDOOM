import { Acl, Workspace } from '@servicenow/sdk/core'
import { playerRole } from './roles.now'

// Reachable at /now/servicedoom/home
export const serviceDoomWorkspace = Workspace({
    $id: Now.ID['servicedoom-workspace'],
    title: 'ServiceDOOM',
    path: 'servicedoom',
    landingPath: 'home',
    active: true,
    tables: [],
})

// Secures every route of the workspace; name must be `${path}.*`.
Acl({
    $id: Now.ID['servicedoom-workspace-route-acl'],
    localOrExisting: 'Existing',
    type: 'ux_route',
    operation: 'read',
    roles: [playerRole],
    name: 'servicedoom.*',
})
