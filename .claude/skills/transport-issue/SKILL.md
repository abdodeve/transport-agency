---
name: transport-issue
description: Use when the user invokes /transport-issue with an issue number (issue-1, 3, 03) or asks to start, continue, redo or finish a numbered issue of the transport-agency MVP stored in docs/issues/.
argument-hint: issue-1 | 1 | 01
---

# transport-issue

Do exactly one issue from `docs/issues/`, spec-driven, then stop. The spec and plan are the source of truth; the issue file is the contract.

Input: `$ARGUMENTS`. Take the number, zero-pad to two digits (`NN`).

## 1. Load

1. Read `docs/issues/NN-*.md`. No match or no number: list `docs/issues/` and ask which one.
2. `Status: done`: ask whether to reopen. Stop until answered.
3. Read each issue in "Blocked by". Any not `done`: name it and ask whether to proceed. Stop until answered.
4. Read the plan task named on the issue's "Plan:" line, the plan's Global Constraints and the Review Focus lines for this task (`docs/superpowers/plans/2026-11-05-transport-agency-mvp.md`), and the spec sections it touches (`docs/superpowers/specs/2026-11-05-transport-agency-mvp-design.md`).
5. Read the existing code the task consumes. Interfaces differ from the plan: tell the user before going on.

## 2. Build

1. Announce in 3–5 lines: scope, files to touch. Set `Status: in progress`.
2. **REQUIRED SUB-SKILL:** Use superpowers:test-driven-development. Follow the plan's steps in order: failing test, watch it fail, implement, watch it pass.
3. Stay inside the issue. "Out of scope" lines are walls.

## 3. Close

1. **REQUIRED SUB-SKILL:** Use superpowers:verification-before-completion.
2. Run the area's checks: backend `cd backend && uv run pytest && uv run ruff check .`; mobile `cd mobile && npx jest && npx tsc --noEmit`; plus any command in the acceptance criteria.
3. Tick an acceptance box only with its evidence on screen. All ticked: `Status: done`. Otherwise stay `in progress` and list what is missing.
4. Report in a few lines: what was built, the real verification output, deviations from the plan, the next unblocked issue (from `docs/issues/README.md`).

## Rules

- One issue per invocation. Never begin the next.
- No commit, push or branch unless the user asks. A requested commit ends with the attribution line from the session's system reminder.
- Spec or plan wrong or ambiguous: stop and ask. When the user decides, update the spec and plan files too.
- UI strings are French, in `mobile/src/i18n/fr.ts`. Phone numbers always pass through `normalize_phone`.
- Dependencies not named in the plan need the user's approval first.

## Red flags

| Thought | Reality |
|---|---|
| "The next issue is tiny, I'll do it too" | One issue per invocation. |
| "Tests pass, I'll tick the rest of the boxes" | Each box needs its own evidence. |
| "The plan's signature is awkward, I'll change it" | Later issues depend on it. Ask. |
| "Blocked-by isn't done, but I can stub it" | Ask the user first. |
| "I'll write the code, then the test" | Test first, watch it fail. |
