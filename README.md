# Teamwork RL Optimization Suite (`teamwork-rl-optimize`)

> **A 5-skill Google Antigravity plugin for RL-grounded autonomous optimization on Gemini 4 Neon exclusively — combining DuoDiscover (`arXiv:2610.17184`), `/autoresearch` strategy escalation, an interactive Flowbite + Tailwind Visual Project Manager in Antigravity's browser, Phase 0.5 Modest vs. Ambitious goals, lossless quality & zero-regression UI parity, and opt-in Lean 4 / Alive2 desktop assembly verification (inspired by Tacit Research, Dec 2026).**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero%20(Python%203.9%2B)-brightgreen.svg)](skills/teamwork-rl-optimize/scripts/dd_campaign.py)
[![DuoDiscover](https://img.shields.io/badge/research-arXiv%3A2610.17184-b31b1b.svg)](https://arxiv.org/abs/2610.17184)
[![Tacit Research](https://img.shields.io/badge/assembly%20proofs-Tacit%20Research%20(Dec%202026)-0ea5e9.svg)](https://tacitresearch.com/blog/proved-faster-machine-code/)
[![Model: Gemini 4 Neon](https://img.shields.io/badge/model-Gemini%204%20Neon%20Only-4285F4.svg)](#installation)

---

## Five Specialized Skills (One Plugin)

| Slash Command / Skill | Target Platform | Specialized Tooling, Benchmarks & Parity Gates |
|---|---|---|
| **`/teamwork-rl-optimize`** | **Core Router · Backend · Servers · GPU/TPU Kernels · RL Pipelines** | Core DuoDiscover engine, multi-objective SLOs, database/serving/kernel benchmarks, shared Visual Project Manager; routes app repos to the 4 platform skills below |
| **`/teamwork-rl-optimize-macos`** | **macOS Desktop Apps** *(AppKit, SwiftUI, Metal, VideoToolbox, C++/Rust, Electron/Tauri)* | `xctrace`/Instruments/Metal Trace, 4K FPS & file-open latency, macOS XCUITest + `real-world-qa` temporal checks, `codesign`, **+ OPT-IN Lean 4 Arm64 Kernel-Checked Assembly Tier** (build-time `.s` substitution!) |
| **`/teamwork-rl-optimize-windows`** | **Windows Desktop Apps** *(WinUI 3, WPF, Win32/C++/Rust, DX12/MediaFoundation, Electron/Tauri)* | `wpr`/ETW/PIX/PerfView, DXGI pacing, FlaUI UIA3 + multi-DPI (`100%–200%`) + file-lock parity, **+ OPT-IN Assembly Tier** (Lean 4 on Windows ARM64; Alive2 LLVM-IR + Lean `bv_decide` on x86-64!) |
| **`/teamwork-rl-optimize-ios`** | **iOS & iPadOS Apps** *(SwiftUI, UIKit, Metal, AVFoundation, CoreML/ANE)* | `CADisplayLink` 60/120 Hz ProMotion hitches, cold/warm launch, **Jetsam memory ceiling**, thermal/battery, IPA size, XCUITest + `simctl` restoration |
| **`/teamwork-rl-optimize-web`** | **Web Apps, SPAs, PWAs & Full-Stack** *(React, Next.js, Vue, Svelte, Node/Bun/Workers)* | Core Web Vitals (**LCP, INP, CLS, TTFB**), Lighthouse, bundle/hydration, heap leaks, paid cloud/LLM/egress costs, Playwright + Chrome DevTools MCP desktop/mobile visual & a11y parity |

---

## Visual Project Manager Preview (`v2.2.0` · 5-Screen Architecture)

All screenshots below show an anonymized demo workspace (`Kestrel Analytics (Demo)`) inside Antigravity's browser across all **5 focused screens**:

### Screen 1 — Pick Options to Benchmark *(Zero Budget Committed Yet)*
![Screen 1: Pick Options to Benchmark](docs/screenshots/01-stage1-scope-selection.png)

### Screen 1 (Live) — Running Untouched Baselines Progress
![Screen 1 Live: Running Untouched Baselines Progress](docs/screenshots/02-stage2-running-baselines.png)

### Screen 2 — Measured Baselines & Expected Lossless ROI Table *(Cumulative Footer)*
![Screen 2: Measured Baselines & Expected Lossless ROI Comparison Table](docs/screenshots/03-stage3-roi-and-goals.png)

### Screen 2 (Lower) — Modest vs. Ambitious Auto-Configured Goals & Plain-English Assembly Explainer
![Screen 2 Lower: Modest vs. Ambitious Auto-Configured Goals](docs/screenshots/03b-stage3-modest-vs-ambitious-goals.png)

![Screen 2 Assembly Explainer: Plain-English 3-Card Guide & Candidate Pure-CPU Loops](docs/screenshots/03c-stage3-assembly-explainer.png)

### Screen 3 — Budget, Gemini 4 Neon Workers & Hard Caps *(Optional Fine-Tuning)*
![Screen 3: Optional Budget, Neon Workers & Hard Caps Fine-Tuning](docs/screenshots/04-stage3-assembly-and-sliders.png)

### Screen 4 — Live Benchmarks, Clean-Room Trajectory & Yardstick Fidelity
![Screen 4: Live Benchmarks & DuoDiscover RL Swarm](docs/screenshots/05-live-benchmarks-swarm.png)

### Screen 5 — Confirmed Lossless Optimizations & Documentation Feed
![Screen 5: Confirmed Lossless Optimizations & Docs](docs/screenshots/06-confirmed-wins-docs.png)

---

## What It Does

1. **Launches a 5-Screen Benchmark-First Visual Project Manager Inside Antigravity's Browser (`pm_server.py` + `pm_ui.html`):**
   - Replaces giant chat walls with an interactive dark/light visual dashboard at `http://127.0.0.1:<PORT>` auto-refreshing every 2.5s (without rebuilding DOM while dragging sliders or typing) and automatic reactive wakeup (`dd_campaign.py wait-for-selection`).
   - **Screen 1 — Pick Options to Benchmark *(Zero Budget Committed Yet!)*:** Displays every discovered **benchmarkable** optimization across **Codebase**, **Internal Resources**, and **External Paid Providers** with a brief explanation of what will be benchmarked, tiered **Option A / Option B / Option C** & **Select All** presets, and `🔒 Lossless Only` badges. Budget sliders and RL launch controls stay off Screen 1 — you simply click **`Run Baselines & Forecast ROI →`**, which immediately streams a live **`Running Untouched Baselines… (completed / total)`** progress bar and per-project `⏳ Running` / `✓ Done` chips (`dd_campaign.py baseline-progress`) while measuring untouched $x_0$ baselines (`≥ 4×` repeats for fast evals) **only on your selected options**.
   - **Screen 2 — Baselines, ROI Table & Goal *(Auto-Opens When Baselines Finish!)*:**
     - **Measured Baselines & Expected Lossless ROI Comparison Table:** Side-by-side columns (`Use` checkbox, `Optimization Target`, `Current Benchmark`, `Modest Expectation`, `Ambitious Expectation`, `ROI Verdict`), a one-click **`✓ Keep Recommended Only`** button to uncheck Low-ROI targets, and a dynamic **Cumulative Expected Gains** summary footer summing total Modest and Ambitious gains, hours, and rough Ultra 5×/20× estimates across checked rows.
     - **Recommended Goal Selector (Modest vs. Ambitious vs. Custom):** Clicking **Modest** or **Ambitious** automatically applies recommended per-project hours & Neon workers so you can click **`Confirm Budget & Launch RL Optimization`** right away — zero manual slider tuning required!
     - **Plain-English Assembly-Level Optimization Explainer** *(macOS & Windows ONLY — OFF by default)*: A clear 3-card jargon-free guide (*1. What does it actually do?*, *2. Why can't it silently break my app?*, *3. Should I turn it ON or leave it OFF?*), expandable candidate pure-CPU function & build-time `.s` linking panel, prerequisite alert, and explicit opt-in checkbox.
   - **Screen 3 — Budget & Workers *(Optional Fine-Tuning)*:** Completely optional — you don't need to touch anything here if you're happy with the Modest or Ambitious preset from Screen 2. Expand anytime to tweak per-project **Time Budget (`0.25h` steps)**, **Gemini 4 Neon Workers (`1–8`)**, **Hard Spend Caps (`Max Hours`, `Max Ultra %`)**, or quality policy overrides, plus one-click **`Apply Modest Preset`** / **`Apply Ambitious Preset`** reset buttons.
   - **Actionable Blocker Alerts + Cross-Screen Jump-to-Checkbox:** The primary CTA button is never silently disabled. If anything blocks clicking **`Run Baselines & Forecast ROI →`** or **`Confirm Budget & Launch RL Optimization`** (such as 0 rows checked or no Modest/Ambitious goal selected), an amber alert bar names every missing item with a one-click **`Jump to ... →`** button that switches to the right screen, scrolls directly to, focuses, and pulses the exact control.
   - **Screen 4 — Live Benchmarks & Swarm:** Hero KPI strip (Student-$t$ LCB gain, Zero-Regression & Lossless Quality shield, L1–L4 escalation & Bandit phase, Ultra 5×/20× burn vs cap), active Goal Progress Bar, live **SVG Benchmark Trajectory Chart** (with Baseline + Target Goal lines), Yardstick Kendall's $\tau$ fidelity panel, and the **Keep-Gains-Fix-Regressions** tracker.
   - **Screen 5 — Confirmed Wins & Docs (`document-win`):** Short visual documentation card (**What Changed**, **Why It Worked**, before → after delta pill, 5-gate parity badges, files modified) for every confirmed lossless speedup, plus `LESSONS.md` and a live **Mid-Run Steering** box writing straight to `MEMORY.md`.

2. **Constrained Lossless Zero-Regression RL Reward:**
   $$f(x) = \begin{cases} R_{\text{perf}}(x) & \text{if } C_{\text{unit}}(x)=1 \;\land\; I_{\text{func}}(x)=1 \;\land\; I_{\text{UI}}(x)=1 \;\land\; I_{\text{qual}}(x)=1 \;\land\; A_{\text{cleanroom}}(x)=1 \\ \bot & \text{otherwise (STRICTLY DISQUALIFIED — never promoted, never returned)} \end{cases}$$
   - **Lossless Output Quality by Default:** Never degrades visual, audio, numerical, or exported output quality without explicit user opt-in.
   - **Keep-Gains-Fix-Regressions Repair Loop:** Salvages lossless high-speedup edits that broke surrounding features or UI via bounded Regression-Repair Workers (max 3 attempts), or permanently quarantines unrepairable edits.
   - **Clean-Room Trust Boundary & Independent Victory Auditor:** SHA-256 content-hashed snapshots (zero inner-loop `git commit` friction), hash-chained `ledger.jsonl`, Student-$t$ LCB selection, and fresh-context end-to-end re-verification (`victory-check`).

3. **Runs Exclusively on Gemini 4 Neon (`Model: "inherit"`):**
   - Never downgrades subagents to Flash, Hydrogen, or Lite tiers; calibrates Ultra 5× / 20× estimates from Gemini 4 Neon API rates (`$3 / $0.15 / $15` per 1M tokens) and DuoDiscover Table 17 multi-agent burn.

---

## Installation & Quick Start

### Install All 5 Skills as One Antigravity Plugin (Recommended)
```bash
agy plugin install https://github.com/wildwoodai/teamwork-rl-optimize
```
Or clone directly into your global Antigravity plugins directory:
```bash
git clone https://github.com/wildwoodai/teamwork-rl-optimize.git \
  ~/.gemini/config/plugins/teamwork-rl-optimize
```
Start a new conversation in Antigravity App / IDE (or run `/skills reload` in CLI), select **Gemini 4 Neon**, and invoke the skill matching your app (`/teamwork-rl-optimize-macos`, `/teamwork-rl-optimize-windows`, `/teamwork-rl-optimize-ios`, `/teamwork-rl-optimize-web`, or `/teamwork-rl-optimize`).

### Preview the Flowbite + Tailwind Project Manager (Anonymized Demo)
```bash
python3 ~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize/scripts/pm_server.py --demo --port 8765
# Open http://127.0.0.1:8765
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
- **Google Antigravity & Google Research:** *Autonomous Codebase Optimization with Antigravity & Gemini* ([Blog, Dec 3, 2026](https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/)) & Antigravity `/teamwork` docs.
- **Tacit Research:** *Optimizing beyond the compiler with kernel-checked equivalence proofs* ([Dec 4, 2026](https://tacitresearch.com/blog/proved-faster-machine-code/)), building on **Google DeepMind & AWS Lean 4 Arm64 / LNSym**, **Lean 4 (Lean FRO)**, and **Alive2**.
- **`AndrewK404/autoresearch-v2` (MIT):** Strategy escalation ladder (L1–L4), numeric falsifiers, and cold-startable `MEMORY.md` / `LESSONS.md`.

---

## License

Released under the [MIT License](LICENSE) — Copyright (c) 2026 Wildwood AI.
