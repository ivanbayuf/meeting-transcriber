# Agent rules: meeting-transcriber

Read and follow the canonical shared rules before starting any task:
- Mac: `/Users/ivanbayu/code/product-workspace/global/standards/app-AGENTS.md`
- VPS / relative: `~/code/product-workspace/global/standards/app-AGENTS.md` (or your local `product-workspace` checkout)

Never edit source files directly yourself (Standing Rule #9) — always delegate via `delegate` / `hermes-delegate` per `multi-model-pipeline/SKILL.md` §3 & §8.
Any bug or fix on existing UI/code: Small → `glm-flash` (max 2 passes, park & ask if failed) · Medium UI → `agy-med --fallback "agy"` (park & ask before `claude`). Never delegate fixes on existing files to `ds-flash` (`ds-flash` is for brand-new features/screens only).
