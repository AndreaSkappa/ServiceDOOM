import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@servicenow/react-components/Button'
import { ProgressBar } from '@servicenow/react-components/ProgressBar'
import { loadWad } from './services/wad'
import { startDoom } from './doom/doom-player'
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
        try {
            const wad = await loadWad(WAD_NAME, setProgress)
            setPhase('playing')
            stopRef.current = await startDoom({
                canvas: canvasRef.current!,
                wad,
                onTitle: t => setTitle(`ServiceDOOM - ${t}`),
            })
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e))
            setPhase('error')
        }
    }, [])

    return (
        <div className="doom-app">
            <canvas
                ref={canvasRef}
                className="doom-canvas"
                style={{ display: phase === 'playing' ? 'block' : 'none' }}
                onClick={e => e.currentTarget.focus()}
            />
            {phase === 'idle' && <Button label="Play" variant="primary" size="lg" onClicked={play} />}
            {phase === 'loading' && (
                <div className="doom-panel">
                    <ProgressBar label="Loading game data" value={progress} />
                </div>
            )}
            {phase === 'error' && <div className="doom-panel">Failed to start: {error}</div>}
            {phase === 'playing' && (
                <div className="doom-hint">
                    Arrows/WASD move · Ctrl fire · Space/E use · Esc menu · Click the game to focus
                </div>
            )}
        </div>
    )
}
