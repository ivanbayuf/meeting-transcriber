// Renders every clip to docs/preview/<id>.gif: frames via headless Chrome,
// then frames2gif.swift (ImageIO, no ffmpeg). Needs the dev server running:
//   npm run dev -- --port 5179   then   node scripts/render.mjs
import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '../../docs/preview')
const FPS = 25, WIDTH = 880
const url = process.env.URL || 'http://localhost:5179/?solo'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1328, height: 720 }, deviceScaleFactor: 1 })
await page.goto(url)
await page.waitForFunction(() => window.__seek)
const clips = await page.evaluate(() => window.__clips)
mkdirSync(out, { recursive: true })
for (const { id, duration } of clips) {
  const dir = mkdtempSync(join(tmpdir(), `clip-${id}-`))
  const n = Math.round(duration * FPS)
  const stage = page.locator('#stage')
  for (let i = 0; i < n; i++) {
    await page.evaluate(([id, t]) => new Promise((r) => { window.__seek(id, t); requestAnimationFrame(() => requestAnimationFrame(r)) }), [id, i / FPS])
    await stage.screenshot({ path: join(dir, `${String(i).padStart(4, '0')}.png`) })
  }
  execFileSync('swift', [join(here, 'frames2gif.swift'), dir, join(out, `${id}.gif`), String(FPS), String(WIDTH)], { stdio: 'inherit' })
  rmSync(dir, { recursive: true })
  console.log(`${id}.gif (${n} frames)`)
}
await browser.close()
