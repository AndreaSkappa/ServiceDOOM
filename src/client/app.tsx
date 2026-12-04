import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@servicenow/react-components/Button'
import { ProgressBar } from '@servicenow/react-components/ProgressBar'
import { loadWad } from './services/wad'
import { startDoom } from './doom/doom-player'
import { DoomAudio } from './doom/doom-audio'
import { IncidentDirector } from './doom/incident-director'
import { fetchIncidents } from './services/incidents'
import { IncidentPanel } from './incident-panel'
import { bannerUrl } from './assets'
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
    const [director, setDirector] = useState<IncidentDirector | null>(null)
    const [incidentError, setIncidentError] = useState('')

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
            // Without incidents the game still runs, with the original monsters.
            const incidentsLoad = fetchIncidents().then(
                list => new IncidentDirector(list),
                e => {
                    console.warn('[doom] incidents unavailable', e)
                    setIncidentError(e instanceof Error ? e.message : String(e))
                    return undefined
                }
            )
            const wad = await loadWad(WAD_NAME, setProgress)
            const incidents = await incidentsLoad
            setDirector(incidents ?? null)
            setPhase('playing')
            stopRef.current = await startDoom({
                canvas: canvasRef.current!,
                wad,
                audio,
                incidents,
                onTitle: t => setTitle(`ServiceDOOM - ${t}`),
            })
        } catch (e) {
            audio?.close()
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
            {(phase === 'idle' || phase === 'loading') && (
                <img className="doom-banner" src={bannerUrl} alt="ServiceDOOM" />
            )}
            {phase === 'idle' && <Button label="Play" variant="primary" size="lg" onClicked={play} />}
            {phase === 'loading' && (
                <div className="doom-panel">
                    <ProgressBar label="Loading game data" value={progress} />
                </div>
            )}
            {phase === 'error' && <div className="doom-panel">Failed to start: {error}</div>}
            {phase === 'playing' && director && <IncidentPanel director={director} />}
            {phase === 'playing' && incidentError && (
                <div className="doom-hint">Incidents not loaded ({incidentError}): playing with the original monsters</div>
            )}
            {phase === 'playing' && (
                <div className="doom-hint">
                    Arrows/WASD move · Ctrl fire · Space/E use · Esc menu · Click the game to focus
                </div>
            )}
        </div>
    )
}
