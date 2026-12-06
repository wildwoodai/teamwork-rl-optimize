---
name: teamwork-rl-optimize
description: >-
  Configures and runs /teamwork multi-agent autonomous optimization on Gemini 4
  Neon exclusively for backend services, servers, libraries, CLI tools, GPU/TPU
  kernels, and RL pipelines (and routes macOS, Windows, iOS, and Web apps to
  their specialized sibling skills). Combines DuoDiscover (arXiv:2610.17184),
  autoresearch L1-L4 escalation, a native Antigravity MCP App (open_rl_manager)
  in Midnight Navy Frosted Glassmorphism UI with two-way thread messaging,
  Phase 0.5 Modest vs. Ambitious goals, Ultra 5x/20x cost estimates, and strict
  lossless output-quality & zero-regression parity. Don't use for quick
  single-file scalar tweaks with second-scale evals (use autoresearch),
  non-optimization feature builds (use /teamwork directly), or authoring MuJoCo
  RL envs from scratch (use mujoco-playground-rl).
---

# Teamwork RL Optimization (`teamwork-rl-optimize`)

Configures `/teamwork` (or a self-hosted multi-agent fleet) on **Gemini 4 Neon exclusively** to perform **RL-grounded, evaluation-bottlenecked optimization** across an entire application — synthesizing **DuoDiscover** ([arXiv:2610.17184](https://arxiv.org/abs/2610.17184)), Google Antigravity's **Autonomous Codebase Optimization with Teamwork** ([Blog, Dec 2026](https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/)), strategy escalation & living memory from **`/autoresearch`**, and a **non-bypassable Zero-Regression + Lossless Output-Quality Parity Loop**.

> **Absolute Guarantees:**
> 1. **Gemini 4 Neon Only:** Run this skill exclusively on **Gemini 4 Neon** (`Model: "inherit"` on every subagent/teamwork call; never downgrade to Flash/Hydrogen/Lite or switch models).
> 2. **Zero Output-Quality Degradation (Lossless by Default):** NEVER implement any method, algorithm, downscale, frame drop, precision cut, or approximation that degrades output quality without explicit user opt-in.
> 3. **Zero Surrounding-Feature or UI Regressions:** At no point may this skill return code that improves a benchmark while breaking surrounding features, API/CLI contracts, or the user interface.

---

## 1. Decision Tree & Execution Modes

```text
What kind of project are you optimizing?
├── macOS desktop app (AppKit/SwiftUI/Metal/VideoToolbox/C++/Rust/Electron/Tauri)
│     → Route to `teamwork-rl-optimize-macos` (includes opt-in Lean 4 Arm64 assembly tier!).
├── Windows desktop app (WinUI 3/WPF/Win32/DX12/C++/Rust/Electron/Tauri)
│     → Route to `teamwork-rl-optimize-windows` (includes opt-in ARM64 Lean 4 / x86-64 Alive2 tier!).
├── iOS / iPadOS app (SwiftUI/UIKit/Metal/AVFoundation/CoreML)
│     → Route to `teamwork-rl-optimize-ios`.
├── Web app / SPA / PWA / Full-Stack (React/Next.js/Vue/Svelte/Workers)
│     → Route to `teamwork-rl-optimize-web`.
├── Quick <10s single-file scalar tweak (minimal blast radius) → Use `autoresearch`.
├── Feature building / refactor / migration (not metric optimization) → Use `/teamwork` directly.
└── Backend service, server, library, CLI, GPU/TPU kernel, database, or RL pipeline:
    ├── Screen 1 (Phase 00): Study app → Open 5-Screen Midnight Frosted MCP App
    │     (`open_rl_manager` in Antigravity Side Pane) with ONLY benchmarkable items →
    │     User checks options to benchmark (NO budget committed yet!) → Clicks
    │     "Run Baselines & Forecast ROI →" (automatically messages this thread!).
    ├── Stage 2 (Phase 0 & 0.5): Stream live "Running Untouched Baselines…" progress ONLY on
    │     selected options (≥4× for fast evals) → Refresh `open_rl_manager(screen="roi")`
    │     with ROI Comparison Table (cumulative footer) + Modest vs. Ambitious Goals.
    ├── Screen 2 & Optional Screen 3 (Phase 0.75): User reviews measured table & cumulative
    │     gains, picks Modest or Ambitious (auto-sets recommended hours & Neon workers!),
    │     optionally fine-tunes on Screen 3, and clicks "Confirm Budget & Launch RL"
    │     (automatically messages this thread!).
    ├── Mode A — Native `/teamwork` Launcher (WHEN REGISTERED):
    │     If `TypeName="teamwork"` is available in the host, dispatch brief with `Model="inherit"`.
    └── Mode B — Self-Hosted DuoDiscover Fleet (AUTO-FALLBACK / DIRECT CONTROL):
          If `TypeName="teamwork"` is not registered in the host environment, automatically
          act as Sentinel + Orchestrator and spawn specialized subagents via `define_subagent`
          / `invoke_subagent` with `Model="inherit"`.
```

### Non-Negotiable Machine Guardrails
1. **Gemini 4 Neon Only (`Model: "inherit"`):** Verify the active session uses Gemini 4 Neon (if not, tell the user to switch before launching). Pass `Model: "inherit"` (or omit `Model`) on every subagent call.
2. **Zero Inner-Loop `git commit` / Zero Signing Bypass:** Never run `git commit` inside autonomous search loops and never bypass commit signing (`--no-gpg-sign`, `-c commit.gpgsign=false`). Use isolated git worktrees + `dd_campaign.py snapshot` (SHA-256 content hashes + `.patch`). Reserve signed commits solely for human-approved final handoff.
3. **Clean-Room Trust Boundary & Git-Clean Campaign Dir:** Workers NEVER write to `ledger.jsonl` or declare victory. Only the isolated **Clean-Room Evaluator** grades allowlisted diffs on pristine baseline $x_0$ and writes to the hash-chained ledger. Keep `--campaign-dir` in a scratch/temp directory outside the user's git tree (e.g., `<scratch>/duodiscover-<app>`) OR add `.duodiscover/` to `.git/info/exclude` so campaign artifacts never dirty `git status`.

---

## 2. Constrained Lossless Zero-Regression RL Model

See [references/duodiscover-rl-architecture.md](./references/duodiscover-rl-architecture.md) for full math and ablations.

- **Verifiable True Reward $f(x)$:**
  $$f(x) = \begin{cases} R_{\text{perf}}(x) & \text{if } C_{\text{unit}}(x)=1 \;\land\; I_{\text{func}}(x)=1 \;\land\; I_{\text{UI}}(x)=1 \;\land\; I_{\text{qual}}(x)=1 \;\land\; A_{\text{cleanroom}}(x)=1 \\ \bot & \text{otherwise (STRICTLY DISQUALIFIED — never promoted, never returned)} \end{cases}$$
- **Co-Discovered Yardsticks $g_T(x)$:** Workers profile bottom-up, choose uncovered regions $T$ with Amdahl score share $w_T$ (ceiling $1/(1-w_T)$), and build 20×–50× faster local proxies (`reduced-inputs`, `profiling-harness`, `filtered-tests`, `static-cost-model`) with fast local smoke & quality guards. Never build one task-wide trimmed evaluator.
- **Exact Eq. 1 Fidelity Gate:** After every true eval, `dd_campaign.py` computes noise-filtered restricted Kendall's $\tau \ge 0.5$ over pairs separated by $> \max(2\hat{\sigma}, 1\%)$ (95% chi-squared UCB $\hat{\sigma}$ from pooled log-residuals) + two-direction one-sided permutation test ($\alpha = 0.05$). Any yardstick that drifts, yields significantly negative $\tau$, or passes a candidate that breaks tests, surrounding features, UI, or lossless quality is automatically `INVALIDATED`.
- **Bandit Orchestrator + `/autoresearch` L1–L4 Escalation & Living Memory:** `bandit-allocate` ranks target arms by UCB exploration, headroom, and lift; runs EXPLORE early (overlap ≤ 15–18%) and EXPLOIT later (`transfer`, `combine`, `brief`); escalates **L1→L2→L3→L4** (1 level early on plateau, never giving up on discard streaks); persists cold-startable `.duodiscover/MEMORY.md` (≤400 lines), ≥2-keep `LESSONS.md`, and `log/` reasoning notes; and halts cleanly on any user cap.

---

## 3. End-to-End Execution Procedure

Run the campaign CLI as a black box — inspect flags with `--help` before invoking:
```bash
python3 ~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize/scripts/dd_campaign.py --help
```

### Phase 00 (Stage 1) — Benchmarkable Discovery & Scope Selection *(NO BUDGET COMMITTED YET!)*
Read [references/discovery-and-budgeting.md](./references/discovery-and-budgeting.md) before starting Phase 00.

1. **Study the Entire Application** across three lenses:
   - **`codebase`** *(always included)*: compute hot paths, render/playback FPS, startup/file-open-to-ready latency, query latency, throughput, memory, bundle/binary size.
   - **`internal-resource`**: VRAM/RAM spikes, GPU/CPU/battery/thermal burn, disk I/O thrashing, thread contention.
   - **`external-provider`**: paid API/LLM token spend, redundant external requests, uncached cloud DB/storage/egress, excessive polling/retries.
2. **Enforce Strict Benchmarkability:** Drop anything that cannot be objectively benchmarked. For every surviving item, write a **brief explanation of what will be benchmarked** (metric, unit, workload, direction).
3. **Register Discovery Catalog & Open the Native Antigravity MCP App (`open_rl_manager`):**
   - Choose a git-clean campaign dir (e.g. `CAMPAIGN_DIR="<scratch>/duodiscover"` or add `.duodiscover/` to `.git/info/exclude`).
   - Run `dd_campaign.py record-discovery --campaign-dir "$CAMPAIGN_DIR" --items '<JSON>' --options '<JSON>'`.
   - **Immediately open the Midnight Navy · Frosted Glassmorphism MCP App inside Antigravity's Side Pane** by calling the plugin MCP tool:
     ```json
     open_rl_manager({ "campaignDir": "<CAMPAIGN_DIR>", "screen": "projects" })
     ```
     *(Fallback ONLY if `open_rl_manager` is unavailable in a non-MCP CLI environment: run `pm_server.py --campaign-dir "$CAMPAIGN_DIR" --port 0` as a daemon and open its localhost URL.)*
4. **Let the User Choose WHICH Options to Benchmark First *(NEVER Ask for Budget / RL Launch Confirmation Yet!)*:**
   - In **Stage 1**, the MCP App hides budget sliders, Ultra quota commitments, and RL launch controls. The user simply checks the options they want benchmarked (or clicks Option A/B/C / **Select All**) and clicks **`Run Baselines & Forecast ROI →`**.
   - **Direct Two-Way Thread Interaction (Zero Browser Polling Needed):** Clicking **`Run Baselines & Forecast ROI →`** writes `benchmark_scope.json`, switches the Side Pane immediately to live baseline tracking, and calls `app.sendMessage()` to send the selected scope directly into this Antigravity thread! Simply pause your turn and wait for that message (no polling loop needed; `wait-for-selection` is only needed for standalone `pm_server.py` fallback).
   - **Actionable Blocker Alerts:** If anything blocks the button (e.g., zero project checkboxes checked), the button remains clickable and displays an amber alert bar above the floating capsule dock telling the user exactly what is missing with a one-click **`Jump to ... →`** button that scrolls to and pulses the exact control.

### Phase 0 & 0.5 (Stage 2) — Run Baselines on Selected Options & Forecast Expected ROI *(BLOCKING)*
Read [references/regression-parity-and-repair.md](./references/regression-parity-and-repair.md).
1. **Emit Live `"Running Baselines…"` Status to the Side-Pane MCP App Immediately:**
   - The moment Stage 2 begins (and as each selected option starts/finishes), call `dd_campaign.py baseline-progress --campaign-dir "$CAMPAIGN_DIR" --status running --completed <N> --total <M> --current-project <id> --message "<live progress>" --project-statuses '<JSON>'` and refresh the open Side Pane with `open_rl_manager({ "campaignDir": "$CAMPAIGN_DIR", "screen": "roi" })` so the user sees live progress & per-project status chips. `set-goals` automatically clears it to `completed`.
2. **Measure Untouched $x_0$ Baselines ONLY on User-Selected Options:**
   - Run surrounding functionality checks ($I_{\text{func}}$), lossless output-quality hashes/metrics ($I_{\text{qual}}$), and (if `--has-ui`) baseline UI checks into `$CAMPAIGN_DIR/baseline_artifacts/`.
   - **Avoid `df=1` chi-squared UCB blowup:** Run **≥ 4 untouched baseline repeats** whenever a single evaluation takes `< 30s` (or ≥ 2 repeats for multi-minute evals) so `estimate_noise_floor` has `df ≥ 3` (`low_df_warning == null`) and real gains aren't masked by `15.95×` noise inflation.
3. **Compute Honest Per-Project ROI Forecasts & Modest vs. Ambitious Goals:**
   - Analyze each selected project's measured baseline, profiler breakdown, and Amdahl/roofline ceiling. Explicitly mark already-saturated or dim-return targets as **`Low ROI · Skip`** so the user never wastes weekly quota chasing 1% noise!
   - Publish both **per-project ROI forecasts** (`--project-forecasts '<JSON>'`) and overall **Modest Goal** (L1–L2 high-confidence wins) vs. **Ambitious Goal** (L3–L4 stretch target) with exact native-unit deltas, `%` improvements, and rough Ultra 5×/20× token `%` estimates via `dd_campaign.py set-goals --campaign-dir "$CAMPAIGN_DIR" --project-forecasts '<JSON>' ...`, then call `open_rl_manager({ "campaignDir": "$CAMPAIGN_DIR", "screen": "roi", "note": "Baselines & ROI forecasts ready for review." })`.

### Phase 0.75 (Screen 2 & Optional Screen 3) — Review ROI Table, Confirm Goal & Launch RL Optimization
1. Refreshing `open_rl_manager(screen="roi")` displays **Screen 2 — 2. ROI & Goals** live in Antigravity's Side Pane:
   - **Measured Baselines & Expected Lossless ROI Comparison Table** (`Keep` checkbox, `Target & Lossless Mechanism`, `Measured Baseline`, `Expected Lossless Gain`, `ROI Verdict`, `Budget Est.` + **`Keep Recommended Only`** button + dynamic **Cumulative Kept Scope** summary footer),
   - **Recommended Modest vs. Ambitious Goal Selector** (plus Custom target) — clicking Modest or Ambitious automatically applies recommended per-project hours & Neon workers so the user can launch immediately without touching sliders,
   - **Plain-English 3-Card Assembly-Level Optimization Explainer** (macOS & Windows only — OFF by default, explaining what it does, why formal proofs can't break the app, and when to leave it OFF vs. turn it ON).
2. **Screen 3 — 3. Budget Tuning *(Optional)*:** Users never have to visit Screen 3 unless they want to fine-tune individual `0.25h` Time Budgets, `1–8` Neon Worker counts, Hard Spend Caps, or quality overrides (with one-click Modest/Ambitious preset resets).
3. The user reviews the table, unchecks any low-ROI rows, picks Modest or Ambitious, and clicks **`Confirm Budget & Launch RL Optimization`** — which writes `user_selection.json` AND directly sends the confirmed launch brief into this Antigravity thread via `app.sendMessage()`!
4. **Only AFTER confirmation**, run `dd_campaign.py init` (freezing `contract.json` with confirmed scope, caps, and lossless policy), `snapshot`, `record-baseline`, and `record-eval --target-id baseline` for the measured baseline runs, then start the RL search fleet!
   - Keep the Side Pane live throughout Phases 1–4 by calling `open_rl_manager(campaignDir="$CAMPAIGN_DIR", screen="benchmarks")` after clean-room evals and `open_rl_manager(campaignDir="$CAMPAIGN_DIR", screen="wins", note=...)` after documenting wins (`dd_campaign.py document-win`). Users can steer mid-run from Screen 5's embedded **Live Thread Steering & Antigravity Chat** (writes `MEMORY.md` + messages this thread directly)!

### Phase 1–2 — Launch Fleet, Two-Loop Search & Bandit Orchestration
Read [references/roles-and-prompts.md](./references/roles-and-prompts.md).
- **Mode A (when `TypeName="teamwork"` exists in host):** Launch `/teamwork` via `invoke_subagent(TypeName="teamwork", Model="inherit", Prompt=<Campaign Brief>)`.
- **Mode B (auto-fallback whenever `TypeName="teamwork"` is not registered):** Define & spawn isolated branched Optimizer Workers + Clean-Room Evaluator + Critic via `define_subagent` / `invoke_subagent` with `Model="inherit"`.
- **Pre-Eval Falsification:** Before spending expensive true evals, let read-only Critic falsify hypotheses that violate Amdahl headroom, prior `MEMORY.md ## Avoid` data, or lossless quality.
- **Five-Stage Clean-Room Gate (Sole Ledger Writer):** Stage A (`cleanroom-audit`) → Stage B (unit tests + benchmark) → Stage C ($I_{\text{func}}$) → Stage D ($I_{\text{UI}}$ if `has_ui`) → Stage E ($I_{\text{qual}}$ lossless quality). Log via `record-eval` (auto-runs `fidelity-test` & cap check).
- **Orchestrator Step:** Run `dd_campaign.py bandit-allocate` after every true eval and execute directives: `stop_cap_reached_run_victory_audit`, `spawn_regression_repair`, `rebuild_yardstick` / `rebuild_yardstick_switch_kind`, `dedup_target`, `transfer_seed`, `spawn_combiner`, `promote_confirmed_lessons`, `summon_analyst_and_escalate`, `retire_stalled`. Keep `MEMORY.md` ≤ 400 lines (archive to `memory/` on compress) and put all post-setup user steering into `MEMORY.md ## User Steering Notes`.

### Phase 3 — Keep-Gains-Fix-Regressions Repair Loop
When a **lossless** candidate beats verified best by $> 2\hat{\sigma}$ and passes unit tests + output quality, yet breaks Stage C ($I_{\text{func}}$) or Stage D ($I_{\text{UI}}$):
1. Evaluator logs `--func-failed` / `--ui-failed` (`REGRESSION_NEEDS_REPAIR`, `correctness_ok=False`) — barred from Best; triggering yardstick auto-invalidated. *(Candidates failing Stage E quality parity are logged `--quality-failed` → `QUALITY_DEGRADATION_REJECTED` and immediately rejected without shipping.)*
2. Orchestrator spawns a **Regression-Repair Worker** (bounded: `max_repair_attempts=3`) seeded from the high-gain snapshot + `baseline_manifest.json` + exact failure diagnostics to keep the speedup while restoring 100% lossless parity.
3. Re-verify across all 5 clean-room stages; promote if parity + speedup hold, or quarantine (`quarantine_unrepairable_regression`) into `MEMORY.md ## Avoid` if exhausted.

### Phase 4 — Student-$t$ LCB Selection & Victory Auditor Release Gate
1. Re-evaluate top zero-regression lossless candidate(s) ≥ 2–3×, run `dd_campaign.py select-best` (Student-$t$ LCB, reporting median score).
2. Independent **Victory Auditor** (fresh context) re-runs unit tests, repeated canonical benchmarks, all surrounding features ($I_{\text{func}}$), all UI checks ($I_{\text{UI}}$), and all lossless output-quality checks ($I_{\text{qual}}$) from scratch, then executes `dd_campaign.py victory-check --campaign-dir .duodiscover --worktree <STAGED_WS> --min-reevals 2`.
3. **Publish ONLY on `CONFIRM`.** On `REJECT`, return to Sentinel to repair or roll back cleanly to the highest-LCB zero-regression snapshot (or untouched baseline $x_0$).

---

## 4. Campaign CLI Quick Reference (`scripts/dd_campaign.py`)

| Subcommand | Actor | Purpose |
|---|---|---|
| `record-discovery` | Sentinel | Validates benchmarkable-only Phase 00 items + Option A/B/C Ultra 5×/20× cost table (auto-adds repo-local dir to `.git/info/exclude`) |
| `schema` | Sentinel | Prints copy-pasteable JSON schemas for `record-discovery`, `set-goals`, `record-baseline`, `document-win` (zero source grepping) |
| `wait-for-selection` | Sentinel | Blocks until user submits Stage 1 `scope`, Phase 0.5 `goal`, or Stage 3 `plan` in browser (enables automatic reactive wakeup) |
| `baseline-progress` | Sentinel | Updates live Stage 2 **`Running Untouched Baselines…`** progress bar & per-project status chips in the Visual Project Manager |
| `estimate-budget` | Sentinel | Estimates wall hours & Gemini Ultra 5× / 20× weekly quota % on Gemini 4 Neon |
| `init` | Sentinel | Freezes `contract.json` (Neon-only, lossless quality, caps) & scaffolds `MEMORY.md` / `LESSONS.md` |
| `record-baseline` | Sentinel | Freezes Phase 0 verified surrounding features, UI & lossless quality baseline on $x_0$ |
| `set-goals` | Sentinel | Computes Phase 0.5 Modest vs. Ambitious goals (native units + % + Ultra 5×/20× estimates) for the browser UI |
| `select-goal` | Sentinel | Locks user's selected goal (`modest` / `ambitious` / `custom`) so `bandit-allocate` stops cleanly when achieved |
| `snapshot` | Worker / Sentinel | SHA-256 content hash over allowlisted files + `.patch` (no `git commit`) |
| `register-yardstick` | Worker | Registers `(target_id, w_t, kind, c_g, c_f, r)` & local smoke/quality guards |
| `record-yardstick-eval` | Worker | Logs fast inner-loop yardstick evaluations |
| `record-eval` | Evaluator *(sole writer)* | Appends hash-chained 5-stage clean-room result + auto-runs `fidelity-test` & cap check |
| `fidelity-test` | Evaluator / Orchestrator | Exact Eq. 1 noise-filtered Kendall's $\tau$ + permutation test + parity/quality false-pass gate |
| `bandit-allocate` | Orchestrator | Bandit arm priorities, repair dispatches, L1–L4 escalation, cap status & steering actions |
| `select-best` | Evaluator / Auditor | Student-$t$ LCB ranking over lossless zero-regression snapshots only |
| `cleanroom-audit` | Evaluator / Auditor | Verifies ledger hash chain, allowlist bounds, anti-gaming & anti-quality-downgrade diff rules |
| `victory-check` | Victory Auditor | Non-bypassable final `CONFIRM` / `REJECT` lossless zero-regression release gate |
| `document-win` | Evaluator / Orchestrator | Records short "What Changed & Why" documentation for a confirmed win in the MCP App |
| `open_rl_manager` *(MCP)* | Sentinel / Orchestrator | Opens or live-refreshes the Midnight Navy · Frosted Glassmorphism MCP App inside Antigravity's Side Pane |
| `rlpm_post_steering` *(MCP)* | Sentinel / Orchestrator | Posts a live agent progress update or user steering directive to both `MEMORY.md` and the MCP App thread feed |
| `pm_server.py` | Sentinel *(fallback)* | Optional local localhost web server fallback if MCP Apps are unavailable in a non-IDE CLI |
| `status` | Sentinel / Orchestrator | Live JSON dashboard of noise, best LCB, strategy level, cap usage & pending repairs |

---

## 5. Reference Playbooks (Read On Demand)

- **Phase 00 Discovery, Tiered Cost Options & Ultra Quotas**: [references/discovery-and-budgeting.md](./references/discovery-and-budgeting.md) — **always read first in Phase 00**.
- **Zero-Regression, Lossless Quality & UI Parity Loop**: [references/regression-parity-and-repair.md](./references/regression-parity-and-repair.md) — **always read before Phase 0**.
- **Math, RL Formulation, Ablations & `/autoresearch` Mechanisms**: [references/duodiscover-rl-architecture.md](./references/duodiscover-rl-architecture.md).
- **Role Contracts & `/teamwork` Brief (Gemini 4 Neon Only)**: [references/roles-and-prompts.md](./references/roles-and-prompts.md).
- **RL Workloads & Stochastic Objectives**: [references/rl-workloads-playbook.md](./references/rl-workloads-playbook.md).
- **Clean-Room & Anti-Gaming Spec**: [references/cleanroom-antigaming-spec.md](./references/cleanroom-antigaming-spec.md).
- **Opt-In Desktop Lean 4 Assembly Verification (used by macOS & Windows sibling skills)**: [references/lean-arm64-equivalence.md](./references/lean-arm64-equivalence.md) & [references/macos-desktop-integration.md](./references/macos-desktop-integration.md).
