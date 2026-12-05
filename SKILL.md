---
name: teamwork-rl-optimize
description: >-
  Configures and runs /teamwork multi-agent autonomous codebase, resource, and
  provider-cost optimization on Gemini 4 Neon exclusively using RL-grounded
  DuoDiscover search (arXiv:2610.17184), autoresearch strategy escalation, and
  strict zero-regression surrounding-functionality, UI, and lossless
  output-quality parity. Audits the app upfront to present only benchmarkable
  optimization targets and tiered Option A/B/C scope-vs-cost packages (wall
  hours + Gemini Ultra 5x/20x weekly quota % + optional hard cap). Don't use
  for quick single-file scalar tweaks with second-scale evals (use
  autoresearch), non-optimization feature builds (use /teamwork directly), or
  authoring MuJoCo RL envs from scratch (use mujoco-playground-rl).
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
Is this a quantitative optimization task (codebase speed/FPS/startup/memory, internal compute,
or paid external provider cost) with real benchmarkable metrics?
├── NO (quick <10s single-file scalar tweak, minimal blast radius) → Use `autoresearch`.
├── NO (feature building / refactor / migration, not metric optimization) → Use `/teamwork` directly.
└── YES → Run `teamwork-rl-optimize` (Gemini 4 Neon ONLY):
    ├── Phase 00: Study app → Present ONLY benchmarkable items + Tiered Option A/B/C costs
    │             (wall hours + Ultra 5× & 20× weekly %) + Lossless Quality & Cap selection.
    ├── Mode A — Native `/teamwork` Launcher (DEFAULT):
    │     After Phase 00 & Phase 0 baseline capture, dispatch the frozen DuoDiscover +
    │     Zero-Regression brief to `invoke_subagent(TypeName="teamwork", Model="inherit")`.
    └── Mode B — Self-Hosted DuoDiscover Fleet (FALLBACK / DIRECT CONTROL):
          Act as Sentinel + Orchestrator and spawn specialized subagents (`dd-worker`,
          `dd-evaluator`, `dd-repair-worker`, `dd-combiner`, `dd-critic`, `dd-analyst`,
          `dd-victory-auditor`) with `Model: "inherit"`.
```

### Non-Negotiable Machine Guardrails
1. **Gemini 4 Neon Only (`Model: "inherit"`):** Verify the active session uses Gemini 4 Neon (if not, tell the user to switch before launching). Pass `Model: "inherit"` (or omit `Model`) on every subagent call.
2. **Zero Inner-Loop `git commit` / Zero Signing Bypass:** Never run `git commit` inside autonomous search loops and never bypass commit signing (`--no-gpg-sign`, `-c commit.gpgsign=false`). Use isolated git worktrees + `dd_campaign.py snapshot` (SHA-256 content hashes + `.patch`). Reserve signed commits solely for human-approved final handoff.
3. **Clean-Room Trust Boundary:** Workers NEVER write to `.duodiscover/ledger.jsonl` or declare victory. Only the isolated **Clean-Room Evaluator** grades allowlisted diffs on pristine baseline $x_0$ and writes to the hash-chained ledger.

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
python3 ~/.gemini/config/skills/teamwork-rl-optimize/scripts/dd_campaign.py --help
```

### Phase 00 — Application Discovery Menu, Tiered Cost Options & User Caps *(MANDATORY FIRST STEP)*
Read [references/discovery-and-budgeting.md](./references/discovery-and-budgeting.md) before starting Phase 00.

1. **Study the Entire Application** across three lenses:
   - **`codebase`** *(always included)*: compute hot paths, render/playback FPS, startup/file-open-to-ready latency, query latency, throughput, memory, bundle/binary size.
   - **`internal-resource`**: VRAM/RAM spikes, GPU/CPU/battery/thermal burn, disk I/O thrashing, thread contention.
   - **`external-provider`**: paid API/LLM token spend, redundant external requests, uncached cloud DB/storage/egress, excessive polling/retries.
2. **Enforce Strict Benchmarkability:** Drop anything that cannot be objectively benchmarked. For every surviving item, write a **brief explanation of what will be benchmarked** (metric, unit, workload, direction).
3. **Build Tiered Scope-vs-Cost Options (Option A / Option B / Option C / Optimize Everything):**
   - Example: **Option A** = query & DB engine tuning (`~1.5h`, `~12% Ultra 5×` / `~3.0% Ultra 20×`); **Option B** = everything in A + rewriting hot path in Rust (`~4.0h`, `~32% Ultra 5×` / `~8.0% Ultra 20×`); **Optimize Everything** = all selected items across codebase + resources + providers.
   - Validate & calculate exact Gemini 4 Neon estimates with `dd_campaign.py record-discovery --campaign-dir .duodiscover --items '<JSON>' --options '<JSON>'`.
4. **Present One Consolidated Selection Prompt to the User** showing:
   - Every benchmarkable item + its brief benchmark explanation + whether it touches output quality.
   - Tiered **Option A / B / C** table + **"Optimize Everything"** with estimated **wall-clock hours** and **% of weekly limit on Gemini Ultra 5× and Gemini Ultra 20×** (plus a reminder to verify live quota with `/usage`).
   - **Output Quality Policy Confirmation:** State that output quality is **strictly lossless by default (NO degradation permitted)**; ask only if the user explicitly wants to allow any controlled quality trade-off.
   - **Optional Hard Cap:** Ask if the user wants a hard cap (`--max-hours`, `--max-true-evals`, `--max-ultra-5x-pct`, or `--max-ultra-20x-pct`).

### Phase 0 — Existing-State Baseline, Quality & UI Capture *(BLOCKING)*
Read [references/regression-parity-and-repair.md](./references/regression-parity-and-repair.md).
1. **Initialize Frozen Contract & Living Memory:** Run `dd_campaign.py init` with selected scope, `--allowlist`, `--has-ui` (if UI exists), `--quality-check-cmd`, user caps (`--max-hours`, `--max-true-evals`, `--max-ultra-5x-pct`, `--max-ultra-20x-pct`), and omitting `--allow-quality-degradation` unless explicitly approved. (Automatically scaffolds `.duodiscover/MEMORY.md`, `LESSONS.md`, `memory/`, `log/`.)
2. **Capture & Verify Untouched $x_0$:** Run surrounding functionality checks ($I_{\text{func}}$), lossless output-quality hashes/metrics ($I_{\text{qual}}$), and (if `--has-ui`) baseline UI screenshots, layout checks, interactive flows, and console/network error counts into `.duodiscover/baseline_artifacts/`.
3. **Freeze `baseline_manifest.json` & Measure Noise ($\hat{\sigma}$):** Run `snapshot`, `record-baseline`, and ≥ 2 untouched baseline evaluations via `record-eval --target-id baseline --func-verified --quality-verified [--ui-verified]`.

### Phase 1–2 — Launch Fleet, Two-Loop Search & Bandit Orchestration
Read [references/roles-and-prompts.md](./references/roles-and-prompts.md).
- **Mode A:** Launch `/teamwork` via `invoke_subagent(TypeName="teamwork", Model="inherit", Prompt=<Campaign Brief>)`.
- **Mode B:** Spawn isolated branched workers + Clean-Room Evaluator (`Model: "inherit"`).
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
| `record-discovery` | Sentinel | Validates benchmarkable-only Phase 00 items + Option A/B/C Ultra 5×/20× cost table |
| `estimate-budget` | Sentinel | Estimates wall hours & Gemini Ultra 5× / 20× weekly quota % on Gemini 4 Neon |
| `init` | Sentinel | Freezes `contract.json` (Neon-only, lossless quality, caps) & scaffolds `MEMORY.md` / `LESSONS.md` |
| `record-baseline` | Sentinel | Freezes Phase 0 verified surrounding features, UI & lossless quality baseline on $x_0$ |
| `snapshot` | Worker / Sentinel | SHA-256 content hash over allowlisted files + `.patch` (no `git commit`) |
| `register-yardstick` | Worker | Registers `(target_id, w_t, kind, c_g, c_f, r)` & local smoke/quality guards |
| `record-yardstick-eval` | Worker | Logs fast inner-loop yardstick evaluations |
| `record-eval` | Evaluator *(sole writer)* | Appends hash-chained 5-stage clean-room result + auto-runs `fidelity-test` & cap check |
| `fidelity-test` | Evaluator / Orchestrator | Exact Eq. 1 noise-filtered Kendall's $\tau$ + permutation test + parity/quality false-pass gate |
| `bandit-allocate` | Orchestrator | Bandit arm priorities, repair dispatches, L1–L4 escalation, cap status & steering actions |
| `select-best` | Evaluator / Auditor | Student-$t$ LCB ranking over lossless zero-regression snapshots only |
| `cleanroom-audit` | Evaluator / Auditor | Verifies ledger hash chain, allowlist bounds, anti-gaming & anti-quality-downgrade diff rules |
| `victory-check` | Victory Auditor | Non-bypassable final `CONFIRM` / `REJECT` lossless zero-regression release gate |
| `status` | Sentinel / Orchestrator | Live JSON dashboard of noise, best LCB, strategy level, cap usage & pending repairs |

---

## 5. Reference Playbooks (Read On Demand)

- **Phase 00 Discovery, Tiered Cost Options & Ultra Quotas**: [references/discovery-and-budgeting.md](./references/discovery-and-budgeting.md) — **always read first in Phase 00**.
- **Zero-Regression, Lossless Quality & UI Parity Loop**: [references/regression-parity-and-repair.md](./references/regression-parity-and-repair.md) — **always read before Phase 0**.
- **Math, RL Formulation, Ablations & `/autoresearch` Mechanisms**: [references/duodiscover-rl-architecture.md](./references/duodiscover-rl-architecture.md).
- **Role Contracts & `/teamwork` Brief (Gemini 4 Neon Only)**: [references/roles-and-prompts.md](./references/roles-and-prompts.md).
- **RL Workloads & Stochastic Objectives**: [references/rl-workloads-playbook.md](./references/rl-workloads-playbook.md).
- **Clean-Room & Anti-Gaming Spec**: [references/cleanroom-antigaming-spec.md](./references/cleanroom-antigaming-spec.md).
