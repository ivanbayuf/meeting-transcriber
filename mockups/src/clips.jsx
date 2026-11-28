// The clips, 4 s each. Each `frame(t)` is pure, and every clip ends on its
// first frame (idle island, cursor at rest, camera close) so it loops seamlessly.
import { M, bezier, bezierRaw, spring, springRaw, track, at, clamp, mix } from './engine.js'
import { islandAt, paneOpacity } from './islandState.js'
import { AskPage, NotesPage, ProcessingPage, ReviewPage, SuccessPage, stagger } from './Island.jsx'
import { CAM } from './Mac.jsx'
import { MEETING } from './NotionWindow.jsx'

const D = 4
// Cursor follows its target on a critically damped spring: velocity carries
// through each waypoint, so the pointer never stops dead mid-path.
const follow = springRaw(0.4, 0)
// Strong ease-in-out for on-screen movement (Emil): the camera.
const camEase = bezierRaw(0.77, 0, 0.175, 1, 1)

/** targets: [[t, x, y]] (the first is the rest position); clicks dip the pointer. */
function cursorAt(t, targets, clicks = []) {
  const [, x0, y0] = targets[0]
  const x = track(t, x0, targets.slice(1).map(([ts, x]) => [ts, x, follow]))
  const y = track(t, y0, targets.slice(1).map(([ts, , y]) => [ts, y, follow]))
  let press = 0
  for (const c of clicks) {
    if (t >= c - 0.05 && t < c) press = Math.max(press, (t - (c - 0.05)) / 0.05)
    else if (t >= c && t < c + 0.1) press = Math.max(press, 1 - (t - c) / 0.1)
  }
  return { x, y, press }
}

function camAt(t, moves = [[0, CAM.close]]) {
  let c = moves[0][1]
  for (let i = 1; i < moves.length; i++) {
    const [t0, from] = moves[i - 1], [t1, to] = moves[i]
    if (t >= t1) { c = to; continue }
    if (t > t0 && from !== to) {
      const f = camEase((t - t0) / (t1 - t0))
      c = { s: from.s * Math.pow(to.s / from.s, f), cx: mix(from.cx, to.cx, f), cy: mix(from.cy, to.cy, f), rx: mix(from.rx, to.rx, f), ry: mix(from.ry, to.ry, f) }
    } else c = from
    break
  }
  return c
}

// Radio dot (RadioDot.swift): in = spring(0.35, 0.5), out = easeIn 0.12; whole radio pops 0.82 → 1.
const dotIn = spring(0.35, 0.5), dotOut = bezier(0.42, 0, 1, 1, 0.12), bouncy = spring(0.5, 0.3)
const popIn = 0.08 / 1.5
const pop = (dt, on) => (dt < 0 ? 1 : dt < popIn ? mix(1, on ? 0.82 : 1, dt / popIn) : mix(on ? 0.82 : 1, 1, bouncy(dt - popIn)))

// ---------------------------------------------------------------------------
// Ask

const SUGGESTIONS = [
  'What’s the Q1 budget decision?',
  'Who owns the landing page test?',
  'What are the launch risks?',
  'When is the next check-in?',
]

const ANSWERS = {
  owner: {
    text: 'Maya owns the landing page test. She’ll set up the two hero variants and share first results by Friday.',
    sources: [['06:41', 'Maya, can you own the landing page test?'], ['06:48', 'Sure, I’ll set up both hero variants and share results Friday.']],
  },
  budget: {
    text: 'You agreed to move $8k from paid social to search for Q1, and to look at spend again in two weeks.',
    sources: [['04:12', 'Let’s move eight thousand from paid social into search for Q1.']],
  },
  cvr: {
    text: 'Landing page CVR fell to 2.1% last month.\n\nNot from the meeting: CVR (conversion rate) is the share of visitors who sign up or buy.',
    sources: [['02:05', 'Landing page CVR dropped to 2.1% last month.']],
  },
}

/** mode 'suggest' picks from the Suggestions list; 'type' types `question` and presses Return. */
function askClip({ id, title, mode, question, answer, clock0 }) {
  const START = [898, 72]
  const openT = 0.4
  const typeStart = 0.9, cps = 48
  const askT = mode === 'suggest' ? 1.3 : typeStart + question.length / cps + 0.12
  const answerT = askT + (mode === 'suggest' ? 0.6 : 0.5)
  const closeT = 3.3
  const targets = [[0, ...START], [0.05, 898, 16]]
  if (mode === 'suggest') targets.push([0.5, 869, 94], [0.95, 800, 158])
  else targets.push([0.45, 700, 276])
  targets.push([3.0, 898, 340], [3.4, ...START])
  const clicks = mode === 'suggest' ? [openT, 0.85, askT] : [openT, 0.8]

  const spec = {
    rec0: true, clock0, open0: false, pane0: 'ask',
    open: [[openT, true], [closeT, false]],
    chevronHover: [[0.27, 1], [openT, 0]],
  }

  return {
    id, title, duration: D,
    frame(t) {
      const s = islandAt(t, spec)
      const st = (i) => stagger(i, s.revealOn, s.revealOff, t)
      const listOpen = mode === 'suggest' && t >= 0.85 ? clamp(t < askT ? M.contentIn(t - 0.85) : 1 - M.contentOut(t - askT)) : 0
      const typed = mode === 'type' ? question.slice(0, clamp(Math.floor((t - typeStart) * cps), 0, question.length)) : ''
      const input = t < askT ? typed : ''
      const asked = t >= askT
      const focusT = mode === 'type' ? 0.8 : openT + 0.1
      const a = {
        st, t,
        suggestions: SUGGESTIONS, suggestionsOpen: listOpen,
        hoverSuggestion: mode === 'suggest' ? at(t, -1, [[1.08, 0], [1.16, 1]]) : -1,
        dropHover: mode === 'suggest' ? at(t, 0, [[0.72, 1], [1.0, 0]]) : 0,
        question: asked ? question : null,
        qShown: clamp(M.bubble(t - askT), 0, 1.05),
        replyShown: clamp(M.bubble(t - askT - 0.12 / 1.5), 0, 1.05),
        answer: t >= answerT ? answer : null,
        answerF: M.bubble(t - answerT),
        follow: M.tabSwap(t - answerT - 0.02),
        input,
        focused: t >= focusT ? clamp(M.contentIn(t - focusT)) : 0,
        caret: t >= focusT && !asked,
        canSend: input.trim() ? M.bubble(t - typeStart) : 0,
        // Return sends: the send button takes the press.
        sendPress: mode === 'type' && t >= askT - 0.05 && t < askT + 0.1 ? 1 : 0,
      }
      s.tabs = s.openNow ? { selected: 0, opacity: 1 } : null
      s.panes = s.openNow ? [{ key: 'ask', opacity: 1, node: <AskPage a={a} /> }] : []
      return { cam: camAt(t), island: s, cursor: cursorAt(t, targets, clicks) }
    },
  }
}

// ---------------------------------------------------------------------------
// Record → Saved: record, voice, stop, transcribe, summarise, upload.

function recordClip() {
  const T = { rec: 0.4, stop: 1.75, summ: 2.1, review: 2.4, upload: 2.75, success: 3.1, close: 3.45 }
  const START = [640, 80]
  const targets = [[0, ...START], [0.05, 645, 16], [0.5, 652, 74], [1.35, 600, 16], [2.35, 861, 115], [3.15, ...START]]
  const spec = {
    rec0: false,
    rec: [[T.rec, true], [T.stop, false]],
    proc: [[T.stop, true], [T.review, false], [T.upload, true], [T.success, false]],
    open0: false,
    // Processing / review / success pin the card open; it closes once the pointer leaves.
    open: [[T.stop, true], [T.close, false]],
    pane0: 'ask',
    pane: [[T.stop, 'processing'], [T.review, 'review'], [T.upload, 'processing'], [T.success, 'success'], [T.close, 'ask']],
    recordHover: [[0.27, 1], [0.62, 0], [1.6, 1], [2.45, 0]],
  }
  return {
    id: 'record', title: 'Record → Saved', duration: D,
    frame(t) {
      const s = islandAt(t, spec)
      const stage = t < T.summ ? 'Transcribing…' : 'Summarizing…'
      s.tabs = null
      s.panes = s.openNow ? [
        { key: 'p1', opacity: paneOpacity(t, T.stop, T.review), node: <ProcessingPage t={t} stage={stage} then="Then: Notion" /> },
        { key: 'rv', opacity: paneOpacity(t, T.review, T.upload), node: <ReviewPage title={MEETING.title} details="5 key points · 3 action items · 2 decisions"
          uploadHover={t >= 2.6 && t < T.upload ? 1 : 0} uploadPress={t >= T.upload - 0.05 && t < T.upload ? 1 : 0} /> },
        { key: 'p2', opacity: paneOpacity(t, T.upload, T.success), node: <ProcessingPage t={t} stage="Saving to Notion…" /> },
        { key: 'ok', opacity: paneOpacity(t, T.success, null), node: <SuccessPage /> },
      ].filter((p) => p.opacity > 0) : []
      return { cam: camAt(t), island: s, cursor: cursorAt(t, targets, [T.rec, T.stop, T.upload]) }
    },
  }
}

// Open in Notion: Saved → ↗ → the page the app wrote → close.

function notionClip() {
  const T = { saved: 0.1, open: 0.55, collapse: 1.0, close: 2.6 }
  const START = [900, 92]
  const targets = [[0, ...START], [0.15, 910, 48], [0.75, 760, 560], [2.2, 276, 103], [2.75, ...START]]
  const spec = {
    rec0: false, open0: false, pane0: 'ask',
    open: [[T.saved, true], [T.collapse, false]],
    pane: [[T.saved, 'success'], [T.collapse, 'ask']],
  }
  const winIn = bezierRaw(0.23, 1, 0.32, 1, 0.3), winOut = bezierRaw(0.23, 1, 0.32, 1, 0.18)
  const scrollEase = bezierRaw(0.77, 0, 0.175, 1, 0.9)
  return {
    id: 'notion', title: 'Open in Notion', duration: D,
    frame(t) {
      const s = islandAt(t, spec)
      const c = cursorAt(t, targets, [T.open, T.close])
      s.tabs = null
      s.panes = s.openNow ? [{ key: 'ok', opacity: paneOpacity(t, T.saved, null),
        node: <SuccessPage linkHover={t >= 0.38 && t < 0.8 ? 1 : 0} linkPress={t < 0.8 ? c.press : 0} /> }] : []
      const i = winIn(t - T.open - 0.05), o = winOut(t - T.close)
      const notion = t > T.open + 0.05 && t < T.close + 0.2 ? {
        opacity: clamp(i * (1 - o)), scale: mix(0.96, 1, i) * mix(1, 0.97, o),
        scroll: 260 * scrollEase(t - 1.2), closeHover: t >= 2.45 ? 1 : 0,
      } : null
      const cam = camAt(t, [[0, CAM.close], [T.open, CAM.close], [T.open + 0.8, CAM.wide], [T.close + 0.1, CAM.wide], [T.close + 0.95, CAM.close]])
      return { cam, island: s, cursor: c, notion }
    },
  }
}

// ---------------------------------------------------------------------------
// Choose where notes go: Ask → Notes tab → pick each destination → back to Notion.

function exportClip() {
  const START = [867, 72]
  const picks = [[1.2, 1], [1.6, 2], [2.0, 3], [2.45, 0]] // [time, row]
  const openT = 0.4, tabT = 0.8, closeT = 2.95
  const rowY = [114, 154, 198, 238]
  const targets = [[0, ...START], [0.05, 867, 16], [0.5, 756, 52], [0.9, 690, 154], [1.3, 690, 198], [1.7, 690, 238], [2.1, 690, 114], [2.55, 917, 16], [3.05, ...START]]
  const spec = {
    rec0: false, open0: false, pane0: 'ask',
    open: [[openT, true], [closeT, false]],
    pane: [[tabT, 'outputs'], [closeT, 'ask']], // collapseNow resets to Ask
    chevronHover: [[0.27, 1], [openT, 0], [2.8, 1], [closeT, 0]],
  }
  return {
    id: 'export', title: 'Choose where notes go', duration: D,
    frame(t) {
      const s = islandAt(t, spec)
      const c = cursorAt(t, targets, [openT, tabT, ...picks.map(([x]) => x), closeT])
      const st = (i) => stagger(i, s.revealOn, s.revealOff, t)
      const swap = M.tabSwap(t - tabT)
      const dots = [0, 1, 2, 3].map((row) => {
        let v = row === 0 ? 1 : 0
        for (const [x, r] of picks) {
          if (t < x) break
          if (r === row && v < 0.5) v = dotIn(t - x)
          else if (r !== row && at(x - 0.001, 0, picks) === row) v = 1 - dotOut(t - x)
        }
        return v
      })
      const pops = [0, 1, 2, 3].map((row) => {
        let p = 1
        for (const [x, r] of picks) if (t >= x && (r === row || at(x - 0.001, 0, picks) === row)) p = pop(t - x, r === row)
        return p
      })
      // Rows tint under the pointer (instant, as in the app).
      const hovers = rowY.map((y, i) => (t > tabT && s.openNow && s.paneNow === 'outputs' && Math.abs(c.y - y) < (i === 0 || i === 3 ? 16 : 20) && c.x > 583 && c.x < 929 ? 1 : 0))
      s.tabs = s.openNow ? { selected: t < tabT ? 0 : swap, opacity: 1 } : null
      const focusT = openT + 0.1
      const askA = { st, t, suggestions: SUGGESTIONS, suggestionsOpen: 0, question: null, input: '', focused: t >= focusT ? clamp(M.contentIn(t - focusT)) : 0, caret: t >= focusT, canSend: 0, follow: 0 }
      s.panes = !s.openNow ? [] : t < tabT ? [{ key: 'ask', opacity: 1, node: <AskPage a={askA} /> }] : [
        { key: 'ask', opacity: 1 - swap, dx: -10 * swap, blur: 2 * swap, node: <AskPage a={askA} /> },
        { key: 'notes', opacity: swap, dx: 10 * (1 - swap), blur: 2 * (1 - swap), node: <NotesPage st={st} dots={dots} pops={pops} hovers={hovers} /> },
      ].filter((p) => p.opacity > 0.001)
      return { cam: camAt(t), island: s, cursor: c }
    },
  }
}

export const CLIPS = [
  recordClip(),
  notionClip(),
  askClip({ id: 'suggest', title: 'Ask: suggestions', mode: 'suggest', question: SUGGESTIONS[1], answer: ANSWERS.owner, clock0: 612 }),
  askClip({ id: 'question', title: 'Ask: about the meeting', mode: 'type', question: 'What did we decide on the budget?', answer: ANSWERS.budget, clock0: 618 }),
  askClip({ id: 'cvr', title: 'Ask: what is CVR?', mode: 'type', question: 'What is CVR?', answer: ANSWERS.cvr, clock0: 605 }),
  exportClip(),
]
