// Web Audio back end for the DOOM engine's sound and music modules
// (components/doom/platform/sound_servicenow.c calls these methods through
// Module.snAudio).
//
// Sound effects are DMX lumps: 8-bit unsigned PCM played as AudioBuffers.
// Music lumps are MIDI (Freedoom) or MUS (id IWADs), played by a small
// built-in synthesizer: oscillators per General MIDI family and synthesized
// drums. It is not an OPL emulation, so it sounds different from DOS DOOM.

type Heap = () => Uint8Array

// --- Music parsing ---------------------------------------------------------

interface MidiEvent {
    time: number // seconds from song start
    type: number // MIDI status high nibble: 0x8 off, 0x9 on, 0xB cc, 0xC program, 0xE bend
    ch: number
    a: number
    b: number
}

interface Song {
    events: MidiEvent[]
    duration: number
}

function parseMidi(d: Uint8Array): Song {
    const view = new DataView(d.buffer, d.byteOffset, d.byteLength)
    const division = view.getUint16(12)
    const ntracks = view.getUint16(10)
    if (division & 0x8000) throw new Error('SMPTE MIDI timing not supported')

    type Raw = { tick: number; order: number; tempo?: number; ev?: Omit<MidiEvent, 'time'> }
    const raw: Raw[] = []
    let order = 0
    let pos = 8 + view.getUint32(4)

    for (let t = 0; t < ntracks && pos + 8 <= d.length; t++) {
        const len = view.getUint32(pos + 4)
        let p = pos + 8
        const end = Math.min(p + len, d.length)
        pos = p + len
        if (String.fromCharCode(d[p - 8], d[p - 7], d[p - 6], d[p - 5]) !== 'MTrk') continue

        let tick = 0
        let status = 0
        const vlq = () => {
            let v = 0
            let c
            do {
                c = d[p++]
                v = (v << 7) | (c & 0x7f)
            } while (c & 0x80 && p < end)
            return v
        }
        while (p < end) {
            tick += vlq()
            let s = d[p]
            if (s & 0x80) p++
            else s = status
            if (s === 0xff) {
                const meta = d[p++]
                const mlen = vlq()
                if (meta === 0x51 && mlen === 3) {
                    raw.push({ tick, order: order++, tempo: (d[p] << 16) | (d[p + 1] << 8) | d[p + 2] })
                }
                p += mlen
                if (meta === 0x2f) break
                continue
            }
            if (s === 0xf0 || s === 0xf7) {
                p += vlq()
                continue
            }
            status = s
            const type = s >> 4
            const ch = s & 0x0f
            const a = d[p++]
            const b = type === 0xc || type === 0xd ? 0 : d[p++]
            if (type === 0x8 || type === 0x9 || type === 0xb || type === 0xc || type === 0xe) {
                raw.push({ tick, order: order++, ev: { type, ch, a, b } })
            }
        }
    }

    raw.sort((x, y) => x.tick - y.tick || x.order - y.order)
    const events: MidiEvent[] = []
    let usPerQuarter = 500000
    let lastTick = 0
    let time = 0
    for (const r of raw) {
        time += ((r.tick - lastTick) * usPerQuarter) / division / 1e6
        lastTick = r.tick
        if (r.tempo) usPerQuarter = r.tempo
        else if (r.ev) events.push({ time, ...r.ev })
    }
    return { events, duration: time }
}

// MUS: id's compact MIDI variant, 140 ticks per second.
function parseMus(d: Uint8Array): Song {
    const view = new DataView(d.buffer, d.byteOffset, d.byteLength)
    let p = view.getUint16(6, true)
    const events: MidiEvent[] = []
    const lastVel = new Array(16).fill(127)
    const midiCh = (c: number) => (c === 15 ? 9 : c >= 9 ? c + 1 : c)
    const ctrlMap = [0, 0, 1, 7, 10, 11, 91, 93, 64, 67]
    const sysMap: Record<number, number> = { 10: 120, 11: 123, 12: 126, 13: 127, 14: 121 }
    let tick = 0

    while (p < d.length) {
        const desc = d[p++]
        const type = (desc >> 4) & 7
        const ch = midiCh(desc & 15)
        const time = tick / 140
        if (type === 0) {
            events.push({ time, type: 0x8, ch, a: d[p++] & 0x7f, b: 0 })
        } else if (type === 1) {
            const n = d[p++]
            if (n & 0x80) lastVel[ch] = d[p++] & 0x7f
            events.push({ time, type: 0x9, ch, a: n & 0x7f, b: lastVel[ch] })
        } else if (type === 2) {
            const bend = d[p++] * 64 // 0..255 -> 14-bit, 128 = centre
            events.push({ time, type: 0xe, ch, a: bend & 0x7f, b: (bend >> 7) & 0x7f })
        } else if (type === 3) {
            const c = d[p++]
            if (sysMap[c] !== undefined) events.push({ time, type: 0xb, ch, a: sysMap[c], b: 0 })
        } else if (type === 4) {
            const c = d[p++]
            const v = Math.min(d[p++], 127)
            if (c === 0) events.push({ time, type: 0xc, ch, a: v, b: 0 })
            else if (c < ctrlMap.length) events.push({ time, type: 0xb, ch, a: ctrlMap[c], b: v })
        } else if (type === 6) {
            break
        }
        // type 5 (end of measure) carries no data
        if (desc & 0x80) {
            let delay = 0
            let c
            do {
                c = d[p++]
                delay = delay * 128 + (c & 0x7f)
            } while (c & 0x80 && p < d.length)
            tick += delay
        }
    }
    return { events, duration: tick / 140 }
}

function parseSong(d: Uint8Array): Song | null {
    const magic = String.fromCharCode(d[0], d[1], d[2], d[3])
    try {
        if (magic === 'MThd') return parseMidi(d)
        if (magic === 'MUS\x1a') return parseMus(d)
    } catch (e) {
        console.warn('[doom] could not parse music lump', e)
    }
    return null
}

// --- Synthesizer -------------------------------------------------------------

interface Patch {
    wave: OscillatorType
    detune?: number // cents of a second, detuned oscillator
    cutoff: number
    attack: number
    decay: number
    sustain: number
    release: number
    gain: number
}

// One patch per General MIDI family (program >> 3).
const FAMILY: Patch[] = [
    { wave: 'triangle', cutoff: 5000, attack: 0.005, decay: 0.9, sustain: 0.25, release: 0.3, gain: 1 }, // piano
    { wave: 'sine', cutoff: 8000, attack: 0.002, decay: 0.5, sustain: 0, release: 0.3, gain: 1 }, // chromatic perc
    { wave: 'square', cutoff: 3000, attack: 0.01, decay: 0.1, sustain: 0.8, release: 0.08, gain: 0.5 }, // organ
    { wave: 'sawtooth', detune: 8, cutoff: 2600, attack: 0.005, decay: 0.6, sustain: 0.5, release: 0.15, gain: 0.55 }, // guitar
    { wave: 'sawtooth', cutoff: 900, attack: 0.005, decay: 0.4, sustain: 0.7, release: 0.08, gain: 0.9 }, // bass
    { wave: 'sawtooth', detune: 6, cutoff: 2200, attack: 0.08, decay: 0.3, sustain: 0.8, release: 0.4, gain: 0.45 }, // strings
    { wave: 'sawtooth', detune: 10, cutoff: 2000, attack: 0.1, decay: 0.3, sustain: 0.8, release: 0.5, gain: 0.45 }, // ensemble
    { wave: 'sawtooth', cutoff: 2600, attack: 0.03, decay: 0.2, sustain: 0.7, release: 0.12, gain: 0.5 }, // brass
    { wave: 'square', cutoff: 2000, attack: 0.02, decay: 0.2, sustain: 0.7, release: 0.1, gain: 0.45 }, // reed
    { wave: 'triangle', cutoff: 4000, attack: 0.03, decay: 0.2, sustain: 0.8, release: 0.15, gain: 0.8 }, // pipe
    { wave: 'square', detune: 5, cutoff: 3500, attack: 0.005, decay: 0.2, sustain: 0.7, release: 0.1, gain: 0.4 }, // synth lead
    { wave: 'sawtooth', detune: 12, cutoff: 1500, attack: 0.25, decay: 0.5, sustain: 0.8, release: 0.8, gain: 0.4 }, // synth pad
    { wave: 'triangle', cutoff: 3000, attack: 0.05, decay: 0.5, sustain: 0.5, release: 0.5, gain: 0.7 }, // synth fx
    { wave: 'triangle', cutoff: 4000, attack: 0.005, decay: 0.5, sustain: 0.2, release: 0.2, gain: 0.9 }, // ethnic
    { wave: 'sine', cutoff: 4000, attack: 0.002, decay: 0.3, sustain: 0, release: 0.1, gain: 1 }, // percussive
    { wave: 'triangle', cutoff: 3000, attack: 0.01, decay: 0.3, sustain: 0.5, release: 0.3, gain: 0.6 }, // sound fx
]

// Distortion guitar (29, 30) is all over DOOM-style music: brighter, gritty.
const DIST_GUITAR: Patch = {
    wave: 'sawtooth',
    detune: 14,
    cutoff: 3200,
    attack: 0.004,
    decay: 0.4,
    sustain: 0.75,
    release: 0.12,
    gain: 0.5,
}

const MAX_VOICES = 48
const VOICE_PEAK = 0.14
const LOOKAHEAD = 0.2

interface Voice {
    ch: number
    note: number
    oscs: OscillatorNode[]
    env: GainNode
    release: number
    held: boolean // released while the sustain pedal was down
    done: boolean
}

interface Channel {
    program: number
    volume: number
    expression: number
    pan: number
    bend: number // semitones
    sustain: boolean
    out: GainNode
    panner: StereoPannerNode
}

class Synth {
    private channels: Channel[]
    private voices: Voice[] = []
    private noise: AudioBuffer

    constructor(
        private ctx: AudioContext,
        out: AudioNode,
    ) {
        // Plain loop, not Array.from(..., mapFn): ServiceNow pages load legacy
        // globals that replace Array.from with a version ignoring mapFn.
        this.channels = []
        for (let i = 0; i < 16; i++) {
            const panner = ctx.createStereoPanner()
            const g = ctx.createGain()
            g.connect(panner).connect(out)
            this.channels.push({ program: 0, volume: 100, expression: 127, pan: 64, bend: 0, sustain: false, out: g, panner })
        }
        this.channels.forEach((_, i) => this.applyMix(i, 0))

        this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        const n = this.noise.getChannelData(0)
        for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1
    }

    reset(time: number) {
        this.silence(time)
        this.channels.forEach((c, i) => {
            Object.assign(c, { program: 0, volume: 100, expression: 127, pan: 64, bend: 0, sustain: false })
            this.applyMix(i, time)
        })
    }

    silence(time: number) {
        for (const v of this.voices) this.kill(v, time)
        this.voices = []
    }

    handle(e: MidiEvent, time: number) {
        const c = this.channels[e.ch]
        switch (e.type) {
            case 0x9:
                if (e.b === 0) this.noteOff(e.ch, e.a, time)
                else if (e.ch === 9) this.drum(e.a, e.b, time)
                else this.noteOn(e.ch, e.a, e.b, time)
                break
            case 0x8:
                this.noteOff(e.ch, e.a, time)
                break
            case 0xc:
                c.program = e.a
                break
            case 0xe:
                c.bend = (((e.b << 7) | e.a) - 8192) / 4096 // +-2 semitones
                for (const v of this.voices) {
                    if (v.ch === e.ch && !v.done) {
                        for (const o of v.oscs) o.frequency.setValueAtTime(this.freq(v.note, c.bend), time)
                    }
                }
                break
            case 0xb:
                this.control(e.ch, e.a, e.b, time)
                break
        }
    }

    private control(ch: number, cc: number, value: number, time: number) {
        const c = this.channels[ch]
        if (cc === 7) c.volume = value
        else if (cc === 11) c.expression = value
        else if (cc === 10) c.pan = value
        else if (cc === 64) {
            c.sustain = value >= 64
            if (!c.sustain) {
                for (const v of this.voices) if (v.ch === ch && v.held) this.release(v, time)
            }
        } else if (cc === 120 || cc === 123) {
            for (const v of this.voices) if (v.ch === ch) cc === 120 ? this.kill(v, time) : this.release(v, time)
        } else if (cc === 121) {
            Object.assign(c, { volume: 100, expression: 127, pan: 64, bend: 0, sustain: false })
        }
        if (cc === 7 || cc === 10 || cc === 11 || cc === 121) this.applyMix(ch, time)
    }

    private applyMix(ch: number, time: number) {
        const c = this.channels[ch]
        c.out.gain.setValueAtTime((c.volume / 127) * (c.expression / 127), time)
        c.panner.pan.setValueAtTime(Math.max(-1, Math.min(1, (c.pan - 64) / 63)), time)
    }

    private freq(note: number, bend: number) {
        return 440 * Math.pow(2, (note + bend - 69) / 12)
    }

    private noteOn(ch: number, note: number, vel: number, time: number) {
        const c = this.channels[ch]
        const patch = c.program === 29 || c.program === 30 ? DIST_GUITAR : FAMILY[c.program >> 3]
        const ctx = this.ctx

        // Retrigger: release a voice already playing this note on this channel.
        for (const v of this.voices) if (v.ch === ch && v.note === note && !v.done) this.release(v, time)
        this.voices = this.voices.filter(v => !v.done)
        while (this.voices.length >= MAX_VOICES) this.kill(this.voices.shift()!, time)

        const env = ctx.createGain()
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = Math.min(patch.cutoff * (0.6 + vel / 254), ctx.sampleRate / 2)
        filter.connect(env).connect(c.out)

        const f = this.freq(note, c.bend)
        const oscs: OscillatorNode[] = []
        const detunes = patch.detune ? [-patch.detune, patch.detune] : [0]
        for (const dt of detunes) {
            const o = ctx.createOscillator()
            o.type = patch.wave
            o.frequency.value = f
            o.detune.value = dt
            o.connect(filter)
            o.start(time)
            oscs.push(o)
        }

        const peak = VOICE_PEAK * patch.gain * (vel / 127) / Math.sqrt(detunes.length)
        const g = env.gain
        g.setValueAtTime(0, time)
        g.linearRampToValueAtTime(peak, time + patch.attack)
        g.setTargetAtTime(peak * patch.sustain, time + patch.attack, patch.decay / 3)
        if (patch.sustain === 0) for (const o of oscs) o.stop(time + patch.attack + patch.decay * 2)

        const voice: Voice = { ch, note, oscs, env, release: patch.release, held: false, done: false }
        oscs[0].onended = () => {
            voice.done = true
            env.disconnect()
            filter.disconnect()
            this.voices = this.voices.filter(v => v !== voice)
        }
        this.voices.push(voice)
    }

    private noteOff(ch: number, note: number, time: number) {
        const sustain = this.channels[ch].sustain
        for (const v of this.voices) {
            if (v.ch !== ch || v.note !== note || v.done || v.held) continue
            if (sustain) v.held = true
            else this.release(v, time)
        }
    }

    private release(v: Voice, time: number) {
        if (v.done) return
        v.done = true
        const g = v.env.gain
        if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(time)
        else g.cancelScheduledValues(time)
        g.setTargetAtTime(0, time, v.release / 4)
        for (const o of v.oscs) {
            try {
                o.stop(time + v.release * 1.5)
            } catch {
                // already stopped
            }
        }
    }

    private kill(v: Voice, time: number) {
        v.release = 0.01
        v.done = false
        this.release(v, Math.max(time, this.ctx.currentTime))
    }

    private drum(note: number, vel: number, time: number) {
        const ctx = this.ctx
        const out = this.channels[9].out
        const amp = 0.5 * (vel / 127)

        const hit = (src: AudioScheduledSourceNode, chain: AudioNode, peak: number, decay: number) => {
            const env = ctx.createGain()
            env.gain.setValueAtTime(peak, time)
            env.gain.setTargetAtTime(0, time + 0.002, decay / 4)
            chain.connect(env).connect(out)
            src.start(time)
            src.stop(time + decay * 1.5)
            src.onended = () => env.disconnect()
        }
        const noise = (type: BiquadFilterType, freq: number, peak: number, decay: number) => {
            const src = ctx.createBufferSource()
            src.buffer = this.noise
            const filter = ctx.createBiquadFilter()
            filter.type = type
            filter.frequency.value = freq
            src.connect(filter)
            hit(src, filter, peak, decay)
        }
        const tone = (from: number, to: number, peak: number, decay: number, wave: OscillatorType = 'sine') => {
            const o = ctx.createOscillator()
            o.type = wave
            o.frequency.setValueAtTime(from, time)
            o.frequency.exponentialRampToValueAtTime(to, time + decay * 0.6)
            hit(o, o, peak, decay)
        }

        if (note === 35 || note === 36) {
            tone(160, 45, amp * 1.6, 0.3)
        } else if (note === 38 || note === 40) {
            noise('highpass', 1200, amp, 0.2)
            tone(220, 140, amp * 0.6, 0.1, 'triangle')
        } else if (note === 37 || note === 39) {
            noise('bandpass', 2200, amp * 0.9, 0.08)
        } else if ([41, 43, 45, 47, 48, 50].includes(note)) {
            const f = 70 + (note - 41) * 16
            tone(f * 1.5, f, amp * 1.2, 0.35)
        } else if (note === 42 || note === 44) {
            noise('highpass', 7500, amp * 0.5, 0.05)
        } else if (note === 46) {
            noise('highpass', 7000, amp * 0.5, 0.3)
        } else if (note === 49 || note === 52 || note === 55 || note === 57) {
            noise('highpass', 5000, amp * 0.6, 1.2)
        } else if (note === 51 || note === 53 || note === 59) {
            noise('highpass', 6500, amp * 0.35, 0.6)
        } else {
            noise('bandpass', 3000, amp * 0.6, 0.1)
        }
    }
}

// --- Engine-facing API -------------------------------------------------------

interface SfxChannel {
    src: AudioBufferSourceNode
    gain: GainNode
    pan: StereoPannerNode
}

export class DoomAudio {
    readonly ctx: AudioContext
    memory: Heap = () => new Uint8Array(0)

    private sfxOut: GainNode
    private musicOut: GainNode
    private sfx = new Map<number, AudioBuffer | null>()
    private sfxChannels = new Map<number, SfxChannel>()

    private synth: Synth
    private songs = new Map<number, Song>()
    private nextSong = 1
    private song: Song | null = null
    private looping = false
    private songStart = 0 // ctx time of song position 0
    private cursor = 0 // next event index
    private pausedAt = -1 // song position while paused
    private timer: number | undefined

    constructor() {
        this.ctx = new AudioContext()
        // Music and effects together can exceed full scale: limit instead of clipping.
        const limiter = this.ctx.createDynamicsCompressor()
        limiter.threshold.value = -6
        limiter.knee.value = 6
        limiter.ratio.value = 12
        limiter.attack.value = 0.003
        limiter.release.value = 0.15
        limiter.connect(this.ctx.destination)
        const master = this.ctx.createGain()
        master.connect(limiter)
        this.sfxOut = this.ctx.createGain()
        this.sfxOut.connect(master)
        this.musicOut = this.ctx.createGain()
        this.musicOut.gain.value = 0.5
        this.musicOut.connect(master)
        this.synth = new Synth(this.ctx, this.musicOut)
    }

    // Browsers start audio suspended until a user gesture.
    unlock() {
        if (this.ctx.state === 'suspended') void this.ctx.resume()
    }

    close() {
        this.musicStop()
        void this.ctx.close()
    }

    // Sound effects

    hasSfx(lump: number) {
        return this.sfx.has(lump)
    }

    loadSfx(lump: number, ptr: number, len: number) {
        const d = this.memory().slice(ptr, ptr + len)
        let buffer: AudioBuffer | null = null
        if (len > 8 && d[0] === 3 && d[1] === 0) {
            const rate = d[2] | (d[3] << 8)
            let count = Math.min((d[4] | (d[5] << 8) | (d[6] << 16) | (d[7] << 24)) >>> 0, len - 8)
            let start = 8
            // DMX pads samples with 16 bytes at both ends.
            if (count > 32) {
                start += 16
                count -= 32
            }
            if (count > 0 && rate >= 3000) {
                buffer = this.ctx.createBuffer(1, count, rate)
                const out = buffer.getChannelData(0)
                for (let i = 0; i < count; i++) out[i] = (d[start + i] - 128) / 128
            }
        }
        this.sfx.set(lump, buffer)
    }

    sfxStart(channel: number, lump: number, vol: number, sep: number) {
        this.sfxStop(channel)
        const buffer = this.sfx.get(lump)
        if (!buffer) return
        const src = this.ctx.createBufferSource()
        src.buffer = buffer
        const gain = this.ctx.createGain()
        const pan = this.ctx.createStereoPanner()
        src.connect(gain).connect(pan).connect(this.sfxOut)
        const entry = { src, gain, pan }
        this.setParams(entry, vol, sep)
        src.onended = () => {
            pan.disconnect()
            if (this.sfxChannels.get(channel) === entry) this.sfxChannels.delete(channel)
        }
        this.sfxChannels.set(channel, entry)
        src.start()
    }

    sfxParams(channel: number, vol: number, sep: number) {
        const entry = this.sfxChannels.get(channel)
        if (entry) this.setParams(entry, vol, sep)
    }

    sfxStop(channel: number) {
        const entry = this.sfxChannels.get(channel)
        if (!entry) return
        this.sfxChannels.delete(channel)
        entry.src.stop()
    }

    sfxPlaying(channel: number) {
        return this.sfxChannels.has(channel)
    }

    private setParams(entry: SfxChannel, vol: number, sep: number) {
        // vol 0..127, sep 0 (left) .. 254 (right), 128 = centre
        entry.gain.gain.value = Math.max(0, Math.min(127, vol)) / 127
        entry.pan.pan.value = Math.max(-1, Math.min(1, (sep - 128) / 127))
    }

    // Music

    musicRegister(ptr: number, len: number) {
        const song = parseSong(this.memory().slice(ptr, ptr + len))
        if (!song) return 0
        const handle = this.nextSong++
        this.songs.set(handle, song)
        return handle
    }

    musicUnregister(handle: number) {
        this.songs.delete(handle)
    }

    musicVolume(volume: number) {
        this.musicOut.gain.setTargetAtTime(Math.max(0, Math.min(127, volume)) / 127, this.ctx.currentTime, 0.02)
    }

    musicPlay(handle: number, looping: number) {
        this.musicStop()
        const song = this.songs.get(handle)
        if (!song || song.events.length === 0) return
        this.song = song
        this.looping = !!looping
        this.cursor = 0
        this.pausedAt = -1
        this.songStart = this.ctx.currentTime + 0.05
        this.synth.reset(this.ctx.currentTime)
        this.timer = window.setInterval(() => this.pump(), 25)
        this.pump()
    }

    musicStop() {
        window.clearInterval(this.timer)
        this.timer = undefined
        this.song = null
        this.pausedAt = -1
        this.synth.silence(this.ctx.currentTime)
    }

    musicPause() {
        if (!this.song || this.pausedAt >= 0) return
        window.clearInterval(this.timer)
        this.timer = undefined
        this.pausedAt = Math.max(0, this.ctx.currentTime - this.songStart)
        this.synth.silence(this.ctx.currentTime)
        // Events up to LOOKAHEAD ahead were already scheduled and are now cut:
        // rewind so they play again on resume.
        const ev = this.song.events
        while (this.cursor > 0 && ev[this.cursor - 1].time >= this.pausedAt) this.cursor--
    }

    musicResume() {
        if (!this.song || this.pausedAt < 0) return
        this.songStart = this.ctx.currentTime + 0.05 - this.pausedAt
        this.pausedAt = -1
        this.timer = window.setInterval(() => this.pump(), 25)
        this.pump()
    }

    musicPlaying() {
        return this.song !== null
    }

    private pump() {
        const song = this.song
        if (!song) return
        const horizon = this.ctx.currentTime + LOOKAHEAD
        const ev = song.events
        for (;;) {
            if (this.cursor >= ev.length) {
                if (!this.looping) {
                    if (this.ctx.currentTime > this.songStart + song.duration + 1) this.musicStop()
                    return
                }
                this.songStart += Math.max(song.duration, 0.5)
                this.cursor = 0
            }
            const e = ev[this.cursor]
            const time = this.songStart + e.time
            if (time > horizon) return
            this.synth.handle(e, Math.max(time, this.ctx.currentTime))
            this.cursor++
        }
    }
}
