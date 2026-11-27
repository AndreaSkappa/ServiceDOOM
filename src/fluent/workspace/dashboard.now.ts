import { Dashboard } from '@servicenow/sdk/core'
import { playerRole } from './roles.now'
import { serviceDoomWorkspace } from './workspace.now'

// OOB "iFrame" Next Experience primitive (sys_ux_macroponent, scope sn_iframe).
// Queried from the instance; it is a platform record, not part of this app.
const IFRAME_COMPONENT = '2eda8d95aae6d05a26d94fbf692ac6f9'

// Landing page of the workspace: the game UI page embedded full width.
export const serviceDoomDashboard = Dashboard({
    $id: Now.ID['servicedoom-dashboard'],
    name: 'ServiceDOOM',
    tabs: [
        {
            $id: Now.ID['servicedoom-dashboard-play-tab'],
            name: 'Play',
            widgets: [
                {
                    $id: Now.ID['servicedoom-dashboard-game-widget'],
                    name: 'ServiceDOOM',
                    component: IFRAME_COMPONENT,
                    componentProps: {
                        title: 'ServiceDOOM',
                        src: '/x_475313_svcdoom_play.do',
                        width: '100%',
                        height: '100%',
                        // Same-origin app page: it needs scripts, its session and the Table API.
                        disableSandbox: true,
                        allow: { fullscreen: true, autoplay: true },
                    },
                    width: 48,
                    height: 36,
                    position: { x: 0, y: 0 },
                },
            ],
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
