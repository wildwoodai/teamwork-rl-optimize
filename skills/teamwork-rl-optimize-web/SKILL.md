---
name: teamwork-rl-optimize-web
description: >-
  RL-grounded autonomous optimization for web apps, SPAs, PWAs, and full-stack
  web services (React, Next.js, Vue, Svelte, Node/Bun/Cloudflare Workers) on
  Gemini 4 Neon exclusively. Launches a Flowbite + Tailwind Visual Project
  Manager in Antigravity's browser for benchmarkable discovery (Core Web Vitals
  LCP/INP/CLS/TTFB, bundle size, hydration, memory leaks, API/DB latency, and
  paid cloud/LLM/egress costs), tiered Option A/B/C Ultra 5x/20x cost
  estimates, Phase 0.5 Modest vs. Ambitious goals, lossless visual/media
  quality, and zero browser UI/a11y/console regressions via Playwright & Chrome
  DevTools MCP. Don't use for macOS, Windows, iOS, or pure backend/kernel repos
  (use the matching sibling skill).
---

# Web App & Full-Stack RL Optimization (`teamwork-rl-optimize-web`)

Specialized web application optimization workflow built on the core DuoDiscover + Teamwork RL engine in [teamwork-rl-optimize](../teamwork-rl-optimize/SKILL.md) (running **exclusively on Gemini 4 Neon** with `Model: "inherit"`).

> **Hard Guarantees:**
> 1. **Gemini 4 Neon Only** (`Model: "inherit"` across all subagents/teamwork roles).
> 2. **Lossless Visual, Media & Output Quality by Default:** Never silently degrade image/video compression quality (WebP/AVIF lossy drops), remove visual polish/animations, strip accessibility (`aria-*`), or drop features to boost Lighthouse/LCP without explicit user opt-in.
> 3. **Zero Web UI, Responsive & Runtime Regressions:** Desktop (`1440×900`) and mobile (`390×844`) layouts, interactive flows, auth/cookies, SSR hydration, a11y landmarks, and zero new console/network errors must remain 100% intact.

---

## 1. Shared Engine & Visual Project Manager Paths

All scripts live in the sibling core directory (`CORE=~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize`):
- Campaign CLI: `"$CORE/scripts/dd_campaign.py"` (pass `--platform web` on `record-discovery` and `init`)
- Visual Project Manager: `"$CORE/scripts/pm_server.py"` (Flowbite + Tailwind UI inside Antigravity's browser)

---

## 2. Phase 00 — Web App Discovery & Visual Project Manager

1. **Profile & Audit the Web App Across 3 Lenses (Benchmarkable Only!):**
   - **`codebase`:** Core Web Vitals (**LCP** ms, **INP** ms, **CLS**, **TTFB** ms), Lighthouse Performance score, JS/CSS gzipped bundle size (`KB`), SSR/hydration time, React/Vue/Svelte re-render count & main-thread long tasks, client canvas/WebGL/WASM FPS, API/GraphQL/SQL query p95 latency.
   - **`internal-resource`:** Browser JS heap growth & detached-DOM memory leaks (pair with `memory-leak-debugging`), server/Worker CPU-ms per request, build/HMR compile time, Redis/DB connection pool saturation.
   - **`external-provider`:** Paid LLM/AI API token spend, serverless/edge invocation & CPU billing, cloud DB read/write units (Firestore/BigQuery/Postgres), CDN/storage egress `MB` per session, paid third-party API calls & uncached polling/retries.
2. **Register Benchmarkable Catalog & Launch Visual Project Manager:**
   - Run `"$CORE/scripts/dd_campaign.py" record-discovery --campaign-dir .duodiscover --platform web --items '<JSON>' --options '<JSON>'`.
   - Present tiered options (e.g., **Option A**: query/caching/code-splitting/LCP tuning vs. **Option B**: everything in A + WASM/edge-caching/database engine rewrite vs. **Optimize Everything**).
   - Start `"$CORE/scripts/pm_server.py" --campaign-dir .duodiscover --port 0` as a daemon and open its URL in Antigravity's browser.

---

## 3. Phase 0 & Phase 0.5 — Web Baseline Parity & Modest vs. Ambitious Goals

1. **Capture Existing-State Web Baseline on Untouched $x_0$:**
   - **Unit & Integration Tests ($C_{\text{unit}}$):** Vitest / Jest / Bun test / pytest / Go test.
   - **Surrounding Web Features ($I_{\text{func}}$):** Every route, form submission, auth/session cookie flow, search/filter/sort, export/download, multi-tab sync (`BroadcastChannel`/IndexedDB), API response schema.
   - **Web UI, Responsive & A11y Parity ($I_{\text{UI}}$):** Playwright + Chrome DevTools MCP + Antigravity `browser` subagent (`Model: "inherit"`) capturing baseline screenshots at **`1440×900`** and **`390×844`**, computed layout/overflow checks, ARIA/keyboard-focus parity (pair with `a11y-debugging`), **0 new console errors**, **0 uncaught page errors**, **0 hydration mismatches**, and **0 new `>=400` network responses**.
   - **Lossless Visual & Output Quality ($I_{\text{qual}}$):** Pixel/visual diff within strict anti-aliasing tolerance, lossless image/export/canvas fidelity, unchanged LLM/API output quality on held-out evals.
2. **Measure Untouched Baseline ($\ge 2\times$) & Publish Phase 0.5 Goals to the Browser UI:**
   - Run `dd_campaign.py set-goals` with calibrated **Modest Goal** and **Ambitious Goal** (exact native units e.g. `-680 ms LCP` / `-240 KB bundle` / `-$14.50 per 1k requests` AND `%` improvement + rough Ultra 5×/20× weekly token % estimates, explicitly noting it could take far fewer or far more tokens).
   - User clicks their target goal inside the Flowbite + Tailwind Project Manager before RL starts.

---

## 4. Phase 1–4 — DuoDiscover RL Loop, Repair Loop & Victory Gate

1. **Fast Inner Loop Yardsticks:** Build fast local proxies (single-route Playwright trace, isolated component/query microbenchmark, bundle-size analyzer, or static SQL/API cost model) with a fast smoke assertion so broken UI edits die in seconds.
2. **Five-Stage Clean-Room Gate & Keep-Gains-Fix-Regressions Repair Loop:**
   - Enforce `C_unit ∧ I_func ∧ I_UI ∧ I_qual ∧ A_cleanroom` on every true evaluation (`record-eval`).
   - If a high-speedup edit (e.g., aggressive memoization, SSR streaming, virtualization, or lazy loading) breaks a modal, responsive layout, hydration, or adjacent route, route it through the bounded **Regression-Repair Worker** (max 3 attempts) to preserve the speedup while restoring 100% parity — or quarantine it!
   - Record crisp `"What Changed & Why"` cards via `dd_campaign.py document-win` for the Visual Project Manager.
3. **Phase 4 Victory Auditor Gate:**
   - Re-run full unit tests, repeated canonical benchmarks/Lighthouse traces ($\ge 2\text{–}3\times$ for Student-$t$ LCB), full Playwright E2E + visual screenshot diffing at desktop & mobile viewports, zero console/hydration/network errors, lossless quality checks, and `dd_campaign.py victory-check` before publishing.
