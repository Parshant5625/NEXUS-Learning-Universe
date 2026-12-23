# Phase 0 — Architecture and Zero-Cost Deployment Design
Date: 2026-12-22 | Proposed, provider-dependent

## v0 baseline — genuinely no cloud backend
Browser --> HTTPS static host/CDN --> index.html + styles.css + app.js
Browser --> localStorage (local notes, syllabus and quiz)
Browser --> Web Speech API where supported (optional)
No account, database, API secret, GPU, Python production server or third-party AI needed.

Local development: python server.py serves files at http://127.0.0.1:8000.
Production: host static files directly. server.py is not deployed.

## Hosting shortlist
A. Cloudflare Pages free static hosting: preferred evaluation candidate; check build/file/deployment limits and current terms before signup.
B. GitHub Pages free: useful for noncommercial project demos; official service restrictions disallow primarily commercial SaaS/business sites. Do not assume suitable if monetized.
C. Alternative static providers can be evaluated if provider rules change.
Custom domain not required; use hosting subdomain. HTTPS should be provided.

## Future optional AI architecture
Browser -> server-side proxy/serverless endpoint -> selected LLM provider
Proxy: secrets, input validation, per-user quota, anonymous abuse defenses, hard cutoff, logging without personal note contents, provider error fallback.
Never call a key-bearing AI API directly from browser and never rely on frontend-only quotas.
If free quota exhausted, display graceful message or local deterministic summary; **no automatic billing**.
No guarantee free API allocations or free backends continue indefinitely.

## Optional cross-device sync
Add only when needed: Supabase Free Postgres/Auth with RLS and tested isolation. The free project may pause after inactivity, and service limits may change. Local mode must keep working.

## Threats
- Rate-limit bypass and free-quota exhaustion.
- Exposed API secrets; XSS through pasted study notes.
- Loss of localStorage on clearing browser history or switching devices.
- Unlicensed study materials or sharing private notes.
- Dependence on free-provider availability.
Mitigations: local-first MVP, explicit consent, backups, headers, validation, quota fail-closed, change log and fallback host strategy.

## Cost policy
1. Initial cost and mandatory ongoing cost both INR 0.
2. Do not add payment methods or enable services with automatic pay-as-you-go charges.
3. Do not upgrade paid tiers or add a chargeable domain.
4. When quota/time limit is hit, degrade/disable feature rather than incur charges.
5. Review provider plan and billing settings before every production integration.

## Deployment decision gate
Verify latest provider terms; create repository; scrub secrets; run smoke/security checks; connect free hosting; confirm public URL; test HTTPS, mobile, rollback and free usage dashboard.
