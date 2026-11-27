import { Acl, Workspace } from '@servicenow/sdk/core'
import { playerRole } from './roles.now'

// Reachable at /x/475313/servicedoom (scoped workspaces live under
// /x/<vendor>/<path>, not /now/<path>). Lands on the game page (play-page.now.ts);
// the home dashboard stays at /x/475313/servicedoom/home.
export const serviceDoomWorkspace = Workspace({
    $id: Now.ID['servicedoom-workspace'],
    title: 'ServiceDOOM',
    path: 'servicedoom',
    landingPath: 'play',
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
