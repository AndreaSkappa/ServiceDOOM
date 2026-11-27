import { ApplicationMenu, Record, UiPage } from '@servicenow/sdk/core'
import page from '../../client/index.html'
import { playerRole } from '../workspace/roles.now'

// Reachable at /x_475313_svcdoom_play.do
export const playPage = UiPage({
    $id: Now.ID['servicedoom-play-page'],
    endpoint: 'x_475313_svcdoom_play.do',
    description: 'Runs the DOOM engine (GPL-2.0, compiled to WebAssembly) with the Freedoom IWAD',
    html: page,
    direct: true,
})

export const serviceDoomMenu = ApplicationMenu({
    $id: Now.ID['servicedoom-menu'],
    title: 'ServiceDOOM',
    hint: 'Play ServiceDOOM',
    roles: [playerRole],
    active: true,
})

Record({
    $id: Now.ID['servicedoom-menu-play'],
    table: 'sys_app_module',
    data: {
        title: 'Play',
        application: serviceDoomMenu,
        link_type: 'DIRECT',
        query: 'x_475313_svcdoom_play.do',
        roles: ['x_475313_svcdoom.player'],
        active: true,
        order: 100,
    },
})

Record({
    $id: Now.ID['servicedoom-menu-workspace'],
    table: 'sys_app_module',
    data: {
        title: 'ServiceDOOM Workspace',
        application: serviceDoomMenu,
        link_type: 'DIRECT',
        query: 'x/475313/servicedoom/play',
        roles: ['x_475313_svcdoom.player'],
        active: true,
        order: 50,
    },
})
