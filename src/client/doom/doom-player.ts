// Boots the DOOM engine (doom-engine.js, compiled from components/doom) on a
// <canvas>: loads the IWAD bytes, blits frames, translates keyboard input and
// plays sound and music through DoomAudio (doom-audio.ts).
// @ts-ignore - generated Emscripten module without type declarations
import createDoomEngine from './doom-engine.js'
import { DoomAudio } from './doom-audio'
import { IncidentDirector } from './incident-director'

const KEY = {
    RIGHT: 0xae,
    LEFT: 0xac,
    UP: 0xad,
    DOWN: 0xaf,
    STRAFE_L: 0xa0,
    STRAFE_R: 0xa1,
    USE: 0xa2,
    FIRE: 0xa3,
    ESCAPE: 27,
    ENTER: 13,
    TAB: 9,
    BACKSPACE: 0x7f,
    PAUSE: 0xff,
    RSHIFT: 0x80 + 0x36,
    RCTRL: 0x80 + 0x1d,
    RALT: 0x80 + 0x38,
} as const

const CODE_MAP: Record<string, number> = {
    ArrowRight: KEY.RIGHT,
    ArrowLeft: KEY.LEFT,
    ArrowUp: KEY.UP,
    ArrowDown: KEY.DOWN,
    KeyW: KEY.UP,
    KeyS: KEY.DOWN,
    KeyA: KEY.STRAFE_L,
    KeyD: KEY.STRAFE_R,
    Space: KEY.USE,
    KeyE: KEY.USE,
    ControlLeft: KEY.FIRE,
    ControlRight: KEY.FIRE,
    Escape: KEY.ESCAPE,
    Enter: KEY.ENTER,
    NumpadEnter: KEY.ENTER,
    Tab: KEY.TAB,
    Backspace: KEY.BACKSPACE,
    Pause: KEY.PAUSE,
    ShiftLeft: KEY.RSHIFT,
    ShiftRight: KEY.RSHIFT,
    AltLeft: KEY.RALT,
    AltRight: KEY.RALT,
}

function toDoomKey(e: KeyboardEvent): number | null {
    if (e.code in CODE_MAP) return CODE_MAP[e.code]
    if (/^F([1-9]|1[0-2])$/.test(e.key)) {
        const n = Number(e.key.slice(1))
        return 0x80 + (n <= 10 ? 0x3a + n : 0x56 + (n - 10))
    }
    if (e.key.length === 1) {
        const c = e.key.toLowerCase().charCodeAt(0)
        if (c >= 32 && c < 127) return c
    }
    return null
}

export interface DoomOptions {
    canvas: HTMLCanvasElement
    wad: Uint8Array
    // Create it inside the click handler that starts the game: browsers only
    // allow audio to start from a user gesture.
    audio?: DoomAudio
    onTitle?: (title: string) => void
    // Turns the level's monsters into open incidents (optional).
    incidents?: IncidentDirector
}

export async function startDoom({ canvas, wad, audio, onTitle, incidents }: DoomOptions): Promise<() => void> {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context not available')

    let image: ImageData | null = null
    let pixels: Uint32Array | null = null
    let bufferPtr = 0

    const engine = await createDoomEngine({
        print: (t: string) => console.log('[doom]', t),
        printErr: (t: string) => console.warn('[doom]', t),
        snSetTitle: (t: string) => onTitle?.(t),
        snAudio: audio,
        snLevelStart: (episode: number, map: number, count: number) => incidents?.levelStart(episode, map, count),
        snIncidentKilled: (handle: number) => incidents?.incidentKilled(handle),
        snDrawFrame: () => {
            if (!image || !pixels) return
            const src = new Uint32Array(engine.HEAPU32.buffer, bufferPtr, pixels.length)
            // Engine pixels are 0x00RRGGBB; canvas wants RGBA bytes (little endian ABGR).
            for (let i = 0; i < src.length; i++) {
                const p = src[i]
                pixels[i] = 0xff000000 | ((p & 0xff) << 16) | (p & 0xff00) | ((p >> 16) & 0xff)
            }
            ctx.putImageData(image, 0, 0)
        },
    })

    const width = engine._sn_screen_width()
    const height = engine._sn_screen_height()
    canvas.width = width
    canvas.height = height
    image = ctx.createImageData(width, height)
    pixels = new Uint32Array(image.data.buffer)

    if (audio) audio.memory = () => engine.HEAPU8
    incidents?.attach(engine)

    engine.FS.writeFile('/doom.wad', wad)
    const path = engine.stringToNewUTF8('/doom.wad')
    engine._sn_start(path)
    bufferPtr = engine._sn_screen_buffer()

    const onKey = (pressed: boolean) => (e: KeyboardEvent) => {
        audio?.unlock()
        const key = toDoomKey(e)
        if (key === null) return
        e.preventDefault()
        engine._sn_push_key(pressed ? 1 : 0, key)
    }
    const down = onKey(true)
    const up = onKey(false)
    canvas.tabIndex = 0
    canvas.addEventListener('keydown', down)
    canvas.addEventListener('keyup', up)
    const unlock = () => audio?.unlock()
    canvas.addEventListener('pointerdown', unlock)
    canvas.focus()

    return () => {
        canvas.removeEventListener('keydown', down)
        canvas.removeEventListener('keyup', up)
        canvas.removeEventListener('pointerdown', unlock)
        audio?.close()
    }
}
