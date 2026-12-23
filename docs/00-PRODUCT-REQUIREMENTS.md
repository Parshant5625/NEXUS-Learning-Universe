# AI Study Assistant — Product Requirements (Phase 0)
Date: 2026-12-22 | Status: Planning baseline | Owner: Project developer

## Mission
Build and publicly deploy a useful student learning workspace while learning real-world web engineering. Mandatory upfront cost INR 0; mandatory recurring cost INR 0. Revenue is optional, not a success metric.

## Audience and problem
Initial audience: college students, especially engineering students preparing from chapter notes, syllabi, and past questions. Fragmented workflows make revision, quiz practice and progress tracking inconvenient.

## Product promise
A fast, accessible, privacy-conscious study dashboard that remains functional without cloud AI or a paid account. Clearly distinguish deterministic study tools from generative AI.

## v0 public MVP — MUST
1. Tutor/study guidance labelled honestly as rule-based (never promise factual AI answers when no LLM is connected).
2. Paste text and produce an extractive summary, keywords, learning steps.
3. Produce and grade quizzes from pasted material; handle insufficient material gracefully.
4. Manage syllabus topics, completion states, confidence, deadlines and recommendations.
5. Responsive keyboard-accessible UI and helpful errors.
6. Browser-local persistence and export/import backup so students can retain their data.
7. Public HTTPS URL on no-cost static hosting; app works with backend down/offline after initial load where feasible.
8. Basic automated checks and deployment documentation.

## v0 should / later
- Browser TTS and speech input where supported, with fallback.
- Offline PWA and service worker only after cache/version tests.
- Usability feedback link; privacy statement and documentation.

## Explicitly OUT of scope for v0
- Mandatory accounts, server-side user profiles, paid tiers, payment provider, ads.
- Unlimited or guaranteed AI responses.
- Public file uploads, OCR, proprietary study materials shared with other users.
- Switching to React or implementing FastAPI solely for appearances.
- Always-on dedicated GPU, self-hosted laptop as production server.

## v1 candidate features (only with safe free quota)
- Optional cloud LLM tutor, source-grounded answers and refusal when quota exhausted.
- Opt-in authenticated sync, PDF handling, stronger question generation, analytics.
- These require separately reviewed provider conditions, privacy, abuse limits and zero-charge fail-closed behavior.

## Functional acceptance criteria
- All five current primary workflows operate on desktop and mobile.
- Quizzes have valid options/answers and do not crash on blank or unusual input.
- Data can be backed up and restored in a documented format.
- No API keys in frontend, repository or logs.
- No user sign-in required for basic features.
- Web site stays available without developer laptop; no billable resource is necessary.
- Product copy explicitly states when feature uses rule-based algorithms.

## Non-functional requirements
Security: encode user content on display; use CSP when feasible; validate inputs; dependencies audited; secrets excluded.
Privacy: local-first, minimal telemetry, clear storage disclosure and data removal.
Accessibility: semantic labels, keyboard operation, focus indicators, contrast and mobile layouts.
Reliability: graceful fallback on unavailable voice or optional cloud services.
Operations: version control, repeatable deployments, free-tier monitoring, rollback.

## Learning outcomes
Frontend rendering, browser persistence, HTML/CSS/JS, HTTP/HTTPS, DNS, CDNs, Git collaboration, unit and end-to-end tests, CI/CD, APIs, auth and databases in later phases.

## Success criteria (not revenue)
Public link; 10 real testers; feedback captured; zero spend; successful automated deploy; documented issue and fix; safe quota-failure behavior.

## Product decisions / unresolved
Approved: zero spending; public access; educational focus; monetization optional.
Proposed: preserve plain JS in v0 and ship early; revisit React/FastAPI after measurable need.
To validate: target user interview notes, product name, optional cloud provider, launch host, analytics/privacy choices.
No registrations, external services or paid plans are authorized by this document.
