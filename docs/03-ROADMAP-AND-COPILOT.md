# Phase 0 — Roadmap and GitHub Copilot Collaboration
Date: 2026-12-22 | Working plan

## Phase 0 (this documentation)
- Define MVP scope, audience, success criteria, architecture and zero-spend guardrails.
- Perform static audit and record known risks.
- Hand off a clearly bounded implementation plan.

## Phase 1 — Stabilize before cloud launch
- Initialize Git locally, add .gitignore and preserve baseline without overwriting prior files.
- Add tests for summarizer, quiz correctness, date logic, storage/error handling.
- Add local data export/import, input validation, accessible states and honest feature wording.
- Audit UI responsive behavior, accessibility, localStorage private-data notice.
- Produce reproducible manual smoke checklist.

## Phase 2 — Public static deployment
- Select free static host after verifying terms.
- Create repository and deploy existing HTML/CSS/JS (no Python backend required).
- Add basic CI checks, publish version, test rollback and public/mobile access.
- Invite 10 testers and document feedback.

## Phase 3 — Learn production engineering
- Refactor app.js into modules without regression.
- Add versioned storage/schema migration, incident debugging and privacy documentation.
- Understand HTTP requests, caching/CDN, DNS, TLS, security policies, CI/CD.

## Phase 4 — Optional AI experiments
- Compare free/quota-restricted LLM options; prototype serverless proxy with server-side rate limits.
- Keep local feature fallback; no mandatory signup or billing.
- Only later consider auth, Postgres, RAG and cloud file processing.

## Copilot working agreement
- Project owner sets feature objectives; ChatGPT audits/architects/reviews; Copilot can implement scoped changes in VS Code.
- Assign one file/worktree/branch at a time; avoid parallel edits to same file.
- Before coding: read docs/00-PRODUCT-REQUIREMENTS.md, docs/01-TECHNICAL-AUDIT.md, docs/02-ARCHITECTURE-AND-ZERO-COST.md.
- Preserve existing features. Never introduce paid services, API keys, mandatory login or silent network calls.
- For each feature: summarize approach, write code, add tests, demonstrate, commit with descriptive message.
- Do not commit .env, API keys, private uploaded notes or browser data.

## Suggested first Copilot task (not executed)
"Read all docs in docs/. Perform read-only audit of the existing app. Propose a list of reproducible bugs, security/accessibility issues and 5 high-value tests. Do not rewrite the app or change files until a plan is reviewed. Keep zero-cost/local-first constraints."

## Definition of done
- Existing behavior preserved; mobile and accessibility verified.
- Tests pass; no new dependencies without reason.
- No paid cloud product or billing risk.
- Document changes, limitations and fallback.
