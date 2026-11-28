// Turns a clip's semantic events (record, stop, open, pane, hover) into the
// island's animated values at time t, using the app's own springs and order.
import { M, track, at, clamp, voiceLevel, easeOut, SPEED } from './engine.js'
import { IDLE_W, REC_W, OPEN_W, BODY } from './Island.jsx'

const fmt = (sec) => {
  const s = Math.max(0, Math.floor(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
const isTabbed = (p) => p === 'ask' || p === 'outputs'
const bodyOf = (p) => (isTabbed(p) ? BODY.tabbed : BODY[p])

/** Change times of a [[t, v]] list (with v0 at -∞), as [[t, prev, next]]. */
function changes(v0, list) {
  const out = []
  let prev = v0
  for (const [t, v] of list) { if (v !== prev) out.push([t, prev, v]); prev = v }
  return out
}

/**
 * spec: { rec0, rec, proc, open0, open, pane0, pane, recordHover, chevronHover,
 *         clock0 (clock seconds at t=0 when recording from the start), level? }
 */
export function islandAt(t, spec) {
  const rec = spec.rec || [], proc = spec.proc || [], open = spec.open || [], pane = spec.pane || []
  const recNow = at(t, spec.rec0 || false, rec)
  const procNow = at(t, false, proc)
  const openNow = at(t, spec.open0 || false, open)
  const paneNow = at(t, spec.pane0 || 'ask', pane)
  const openChanges = changes(spec.open0 || false, open)

  // Hover highlight (ElementHoverScale): spring(0.25, 0.3). Record is disabled while processing.
  const recordLitSteps = []
  const recordLit = (tt) => at(tt, 0, spec.recordHover || []) > 0 && !at(tt, false, proc)
  {
    const times = [...(spec.recordHover || []), ...proc].map(([x]) => x).sort((a, b) => a - b)
    let prev = 0
    for (const x of times) { const v = recordLit(x) ? 1 : 0; if (v !== prev) { recordLitSteps.push([x, v, M.hover]); prev = v } }
  }
  const recordHover = track(t, 0, recordLitSteps)
  const chevronHover = track(t, 0, (spec.chevronHover || []).map(([x, v]) => [x, v, M.hover]))

  // Glyph: busy > mic > stop (hovered) > wave. One spring(0.3, 0.2) for all four.
  const glyphAt = (tt) => at(tt, false, proc) ? 'busy' : !at(tt, spec.rec0 || false, rec) ? 'mic' : recordLit(tt) ? 'stop' : 'wave'
  const gTimes = [...rec, ...proc, ...(spec.recordHover || [])].map(([x]) => x).sort((a, b) => a - b)
  const g0 = glyphAt(-1)
  const gSteps = []
  let gPrev = g0
  for (const x of gTimes) { const g = glyphAt(x); if (g !== gPrev) { gSteps.push([x, g]); gPrev = g } }
  const glyph = {}
  for (const k of ['mic', 'wave', 'stop', 'busy']) glyph[k] = clamp(track(t, g0 === k ? 1 : 0, gSteps.map(([x, g]) => [x, g === k ? 1 : 0, M.glyph])), 0, 1.2)
  const boxOf = (tt) => (at(tt, spec.rec0 || false, rec) && !at(tt, false, proc) ? 35 : 24)
  const boxSteps = gTimes.map((x) => [x, boxOf(x), M.glyph])
  const recBoxW = track(t, boxOf(-1), boxSteps)
  const stopLabel = clamp(track(t, boxOf(-1) === 35 ? 1 : 0, boxSteps.map(([x, v]) => [x, v === 35 ? 1 : 0, M.glyph])))

  // Width: collapsed width follows recording (LayoutKey spring); open/close is staged.
  const collapsedW = track(t, spec.rec0 ? REC_W : IDLE_W,
    rec.map(([x, v]) => [x, v ? REC_W : IDLE_W, at(x, spec.open0 || false, open) ? M.expand : M.collapse]))
  const wf = track(t, spec.open0 ? 1 : 0, openChanges.map(([x, , v]) => v ? [x, 1, M.expandWidth] : [x + M.stageDelay, 0, M.collapse]))
  const width = collapsedW + (OPEN_W - collapsedW) * wf

  // Height: opening waits one stage delay and bounces; closing goes first, no bounce.
  const hSteps = []
  const events = [...openChanges.map(([x, , v]) => ['open', x, v]), ...changes(spec.pane0 || 'ask', pane).map(([x, , v]) => ['pane', x, v])]
    .sort((a, b) => a[1] - b[1])
  for (const [kind, x, v] of events) {
    if (kind === 'open') hSteps.push(v ? [x + M.stageDelay, bodyOf(at(x, spec.pane0 || 'ask', pane)), M.expand] : [x, 0, M.collapseHeight])
    else if (at(x, spec.open0 || false, open)) hSteps.push([x, bodyOf(v), M.expand])
  }
  const bodyH = track(t, spec.open0 ? bodyOf(spec.pane0 || 'ask') : 0, hSteps)
  const radiusF = track(t, spec.open0 ? 1 : 0, openChanges.map(([x, , v]) => v ? [x + M.stageDelay, 1, M.expand] : [x, 0, M.collapseHeight]))

  // Clock: shows while recording and collapsed (fades with the recording change; snaps on open/close).
  const recStart = rec.find(([, v]) => v)?.[0]
  const clockSec = spec.rec0 ? (spec.clock0 || 0) + t : recStart != null ? t - recStart : 0
  let clockOp = recNow && !openNow ? 1 : 0
  if (recNow && !openNow) {
    const lastRecOn = [...rec].reverse().find(([x, v]) => v && x <= t)
    const lastClose = [...openChanges].reverse().find(([x, , v]) => !v && x <= t)
    if (lastRecOn && (!lastClose || lastRecOn[0] > lastClose[0])) clockOp = M.collapse(t - lastRecOn[0])
  } else if (!recNow && !openNow) {
    const lastRecOff = [...rec].reverse().find(([x, v]) => !v && x <= t)
    if (lastRecOff) clockOp = 1 - clamp(M.collapse(t - lastRecOff[0]))
  }

  // Glow: Ask / Notes open with the card's height open; eases out 0.35 s.
  const glowOn = (tt) => {
    const o = at(tt, spec.open0 || false, open)
    const lastOpen = [...openChanges].reverse().find(([x, , v]) => v && x <= tt)
    const heightOpen = o && (!lastOpen || tt >= lastOpen[0] + M.stageDelay)
    return heightOpen && isTabbed(at(tt, spec.pane0 || 'ask', pane))
  }
  const glowTimes = [...openChanges.flatMap(([x]) => [x, x + M.stageDelay]), ...pane.map(([x]) => x)].sort((a, b) => a - b)
  const glowSteps = []
  let gl = glowOn(-1)
  for (const x of glowTimes) { const v = glowOn(x); if (v !== gl) { glowSteps.push([x, v ? 1 : 0, easeOut(0.35)]); gl = v } }
  const glow = clamp(track(t, glowOn(-1) ? 1 : 0, glowSteps))

  // Voice drives the waveform (0.1 s ease) and the glow (0.2 s) — sampled smooth already.
  const level = recNow ? (spec.level || voiceLevel)(t) : 0

  // Reveal: 30 ms after the card expands (isExpanded, not pinned panes).
  const lastOpen = [...openChanges].reverse().find(([x]) => x <= t)
  const revealOn = openNow ? (lastOpen ? lastOpen[0] + 0.03 / SPEED : -10) : null
  const revealOff = !openNow && lastOpen ? lastOpen[0] : null

  return {
    t, level, width, bodyH, radiusF, glyph, recBoxW, stopLabel, recordHover, chevronHover, glow,
    clock: { text: fmt(clockSec), opacity: clockOp },
    chevronRot: openNow ? 180 : 0,
    openNow, paneNow, recNow, procNow, revealOn, revealOff,
  }
}

/** Pipeline page crossfade (contentTransition): in 0.15 s, out 0.10 s, overlapping. */
export function paneOpacity(t, tIn, tOut) {
  const i = tIn == null ? 1 : M.contentIn(t - tIn)
  const o = tOut == null ? 0 : M.contentOut(t - tOut)
  return clamp(i * (1 - o))
}
