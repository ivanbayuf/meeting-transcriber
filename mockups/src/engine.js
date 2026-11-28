// Pure functions of time, so every frame is deterministic and each clip loops exactly.

/** Every app motion plays 1.5× faster than in the app (demo pacing). */
export const SPEED = 1.5

/** SwiftUI .spring(duration:bounce:) as a 0→1 step response (mass 1, ζ = 1 − bounce). */
export function spring(duration, bounce = 0) {
  return springRaw(duration / SPEED, bounce)
}
/** Same spring at its literal duration (camera, cursor: demo-only motion). */
export function springRaw(duration, bounce = 0) {
  const w = (2 * Math.PI) / duration
  const z = 1 - bounce
  return (t) => {
    if (t <= 0) return 0
    if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t)
    const wd = w * Math.sqrt(1 - z * z)
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t))
  }
}
/** SwiftUI .spring(response:dampingFraction:). */
export const springRD = (response, damping) => spring(response, 1 - damping)

/** CSS cubic-bezier(x1,y1,x2,y2) over `duration` seconds. */
export function bezier(x1, y1, x2, y2, duration) {
  return bezierRaw(x1, y1, x2, y2, duration / SPEED)
}
export function bezierRaw(x1, y1, x2, y2, duration) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const sx = (u) => ((ax * u + bx) * u + cx) * u
  const sy = (u) => ((ay * u + by) * u + cy) * u
  return (t) => {
    if (t <= 0) return 0
    const x = t / duration
    if (x >= 1) return 1
    let u = x
    for (let i = 0; i < 8; i++) {
      const d = (3 * ax * u + 2 * bx) * u + cx
      if (Math.abs(d) < 1e-6) break
      u -= (sx(u) - x) / d
    }
    return sy(Math.min(1, Math.max(0, u)))
  }
}
export const easeOut = (d) => bezier(0, 0, 0.58, 1, d)
export const easeIn = (d) => bezier(0.42, 0, 1, 1, d)
export const easeInOut = (d) => bezier(0.42, 0, 0.58, 1, d)
export const linear = (d) => (t) => (t <= 0 ? 0 : Math.min(1, t / d))
export const instant = () => (t) => (t < 0 ? 0 : 1)

// The app's motion tokens (IslandMotion in NotchIslandView.swift).
export const M = {
  expand: spring(0.4, 0.38),
  collapse: spring(0.35, 0.28),
  expandWidth: spring(0.3, 0.3),
  collapseHeight: spring(0.28, 0),
  stageDelay: 0.063 / SPEED,
  glyph: spring(0.3, 0.2),
  contentIn: bezier(0.23, 1, 0.32, 1, 0.15),
  contentOut: bezier(0.23, 1, 0.32, 1, 0.1),
  tabSwap: spring(0.3, 0),
  press: bezier(0.23, 1, 0.32, 1, 0.1),
  bubble: spring(0.35, 0.25),
  hover: spring(0.25, 0.3),
}

/**
 * Additive keyframes, like SwiftUI's springs: each change eases in on its own
 * from wherever the value was, and overlapping changes add up.
 * steps: [[time, value, curve], ...]
 */
export function track(t, v0, steps) {
  let v = v0, prev = v0
  for (const [ts, val, curve] of steps) {
    v += (val - prev) * curve(t - ts)
    prev = val
  }
  return v
}

/** Discrete state: the last value whose time has passed. */
export function at(t, v0, steps) {
  let v = v0
  for (const [ts, val] of steps) if (t >= ts) v = val
  return v
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a, b, f) => a + (b - a) * f

/**
 * Speech-like audio level 0…1 (the recorder's perceptual dB level): syllables
 * inside words inside phrases, with pauses between phrases. Seeded, smooth.
 */
export function voiceLevel(t) {
  const n = (x) => Math.sin(x) * 0.5 + 0.5
  const phrase = n(t * 0.9 + 1.3) * n(t * 0.37 + 4.1)              // phrases ~3–7 s
  const gate = clamp((phrase - 0.18) * 3.2)                           // pauses between them
  const words = 0.55 + 0.45 * n(t * 4.3 + Math.sin(t * 1.7) * 2)      // word envelope
  const syll = 0.6 + 0.4 * Math.abs(Math.sin(t * 11.5 + Math.sin(t * 3.1) * 1.4))
  return clamp(gate * words * syll * 1.08)
}
