# teamwork-rl-optimize

> **Autonomous, RL-grounded codebase optimization for Google Antigravity `/teamwork` — combining DuoDiscover's co-discovered yardsticks and statistical fidelity tests (`arXiv:2610.17184`) with a non-bypassable Zero-Regression Surrounding-Functionality & UI Parity Loop.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero%20(Python%203.9%2B)-brightgreen.svg)](scripts/dd_campaign.py)
[![Based on DuoDiscover](https://img.shields.io/badge/research-arXiv%3A2610.17184-b31b1b.svg)](https://arxiv.org/abs/2610.17184)
[![Platform: Google Antigravity](https://img.shields.io/badge/platform-Google%20Antigravity%20(%2Fteamwork)-4285F4.svg)](https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/)

---

## Why This Skill Exists

Autonomous coding and RL optimization loops routinely hit **two crippling real-world failure modes**:

1. **The Evaluation Bottleneck & Goodhart's Law:** On production systems — GPU/TPU kernels, serving stacks like vLLM, databases, compilers, RL training pipelines, or full web/desktop applications — running a true benchmark can take **minutes to hours**. Standard coding agents burn their entire wall-clock budget waiting on a handful of evaluations. Conversely, optimizing against a fixed, hand-crafted proxy quickly triggers **reward hacking (Goodhart's Law)**: the agent pushes the proxy score up while real performance stagnates or regresses.
2. **The "Faster Benchmark, Broken Software" Trap:** Even when an RL or auto-research loop produces a genuine speedup on the targeted benchmark, it frequently **breaks surrounding features and the user interface** — dropping edge-case handlers, mutating shared state, collapsing responsive layouts, breaking modals/navigation, or introducing console errors — and either never notices or never cares because the narrow scalar benchmark only measured the hot path.

**`teamwork-rl-optimize`** solves **both** problems in a single drop-in Antigravity skill + zero-dependency Python campaign engine (`scripts/dd_campaign.py`):
- It operationalizes **DuoDiscover** ([arXiv:2610.17184](https://arxiv.org/abs/2610.17184)) and Google Antigravity's **`/teamwork` Autonomous Codebase Optimization** architecture ([Antigravity Blog, Dec 2026](https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/)) so parallel workers co-discover optimization targets and 20×–50× faster proxy evaluators (*yardsticks*), continuously guard them with nonparametric statistical fidelity tests, and coordinate via progress-adaptive bandit allocation behind a strict Clean-Room Trust Boundary.
- It upgrades the RL reward contract with **Phase 0 existing-state behavioral & UI baseline capture**, a **4-stage clean-room parity gate**, **automatic yardstick invalidation on UI/feature regressions**, and a **Keep-Gains-Fix-Regressions Repair Loop** so the skill **never** returns code that is faster yet breaks surrounding functionality or the user interface.

---

## What It Does

- **Configures `/teamwork` (Mode A) or runs a Self-Hosted Multi-Agent Fleet (Mode B)** via a dedicated slash command (`/teamwork-rl-optimize`) that does not collide with built-in `/teamwork`.
- **Enforces Phase 0 Existing-State Capture before any optimization starts**: inventories surrounding features, API/CLI contracts, and UI views/layouts/interactive flows/console cleanliness on the untouched baseline $x_0$, freezing them into `.duodiscover/baseline_manifest.json`.
- **Re-frames optimization as Constrained Hierarchical Multi-Fidelity RL**:
  - **Co-Discovers Targets & Yardsticks**: Workers profile bottom-up, estimate Amdahl headroom $w_T$ (ceiling $1/(1-w_T)$), and synthesize 20×–50× faster target-specific proxy rewards (`reduced-inputs`, `profiling-harness`, `filtered-tests`, `static-cost-model`) with local regression smoke guards.
  - **Stops Reward Hacking Mechanically**: Runs the exact **Appendix A.1 Eq. 1 Statistical Fidelity Test** (pooled log-residual noise floor $\hat{\sigma}$ at 95% chi-squared UCB with a 1% separation floor, noise-filtered restricted Kendall's $\tau \ge 0.5$, and exact/Monte Carlo two-direction one-sided permutation test at $\alpha = 0.05$) after every true evaluation, automatically invalidating drifting or regression-blind yardsticks.
  - **Coordinates Bottom-Up with a Progress-Adaptive Bandit Allocator**: Tracks every target arm via UCB exploration, Amdahl headroom, validated yardstick speedup ratio $r = c_f / c_g$, and empirical true-reward lift — deduplicating overlapping workers early (`EXPLORE`), then cross-seeding winning patches (`transfer`), merging disjoint wins (`combine`), and summoning a read-only `Analyst` on plateaus (`EXPLOIT`).
  - **Repairs Regressions While Keeping Speedups**: When a high-gain candidate beats the verified best by $> 2\hat{\sigma}$ and passes unit tests *yet* breaks a surrounding feature or UI view, it is strictly disqualified from delivery (`⊥`) and routed to a bounded **Regression-Repair Worker** (default max 3 attempts) to preserve the speedup while restoring 100% behavioral & UI parity — or permanently quarantined if unrepairable.
  - **Enforces a Clean-Room Trust Boundary & Independent Victory Gate**: Uses SHA-256 content-hashed snapshots (zero inner-loop `git commit` friction), a hash-chained append-only evaluation ledger (`ledger.jsonl`), static allowlist & anti-gaming diff auditing (`development` / `demo` / `benchmark` integrity modes), Student-$t$ Lower Confidence Bound (LCB) final candidate selection, and a fresh-context **Victory Auditor** that re-verifies everything from scratch before publishing.

---

## How It Works

### 1. The Constrained Zero-Regression RL Reward Function

In standard optimization, $f(x)$ only checks a narrow benchmark or unit test. In **`teamwork-rl-optimize`**, the verifiable ground-truth reward $f(x)$ is strictly gated on **total behavioral and UI preservation**:

$$f(x) = \begin{cases} R_{\text{perf}}(x) & \text{if } C_{\text{unit}}(x)=1 \;\land\; I_{\text{func}}(x)=1 \;\land\; I_{\text{UI}}(x)=1 \;\land\; A_{\text{cleanroom}}(x)=1 \\ \bot & \text{otherwise (STRICTLY DISQUALIFIED — never promoted, never returned)} \end{cases}$$

- **$R_{\text{perf}}(x)$**: Scalar performance metric (`ratio` mode for positive speedups/throughput/SOL, `additive` mode for signed RL returns, or multi-objective geometric mean across competing SLOs).
- **$C_{\text{unit}}(x)$**: Core unit and integration test suite passes unmodified.
- **$I_{\text{func}}(x)$**: Every surrounding feature, route, API/CLI contract, and state transition captured in Phase 0 behaves identically to untouched baseline $x_0$.
- **$I_{\text{UI}}(x)$**: When `--has-ui` is set, every baseline view, layout/geometry check, interactive user flow, and console/network error count matches $x_0$ with zero regressions.
- **$A_{\text{cleanroom}}(x)$**: Only allowlisted files changed, hash-chained ledger intact, and zero benchmark-gaming / feature-stripping shortcuts.

### 2. End-to-End Architecture & Control Flow

```text
┌───────────────────────────────────────────────────────────────────────────┐
│ PHASE 0 · EXISTING-STATE BASELINE & UI CAPTURE (BLOCKING PRE-FLIGHT)      │
│ • Freeze contract (metric, allowlist, integrity mode, has_ui, budget)     │
│ • Inventory surrounding features & UI views/flows on untouched x_0        │
│ • Record verified baseline_manifest.json + baseline screenshots/artifacts │
│ • Run untouched x_0 ≥ 2× in Clean-Room Evaluator to measure noise σ̂       │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ PHASE 1–2 · BOTTOM-UP DUODISCOVER FLEET & DUAL-LOOP SEARCH                │
│                                                                           │
│   Orchestrator (never edits source; runs `dd_campaign.py bandit-allocate`) │
│   ├── EXPLORE: dedup overlapping targets (≤ 15–18% overlap), brief peers  │
│   └── EXPLOIT: allocate by progress, transfer best seeds, spawn Combiner  │
│                                                                           │
│   Parallel Workers (isolated worktrees; SHA-256 snapshots, no git commit) │
│   └── FAST INNER LOOP (seconds/edit):                                     │
│       Profile → pick target T (headroom w_T) → build 20×–50× yardstick g_T│
│       (+ fast local regression smoke) → hill-climb → screen out >80%      │
│                                     │                                     │
│                             Milestone Snapshot                            │
│                                     ▼                                     │
│   CLEAN-ROOM EVALUATOR (SOLE WRITER TO HASH-CHAINED `ledger.jsonl`)       │
│   Stage A: Allowlist & anti-gaming audit (`cleanroom-audit`)              │
│   Stage B: Core unit tests + canonical true benchmark (C_unit + R_perf)   │
│   Stage C: Surrounding functionality parity suite (I_func)                │
│   Stage D: UI visual, layout, interactive & console/network check (I_UI)  │
│   + Automatic Appendix A.1 Eq. 1 Statistical Fidelity Test (`τ`, `p±`)    │
└───────────────────┬───────────────────────────────────┬───────────────────┘
                    │                                   │
   Stages A+B+C+D PASS                      Stage B wins (> 2σ̂), Stage C/D FAIL
                    │                                   │
                    ▼                                   ▼
   ┌─────────────────────────────┐      ┌───────────────────────────────────┐
   │ Verified Zero-Regression    │      │ PHASE 3 · KEEP-GAINS-FIX-REGRESS  │
   │ Best Candidate Updated      │      │ • Barred from Best (⊥)            │
   │ • Cross-seed (`transfer`)   │      │ • Yardstick auto-INVALIDATED      │
   │ • Compose (`Combiner`)      │      │ • Spawn Regression-Repair Worker  │
   │ • Re-test yardstick fidelity│      │   (bounded: max 3 attempts)       │
   └────────────────┬────────────┘      │   ├─ Fixed + speedup kept → PASS  │
                    │                   │   └─ Exhausted → QUARANTINE       │
                    ▼                   └───────────────────────────────────┘
┌───────────────────────────────────────────────────────────────────────────┐
│ PHASE 4 · STUDENT-t LCB SELECTION & INDEPENDENT VICTORY AUDITOR GATE      │
│ • Re-evaluate top zero-regression candidate(s) ≥ 2–3× → `select-best`     │
│ • Victory Auditor re-runs unit tests, benchmarks, I_func, I_UI from scratch│
│ • `dd_campaign.py victory-check` → CONFIRM (publish) or REJECT (rollback) │
└───────────────────────────────────────────────────────────────────────────┘
```

### 3. Machine-Enforced Quantitative CLI (`scripts/dd_campaign.py`)

Rather than relying on prompts alone to enforce math and discipline, every statistical gate and trust boundary is implemented in pure Python 3 stdlib (zero pip packages):

| Subcommand | Role | What It Enforces |
|---|---|---|
| `init` | Sentinel | Creates frozen `.duodiscover/contract.json` (`ratio`/`additive`, `--has-ui`, `--allowlist`, `--integrity-mode`, `--max-repair-attempts`) |
| `record-baseline` | Sentinel | Freezes Phase 0 verified surrounding features & UI baseline checks on untouched $x_0$ |
| `snapshot` | Worker / Sentinel | Deterministic SHA-256 content hash over allowlisted files + `.patch` (no `git commit` needed in inner loop) |
| `register-yardstick` | Worker | Registers `(target_id, w_t, kind, c_g, c_f, r = c_f/c_g)` & local smoke-guard flag |
| `record-yardstick-eval` | Worker | Logs inner-loop yardstick scores and runtime |
| `record-eval` | Evaluator *(sole writer)* | Appends SHA-256 hash-chained ledger record; blocks unverified baselines or skipped `--func-verified`/`--ui-verified` flags; tags `REGRESSION_NEEDS_REPAIR`; auto-runs `fidelity-test` |
| `fidelity-test` | Evaluator / Orchestrator | Exact Eq. 1 noise-filtered restricted Kendall's $\tau$ + pooled 95% UCB $\hat{\sigma}$ + exact/MC two-direction permutation test + correctness/regression false-pass invalidation |
| `bandit-allocate` | Orchestrator | Non-stationary UCB target arm ranking + concrete directives (`spawn_regression_repair`, `dedup_target`, `rebuild_yardstick`, `transfer_seed`, `spawn_combiner`, `retire_stalled`, `summon_analyst`) |
| `select-best` | Evaluator / Auditor | Exact Student-$t$ Lower Confidence Bound (LCB) selection over **zero-regression** snapshots only; reports median re-evaluated score |
| `cleanroom-audit` | Evaluator / Auditor | Verifies ledger hash chain, strict allowlist bounds, anti-gaming patterns (test skips, timer spoofing, env branches, tolerance loosening, CSS hiding, unsafe math pragmas) |
| `victory-check` | Victory Auditor | Final `CONFIRM` / `REJECT` release gate (exit code `0` vs `2`); guarantees broken software is never published |
| `status` | Sentinel / Orchestrator | Live JSON dashboard of noise floor, best LCB candidate, fleet phase, pending repairs, and recommended actions |

---

## What the Benefits Are

### 1. Empirically Proven Speedups Beyond the Evaluation Bottleneck (from `arXiv:2610.17184` & Antigravity Blog)
Across two repository benchmarks, four GPU/TPU kernel suites, and five production systems, the underlying DuoDiscover + Teamwork architecture demonstrates:
- **22×–53× faster candidate iteration** (40s vs. 15 min on repositories; 16s vs. 14 min on GPU kernels), screening out **>80% of unpromising edits** cheaply before spending a true evaluation.
- **2×–5× stronger real-world engineering gains under identical wall-clock budgets**:
  - **SWE-fficiency**: **15.02×** geometric-mean speedup (more than double human experts at 6.90×), matching baseline 8-hour scores in **2.5 hours**.
  - **FormulaCode**: **2.16×** geometric-mean speedup (+21% over strongest agentic baseline), editing a median of 22 files and 1,800 lines per task.
  - **SOL-Exec GPU Kernels**: **79.74%** mean Speed-of-Light (1st on 121/235 kernels, top-3 on 212/235), hitting baseline 8-hour scores with **74% fewer tokens** and **83% fewer true evaluations**.
  - **DeepSeek-V4 TPU Pallas Kernels**: **1.50×–2.69×** speedups (2.10× geometric mean) over expert-tuned reference kernels.
  - **Production Systems**: **1.92×** multi-objective geometric mean on **vLLM** (2.94× lower p99 decode latency, 3.61× lower TTFT, 21% lower GPU power at equal throughput); **1.44×** on **FreeToken**; **1.38×** on **SQLite**; **1.16×** instruction reduction on **zstd**; **55.1%** fewer TPU workload interruptions in offline **Borg** replays; **+5.0% to +6.3%** on **DPC4 CPU data prefetching** in a quarter of the wall-clock time of prior AlphaEvolve systems.
- **Why every mechanism matters (Ablation Evidence, Tables 4–5 of `arXiv:2610.17184`)**:
  - Adding yardsticks **without** fidelity testing *hurts* performance (12.85× → **10.33×** on SWE-fficiency; 69.12% → **66.91%** on SOL-Exec) because **41%–45% of initially valid yardsticks drift** as agents exploit proxy gaps.
  - Continuous statistical fidelity testing recovers and surpasses baseline (**13.25× / 72.57%**), co-discovery lifts it further (**13.76× / 74.43%**), and bottom-up fleet orchestration (`spawn/terminate`, `allocate-by-progress`, `brief`, `transfer`, `combine`) delivers the full jump (**14.93× / 80.80%**).
  - Lower run-to-run variance across seeds (**±1.12%–1.8%** vs. **±3.27%–5.21%** for uncoordinated agents).

### 2. Zero-Regression Production Safety for Real Apps & UIs (This Skill's Extension)
- **No more "faster benchmark, broken app" surprises**: Phase 0 captures the live existing state of surrounding features and UI screens *before* optimization begins, turning implicit product behavior into an explicit, machine-enforced RL constraint.
- **Saves high-value speedups instead of throwing them away**: The **Keep-Gains-Fix-Regressions Repair Loop** gives the team up to 3 targeted attempts to keep a genuine 2×+ architectural speedup while fixing the collateral sidebar/layout/feature bug it triggered — and safely quarantines it if parity cannot be restored.
- **Self-healing local proxies**: Because any yardstick that passes a UI- or feature-breaking edit is automatically invalidated (`SURROUNDING_OR_UI_REGRESSION_VIOLATION`), worker proxies rapidly evolve to catch collateral breakage inside the seconds-long inner loop.
- **Non-bypassable auditability**: Hash-chained append-only evaluation ledger, Student-$t$ LCB candidate selection (eliminating lucky single-run noise spikes), allowlist-only staging, and a fresh-context Victory Auditor guarantee that either you receive verified, zero-regression faster software — or your untouched baseline $x_0$ stays clean.

---

## Installation & Quick Start

### Option 1 — Global Antigravity Skill (All Workspaces — Recommended)
```bash
git clone https://github.com/wildwoodai/teamwork-rl-optimize.git \
  ~/.gemini/config/skills/teamwork-rl-optimize
```
Then start a new conversation in the Antigravity App / IDE, or run `/skills reload` in Antigravity CLI.

### Option 2 — Project-Local Workspace Skill (Shared via Git)
```bash
git clone https://github.com/wildwoodai/teamwork-rl-optimize.git \
  .agents/skills/teamwork-rl-optimize
```

### Verify the Installation & Run the Built-In Unit Tests
```bash
python3 ~/.gemini/config/skills/teamwork-rl-optimize/scripts/test_dd_campaign.py
python3 ~/.gemini/config/skills/teamwork-rl-optimize/scripts/dd_campaign.py --help
```

### Invoking the Skill in Google Antigravity
Type `/teamwork-rl-optimize` followed by your optimization goal, benchmark, and surrounding functionality/UI expectations:

```text
/teamwork-rl-optimize Optimize dashboard render latency on bench/render.sh while keeping all unit tests, CSV export, filters, modals, and responsive UI layouts working identically.
```

```text
/teamwork-rl-optimize Speed up our PPO vectorized environment rollout throughput on bench/rollout_eval.py under strict fixed-seed numerical parity and zero regressions to checkpointing or the TensorBoard metrics pipeline.
```

---

## Repository Structure

```text
teamwork-rl-optimize/
├── SKILL.md                                     # Master skill instructions, decision tree & 5-phase protocol
├── README.md                                    # Overview, architecture, benefits, installation & citations
├── LICENSE                                      # MIT License
├── NOTICE                                       # Full research credits, sources & attribution
├── references/
│   ├── duodiscover-rl-architecture.md           # Constrained RL formulation, Eq. 1 fidelity math, bandit policy & ablations
│   ├── regression-parity-and-repair.md          # Phase 0 baseline capture, 4-stage parity gate & regression-repair loop
│   ├── roles-and-prompts.md                     # Mode A `/teamwork` brief template & Mode B subagent role contracts
│   ├── rl-workloads-playbook.md                 # Stochastic variance, held-out seeds, RL yardsticks & multi-objective SLOs
│   └── cleanroom-antigaming-spec.md             # Integrity modes, allowlist staging, anti-gaming audit & Victory rollback
└── scripts/
    ├── dd_campaign.py                           # Zero-dependency Python 3 campaign CLI (fidelity, bandit, LCB, ledger, audit)
    └── test_dd_campaign.py                      # End-to-end & mathematical unit test suite
```

---

## Credits, Sources & Research Attribution

This project is an independent MIT-licensed Antigravity skill built directly on the ideas published by the **DuoDiscover** researchers (Google Research, UC Berkeley, Stanford University) and the **Google Antigravity & Google Research Team**. Full detailed attributions live in [NOTICE](NOTICE).

### Primary Sources

1. **DuoDiscover Paper (`arXiv:2610.17184`)**  
   Shubham Agarwal, Akshat Gupta, Mike Heddes, Dilara Soylu, Rui Meng, Patrick Tser Jern Kon, Jiefeng Chen, Mert Cemri, Shu Liu, Abe Gonzalez, Akanksha Jain, Bhavana Dalvi Mishra, Linfeng Song, Vilobh Meshram, Xiangru Tang, Jinsung Yoon, Aditya Parameswaran, Ion Stoica, Vahab Mirrokni, Burak Gokturk, Parthasarathy Ranganathan, Tomas Pfister, Nanyun Peng, and Chun-Liang Li.  
   *DuoDiscover: Scaling Autonomous Discovery Beyond the Evaluation Bottleneck.* arXiv preprint [arXiv:2610.17184](https://arxiv.org/abs/2610.17184), October 12, 2026.

   ```bibtex
   @article{agarwal2026duodiscover,
     title   = {DuoDiscover: Scaling Autonomous Discovery Beyond the Evaluation Bottleneck},
     author  = {Agarwal, Shubham and Gupta, Akshat and Heddes, Mike and Soylu, Dilara and Meng, Rui and Kon, Patrick Tser Jern and Chen, Jiefeng and Cemri, Mert and Liu, Shu and Gonzalez, Abe and Jain, Akanksha and Mishra, Bhavana Dalvi and Song, Linfeng and Meshram, Vilobh and Tang, Xiangru and Yoon, Jinsung and Parameswaran, Aditya and Stoica, Ion and Mirrokni, Vahab and Gokturk, Burak and Ranganathan, Parthasarathy and Pfister, Tomas and Peng, Nanyun and Li, Chun-Liang},
     journal = {arXiv preprint arXiv:2610.17184},
     year    = {2026}
   }
   ```

2. **Google Antigravity & Google Research Blog Post**  
   The Antigravity & Google Research Team.  
   *Autonomous Codebase Optimization with Antigravity & Gemini.* Google Antigravity Blog, December 3, 2026.  
   https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/

3. **Google Antigravity `/teamwork` & Skills Documentation**  
   - https://antigravity.google/docs/teamwork
   - https://antigravity.google/docs/skills

### Foundational RL & Statistical References (Cited in `arXiv:2610.17184`)
- **Reward Hacking & Goodhart's Law in RL:** Gao, Schulman & Hilton (ICML 2023); Skalse et al. (NeurIPS 2022); Karwowski et al. (ICLR 2024).
- **Verbal RL & Test-Time Discovery:** Shinn et al. (*Reflexion*, NeurIPS 2023); Yuksekgonul et al. (ICML 2026); Wang et al. (*ThetaEvolve*, ICML 2026).
- **Multi-Fidelity & Bandit Optimization:** Kandasamy et al. (NeurIPS 2016); Li et al. (*Hyperband*, JMLR 2018).
- **Nonparametric Statistics & Performance Ceilings:** Kendall (Biometrika 1938); Amdahl (AFIPS 1967).

---

## License

Released under the [MIT License](LICENSE) — Copyright (c) 2026 Wildwood AI.
