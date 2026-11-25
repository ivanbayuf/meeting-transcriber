# Agent rules: meeting-transcriber

Process (read only the phase you're on): `/Users/ivanbayu/code/product-workspace/global/process/` → `prd.md`, `ux.md`, `ui.md`, `dev.md`
Who does each step: `/Users/ivanbayu/code/product-workspace/global/process/pipelines.md` · Logging: `/Users/ivanbayu/code/product-workspace/global/process/task-logs.md`

## Roles and where they write
- Product → `docs/product/` · prd.md (Parts A, C, D)
- UX → `docs/ux/` · ux.md
- UI → `docs/ui/` + UI code · ui.md
- Dev → app code + `docs/dev/` · dev.md + prd.md Part B
Write only in your area. Critiques → `docs/<role>/critiques/<YYYY-MM-DD>-<model>.md`. Decisions → `docs/decisions/log.md`.

## Every step
1. Read the latest entry of `docs/logs/<task-id>.md` first (create the file if the task is new).
2. Do the step. Save output to a file, not only in chat.
3. Append a log entry (format in task-logs.md). Always fill "Next".
4. Steps owned by another model in pipelines.md: run `delegate <alias> "<step>" --in <inputs> --out <file> --task <id>` (`--edit` for code). Critiques: `critique <file> --task <id>`. UX: do not use `critique`; run the two critics from pipelines.md with `delegate`. UI: no model critique.
   Run `delegate` and `critique` in the foreground and read the output only after the ✓/✗ line. If `delegate` is not found, use `~/.local/bin/delegate`. One `--in` per file. With `--edit`, `--out` is only a short summary: never point it at a file you want to keep.
   Failures, timeouts, and fallback: the multi-model-pipeline SKILL.md §4 is the only rule — pass each step's §3 fallback list to `delegate --fallback` and follow it; no second copy here.
5. Stop at gates. Only the user approves.

## Never
- Commit to `main`, push, merge, delete branches, or write to Notion unless the user asks for that action.
- Read `node_modules`, `ios/Pods`, `.expo`, `build`, `dist`, `android/.gradle`, lock files, or `graphify-out/` (except `GRAPH_REPORT.md`).
- Put secrets, tokens, or personal data in files, logs, or prompts.
- Send raw research data (interviews, participant details) to free models (Antigravity, NVIDIA/Nemotron, Agnes). Give them redacted summaries.
- Change an approved product, UX, or UI decision. Flag it and ask.
- Edit a contributor branch (`muse/*`, `claude/*`). Integrate on a separate branch.

## Context and tokens
- Check `graphify-out/GRAPH_REPORT.md` or query the graph before reading many files.
- One session per task. Logs hold paths and one-line summaries, never pasted content.
- UI work: follow the relevant design skills in `~/.claude/skills/` (e.g. `frontend-design`, `mobile-native`, `animate-expo`, `gestures`) by reading their SKILL.md.
- If RTK blocks a long file, read it with `rtk bypass cat <file>`. Never use `rtk bulk-read` (it sends files to Gemini).
- Log timestamps: get the real time by running `date "+%Y-%m-%d %H:%M"`. Never guess the time.
