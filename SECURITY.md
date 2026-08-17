# SECURITY.md — Production Hardening Plan

This document is the **production-hardening & compliance blueprint** for the
TEDx BIT Jaipur Outreach Engine. It translates the security checklist into
concrete controls with status.

> Status legend: ✅ implemented now · 🟡 planned · 🔴 required before holding
> real user data or going fully public.

## 1. Input sanitization & injection prevention
- ✅ All UI text rendered via React (auto-escapes HTML); no `dangerouslySetInnerHTML`.
- ✅ Zod schema validates every speaker record on import.
- 🔴 Backend (if added): parameterized queries, allow-list validation on all routes, output-encode responses.

## 2. Authentication, authorization, roles & permissions
- 🔴 Use a proven auth library (Auth.js / managed IdP). Never roll your own crypto.
- 🔴 Roles: viewer / editor / admin, enforced server-side.

## 3. Session management & token expiry
- 🔴 HttpOnly, Secure, SameSite cookies; short access-token TTL + rotating refresh tokens; session revocation on logout.

## 4. Secrets management
- ✅ No secrets in client bundles; any API keys live server-side in `process.env` (never committed — `.env` is gitignored).
- 🔴 Use the platform secret store; rotate keys; never commit `.env`.

## 5. HTTPS, TLS, certificate rotation
- ✅ Served over HTTPS with managed auto-renewing certificates (Vercel).
- 🟡 Force HTTPS redirect + HSTS; TLS 1.2+ only; cert-expiry alerts.

## 6. Rate limiting & abuse prevention
- 🔴 Rate-limit endpoints (per-IP + per-user); cap any AI-provider spend; queue long jobs.

## 7. Dependency scanning & vulnerability patching
- ✅ Pinned patched Next.js ≥15.5.x (15.3.x has a deploy-blocking CVE).
- 🔴 Run `npm audit` in CI and fail on high/critical.

## 8. Multi-tenancy & data isolation
- 🟡 Scope every query by owner/tenant; never allow cross-tenant reads.

## 9. PII handling, data retention & deletion
- ✅ Contact details masked by default (`a•••••@…`).
- 🔴 Enumerate PII; define retention + automated deletion; support "delete my data".

## 10. Regulatory compliance (GDPR, HIPAA)
- 🟡 If EU users or health data: DPIA, lawful basis, consent management, BAA for HIPAA.

## 11. Audit trails & tamper-evident logging
- 🔴 Structured logs (request id, actor, action, outcome); append-only audit log for privileged actions.

## 12–17. Testing
- ✅ `npm run typecheck` gated in build.
- 🔴 Unit tests (Vitest/Jest) for scoring, parsing, sanitization.
- 🔴 Integration tests for API routes; E2E tests (Playwright) for key journeys.
- 🔴 Regression suite on every merge.
- 🟡 Load/stress tests (k6); chaos/resilience tests.
- 🔴 Coverage thresholds enforced in CI.

## 18. Code review & standards
- 🔴 Branch protection: require reviews + CI, no direct pushes to `main`; lint/format/typecheck in CI.

## 19. Error handling & graceful degradation
- ✅ AI/mock fallback when no key is set; central error boundary.
- 🔴 Never leak stack traces to clients; user-friendly error states + retry.

## 20. Retry with backoff & idempotency
- 🔴 Exponential backoff + jitter; idempotency keys on mutations.

## 21. Circuit breakers & fallback
- 🟡 Wrap external calls in circuit breakers; fail fast to cached/mock fallback.

## 22. Concurrency & race prevention
- 🔴 Atomic updates / transactions on writes; concurrency stress tests.

## 23. Caching strategy & invalidation
- ✅ Static assets + SSG pages cached aggressively; invalidation on write.

## 24–25. RTO / RPO & disaster recovery
- 🔴 Define RTO (≤4h) and RPO (≤5 min); automated backups + restore drills; multi-region failover.

## 26. Accessibility
- ✅ Semantic HTML; `prefers-reduced-motion` honored.
- 🟡 WCAG 2.1 AA: keyboard nav, focus states, contrast, alt text; axe in CI.

## 27. Architecture diagrams & ADRs
- 🟡 Maintain an ADR log (`docs/adr/`) capturing the *why* behind key decisions; keep an architecture diagram.

## Priority order
1. Foundations: secrets, dependency scanning, HTTPS, error handling, tests.
2. When user data arrives: auth + roles, sessions, rate limiting, PII/retention, audit logs.
3. Hardening: multi-tenancy, circuit breakers, caching, DR, accessibility, ADRs.

*Ship foundations first. Never add real user data without §2–§9.*
