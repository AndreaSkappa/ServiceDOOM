// Downloads the IWAD stored as x_475313_svcdoom_wad_chunk records
// (gzip + base64, see components/doom/pack-wad.sh) and reassembles it.

const TABLE = 'x_475313_svcdoom_wad_chunk'

declare global {
    interface Window {
        g_ck?: string
    }
}

async function tableGet(query: string, fields: string): Promise<{ [k: string]: string }[]> {
    const params = new URLSearchParams({
        sysparm_query: query,
        sysparm_fields: fields,
        sysparm_exclude_reference_link: 'true',
    })
    const res = await fetch(`/api/now/table/${TABLE}?${params}`, {
        headers: { Accept: 'application/json', 'X-UserToken': window.g_ck ?? '' },
    })
    if (!res.ok) throw new Error(`Table API ${res.status} reading ${TABLE}`)
    return (await res.json()).result
}

function base64ToBytes(b64: string): Uint8Array {
    const bin = atob(b64)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
}

export async function loadWad(name: string, onProgress: (done: number) => void): Promise<Uint8Array> {
    const index = await tableGet(`wad=${name}^ORDERBYseq`, 'sys_id,seq')
    if (index.length === 0) throw new Error(`No data found for WAD "${name}"`)

    let b64 = ''
    for (let i = 0; i < index.length; i++) {
        const [chunk] = await tableGet(`sys_id=${index[i].sys_id}`, 'data')
        b64 += chunk.data
        onProgress((i + 1) / index.length)
    }

    const gz = new Blob([base64ToBytes(b64)]).stream().pipeThrough(new DecompressionStream('gzip'))
    return new Uint8Array(await new Response(gz).arrayBuffer())
}
