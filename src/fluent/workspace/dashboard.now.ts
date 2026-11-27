import { Dashboard } from '@servicenow/sdk/core'
import { playerRole } from './roles.now'
import { serviceDoomWorkspace } from './workspace.now'

// Landing page of the workspace. The game canvas widget is added here once the
// custom Next Experience component is deployed and its sys_id is known.
export const serviceDoomDashboard = Dashboard({
    $id: Now.ID['servicedoom-dashboard'],
    name: 'ServiceDOOM',
    tabs: [
        {
            $id: Now.ID['servicedoom-dashboard-play-tab'],
            name: 'Play',
            widgets: [],
        },
    ],
    visibilities: [
        {
            $id: Now.ID['servicedoom-dashboard-visibility'],
            experience: serviceDoomWorkspace,
        },
    ],
    permissions: [
        {
            $id: Now.ID['servicedoom-dashboard-player-permission'],
            role: Now.ref('sys_user_role', { name: playerRole.name }),
            canRead: true,
        },
    ],
})
