# Phase 10 production engineering — baseline

Phase 9 final SHA e76e782ae14e42cf58ff44d07c0c939a7a67f4f3 CI 51257866099 success. Integrated local rerun PID 2624 exit 0: desktop/mobile pipeline, cache eviction 180, API quota pass. Production build 97 files, 7093846 bytes, largest PDF worker 2248830 bytes. Browser AI bundle excluded.

## Release blockers
- Security: review legacy DOM sinks, CSP compatibility, OAuth timeout and quota bypasses, account deletion races, secret scanning, dependency provenance. No full penetration test yet.
- Licensing: Phase 6 runtime/model provenance open; keep WebLLM excluded. Citation bundle transitive notices and IEEE CSL attribution, PDF.js and Three.js exact version/license audit pending.
- Performance: baseline file sizes only; measure initial requests, loading, 3D and low-end device behavior. PDF worker exceeds runtime offline cache per-resource cap.
- Accessibility: automated and manual keyboard, contrast, reduced motion and screen reader checks pending.
- Build: current wrangler static-only; CI does not run browser integration. Deploy job currently manually dispatchable on main; add explicit release lock. Existing Cloudflare dashboard auto-deploy configuration unverified.
- Cloud: verify actual account Free before any provisioning; API-only run_worker_first, ASSETS binding, DB binding, schema migration, APP_ORIGIN and OAuth secrets. Live HTTPS/OAuth/D1/concurrency/cross-device tests pending. No credentials in source. No paid plan or add-ons.

Official references: https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/d1/platform/pricing/ ; https://developers.cloudflare.com/workers/static-assets/binding/ ; https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ . Free limits 100k Worker requests/day, 10ms CPU, D1 5m reads and 100k writes/day, 5GB total, static requests unlimited. Spending limits on paid plans are not a substitute for staying Free.

Milestones: 10.1 baseline; 10.2 security/licenses; 10.3 performance; 10.4 accessibility; 10.5 build/deployment; 10.6 live free infrastructure; 10.7 release/rollback. Production remains unchanged.
