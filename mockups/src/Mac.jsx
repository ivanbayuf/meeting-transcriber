// Silver MacBook Pro 14" (screen 1512 × 982 pt, notch 200 × 32) in 3D, with a
// grainy gradient wallpaper, a see-through menu bar, a camera and the cursor.
import { Island, NOTCH_W, TOP } from './Island.jsx'
import { MenuBarGlyph } from './icons.jsx'

export const SCREEN = { w: 1512, h: 982 }
export const STAGE = { w: 1280, h: 720 }
// s = zoom, (cx, cy) = screen point at the stage centre, rx / ry = tilt in degrees.
export const CAM = {
  close: { s: 1.6, cx: 756, cy: 175, rx: -8, ry: -13 },
  wide: { s: 0.44, cx: 756, cy: 760, rx: -24, ry: -18 },
}
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif'
const BEZEL = 14

// A new random gradient each load: soft purple / pink / indigo blobs over deep navy.
const rnd = (a, b) => a + Math.random() * (b - a)
const HUES = ['#f3a6e6', '#e48ae0', '#8b6cf0', '#6f5be3', '#b07cf2', '#2a2350', '#1c1a33']
const WALLPAPER = (() => {
  const blobs = HUES.map((c, i) =>
    `radial-gradient(${Math.round(rnd(45, 85))}% ${Math.round(rnd(45, 80))}% at ${Math.round(rnd(0, 100))}% ${Math.round(i < 2 ? rnd(0, 35) : i < 5 ? rnd(20, 80) : rnd(65, 105))}%, ${c} 0%, transparent 70%)`)
  return `${blobs.join(', ')}, linear-gradient(${Math.round(rnd(150, 210))}deg, #c98be8 0%, #6a55d8 50%, #241f3f 100%)`
})()
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

function MenuBar() {
  const item = (txt, bold) => <span key={txt} style={{ fontWeight: bold ? 700 : 500 }}>{txt}</span>
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: TOP, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 18px', font: `13px ${FONT}`, color: '#fff', textShadow: '0 0 6px rgba(0,0,0,.15)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width="14" height="17" viewBox="0 0 17 20"><path fill="#fff" d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9C3.6 4.8 2 5.8 1.1 7.4c-1.8 3.2-.5 7.9 1.3 10.5.9 1.3 1.9 2.7 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.7-1-2.7-4.3zM11.6 3c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z" /></svg>
        {[['Finder', true], ['File'], ['Edit'], ['View'], ['Go'], ['Window'], ['Help']].map(([x, b]) => item(x, b))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <MenuBarGlyph color="#fff" />
        <svg width="18" height="13" viewBox="0 0 18 13"><path fill="#fff" d="M9 13 6.3 9.7a4.3 4.3 0 0 1 5.4 0zM9 4.4c2 0 3.9.7 5.4 2l-1.3 1.6a6.4 6.4 0 0 0-8.2 0L3.6 6.4A8.4 8.4 0 0 1 9 4.4zm0-4.4c3.1 0 6.1 1.1 8.4 3.1L16 4.7a10.8 10.8 0 0 0-14 0L.6 3.1A12.8 12.8 0 0 1 9 0z" /></svg>
        <svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="#fff" opacity=".6" /><rect x="2" y="2" width="16" height="8" rx="2" fill="#fff" /><path d="M24 4v4a2 2 0 0 0 0-4z" fill="#fff" opacity=".6" /></svg>
        <span style={{ fontWeight: 500 }}>Sat 28 Nov&nbsp;&nbsp;9:41</span>
      </div>
    </div>
  )
}

function Cursor({ x, y, press }) {
  return (
    <svg width="17" height="25" viewBox="0 0 17 25" style={{ position: 'absolute', left: x - 1, top: y - 1, transformOrigin: '1px 1px',
      transform: `scale(${1 - 0.1 * press})`, filter: 'drop-shadow(0 1px 1.5px rgba(0,0,0,.35))', zIndex: 50 }}>
      <path d="M1 1v19.5l4.6-4.4 2.9 6.9 3.3-1.4-2.9-6.7h6.3z" fill="#000" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  )
}

/** Keyboard deck, hinged at the lid's bottom edge and folded toward the viewer. */
function Deck() {
  const W = SCREEN.w + 2 * BEZEL + 40, D = 1060
  const rows = [14, 14, 14, 13, 12]
  return (
    <div style={{ position: 'absolute', left: -BEZEL - 20, top: SCREEN.h + BEZEL, width: W, height: D, transformOrigin: '50% 0',
      transform: 'rotateX(80deg)', borderRadius: '6px 6px 40px 40px', background: 'linear-gradient(#cfd1d5, #e2e3e6 30%, #d9dadd)',
      boxShadow: '0 0 0 1.5px #b7b9be inset' }}>
      <div style={{ position: 'absolute', left: 150, right: 150, top: 70, height: 470, background: '#18181a', borderRadius: 16, padding: 14, boxSizing: 'border-box',
        display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', gap: 10, height: 48 }}>{Array.from({ length: 14 }, (_, i) => <div key={i} style={{ flex: 1, background: '#0a0a0b', borderRadius: 8 }} />)}</div>
        {rows.map((n, r) => (
          <div key={r} style={{ display: 'flex', gap: 10, flex: 1 }}>
            {Array.from({ length: n }, (_, i) => <div key={i} style={{ flex: (r === 4 && i === 5) ? 5 : (i === 0 && r > 0) || i === n - 1 ? 1.6 : 1, background: '#0a0a0b', borderRadius: 8 }} />)}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: '50%', marginLeft: -330, width: 660, top: 580, height: 420, borderRadius: 22, background: 'linear-gradient(#d3d4d8, #dcdde0)',
        boxShadow: 'inset 0 0 0 1.5px #c2c4c8' }} />
    </div>
  )
}

export function Mac({ cam, island, cursor, children }) {
  const { s, cx, cy, rx, ry } = cam
  const transform = `translate(${STAGE.w / 2}px, ${STAGE.h / 2}px) perspective(${2600 / s}px) scale(${s}) rotateX(${rx}deg) rotateY(${ry}deg) translate(${-cx}px, ${-cy}px)`
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#32313A' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transformStyle: 'preserve-3d', transform }}>
        <Deck />
        {/* lid: black glass bezel inside a thin silver edge */}
        <div style={{ position: 'absolute', left: -BEZEL, top: -BEZEL, width: SCREEN.w + 2 * BEZEL, height: SCREEN.h + 2 * BEZEL,
          borderRadius: 26, background: '#0b0b0c', boxShadow: '0 0 0 3px #b9bbc0, 0 0 0 4px #8d8f95' }} />
        <div style={{ position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: SCREEN.h, overflow: 'hidden', borderRadius: '12px 12px 4px 4px',
          background: WALLPAPER }}>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: GRAIN, opacity: 0.35, mixBlendMode: 'overlay' }} />
          <MenuBar />
          {children}
          <div style={{ position: 'absolute', top: 0, left: SCREEN.w / 2 - NOTCH_W / 2, width: NOTCH_W, height: TOP, background: '#000', borderRadius: '0 0 10px 10px' }} />
          <Island s={island} />
          <Cursor {...cursor} />
        </div>
      </div>
    </div>
  )
}
