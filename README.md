# Teamwork RL Optimization Suite (`teamwork-rl-optimize`)

> **A native Google Antigravity MCP App Plugin & 5-skill RL optimization suite on Gemini 4 Neon exclusively — combining DuoDiscover (`arXiv:2610.17184`), `/autoresearch` strategy escalation, a 5-screen Wildwood Design System UI ([`wildwoodai/wildwood-design-system`](https://github.com/wildwoodai/wildwood-design-system) `v2027.4` Desktop, Side-Pane & Edge-to-Edge Mobile layouts) directly inside Antigravity's Side Pane & Sidebar with true two-way thread messaging (`app.sendMessage` + `MEMORY.md`), Phase 0.5 Modest vs. Ambitious goals, lossless quality & zero-regression UI parity, and opt-in Lean 4 / Alive2 desktop assembly verification (inspired by Tacit Research, Dec 2026).**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Antigravity MCP App](https://img.shields.io/badge/Antigravity-MCP%20App%20(SEP--1865)-1f5698.svg)](mcp_config.json)
[![Wildwood Design System](https://img.shields.io/badge/UI-Wildwood%20Design%20System%20v2027.4-091d38.svg)](https://github.com/wildwoodai/wildwood-design-system)
[![DuoDiscover](https://img.shields.io/badge/research-arXiv%3A2610.17184-b31b1b.svg)](https://arxiv.org/abs/2610.17184)
[![Model: Gemini 4 Neon](https://img.shields.io/badge/model-Gemini%204%20Neon%20Only-153d72.svg)](#installation--quick-start)

---

## Native Antigravity MCP App (`v3.1.0` · Desktop, Side-Pane & Mobile Layouts)

The Visual Project Manager runs as a **first-class Antigravity MCP App (`teamwork-rl-optimize_rlpm`)** opening directly in Antigravity's **Side Pane (`+` menu & live tool calls)** and **Left Sidebar** — styled strictly with [`wildwoodai/wildwood-design-system`](https://github.com/wildwoodai/wildwood-design-system) (`v2027.4`), audited with `0` static and `0` live computed-DOM violations across Desktop (`1440×900`), Narrow Side-Pane (`900×900`), and Mobile (`390×844`):

- **Wildwood Mobile Architecture (`<= 768px`, Mobile Laws 1–8):** Edge-to-edge chrome collapse (91.8% usable width on `390px`), sticky `56px` frosted mobile header, fixed 5-tab thumb-zone bottom navigation bar and opaque-frosted / Smoked Navy slide-out `<dialog>` drawer mounted outside `.mf-shell`, universal `44px` touch floor & `16px` iOS anti-zoom input floor, anti-crush SVG guard, auto-centered snap-scroll subnavs with dynamic edge fades, compact `2×2` KPI grids, symmetric 2-column action bars, and full-width mobile ROI cards.

- **Direct Two-Way Antigravity Thread Messaging (`app.sendMessage` + `app.updateModelContext`):** Clicking **`Run Baselines & Forecast ROI →`**, **`Confirm Budget & Launch RL Optimization`**, or posting inside the embedded **Live Thread Steering & Antigravity Chat** panel persists structured files (`benchmark_scope.json`, `user_selection.json`, `MEMORY.md`) AND immediately messages your active Antigravity thread so the agent proceeds automatically — no copy-pasting or browser tab switching!
- **Live Side-Pane Auto-Refresh (`open_rl_manager`):** Every time the agent records discovery, streams `baseline-progress`, publishes measured ROI & goals, logs clean-room evaluations, or documents a win, calling `open_rl_manager` refreshes the already-open Side Pane live.
- **Zero-Install Portable Bundle:** Ships pre-bundled `mcp-app/dist/app.html` (CSP-safe single-file HTML, ~405 KB) and `mcp-app/dist/server.mjs` (standalone Node ESM server), plus `pm_server.py` as an optional standalone browser fallback.

---

## Five Specialized Skills (One Plugin)

| Slash Command / Skill | Target Platform | Specialized Tooling, Benchmarks & Parity Gates |
|---|---|---|
| **`/teamwork-rl-optimize`** | **Core Router · Backend · Servers · GPU/TPU Kernels · RL Pipelines** | Core DuoDiscover engine, multi-objective SLOs, database/serving/kernel benchmarks, native `open_rl_manager` MCP App; routes app repos to the 4 platform skills below |
| **`/teamwork-rl-optimize-macos`** | **macOS Desktop Apps** *(AppKit, SwiftUI, Metal, VideoToolbox, C++/Rust, Electron/Tauri)* | `xctrace`/Instruments/Metal Trace, 4K FPS & file-open latency, macOS XCUITest + `real-world-qa` temporal checks, `codesign`, **+ OPT-IN Lean 4 Arm64 Kernel-Checked Assembly Tier** (build-time `.s` substitution!) |
| **`/teamwork-rl-optimize-windows`** | **Windows Desktop Apps** *(WinUI 3, WPF, Win32/C++/Rust, DX12/MediaFoundation, Electron/Tauri)* | `wpr`/ETW/PIX/PerfView, DXGI pacing, FlaUI UIA3 + multi-DPI (`100%–200%`) + file-lock parity, **+ OPT-IN Assembly Tier** (Lean 4 on Windows ARM64; Alive2 LLVM-IR + Lean `bv_decide` on x86-64!) |
| **`/teamwork-rl-optimize-ios`** | **iOS & iPadOS Apps** *(SwiftUI, UIKit, Metal, AVFoundation, CoreML/ANE)* | `CADisplayLink` 60/120 Hz ProMotion hitches, cold/warm launch, **Jetsam memory ceiling**, thermal/battery, IPA size, XCUITest + `simctl` restoration |
| **`/teamwork-rl-optimize-web`** | **Web Apps, SPAs, PWAs & Full-Stack** *(React, Next.js, Vue, Svelte, Node/Bun/Workers)* | Core Web Vitals (**LCP, INP, CLS, TTFB**), Lighthouse, bundle/hydration, heap leaks, paid cloud/LLM/egress costs, Playwright + Chrome DevTools MCP desktop/mobile visual & a11y parity |

---

## Midnight Navy · Frosted Glassmorphism MCP App Preview (`v3.0.0`)

All `2×` Retina screenshots below show the anonymized demo campaign (`Kestrel Analytics (Demo)`) across all **5 focused screens**, featuring both **Frost Light** and **Smoked Midnight Navy** rail modes, concentric floating capsule docks with monochrome Convex Squircle refraction, and zero Flowbite/Tailwind dependencies:

### Screen 1 — Pick Options to Benchmark *(Zero Budget Committed Yet)*
![Screen 1: Pick Options to Benchmark](docs/screenshots/01-stage1-scope-selection.png)

### Screen 2 (Live) — Running Untouched 4× Clean-Room Baselines
![Screen 2 Live: Running Untouched Baselines Progress](docs/screenshots/02-stage2-running-baselines.png)

### Screen 2 — Measured Baselines & Expected Lossless ROI Table *(Cumulative Footer)*
![Screen 2: Measured Baselines & Expected Lossless ROI Comparison Table](docs/screenshots/03-stage3-roi-and-goals.png)

### Screen 2 (Lower) — Modest vs. Ambitious Auto-Configured Goals & Plain-English 3-Card Assembly Explainer
![Screen 2 Lower: Modest vs. Ambitious Goals & Assembly Explainer](docs/screenshots/03b-stage3-goals-and-assembly.png)

### Screen 3 — Optional Budget, Gemini 4 Neon Workers & Hard Caps
![Screen 3: Optional Budget, Neon Workers & Hard Caps Fine-Tuning](docs/screenshots/04-stage3-budget-tuning.png)

### Screen 4 — Live Benchmarks, Clean-Room Trajectory & Yardstick Fidelity
![Screen 4: Live Benchmarks & DuoDiscover RL Swarm](docs/screenshots/05-live-benchmarks-swarm.png)

### Screen 5 — Two-Way Antigravity Thread Steering & Confirmed Lossless Wins *(Smoked Navy Rail)*
![Screen 5: Live Thread Steering & Confirmed Lossless Wins](docs/screenshots/06-confirmed-wins-and-thread.png)

### Mobile & Compact Side-Pane Layouts (`390×844` @ `2×` Retina · Wildwood Mobile Laws 1–8)

| Scope & Thumb-Zone Nav | Mobile ROI Cards | Compact `2×2` KPI Grid | Smoked Navy Slide-Out Drawer |
|---|---|---|---|
| ![Mobile Scope & Bottom Nav](docs/screenshots/07-mobile-scope-and-bottom-nav.png) | ![Mobile ROI Cards](docs/screenshots/08-mobile-roi-cards.png) | ![Mobile 2x2 KPIs](docs/screenshots/09-mobile-benchmarks-2x2-kpi.png) | ![Mobile Smoked Navy Drawer](docs/screenshots/10-mobile-navy-drawer.png) |

---

## What It Does

1. **5-Screen Benchmark-First Antigravity MCP App (`open_rl_manager` + `rlpm_post_steering`):**
   - **Screen 1 — Pick Options to Benchmark *(Zero Budget Committed Yet!)*:** Displays every discovered **benchmarkable** optimization across **Codebase**, **Internal Resources**, and **External Paid Providers**, tiered **Option A / B / C** presets, and `Lossless` badges. Clicking **`Run Baselines & Forecast ROI →`** persists `benchmark_scope.json`, switches immediately to live baseline tracking, and directly notifies your active Antigravity thread via `app.sendMessage()`.
   - **Screen 2 — Baselines, ROI Table & Goals:** Streams live **`Running Untouched 4× Clean-Room Baselines…`** progress, then renders the **Measured Baselines & Expected Lossless ROI Table** (`Keep` checkboxes, `Keep Recommended Only`, `Low ROI · Skip` flags, and dynamic **Cumulative Kept Scope** footer), side-by-side **Modest vs. Ambitious Goal** cards (auto-configuring recommended per-project budgets & Neon workers!), Custom Target override, and the **Plain-English 3-Card Assembly-Level Optimization Explainer** *(macOS & Windows only, OFF by default)*.
   - **Screen 3 — Budget, Neon Workers & Hard Caps *(Optional Fine-Tuning)*:** Pre-filled from your chosen goal; adjust individual `0.25h` Time Budgets, `1–8` Gemini 4 Neon workers, Hard Spend Caps (`Max Wall-Clock Hours`, `Max Weekly Ultra Quota %`), or lossless overrides anytime.
   - **Actionable Blocker Alerts + Cross-Screen Jump:** Primary CTAs are never silently disabled — missing prerequisites raise an amber alert bar above the floating capsule dock with one-click **`Jump to ... →`** links that navigate, scroll to, and highlight the exact missing control.
   - **Screen 4 — Live Benchmarks & Swarm:** Active Goal Progress Banner, 4-column KPI Strip (Baseline Median + noise $\hat{\sigma}$, Verified Best + Student-$t$ LCB, Swarm Phase & Ultra 5×/20× burn, Hash-Chained Ledger & Safety Gates), clean-room **SVG Benchmark Trajectory Chart**, Co-Discovered Yardsticks (`Eq. 1 Kendall's τ`), Bandit Directives, and the **Keep-Gains-Fix-Regressions** tracker.
   - **Screen 5 — Two-Way Live Thread Steering & Confirmed Wins:** Send live steering notes directly to your active Antigravity thread + `MEMORY.md`, push live campaign state into model context (`Sync Model Context`), browse documented lossless wins (`What Changed`, `Why It Worked`, 5-gate parity pills, modified files), and review `LESSONS.md`.

2. **Constrained Lossless Zero-Regression RL Reward:**
   $$f(x) = \begin{cases} R_{\text{perf}}(x) & \text{if } C_{\text{unit}}(x)=1 \;\land\; I_{\text{func}}(x)=1 \;\land\; I_{\text{UI}}(x)=1 \;\land\; I_{\text{qual}}(x)=1 \;\land\; A_{\text{cleanroom}}(x)=1 \\ \bot & \text{otherwise (STRICTLY DISQUALIFIED — never promoted, never returned)} \end{cases}$$
   - **Lossless Output Quality by Default:** Never degrades visual, audio, numerical, or exported output quality without explicit user opt-in.
   - **Keep-Gains-Fix-Regressions Repair Loop:** Salvages lossless high-speedup edits that broke surrounding features or UI via bounded Regression-Repair Workers (max 3 attempts), or permanently quarantines unrepairable edits.
   - **Clean-Room Trust Boundary & Independent Victory Auditor:** SHA-256 content-hashed snapshots (zero inner-loop `git commit` friction), hash-chained `ledger.jsonl`, Student-$t$ LCB selection, and fresh-context end-to-end re-verification (`victory-check`).

3. **Runs Exclusively on Gemini 4 Neon (`Model: "inherit"`):**
   - Never downgrades subagents to Flash, Hydrogen, or Lite tiers; calibrates Ultra 5× / 20× estimates from Gemini 4 Neon API rates (`$3 / $0.15 / $15` per 1M tokens) and DuoDiscover Table 17 multi-agent burn.

---

## Installation & Quick Start

### Install the MCP App Plugin & All 5 Skills in One Command (Recommended)
```bash
agy plugin install https://github.com/wildwoodai/teamwork-rl-optimize
```
Or clone directly into your global Antigravity plugins directory:
```bash
git clone https://github.com/wildwoodai/teamwork-rl-optimize.git \
  ~/.gemini/config/plugins/teamwork-rl-optimize
```
Requirements: **Node.js 18+** and **Python 3.9+** (zero runtime `npm install` or Python `pip install` needed — both `mcp-app/dist/app.html` and `mcp-app/dist/server.mjs` are pre-bundled).

1. Open a new Antigravity conversation, select **Gemini 4 Neon**, and invoke the skill matching your app (`/teamwork-rl-optimize-macos`, `/teamwork-rl-optimize-windows`, `/teamwork-rl-optimize-ios`, `/teamwork-rl-optimize-web`, or `/teamwork-rl-optimize`).
2. You can also open **Teamwork RL** anytime from Antigravity's **Side Pane `+` menu** (for two-way thread messaging) or **Left Sidebar**, and click **Demo** to explore the anonymized `Kestrel Analytics (Demo)` workspace.

### Optional: Rebuild MCP App UI / Server from Source
```bash
cd ~/.gemini/config/plugins/teamwork-rl-optimize/mcp-app
npm install
npm run build
```

### Run All Unit Tests
```bash
python3 ~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize/scripts/test_dd_campaign.py
python3 ~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize/scripts/test_lean_asm_gate.py
```

---

## Credits, Sources & Attribution

Full scholarly attributions live in [NOTICE](NOTICE):
- **DuoDiscover (`arXiv:2610.17184`):** Shubham Agarwal, Akshat Gupta, Mike Heddes, Dilara Soylu, Rui Meng, Patrick Tser Jern Kon, Jiefeng Chen, Mert Cemri, Shu Liu, Abe Gonzalez, Akanksha Jain, Bhavana Dalvi Mishra, Linfeng Song, Vilobh Meshram, Xiangru Tang, Jinsung Yoon, Aditya Parameswaran, Ion Stoica, Vahab Mirrokni, Burak Gokturk, Parthasarathy Ranganathan, Tomas Pfister, Nanyun Peng, and Chun-Liang Li ([arXiv:2610.17184](https://arxiv.org/abs/2610.17184), Oct 12, 2026).
- **Google Antigravity & Google Research:** *Autonomous Codebase Optimization with Antigravity & Gemini* ([Blog, Dec 3, 2026](https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/)) & Antigravity `/teamwork` + MCP Apps docs.
- **Design System:** [`wildwoodai/wildwood-design-system`](https://github.com/wildwoodai/wildwood-design-system) (Wildwood Design System `v2027.4` — Midnight Navy · Frosted Glassmorphism Desktop + Mobile Architecture).
- **Tacit Research:** *Optimizing beyond the compiler with kernel-checked equivalence proofs* ([Dec 4, 2026](https://tacitresearch.com/blog/proved-faster-machine-code/)), building on **Google DeepMind & AWS Lean 4 Arm64 / LNSym**, **Lean 4 (Lean FRO)**, and **Alive2**.
- **`AndrewK404/autoresearch-v2` (MIT):** Strategy escalation ladder (L1–L4), numeric falsifiers, and cold-startable `MEMORY.md` / `LESSONS.md`.

---

## License

Released under the [MIT License](LICENSE) — Copyright (c) 2026 Wildwood AI.
