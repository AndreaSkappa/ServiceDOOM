import { IntegerColumn, StringColumn, Table } from '@servicenow/sdk/core'
import { playerRole } from '../workspace/roles.now'

// Holds the game IWAD as ordered, gzip-compressed, base64-encoded chunks.
// A UI page build cannot ship binary assets, so the WAD travels as app data
// and the client reassembles it via the Table API.
export const x_475313_svcdoom_wad_chunk = Table({
    name: 'x_475313_svcdoom_wad_chunk',
    label: 'WAD Chunk',
    schema: {
        wad: StringColumn({ label: 'WAD', maxLength: 40, mandatory: true }),
        seq: IntegerColumn({ label: 'Sequence', mandatory: true }),
        data: StringColumn({ label: 'Data', maxLength: 1100000 }),
    },
    index: [{ element: ['wad', 'seq'], unique: true }],
    readRoles: [playerRole],
    createRoles: ['admin'],
    writeRoles: ['admin'],
    deleteRoles: ['admin'],
})
