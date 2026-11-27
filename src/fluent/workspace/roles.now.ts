import { Role } from '@servicenow/sdk/core'

// Grants access to the ServiceDOOM workspace. canvas_user is required by the
// Next Experience shell to render workspace pages.
export const playerRole = Role({
    name: 'x_475313_svcdoom.player',
    description: 'Can open the ServiceDOOM workspace and use the game canvas',
    containsRoles: ['canvas_user'],
})
