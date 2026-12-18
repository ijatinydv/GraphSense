# Instructions for the GraphSense coding agent

Work at this repository root. Read README.md, docs/idea.md, docs/architecture.md, docs/verification.md, PHASES.md and docs/progress.md before editing. User instructions take priority. Use the executing-plans skill when available. Work sequentially.

## One phase per request

Before implementing any phase, read [the design specification](docs/design.md) and [performance plan](docs/performance.md). Apply V10 to every new screen from its first commit. Check the relevant V11 budgets as features land. Record real evidence in the progress log. Keep the main graph visible and usable on short screens without blocking reflow or zoom.

1. Run `git status --short --branch` and `git log -5 --oneline`. Preserve unrelated changes. Inspect the actual implementation before relying on checkboxes.
2. Select the requested phase or the first unfinished one. Verify prerequisites. Reuse existing work. If a previous gate is incomplete, report the exact gap and fix it within scope before claiming dependent work.
3. For each chunk, write the smallest relevant failing test, run it and confirm the failure reason. Implement, then rerun it and the checks in tests/README.md. For docs or setup, use direct inspection and command checks instead. No false green results from skipping tests.
4. Tick the chunk in PHASES.md only once verified. Record the command, outcome and any manual evidence in docs/progress.md. Include these edits in the same commit. Mark a phase complete only after its exit gate passes. If credentials, a device or a reviewer are unavailable, distinguish unverified checks from failures. Complete independent work within that phase.
5. Stop at the phase boundary. Report what changed, commands and results, commit hashes, unresolved risks and the next phase. Never claim user validation based on simulation.

## Commit discipline

One meaningful, independently reviewable change per commit. Each lettered chunk is a suggested commit boundary. Split distinct improvements or fixes into additional tested commits. No empty commits, time-based snapshots or giant phase dumps. Use imperative Conventional Commits and describe the behaviour. Add a short body for trade-offs, test evidence or non-obvious decisions.

Example after the first graph contract change, assuming these files are the only intended changes:

~~~powershell
git add -- src/graph/schema.ts tests/unit/schema.test.ts PHASES.md docs/progress.md
git diff --cached --check
git diff --cached
git commit -m "feat(graph): reject ambiguous axes and invalid point order"
git log -1 --oneline
git status --short
~~~

Review staged paths first. Never include other people's changes, credentials, local photos or generated builds. Do not rewrite history, backdate, change identity, push, deploy, post or submit without authorization. Keep the lockfile. Credit tools and dependencies as they are adopted.

## Guardrails

- Ship the sample-to-audio path early. Keep every interaction keyboard accessible. Use real controls and visible focus.
- Maintain one reviewed graph revision for all outputs. Editing invalidates stale playback, answers, cached exports and board instructions.
- No silent guessed coordinates, unsolicited answers, hidden network uploads or replacement of a failed scan with sample data.
- Stay within docs/idea.md. Avoid adding accounts, databases, custom hardware dependencies or extra services without a demonstrated need.
