import React, { useCallback, useEffect, useRef, useState } from 'react'
import { loadWad } from './services/wad'
import { startDoom } from './doom/doom-player'
import { DoomAudio } from './doom/doom-audio'
import './app.css'

type Phase = 'idle' | 'loading' | 'playing' | 'error'

const WAD_NAME = 'freedoom1'

function setTitle(title: string) {
    if (window.self === window.top) document.title = title
}

export default function App() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const stopRef = useRef<(() => void) | null>(null)
    const [phase, setPhase] = useState<Phase>('idle')
    const [progress, setProgress] = useState(0)
    const [error, setError] = useState('')

    useEffect(() => {
        setTitle('ServiceDOOM')
        return () => stopRef.current?.()
    }, [])

    const play = useCallback(async () => {
        setPhase('loading')
        // Created during the click so the browser lets it make sound.
        let audio: DoomAudio | undefined
        try {
            audio = new DoomAudio()
            audio.unlock()
        } catch (e) {
            console.warn('[doom] audio unavailable', e)
        }
        try {
            const wad = await loadWad(WAD_NAME, setProgress)
            setPhase('playing')
            stopRef.current = await startDoom({
                canvas: canvasRef.current!,
                wad,
                audio,
                onTitle: t => setTitle(`ServiceDOOM - ${t}`),
            })
        } catch (e) {
            audio?.close()
            setError(e instanceof Error ? e.message : String(e))
            setPhase('error')
        }
    }, [])

    const percent = Math.round(progress * 100)

    return (
        <div className={`doom-app doom-app--${phase}`}>
            {phase !== 'playing' && (
                <header className="doom-title">
                    <h1 className="doom-logo" data-text="ServiceDOOM">
                        ServiceDOOM
                    </h1>
                    <p className="doom-tagline">Incident response, the hard way</p>
                </header>
            )}
            <div className="doom-frame" style={{ display: phase === 'playing' ? 'block' : 'none' }}>
                <canvas ref={canvasRef} className="doom-canvas" onClick={e => e.currentTarget.focus()} />
            </div>
            {phase === 'idle' && (
                <button type="button" className="doom-button" onClick={play}>
                    Play
                </button>
            )}
            {phase === 'loading' && (
                <div className="doom-panel">
                    <div className="doom-loading-label">
                        <span>Loading game data</span>
                        <span>{percent}%</span>
                    </div>
                    <div
                        className="doom-progress"
                        role="progressbar"
                        aria-label="Loading game data"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                    >
                        <div className="doom-progress-fill" style={{ width: `${percent}%` }} />
                    </div>
                </div>
            )}
            {phase === 'error' && (
                <div className="doom-panel doom-error" role="alert">
                    Failed to start: {error}
                </div>
            )}
            {phase === 'playing' ? (
                <div className="doom-hint">
                    <kbd>Arrows</kbd>/<kbd>WASD</kbd> move · <kbd>Ctrl</kbd> fire · <kbd>Space</kbd>/<kbd>E</kbd> use ·{' '}
                    <kbd>Esc</kbd> menu · click the game to focus
                </div>
            ) : (
                <footer className="doom-credits">
                    DOOM engine (GPL-2.0) · Freedoom game data (BSD-3-Clause)
                </footer>
            )}
        </div>
    )
}
