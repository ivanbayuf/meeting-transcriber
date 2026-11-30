# Agent rules: meeting-transcriber

Read and follow the canonical shared rules before starting any task:
- Mac: `/Users/ivanbayu/code/product-workspace/global/standards/app-AGENTS.md`
- VPS / relative: `~/code/product-workspace/global/standards/app-AGENTS.md` (or your local `product-workspace` checkout)

Never edit source files directly yourself (Standing Rule #9) — always delegate via `delegate` / `hermes-delegate` per `multi-model-pipeline/SKILL.md` §3 & §8:
- **Minor** (static CSS/copy or 1-spot plain JS bug) → `glm-flash` (max 2 passes, park & ask if failed)
- **Medium** (UI animations/states or 2–3 UI components/files) → `agy-med --fallback "agy"` (sequential after Minor on same file)
- **High** (UI `>3` components / failed `agy-med` → `agy`, park & ask before `claude`; 3D/audio/auth/API/intermittent → Full Dev pipeline)
- **Critical ★** (`tokens.json` structure or failed High / 3 Dev rounds) → `claude-opus` (always ask first)
Never delegate fixes on existing files to `ds-flash` (`ds-flash` is for brand-new features/screens only).
