import { useEffect, useRef, useState } from 'react'
import { CLIPS } from './clips.jsx'
import { Mac, STAGE } from './Mac.jsx'
import { NotionWindow } from './NotionWindow.jsx'

// ?clip=<id>&t=<seconds> freezes a frame (for stills); ?clip=<id>&solo shows one clip, no chrome.
const q = new URLSearchParams(location.search)

export default function App() {
  const [index, setIndex] = useState(Math.max(0, CLIPS.findIndex((c) => c.id === q.get('clip'))))
  const [t, setT] = useState(q.has('t') ? +q.get('t') : 0)
  const [playing, setPlaying] = useState(!q.has('t'))
  const [scale, setScale] = useState(1)
  const last = useRef(null)
  const clip = CLIPS[index]

  useEffect(() => {
    if (!playing) return
    let raf
    const tick = (now) => {
      if (last.current != null) setT((x) => (x + (now - last.current) / 1000) % clip.duration)
      last.current = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); last.current = null }
  }, [playing, clip])

  useEffect(() => {
    const fit = () => setScale(Math.min((innerWidth - 48) / STAGE.w, (innerHeight - (q.has('solo') ? 0 : 120)) / STAGE.h, 1.5))
    fit(); addEventListener('resize', fit); return () => removeEventListener('resize', fit)
  }, [])

  // Render hook for scripts/render.mjs: jump to any clip and time.
  useEffect(() => {
    window.__seek = (id, time) => { setPlaying(false); setIndex(CLIPS.findIndex((c) => c.id === id)); setT(time) }
    window.__clips = CLIPS.map((c) => ({ id: c.id, duration: c.duration }))
  }, [])

  const f = clip.frame(t)
  // Slow turn: from the left view toward the right and back, with zero speed at
  // both ends, so the last frame matches the first.
  const SWAY = 18
  const cam = { ...f.cam, ry: f.cam.ry + SWAY * (1 - Math.cos((2 * Math.PI * t) / clip.duration)) / 2 }
  const ui = { font: '13px -apple-system, BlinkMacSystemFont, sans-serif' }
  return (
    <div style={{ minHeight: '100vh', background: '#111', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, ...ui }}>
      {!q.has('solo') && (
        <div style={{ display: 'flex', gap: 6 }}>
          {CLIPS.map((c, i) => (
            <button key={c.id} onClick={() => { setIndex(i); setT(0) }}
              style={{ ...ui, padding: '6px 12px', borderRadius: 99, border: 0, cursor: 'pointer', color: '#fff', background: i === index ? '#0A84FF' : '#2a2a2c' }}>
              {i + 1}. {c.title}
            </button>
          ))}
        </div>
      )}
      <div id="stage" style={{ width: STAGE.w * scale, height: STAGE.h * scale, borderRadius: q.has('solo') ? 0 : 10, overflow: 'hidden', position: 'relative' }}>
        <div style={{ width: STAGE.w, height: STAGE.h, transform: `scale(${scale})`, transformOrigin: '0 0', position: 'relative' }}>
          <Mac cam={cam} island={f.island} cursor={f.cursor}>
            {f.notion && <NotionWindow {...f.notion} />}
          </Mac>
        </div>
      </div>
      {!q.has('solo') && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: STAGE.w * scale, color: '#aaa' }}>
          <button onClick={() => setPlaying((p) => !p)} style={{ ...ui, width: 70, padding: '6px 0', borderRadius: 8, border: 0, background: '#2a2a2c', color: '#fff', cursor: 'pointer' }}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <input type="range" min={0} max={clip.duration} step={0.01} value={t} style={{ flex: 1 }}
            onChange={(e) => { setPlaying(false); setT(+e.target.value) }} />
          <span style={{ width: 90, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{t.toFixed(2)} / {clip.duration.toFixed(1)}s</span>
        </div>
      )}
    </div>
  )
}
