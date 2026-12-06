# teamwork-rl-optimize

> **Autonomous, RL-grounded full-app optimization for Google Antigravity `/teamwork` (Gemini 4 Neon exclusively) — combining DuoDiscover (`arXiv:2610.17184`), `/autoresearch` strategy escalation & living memory, tiered Ultra 5×/20× costed discovery menus, and a non-bypassable Lossless Quality + Zero-Regression UI/Feature Parity Loop.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero%20(Python%203.9%2B)-brightgreen.svg)](scripts/dd_campaign.py)
[![Based on DuoDiscover](https://img.shields.io/badge/research-arXiv%3A2610.17184-b31b1b.svg)](https://arxiv.org/abs/2610.17184)
[![Model: Gemini 4 Neon](https://img.shields.io/badge/model-Gemini%204%20Neon%20Only-4285F4.svg)](https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/)

---

## Why This Skill Exists

Autonomous coding and RL optimization loops routinely hit **four real-world failure modes**:

1. **The Evaluation Bottleneck & Goodhart's Law:** On real applications — desktop video/media engines, GPU/TPU kernels, serving stacks, databases, or RL pipelines — running a true benchmark takes **minutes to hours**. Standard loops stall waiting for evals, while static proxies fall prey to **reward hacking**.
2. **Tunnel Vision (Missing Expensive Resource & Provider Bottlenecks):** Most optimizers only tune a single file you point at instead of studying the entire app to find *every* worthwhile, objectively benchmarkable bottleneck across the codebase, local hardware resources, and paid external API/cloud providers.
3. **The "Faster Benchmark, Broken App / Degraded Output" Trap:** RL loops routinely chase a higher FPS or lower latency by silently **degrading visual/output quality** (dropping frames, lowering resolution/precision) or **breaking surrounding features and the user interface** that the narrow benchmark didn't test.
4. **Opaque Quota Burn:** Multi-agent search can quietly consume a huge share of a weekly subscription quota unless the user sees upfront wall-clock hours, **Gemini Ultra 5× / 20× weekly quota %** estimates, and tiered **Option A / Option B** scope-vs-cost choices with enforceable hard caps.

**`teamwork-rl-optimize`** solves all four in a single drop-in Antigravity skill + zero-dependency Python engine (`scripts/dd_campaign.py`).

---

## What It Does

- **Visual Flowbite + Tailwind Project Manager Inside Antigravity's Browser (`scripts/pm_server.py` + `scripts/pm_ui.html`):**
  - Eliminates giant text walls in chat by opening an interactive local web dashboard directly in Antigravity's built-in browser at the outset of every campaign.
  - Presents discovered optimizations as visual Project Cards with Option A/B/C & **Optimize Everything** presets, per-project **Time Budget** and **Gemini 4 Neon Worker** sliders, live **Ultra 5× / 20× weekly quota meters**, lossless-quality toggles, and hard-cap inputs.
  - **Phase 0.5 Modest vs. Ambitious Goal Cards in the Browser:** Immediately after measuring the initial baseline (before RL begins), Gemini studies the app's current architecture and renders side-by-side **Modest Goal** and **Ambitious Goal** cards showing exact improvement in native units (e.g., `+16.7 fps` / `-320 ms` / `-450 ns`) **and** `%` improvement, plus rough weekly token `%` estimates (explicitly noting actual usage could take far fewer or far more tokens) — letting the user click their chosen goal and automatically stopping early to save tokens when achieved!
  - Auto-refreshes every 2.5s as the swarm runs — plotting live Clean-Room benchmark trajectories (SVG with baseline & goal target lines), yardstick Kendall's $\tau$ fidelity, Regression-Repair Loop activity, and short **"What Changed & Why"** documentation cards (`document-win`) for every confirmed lossless speedup!
- **Phase 00 Application Discovery & Tiered Costed Selection Menu (Benchmarkable Only):**
  - Studies the entire application across **three lenses**:
    1. **Codebase** *(always included)* — FPS, playback/render pipelines, file-open-to-ready latency, query speed, startup time, memory, binary/bundle size.
    2. **Internal Compute Resources** — RAM/VRAM spikes, GPU/CPU/battery/thermal burn, disk I/O thrashing, thread contention.
    3. **External Paid Providers** — paid API/LLM token spend, redundant cloud DB/storage/egress requests, excessive polling/retries.
  - **Never lists anything that cannot be objectively benchmarked**, and provides a brief plain-English explanation of **what will be benchmarked** for every item (e.g., on a video editor: *1. sustained video playback FPS & pacing on 4K clips; 2. file-open-to-playback-ready latency in ms*).
  - Presents **tiered Scope-vs-Cost Options** (e.g., **Option A**: query & DB engine tuning for ~3% of Ultra 20× weekly quota vs. **Option B**: everything in A + Rust rewrite for ~8% of Ultra 20× weekly quota, plus **Custom Select** and **Optimize Everything**) with wall-clock hours, **Gemini Ultra 5× & 20× weekly % estimates**, and an optional **hard user cap**.
- **Strict Lossless Output-Quality Guarantee (Default = ALWAYS NO Degradation):**
  - Never implements any optimization that degrades visual, audio, exported, numerical, or model output quality without explicit user opt-in. Machine-enforced via `--quality-verified` / `--quality-failed`, static anti-quality-downgrade diff audits, and yardstick invalidation (`OUTPUT_QUALITY_DEGRADATION_VIOLATION`).
- **Runs Exclusively on Gemini 4 Neon:**
  - Locks every subagent, worker, evaluator, critic, analyst, and auditor to **Gemini 4 Neon** via `Model: "inherit"` — zero silent model downgrades.
- **DuoDiscover Multi-Fidelity RL Engine (`arXiv:2610.17184`) + `/autoresearch` Discipline:**
  - Parallel branched workers co-discover targets $T$ (with Amdahl headroom $w_T$) and **20×–50× faster local yardsticks** $g_T$ with local smoke & quality guards.
  - Exact **Appendix A.1 Eq. 1 Statistical Fidelity Test** (pooled 95% chi-squared UCB noise floor $\hat{\sigma}$, 1% separation floor, restricted Kendall's $\tau \ge 0.5$, exact/MC two-direction permutation test at $\alpha = 0.05$).
  - **Progress-Adaptive Bandit Orchestrator** (`allocate-by-progress`, explore→exploit, dedup, transfer, combine) enhanced with **`/autoresearch`'s L1→L4 Strategy Escalation Ladder** (escalating early on plateau), **numeric falsifiers & pre-eval falsification**, and **cold-startable living memory** (`.duodiscover/MEMORY.md` ≤400 lines, ≥2-keep `LESSONS.md`, `log/` reasoning layer).
- **Zero-Regression Surrounding-Functionality & UI Parity + Keep-Gains-Fix-Regressions Repair Loop:**
  - Captures untouched baseline features, UI screenshots/layouts/interactive flows, console cleanliness, and output-quality hashes in **Phase 0** before any edit.
  - If a lossless candidate achieves a genuine speedup ($> 2\hat{\sigma}$) yet breaks an adjacent feature or UI screen, it is barred from delivery (`⊥`) and routed to a bounded **Regression-Repair Worker** (max 3 attempts) to preserve the speedup while restoring 100% parity — or permanently quarantined if unrepairable.
  - Independent **Victory Auditor** re-runs everything from scratch and gates publication on Student-$t$ LCB selection + intact SHA-256 ledger hash chain (`victory-check`).

---

## How It Works

### Constrained Lossless Zero-Regression RL Reward

$$f(x) = \begin{cases} R_{\text{perf}}(x) & \text{if } C_{\text{unit}}(x)=1 \;\land\; I_{\text{func}}(x)=1 \;\land\; I_{\text{UI}}(x)=1 \;\land\; I_{\text{qual}}(x)=1 \;\land\; A_{\text{cleanroom}}(x)=1 \\ \bot & \text{otherwise (STRICTLY DISQUALIFIED — never promoted, never returned)} \end{cases}$$

### End-to-End Architecture

```text
┌───────────────────────────────────────────────────────────────────────────┐
│ PHASE 00 · APP DISCOVERY, TIERED COST OPTIONS & QUOTA CAPS (GEMINI 4 NEON)│
│ • Audit Codebase + Internal Resources + External Paid Providers           │
│ • Filter: ONLY objectively benchmarkable items + brief benchmark summary  │
│ • Show Option A / Option B / Custom / Optimize Everything with wall hours │
│   & % of Gemini Ultra 5× and Ultra 20× weekly quota; ask for hard cap     │
│ • Confirm Lossless Output-Quality Policy (Default: ZERO degradation)      │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ PHASE 0 · EXISTING-STATE FEATURE, UI & OUTPUT-QUALITY BASELINE (BLOCKING) │
│ • Freeze contract.json + scaffold cold-startable MEMORY.md & LESSONS.md   │
│ • Capture verified baseline_manifest.json + UI & output-quality artifacts │
│ • Run untouched x_0 ≥ 2× in Clean-Room Evaluator to measure noise σ̂       │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ PHASE 1–2 · DUODISCOVER FLEET + BANDIT + L1–L4 STRATEGY ESCALATION        │
│   Parallel Workers (isolated worktrees; SHA-256 snapshots, no git commit) │
│   • Co-discover target T (w_T) + 20×–50× yardstick g_T (+ smoke/quality)  │
│   • Pre-eval falsification by Critic before burning true-eval budget      │
│                                     │                                     │
│   CLEAN-ROOM EVALUATOR (SOLE WRITER TO HASH-CHAINED `ledger.jsonl`)       │
│   Stage A: Allowlist, anti-gaming & anti-quality-downgrade audit          │
│   Stage B: Core unit tests + canonical true benchmark (C_unit + R_perf)   │
│   Stage C: Surrounding functionality parity suite (I_func)                │
│   Stage D: UI visual, layout, interactive & console/network check (I_UI)  │
│   Stage E: Lossless output-quality parity check (I_qual)                  │
│   + Auto Eq. 1 Fidelity Test (`τ`, `p±`) + Cap Check + L1–L4 Escalation   │
└──────────────┬────────────────────────────────────────┬───────────────────┘
               │ Stages A–E PASS                        │ Lossless gain, Stage C/D FAIL
               ▼                                        ▼
  ┌───────────────────────────┐            ┌────────────────────────────────┐
  │ Verified Best Updated     │            │ PHASE 3 · KEEP-GAINS-FIX-REGR. │
  │ • Cross-seed (`transfer`) │            │ • Barred from Best (⊥)         │
  │ • Compose (`Combiner`)    │            │ • Yardstick auto-INVALIDATED   │
  │ • ≥2 keeps → `LESSONS.md` │            │ • Regression-Repair Worker (3×)│
  └────────────┬──────────────┘            │   ├─ Fixed + fast → PROMOTE    │
               │                           │   └─ Exhausted → QUARANTINE    │
               ▼                           └────────────────────────────────┘
┌───────────────────────────────────────────────────────────────────────────┐
│ PHASE 4 · STUDENT-t LCB SELECTION & INDEPENDENT VICTORY AUDITOR GATE      │
│ • Re-evaluate top lossless zero-regression candidate ≥ 2–3× → select-best │
│ • Victory Auditor re-runs tests, bench, I_func, I_UI, I_qual from scratch │
│ • `dd_campaign.py victory-check` → CONFIRM (publish) or REJECT (rollback) │
└───────────────────────────────────────────────────────────────────────────┘
```

### Estimated Gemini 4 Neon Quota Cost (4-Agent Fleet, ~85% Cache Hit Rate)

| Wall-Clock Budget | Est. API-Equiv (Gemini 4 Neon) | Est. Ultra 5× Weekly % | Est. Ultra 20× Weekly % |
|---|---|---|---|
| **1.0 hour** | ~\$28 | ~8% *(6.7–9.4%)* | ~2.0% *(1.7–2.3%)* |
| **2.0 hours** | ~\$56 | ~16% *(13–19%)* | ~4.0% *(3.4–4.7%)* |
| **4.0 hours** | ~\$113 | ~32% *(27–38%)* | ~8.0% *(6.7–9.4%)* |
| **8.0 hours** | ~\$225 | ~64% *(54–75%)* | ~16.1% *(13.4–18.8%)* |

Run `python3 scripts/dd_campaign.py estimate-budget --hours <H> --fleet-size <N>` anytime for custom scenarios, and check live headroom in Antigravity CLI with `/usage`.

---

## What the Benefits Are

1. **Empirically Proven Speedups Beyond the Evaluation Bottleneck (`arXiv:2610.17184` & Antigravity Blog):**
   - **22×–53× faster inner-loop checks** screening out **>80%** of unpromising edits before true evals.
   - **15.02×** geometric-mean speedup on SWE-fficiency (>2× human experts), **2.16×** on FormulaCode (+21% over strongest agentic baseline), **79.74% SOL** on SOL-Exec GPU kernels (1st on 121/235 kernels using 74% fewer tokens & 83% fewer true evals to reach baseline 8h scores), **1.50×–2.69×** on DeepSeek-V4 TPU Pallas kernels, **1.92×** on vLLM, **1.44×** on FreeToken, **1.38×** on SQLite, **55.1%** fewer TPU interruptions in offline Borg replays, and **+5.0%–6.3%** on DPC4 CPU data prefetching.
   - Ablations prove **why every component is essential**: yardsticks *without* fidelity tests actually regress performance (12.85× → 10.33×) because 41%–45% of yardsticks drift as agents exploit proxy gaps; continuous fidelity testing, co-discovery, and bottom-up fleet orchestration recover and drive the full gain (14.93× / 80.80% SOL).
2. **Full-App & Cost-Aware ROI:** Surfaces not just code hot paths, but also expensive RAM/GPU/disk bottlenecks and paid external API/cloud costs — with transparent **Option A vs. Option B** quota tradeoffs before spending a single optimization token.
3. **Strict Lossless Output Quality & Zero UI/Feature Regressions:** Never sacrifices visual/audio/export fidelity or breaks neighboring screens for a benchmark number; automatically salvages high-value speedups via the bounded Regression-Repair Loop or safely quarantines unrepairable approaches.
4. **Resumable, Non-Stalling Long-Horizon Runs:** Borrowing `/autoresearch`'s L1–L4 escalation ladder, pre-eval falsification, and cold-startable `MEMORY.md` / `LESSONS.md` prevents wasted quota and context loss across long campaigns.

---

## Installation & Quick Start

### Global Antigravity Skill (All Workspaces — Recommended)
```bash
git clone https://github.com/wildwoodai/teamwork-rl-optimize.git \
  ~/.gemini/config/skills/teamwork-rl-optimize
```
Start a new conversation in the Antigravity App / IDE, or run `/skills reload` in Antigravity CLI. Ensure **Gemini 4 Neon** is selected.

### Project-Local Workspace Skill
```bash
git clone https://github.com/wildwoodai/teamwork-rl-optimize.git \
  .agents/skills/teamwork-rl-optimize
```

### Verify & Run Unit Tests
```bash
python3 ~/.gemini/config/skills/teamwork-rl-optimize/scripts/test_dd_campaign.py
python3 ~/.gemini/config/skills/teamwork-rl-optimize/scripts/dd_campaign.py --help
```

### Invoke in Antigravity
```text
/teamwork-rl-optimize Study this app and show me everything worthwhile and benchmarkable we can optimize (codebase, resources, and external providers) with Option A/B cost estimates.
```

---

## Repository Structure

```text
teamwork-rl-optimize/
├── SKILL.md                                     # Master protocol (Gemini 4 Neon only, Phase 00 -> Phase 4)
├── README.md                                    # Overview, architecture, quota table, benefits & citations
├── LICENSE                                      # MIT License
├── NOTICE                                       # Full research & open-source attributions
├── references/
│   ├── discovery-and-budgeting.md               # Phase 00 app discovery, Option A/B costs, lossless policy & Ultra 5x/20x caps
│   ├── duodiscover-rl-architecture.md           # Constrained RL reward, Eq. 1 fidelity math, bandit policy & /autoresearch synthesis
│   ├── regression-parity-and-repair.md          # Phase 0 baseline capture, 5-stage clean-room gate & regression-repair loop
│   ├── roles-and-prompts.md                     # Mode A /teamwork brief & Mode B fleet role contracts (Gemini 4 Neon only)
│   ├── rl-workloads-playbook.md                 # Stochastic RL training/rollout variance, held-out seeds & multi-objective SLOs
│   └── cleanroom-antigaming-spec.md             # Integrity modes, allowlist staging, anti-gaming & Victory Auditor rollback
└── scripts/
    ├── dd_campaign.py                           # Zero-dependency Python 3 campaign CLI (17 subcommands)
    ├── pm_server.py                             # Local HTTP server for the visual Project Manager
    ├── pm_ui.html                               # Flowbite + Tailwind visual Project Manager dashboard
    └── test_dd_campaign.py                      # End-to-end, HTTP & mathematical unit test suite
```

---

## Credits, Sources & Attribution

This is an independent MIT-licensed Antigravity skill built on published research and open-source ideas. Full detailed attributions live in [NOTICE](NOTICE):

1. **DuoDiscover (`arXiv:2610.17184`):** Shubham Agarwal, Akshat Gupta, Mike Heddes, Dilara Soylu, Rui Meng, Patrick Tser Jern Kon, Jiefeng Chen, Mert Cemri, Shu Liu, Abe Gonzalez, Akanksha Jain, Bhavana Dalvi Mishra, Linfeng Song, Vilobh Meshram, Xiangru Tang, Jinsung Yoon, Aditya Parameswaran, Ion Stoica, Vahab Mirrokni, Burak Gokturk, Parthasarathy Ranganathan, Tomas Pfister, Nanyun Peng, and Chun-Liang Li. *DuoDiscover: Scaling Autonomous Discovery Beyond the Evaluation Bottleneck.* [arXiv:2610.17184](https://arxiv.org/abs/2610.17184), October 12, 2026.
2. **Google Antigravity & Google Research:** *Autonomous Codebase Optimization with Antigravity & Gemini* ([Blog, Dec 3, 2026](https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/)) and Antigravity `/teamwork` & Skills docs ([docs/teamwork](https://antigravity.google/docs/teamwork), [docs/skills](https://antigravity.google/docs/skills)).
3. **`autoresearch-v2` (MIT):** `AndrewK404/autoresearch-v2` (adapted as Antigravity `/autoresearch`) — inspired the L1–L4 Strategy Escalation Ladder, numeric falsifiers & pre-eval falsification, cold-startable 400-line `MEMORY.md` / ≥2-keep `LESSONS.md`, explicit reasoning `log/`, and post-setup user steering separation.
4. **Foundational RL & Statistics Literature (cited in `arXiv:2610.17184`):** Gao et al. (ICML 2023), Skalse et al. (NeurIPS 2022), Karwowski et al. (ICLR 2024), Shinn et al. (*Reflexion*, NeurIPS 2023), Kandasamy et al. (NeurIPS 2016), Li et al. (*Hyperband*, JMLR 2018), Kendall (1938), Amdahl (1967).

---

## License

Released under the [MIT License](LICENSE) — Copyright (c) 2026 Wildwood AI.
