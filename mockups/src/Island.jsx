// The notch island, rebuilt from NotchIslandView.swift / AskPane.swift.
// Units are points on a 14" MacBook Pro screen (notch 200 × 32).
import { useLayoutEffect, useRef } from 'react'
import { clamp, mix, easeOut, SPEED } from './engine.js'
import * as I from './icons.jsx'

export const NOTCH_W = 200
export const TOP = 32 // topBarHeight = safe-area top on a 14" MBP
const INSET = Math.max(4, (TOP - 24) / 2) // controlEdgeInset
const CTRL_R = Math.max(4, 12 - INSET) // controlCornerRadius
const NOTCH_INNER = NOTCH_W - 2 * 3
export const IDLE_W = NOTCH_INNER + 2 * (INSET + 24 + 2)
export const REC_W = NOTCH_INNER + 2 * 80
export const OPEN_W = Math.max(352, REC_W)
export const MAX_BODY = 228
export const STRIP = 42
export const BODY = { tabbed: MAX_BODY + STRIP, processing: 40, review: 108, success: 40 }

// Dark-mode system colours.
export const C = {
  accent: '#0A84FF', red: '#FF453A', green: '#30D158', blue: '#0A84FF', bubble: 'rgb(10,120,255)',
}
const w = (a) => `rgba(255,255,255,${a})`
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif'

/** StaggerReveal: element i fades + slides up 6pt, 0.05 s apart. */
export function stagger(i, revealOn, revealOff, t) {
  const f = revealOff != null && t >= revealOff
    ? 1 - easeOut(0.18)(t - revealOff)
    : revealOn == null ? 0 : easeOut(0.18)(t - revealOn - (0.05 + 0.05 * i) / SPEED)
  return { opacity: f, transform: `translateY(${(1 - clamp(f)) * 6}px)` }
}

// MARK: Record control + waveform

function Waveform({ t, level }) {
  const shape = [0.55, 0.8, 1, 0.8, 0.55], floor = 0.22
  return (
    <div style={{ width: 21, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
      {shape.map((s, i) => {
        const wobble = 0.8 + 0.2 * Math.sin(t * 9 + i * 1.7)
        return <div key={i} style={{ width: 2.5, height: 15, borderRadius: 2, background: C.red,
          transform: `scaleY(${floor + (1 - floor) * level * s * wobble})` }} />
      })}
    </div>
  )
}

const morph = (v) => ({ position: 'absolute', opacity: v, transform: `scale(${0.55 + 0.45 * v})`, filter: `blur(${3 * (1 - v)}px)` })

function RecordControl({ s }) {
  const g = s.glyph
  return (
    <div style={{ display: 'flex', alignItems: 'center', height: 24, borderRadius: CTRL_R,
      background: w(0.14 * s.recordHover) }}>
      <div style={{ width: s.recBoxW, height: 24, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ ...morph(g.mic), marginTop: -1 }}><I.MicFill size={12} /></div>
        <div style={morph(g.wave)}><Waveform t={s.t} level={s.level} /></div>
        <div style={{ ...morph(g.stop), width: 9, height: 9, borderRadius: 2, background: C.red }} />
        <div style={morph(g.busy)}><I.Spinner size={10} t={s.t} /></div>
      </div>
      {s.stopLabel > 0.001 && (
        <span style={{ font: `600 11px ${FONT}`, color: w(0.9), marginLeft: -3, paddingRight: 7, opacity: s.stopLabel, whiteSpace: 'nowrap' }}>Stop</span>
      )}
    </div>
  )
}

function Chevron({ s }) {
  const boxed = s.clock.opacity < 0.5
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 24, borderRadius: CTRL_R,
      background: w(0.14 * s.chevronHover), transform: `scale(${boxed ? 1 + 0.1 * s.chevronHover : 1})` }}>
      {s.clock.opacity > 0.001 && (
        <span style={{ font: `500 12px ${FONT}`, fontVariantNumeric: 'tabular-nums', color: w(0.9), paddingLeft: 7, opacity: s.clock.opacity }}>{s.clock.text}</span>
      )}
      <div style={{ width: boxed ? 24 : 'auto', height: 24, paddingRight: boxed ? 0 : 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ transform: `rotate(${s.chevronRot}deg)` }}><I.ChevronDown size={11} /></div>
      </div>
    </div>
  )
}

// MARK: Bottom glow

const PALETTE = [[1, 0.43, 0.78], [0.69, 0.43, 0.95], [0.44, 0.53, 0.94], [0.56, 0.82, 1]]
function glowColor(p) {
  const n = PALETTE.length, q = ((p % n) + n) % n
  const a = PALETTE[Math.floor(q)], b = PALETTE[(Math.floor(q) + 1) % n], f = q - Math.floor(q)
  return `rgb(${[0, 1, 2].map((k) => Math.round((a[k] + (b[k] - a[k]) * f) * 255)).join(',')})`
}
const BLOBS = [
  { x: 0.12, phase: 0, speed: 0.31, response: 0.9 }, { x: 0.36, phase: 1.7, speed: 0.24, response: 1.2 },
  { x: 0.62, phase: 3.1, speed: 0.38, response: 1.0 }, { x: 0.88, phase: 4.4, speed: 0.27, response: 0.8 },
]
function BottomGlow({ t, level, opacity, width }) {
  const H = 200
  return (
    <div style={{ position: 'absolute', left: 0, bottom: 0, width, height: H, opacity, filter: 'blur(30px)', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.5 + 0.3 * level }}>
        {BLOBS.map((b, i) => {
          const drift = t * b.speed + b.phase
          const size = 110 * (1 + 0.1 * Math.sin(drift * 0.8)) * (1 + 0.8 * level * b.response)
          const x = width * (0.5 + 0.42 * Math.sin(t * b.speed * 0.4 + Math.asin((b.x - 0.5) / 0.42)))
          const y = H + size * 0.15 - 6 * Math.cos(drift * 0.7)
          return <div key={i} style={{ position: 'absolute', width: size, height: size, left: x - size / 2, top: y - size / 2,
            borderRadius: '50%', background: glowColor(i + t / 10) }} />
        })}
      </div>
    </div>
  )
}

// MARK: Tab strip

function TabStrip({ selected, opacity }) {
  const tabs = [['Ask', I.Sparkle], ['Notes', I.DocText], ['History', I.ClockArrow]]
  return (
    <div style={{ padding: '4px 12px 6px', opacity }}>
      <div style={{ position: 'relative', display: 'flex', padding: 3, borderRadius: 99, background: w(0.06) }}>
        <div style={{ position: 'absolute', top: 3, height: 26, width: `calc((100% - 6px) / 3)`, borderRadius: 99, background: w(0.12),
          left: `calc(3px + ${selected} * (100% - 6px) / 3)` }} />
        {tabs.map(([title, Icon], i) => {
          const on = clamp(1 - Math.abs(selected - i))
          const col = w(0.55 + 0.4 * on)
          return (
            <div key={title} style={{ flex: 1, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, position: 'relative' }}>
              <Icon size={11} color={col} />
              <span style={{ font: `500 12px ${FONT}`, color: col }}>{title}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// MARK: Island

export function Island({ s }) {
  const bottomR = mix(12, 20, s.radiusF)
  const ear = (side) => (
    <svg width="8" height="8" viewBox="0 0 8 8" style={{ position: 'absolute', top: 0, [side]: -8, transform: side === 'right' ? 'scaleX(-1)' : undefined }}>
      <path d="M0 0H8V8A8 8 0 0 0 0 0Z" fill="#000" />
    </svg>
  )
  return (
    <div style={{ position: 'absolute', top: 0, left: '50%', width: s.width, marginLeft: -s.width / 2, font: `12px ${FONT}`, color: '#fff' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: `0 0 ${bottomR}px ${bottomR}px`,
        boxShadow: `0 10px 36px rgba(0,0,0,${0.45 * clamp(s.radiusF)})` }} />
      <div style={{ position: 'relative', background: '#000', borderRadius: `0 0 ${bottomR}px ${bottomR}px`, overflow: 'hidden' }}>
        {s.glow > 0.001 && <BottomGlow t={s.t + 40} level={s.level} opacity={s.glow} width={s.width} />}
        <div style={{ height: TOP, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${INSET}px`, position: 'relative' }}>
          <RecordControl s={s} />
          <Chevron s={s} />
        </div>
        <div style={{ height: Math.max(0, s.bodyH), position: 'relative' }}>
          <div style={{ position: 'absolute', top: 0, left: '50%', width: OPEN_W, marginLeft: -OPEN_W / 2 }}>
            {s.tabs && <TabStrip selected={s.tabs.selected} opacity={s.tabs.opacity} />}
            <div style={{ position: 'relative' }}>
              {s.panes.map((p) => p.opacity > 0.001 && (
                <div key={p.key} style={{ position: 'absolute', top: 0, left: 0, width: OPEN_W, opacity: p.opacity,
                  transform: `translateX(${p.dx || 0}px)`, filter: p.blur ? `blur(${p.blur}px)` : undefined }}>{p.node}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {ear('left')}{ear('right')}
    </div>
  )
}

// MARK: Pages

export function ProcessingPage({ t, stage, then }) {
  return (
    <div style={{ height: 40, padding: '4px 12px 0', boxSizing: 'border-box' }}>
      <div style={{ height: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
        <I.Spinner size={16} t={t} />
        <span style={{ font: `600 14px ${FONT}`, color: '#fff' }}>{stage}</span>
        <span style={{ flex: 1 }} />
        {then && <span style={{ font: `11px ${FONT}`, color: w(0.5) }}>{then}</span>}
      </div>
    </div>
  )
}

export function Pill({ children, prominent, compact, press = 0, hover = 0 }) {
  return (
    <span style={{ font: `600 ${compact ? 11 : 12}px ${FONT}`, color: w(compact ? 0.85 : 1), padding: `0 ${compact ? 9 : 12}px`,
      height: compact ? 22 : 26, display: 'inline-flex', alignItems: 'center', borderRadius: 99, whiteSpace: 'nowrap',
      background: prominent ? C.accent : w(0.12 + 0.04 * hover), transform: `scale(${1 - 0.04 * press})`, opacity: 1 - 0.2 * press }}>{children}</span>
  )
}

export function ReviewPage({ title, details, uploadPress, uploadHover }) {
  return (
    <div style={{ height: 108, padding: '4px 12px 12px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
        <I.CheckCircleFill size={14} />
        <span style={{ font: `600 14px ${FONT}` }}>Notes ready</span>
      </div>
      <div style={{ paddingLeft: 22, height: 16, font: `12px ${FONT}`, color: w(0.75), lineHeight: '16px' }}>{title}</div>
      <div style={{ paddingLeft: 22, height: 16, font: `11px ${FONT}`, color: w(0.45), lineHeight: '16px' }}>{details}</div>
      <div style={{ flex: 1, minHeight: 10 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Pill>Discard</Pill>
        <span style={{ filter: `brightness(${1 + 0.08 * uploadHover})` }}><Pill prominent press={uploadPress}>Upload to Notion</Pill></span>
      </div>
    </div>
  )
}

export function SuccessPage({ linkHover = 0, linkPress = 0 }) {
  return (
    <div style={{ height: 40, padding: '4px 12px 0', boxSizing: 'border-box' }}>
      <div style={{ height: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
        <I.CheckCircleFill size={14} />
        <span style={{ font: `600 14px ${FONT}` }}>Saved to Notion</span>
        <span style={{ flex: 1 }} />
        <div style={{ width: 22, height: 22, borderRadius: 11, background: w(0.1 + 0.06 * linkHover), display: 'flex', alignItems: 'center',
          justifyContent: 'center', transform: `scale(${1 - 0.08 * linkPress})` }}>
          <I.ArrowUpRight size={10} color={w(0.7)} />
        </div>
      </div>
    </div>
  )
}

// MARK: Notes (outputs) page

function Radio({ on, pop }) {
  return (
    <div style={{ width: 16, height: 16, position: 'relative', transform: `scale(${pop})`, flexShrink: 0 }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 8, boxSizing: 'border-box',
        border: `1.5px solid ${on > 0.5 ? C.accent : w(0.35)}` }} />
      <div style={{ position: 'absolute', inset: 4, borderRadius: 8, background: C.accent, opacity: clamp(on), transform: `scale(${Math.max(0.01, on)})` }} />
    </div>
  )
}

export const DESTINATIONS = [
  { title: 'Notion', Icon: I.NSquare },
  { title: 'Google Docs', Icon: I.DocRichtext, caption: 'Folder: Meeting Notes' },
  { title: 'Markdown file', Icon: I.DocText, caption: 'Folder: Meeting Notes', accessory: 'Directory' },
  { title: 'Copy to clipboard', Icon: I.DocOnClipboard },
]

/** dots[i] 0..1 radio dot, pops[i] radio scale, hovers[i] row hover. */
export function NotesPage({ st, dots, pops, hovers }) {
  return (
    <div style={{ height: MAX_BODY, padding: '4px 4px 12px', boxSizing: 'border-box' }}>
      <div style={{ ...st(1), height: 16, padding: '0 8px', font: `600 10px ${FONT}`, letterSpacing: 0.6, color: w(0.45), lineHeight: '16px' }}>SEND NOTES TO</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 4 }}>
        {DESTINATIONS.map((d, i) => (
          <div key={d.title} style={{ ...st(2 + i), minHeight: 32, padding: '0 8px', display: 'flex', alignItems: 'center', gap: 8,
            borderRadius: 8, background: w(0.1 * hovers[i]) }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0' }}>
              <Radio on={dots[i]} pop={pops[i]} />
              <div style={{ width: 18, display: 'flex', justifyContent: 'center' }}><d.Icon size={13} color={w(0.75)} /></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <span style={{ font: `500 13px ${FONT}`, lineHeight: '16px' }}>{d.title}</span>
                {d.caption && <span style={{ font: `11px ${FONT}`, color: w(0.5), lineHeight: '13px' }}>{d.caption}</span>}
              </div>
            </div>
            {d.accessory && <Pill compact>{d.accessory}</Pill>}
          </div>
        ))}
      </div>
    </div>
  )
}

// MARK: Ask page

function Bubble({ mine, children, style }) {
  const r = 12, tight = 4
  return (
    <div style={{ padding: mine ? '7px 10px' : '8px 10px', background: mine ? C.bubble : w(0.07),
      borderRadius: mine ? `${r}px ${r}px ${tight}px ${r}px` : `${r}px ${r}px ${r}px ${tight}px`, ...style }}>{children}</div>
  )
}

function TypingDots({ t }) {
  return (
    <div style={{ display: 'flex', gap: 4, padding: '3px 0' }}>
      {[0, 1, 2].map((i) => {
        // repeatForever(autoreverses) 0.45 s ease-in-out, staggered 0.15 s
        const x = Math.max(0, t - i * 0.15) / 0.45
        const k = Math.floor(x), f = x - k
        const e = f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f)
        const p = k % 2 === 0 ? e : 1 - e
        return <div key={i} style={{ width: 5, height: 5, borderRadius: 3, background: w(0.6), transform: `translateY(${-3 * p}px)`, opacity: 0.4 + 0.6 * p }} />
      })}
    </div>
  )
}

function AnswerBody({ answer }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {answer.text.split('\n\n').map((para, i) => (
        <div key={i} style={{ font: `12px ${FONT}`, color: w(0.88), lineHeight: '16.4px' }}>{para}</div>
      ))}
      {answer.sources.length > 0 && <>
        <div style={{ font: `600 10px ${FONT}`, letterSpacing: 0.6, color: w(0.45), paddingTop: 2 }}>SOURCES ({answer.sources.length})</div>
        {answer.sources.map(([time, quote]) => (
          <div key={time} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <span style={{ font: `600 10px ${FONT}`, fontVariantNumeric: 'tabular-nums', color: w(0.9), padding: '3px 6px', borderRadius: 6, background: 'rgba(10,132,255,.3)', flexShrink: 0 }}>{time}</span>
            <span style={{ font: `11px ${FONT}`, color: w(0.7), lineHeight: '14px' }}>{quote}</span>
          </div>
        ))}
      </>}
    </div>
  )
}

/**
 * Reply bubble: three dots, then the answer sharpens in while the bubble
 * grows from the dots' size to the answer's. The growth is a clip on the
 * full-size bubble (no measuring), anchored top-left like the app's bubble.
 */
function ReplyBubble({ t, answer, f }) {
  const maxW = OPEN_W - 8 - 16 - 24
  const radius = 'round 12px 12px 12px 4px'
  if (!answer) {
    return (
      <div style={{ background: w(0.07), borderRadius: '12px 12px 12px 4px', padding: '8px 10px' }}>
        <TypingDots t={t} />
      </div>
    )
  }
  const g = clamp(f, 0, 1.06), k = Math.max(0, 1 - g)
  return (
    <div style={{ position: 'relative', maxWidth: maxW }}>
      <div style={{ background: w(0.07), padding: '8px 10px',
        clipPath: `inset(0 calc((100% - 43px) * ${k}) calc((100% - 27px) * ${k}) 0 ${radius})` }}>
        <div style={{ opacity: clamp(f), filter: `blur(${4 * k}px)` }}><AnswerBody answer={answer} /></div>
      </div>
      {k > 0 && <div style={{ position: 'absolute', left: 10, top: 8, opacity: clamp(1 - f * 3) }}><TypingDots t={t} /></div>}
    </div>
  )
}

/** Keeps the latest message in view: scrolls the overflow by `follow` (0..1). */
function ChatScroll({ follow, children }) {
  const outer = useRef(null), inner = useRef(null)
  useLayoutEffect(() => {
    const over = Math.max(0, inner.current.offsetHeight - outer.current.clientHeight)
    inner.current.style.transform = `translateY(${-over * follow}px)`
  })
  return (
    <div ref={outer} style={{ flex: 1, overflow: 'hidden', position: 'relative',
      WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 8px, #000 calc(100% - 18px), transparent 100%)' }}>
      <div ref={inner} style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 10 }}>{children}</div>
    </div>
  )
}

/**
 * a: { st, suggestionsOpen 0..1, suggestions[], hoverSuggestion, dropHover,
 *      question, qShown 0..1, replyShown 0..1, answer, answerF 0..1, follow,
 *      input, focused 0..1, canSend 0..1, sendPress, caret, t }
 */
export function AskPage({ a }) {
  const { st } = a
  const bubble = (v, origin) => ({ opacity: clamp(v), transform: `translateY(${(1 - v) * 6}px) scale(${0.8 + 0.2 * v})`, transformOrigin: origin })
  return (
    <div style={{ height: MAX_BODY, padding: '4px 4px 12px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <div style={{ ...st(0), position: 'relative', zIndex: 1, padding: '2px 8px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ font: `11px ${FONT}`, color: w(0.45), whiteSpace: 'nowrap' }}>Answers come from the transcript.</span>
        <span style={{ flex: 1 }} />
        <div style={{ position: 'relative' }}>
          <div style={{ height: 28, padding: '0 10px', display: 'flex', alignItems: 'center', gap: 6, borderRadius: 8,
            background: w(0.08 + 0.04 * Math.max(a.suggestionsOpen > 0.5 ? 1 : 0, a.dropHover || 0)) }}>
            <span style={{ font: `500 12px ${FONT}` }}>Suggestions</span>
            <div style={{ transform: `rotate(${a.suggestionsOpen > 0.5 ? 180 : 0}deg)` }}><I.ChevronDown size={10} /></div>
          </div>
          {a.suggestionsOpen > 0.001 && (
            <div style={{ position: 'absolute', right: 0, top: 32, width: 260, padding: 4, boxSizing: 'border-box', borderRadius: 10,
              background: 'rgb(28,28,28)', boxShadow: '0 6px 24px rgba(0,0,0,.5)', display: 'flex', flexDirection: 'column', gap: 2,
              opacity: a.suggestionsOpen, transform: `translateY(${-4 * (1 - a.suggestionsOpen)}px)` }}>
              {a.suggestions.map((q, i) => (
                <div key={q} style={{ font: `12px ${FONT}`, color: w(0.9), padding: '6px 8px', borderRadius: 6, lineHeight: '15px',
                  background: w(a.hoverSuggestion === i ? 0.1 : 0) }}>{q}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ ...st(2), flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>
        <ChatScroll follow={a.follow}>
          {a.question && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingLeft: 40 }}>
                <Bubble mine style={{ ...bubble(a.qShown, 'bottom right'), font: `12px ${FONT}`, color: '#fff', lineHeight: '15px' }}>{a.question}</Bubble>
              </div>
              <div style={{ display: 'flex', paddingRight: 24, ...bubble(a.replyShown, 'bottom left') }}>
                <ReplyBubble t={a.t} answer={a.answer} f={a.answerF} />
              </div>
            </div>
          )}
        </ChatScroll>
        {!a.question && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `12px ${FONT}`, color: w(0.3) }}>No question yet</div>
        )}
      </div>

      <div style={{ ...st(3), paddingTop: 8 }}>
        <div style={{ margin: '0 8px', height: 30, boxSizing: 'border-box', padding: '0 4px 0 12px', display: 'flex', alignItems: 'center', gap: 6, borderRadius: 99,
          background: w(mix(0.08, 0.11, a.focused)), boxShadow: `inset 0 0 0 1px ${w(mix(0.1, 0.3, a.focused))}` }}>
          <div style={{ flex: 1, font: `12px ${FONT}`, color: a.input ? '#fff' : w(0.35), whiteSpace: 'nowrap', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
            {a.input || (a.caret ? '' : 'Ask about the meeting…')}
            {a.caret && <span style={{ width: 1, height: 14, background: C.accent, marginLeft: 1, opacity: Math.floor(a.t * 2) % 2 ? 0 : 1 }} />}
            {!a.input && a.caret && <span style={{ color: w(0.35), marginLeft: -1 }}>Ask about the meeting…</span>}
          </div>
          <div style={{ width: 22, height: 22, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: a.canSend > 0.5 ? C.bubble : w(0.1), transform: `scale(${mix(0.86, 1, a.canSend) * (1 - 0.08 * (a.sendPress || 0))})` }}>
            <I.ArrowUp size={11} color={w(mix(0.45, 1, a.canSend))} />
          </div>
        </div>
      </div>
    </div>
  )
}
