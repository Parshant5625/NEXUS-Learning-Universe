# Phase 0 — Existing Code Audit
Date: 2026-12-22
Source: direct read of project files. This is a static inspection, not comprehensive browser QA.

## Inventory
- index.html: single-page dashboard with tutor, summary, quiz, voice, syllabus modules.
- styles.css: UI and responsive design.
- app.js: 683-line monolithic JavaScript application, state and rendering.
- server.py: local HTTP static server on 127.0.0.1:8000, no-cache headers; no API/database.
- README.md: local run instructions.
- No package.json, test suite, project git repository, backend dependencies or deployed configuration discovered at initial scan.

## Real implementation
- tutorAnswer(): keyword/domain matching and prewritten templates; not an LLM.
- makeSummary(): sentence extraction based on token frequency, keywords and heuristic memory hooks.
- makeQuiz(): MCQ/fill-in/true-false by transforming supplied sentences and keywords; possible weak distractors.
- syllabus: CRUD-like in-memory state with browser localStorage persistence, confidence, deadlines and sorting.
- voice: browser speech APIs with browser-dependent support.
- localStorage key: ai-study-assistant-v1.
- rendering uses escapeHtml for visible text in inspected rendering paths.

## Known risks to test and fix
1. Product name may misleadingly imply real generative AI (clarify UI).
2. Invalid, short and ambiguous quiz inputs can lead to poor questions; audit blank answer index and duplicate options.
3. Input size, quota and localStorage errors should be handled defensively.
4. Date parsing/time zones can produce unexpected due-date behavior.
5. No user data backup/import mechanism confirmed.
6. No automated tests, dependency review, deployment or incident/rollback process.
7. No account-based cross-device sync (by design for v0).
8. Uploaded class notes should remain local by default; avoid accidental third-party transfer.

## Preserve
Existing polished dashboard, no-build architecture, rule-based functionality, local-first operation and no dependence on external paid services.

## Refactor later
Split monolithic app.js by feature, test pure functions, improve state schema migration, add accessibility/performance tests. Do not rewrite to React by default.

## Next verification
Run basic static checks, browser interaction smoke tests and mobile accessibility review before modifying code.
