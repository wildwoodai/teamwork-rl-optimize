---
name: teamwork-rl-optimize
description: >-
  Configures and runs /teamwork multi-agent autonomous codebase optimization
  using RL-grounded DuoDiscover search (arXiv:2610.17184) with strict
  zero-regression surrounding-functionality and UI parity verification. Use when
  optimizing performance, latency, throughput, memory, kernels, schedulers, or
  RL pipelines where true benchmarks are slow (minutes to hours) and require
  co-discovered fast yardsticks, Kendall-tau fidelity checks, bandit allocation,
  clean-room auditing, existing-state UI/feature baseline capture, and a
  keep-gains-fix-regressions repair loop. Don't use for quick single-file scalar
  tweaks with second-scale evals (use autoresearch), non-optimization feature
  builds (use /teamwork directly), or authoring MuJoCo RL envs from scratch (use
  mujoco-playground-rl).
---

# Teamwork RL Codebase Optimization (`teamwork-rl-optimize`)

Configures `/teamwork` (or a self-hosted multi-agent fleet) to perform **RL-grounded, evaluation-bottlenecked codebase optimization** based on **DuoDiscover** ([arXiv:2610.17184](https://arxiv.org/abs/2610.17184)) and Google Antigravity's **Autonomous Codebase Optimization with Teamwork** ([Blog, Dec 2026](https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/)), strengthened with a **non-bypassable Zero-Regression Surrounding-Functionality & UI Parity Loop**.

> **Absolute Guarantee:** At no point may this skill return code that improves a benchmark while breaking surrounding features, API/CLI contracts, or the user interface. Every candidate must preserve 100% existing functionality and UI behavior—just faster or more efficient.

---

## 1. Decision Tree: Routing & Execution Mode

Choose the right path before touching any file:

```text
Is this a quantitative optimization task with slow true evals OR multi-file / UI blast radius?
├── NO (fast <10s single-file scalar loop, minimal blast radius) → Use `autoresearch` instead.
├── NO (feature building / refactor / migration, not metric optimization) → Use `/teamwork` directly.
└── YES → Proceed with `teamwork-rl-optimize`:
    ├── Mode A — Native `/teamwork` Launcher (DEFAULT):
    │     Complete Phase 0 & Phase 1 contract setup, then dispatch the structured DuoDiscover +
    │     Zero-Regression campaign brief to `invoke_subagent(TypeName="teamwork", Model="inherit")`.
    └── Mode B — Self-Hosted DuoDiscover Fleet (FALLBACK / DIRECT CONTROL):
          If `teamwork` is unavailable or the user wants direct Orchestrator control in this
          session, act as Sentinel + Orchestrator and spawn the specialized subagent roles
          (`dd-worker`, `dd-evaluator`, `dd-repair-worker`, `dd-combiner`, `dd-critic`,
          `dd-analyst`, `dd-victory-auditor`) via `define_subagent` / `invoke_subagent`.
```

### Non-Negotiable Machine Guardrails
1. **Strict Model Lock**: Every `invoke_subagent`, `define_subagent`, `swarm`, or workflow call MUST use `Model: "inherit"` (or omit `Model`). Never switch or downgrade models.
2. **Zero Signing-Bypass / Zero Inner-Loop `git commit`**: Never run `git commit` inside autonomous inner loops and never pass `--no-gpg-sign` or `-c commit.gpgsign=false`. Use isolated git worktrees + `dd_campaign.py snapshot` (SHA-256 content hashes + `.patch` artifacts). Reserve signed commits solely for human-approved final handoff.
3. **Clean-Room Trust Boundary**: Workers NEVER write to `.duodiscover/ledger.jsonl` or declare victory. Only the isolated **Clean-Room Evaluator** grades allowlisted diffs on pristine baseline $x_0$ and writes to the hash-chained ledger.

---

## 2. Constrained RL Optimization Model

Autonomous optimization is formulated as **Constrained Hierarchical Multi-Fidelity RL** (see [references/duodiscover-rl-architecture.md](./references/duodiscover-rl-architecture.md)):

- **Verifiable True Reward $f(x)$**:
  $$f(x) = \begin{cases} R_{\text{perf}}(x) & \text{if } C_{\text{unit}}(x)=1 \;\land\; I_{\text{func}}(x)=1 \;\land\; I_{\text{UI}}(x)=1 \;\land\; A_{\text{cleanroom}}(x)=1 \\ \bot & \text{otherwise (STRICTLY DISQUALIFIED — never promoted, never returned)} \end{cases}$$
- **Co-Discovered Proxy Reward ("Yardstick") $g_T(x)$**: Each worker profiles bottom-up, selects an uncovered code region $T$ with Amdahl score share $w_T$ (ceiling $1/(1-w_T)$), and builds a target-specific proxy running **20×–50× faster** (`reduced-inputs`, `profiling-harness`, `filtered-tests`, or `static-cost-model`) **including a fast local regression smoke guard**. Never build one task-wide trimmed evaluator (Amdahl distortion cuts validation rate from ~70% to ~21%).
- **Anti-Reward-Hacking Gate (Statistical Fidelity Test)**: After every true evaluation, `dd_campaign.py` computes noise-filtered restricted Kendall's $\tau$ (Eq. 1: pairs resolved beyond $\max(2\hat{\sigma}, 1\%)$ where $\hat{\sigma}$ is the 95% chi-squared UCB of pooled log-residuals across repeated snapshots) + a two-direction one-sided permutation test ($\alpha = 0.05$, $\tau \ge 0.5$). Any yardstick that drifts, yields significantly negative $\tau$, or **passes a candidate that breaks unit tests, surrounding features, or UI parity** is automatically `INVALIDATED`.
- **Progress-Adaptive Bandit Orchestrator**: Models discovered targets as non-stationary bandit arms, balancing Amdahl headroom, empirical true-reward lift, validated yardstick leverage $r = c_f/c_g$, and UCB exploration. Runs **EXPLORE** early (holding duplicate worker overlap ≤ 15–18%) and **EXPLOIT** once ≥ 2 disjoint targets confirm gains (`transfer` winning seeds, spawn `Combiner` workers, `brief` verbal-RL lessons, summon `Analyst` on plateaus).

---

## 3. End-to-End Execution Procedure

Run the campaign CLI as a black box — inspect options with `--help` before invoking:
```bash
python3 ~/.gemini/config/skills/teamwork-rl-optimize/scripts/dd_campaign.py --help
```

### Phase 0 — Existing-State Baseline & UI Capture *(BLOCKING)*
Read [references/regression-parity-and-repair.md](./references/regression-parity-and-repair.md) before starting Phase 0.

1. **Scope the Frozen Contract** with the user (*specify what, not how*):
   - Primary metric (`--metric-name`, `--direction`, `--scale-mode ratio|additive`, or multi-objective geometric mean), canonical `--true-eval-cmd`, `--correctness-cmd`, `--surrounding-check-cmd`, `--ui-check-cmd` + `--has-ui` (whenever the repo has a web/desktop/mobile UI), strict `--allowlist` mutable paths, `--integrity-mode` (`development|demo|benchmark`), `--domain-profile`, `--budget-hours`, and `--fleet-size` (default 4).
   - For ultra-slow multi-hour true evals (1–28h), set `--min-states 2` (Appendix D); otherwise keep default `--min-states 6`.
2. **Initialize Campaign State**:
   ```bash
   python3 ~/.gemini/config/skills/teamwork-rl-optimize/scripts/dd_campaign.py init \
     --campaign-dir .duodiscover --project-name <NAME> --repo-root <REPO> \
     --metric-name <METRIC> --true-eval-cmd "<CMD>" --correctness-cmd "<TEST_CMD>" \
     --surrounding-check-cmd "<SURR_CMD>" [--has-ui --ui-check-cmd "<UI_CMD>"] \
     --allowlist <PATH_OR_GLOB...> --integrity-mode development --fleet-size 4
   ```
3. **Inventory & Verify Existing State on Untouched $x_0$**:
   - Map surrounding features, routes, APIs, CLI subcommands, and shared state in the blast radius of `--allowlist`.
   - Run every surrounding functionality check on untouched $x_0$ and confirm green.
   - **If `--has-ui`**: Capture baseline screenshots (key views & viewports), DOM/layout geometry checks, interactive flow checks (clicks, forms, modals, navigation, resize), and baseline console/network error counts into `.duodiscover/baseline_artifacts/` (using the `browser` subagent with `Model: "inherit"`, Playwright, Chrome DevTools MCP, and `real-world-qa` for rich-media/desktop UIs).
4. **Capture Baseline Snapshot & Freeze `baseline_manifest.json`**:
   ```bash
   python3 ~/.gemini/config/skills/teamwork-rl-optimize/scripts/dd_campaign.py snapshot \
     --campaign-dir .duodiscover --worktree <REPO> --label baseline
   python3 ~/.gemini/config/skills/teamwork-rl-optimize/scripts/dd_campaign.py record-baseline \
     --campaign-dir .duodiscover --baseline-snapshot-hash <BASE_HASH> \
     --surrounding-features '<JSON>' --ui-checks '<JSON>'
   ```
   *(The CLI hard-blocks all non-baseline `record-eval` calls until `baseline_manifest.json` is verified.)*
5. **Measure Baseline Noise Floor ($\hat{\sigma}$)**:
   Run untouched $x_0$ through the Clean-Room Evaluator **at least 2 times** (`--target-id baseline --func-verified [--ui-verified]`) so $\hat{\sigma}$ is measured from real variance before any yardstick validation begins.

### Phase 1 — Launch `/teamwork` (Mode A) or Spawn Fleet (Mode B)
Read [references/roles-and-prompts.md](./references/roles-and-prompts.md) for the exact templates.
- **Mode A**: Present the frozen contract + Phase 0 baseline summary to the user for approval, then launch `/teamwork` via `invoke_subagent(TypeName="teamwork", Model="inherit", Prompt=<Campaign Brief>)`.
- **Mode B**: Define and spawn `dd-worker` slots (on isolated worktrees via `git worktree add <wt> --detach HEAD`), `dd-evaluator` (on `.duodiscover/cleanroom_wt`), and on-demand `dd-repair-worker`, `dd-combiner`, `dd-critic`, `dd-analyst`, `dd-victory-auditor`.

### Phase 2 — Two-Loop Search & Bandit Orchestration
1. **Fast Inner Loop (Workers, seconds/edit)**:
   - Profile $x_0$ → choose uncovered target $T$ + headroom $w_T$ → build fast yardstick $g_T$ with local regression smoke guard → `register-yardstick`.
   - Iterate structural/algorithmic edits in isolated worktree → score on $g_T$ → keep/revert → `record-yardstick-eval` (screens out >80% of edits cheaply).
   - On milestone: run `snapshot` and submit `<SNAPSHOT_HASH>` to Orchestrator.
2. **Slow Outer Loop (Clean-Room Evaluator, 4-Stage Gate)**:
   - Reset pristine clean-room worktree to $x_0$ → apply ONLY `allowlist.patch`.
   - **Stage A**: `cleanroom-audit` (allowlist + anti-gaming + ledger hash chain).
   - **Stage B**: Core unit tests + canonical true benchmark ($C_{\text{unit}} + R_{\text{perf}}$).
   - **Stage C**: Surrounding Functionality Suite ($I_{\text{func}}$) against `baseline_manifest.json`.
   - **Stage D** *(if `has_ui`)*: UI Visual, Interactive, Layout & Console/Network Parity ($I_{\text{UI}}$) against `baseline_artifacts/`.
   - Append result via `record-eval` (passing `--func-verified`/`--func-failed` and `--ui-verified`/`--ui-failed`). This **automatically re-runs `fidelity-test`**.
3. **Orchestrator Bandit Step** (after every true evaluation):
   - Run `dd_campaign.py bandit-allocate --campaign-dir .duodiscover` and execute its concrete directives:
     - `spawn_regression_repair` → Phase 3 Repair Loop (highest priority!)
     - `rebuild_yardstick` / `rebuild_yardstick_switch_kind` → preserve worker branch & lessons; rebuild $g_T$ in place (or switch kind if $\tau < 0$ significant)
     - `dedup_target` → retire duplicate slot (never `mid-rewrite` or `mid-eval`) and spawn fresh worker on uncovered region
     - `transfer_seed` → cross-seed peer branches with latest verified zero-regression best snapshot
     - `spawn_combiner` → merge ≥ 2 disjoint confirmed wins and re-verify ALL 4 clean-room stages
     - `summon_analyst` → diagnose fleet-wide plateau (5 flat true evals) and push structural steering directives
     - `retire_stalled` → reclaim budget from dead-end arms ($\ge 4$ true evals, zero lift)

### Phase 3 — Keep-Gains-Fix-Regressions Repair Loop
When a candidate clears $> 2\hat{\sigma}$ performance gain and passes unit tests, **yet fails Stage C ($I_{\text{func}}$) or Stage D ($I_{\text{UI}}$)**:
1. Clean-Room Evaluator logs `--func-failed` / `--ui-failed` with itemized failure diagnostics (`correctness_ok=False`, `regression_status="REGRESSION_NEEDS_REPAIR"`). It is **immediately barred** from Best/delivery, and the triggering yardstick is automatically `INVALIDATED` (`SURROUNDING_OR_UI_REGRESSION_VIOLATION`).
2. Orchestrator spawns a **Regression-Repair Worker** seeded from that high-gain snapshot with `baseline_manifest.json`, baseline UI screenshots, and the exact failure list (bounded by `max_repair_attempts`, default `3`).
3. Repair Worker fixes the root cause while preserving the speedup architecture, verifies locally on BOTH the yardstick and broken feature/UI check, snapshots, and submits back to the Clean-Room Evaluator with `--parent-snapshot <PREV> --repair-root-snapshot <ORIGIN> --repair-attempt <k>`.
4. **If repaired snapshot passes Stages A+B+C+D AND retains statistically significant speedup**: promoted to Best and repair lesson broadcast via `brief`.
5. **If repair fails after `max_repair_attempts` OR fixing parity erases the speedup**: permanently **quarantined** (`quarantine_unrepairable_regression`), logged to Avoid memory, and never returned.

### Phase 4 — Student-$t$ LCB Selection & Victory Auditor Release Gate
1. Re-evaluate top zero-regression candidate(s) $\ge 2\text{–}3$ times in Clean-Room Evaluator, then run `dd_campaign.py select-best --campaign-dir .duodiscover` (chooses $\arg\max_x \text{LCB}_{0.95}(x)$, reporting **median** score; never single noisy max).
2. Summon independent **Victory Auditor** (fresh context) to re-run from scratch:
   - `cleanroom-audit` + full diff review against [references/cleanroom-antigaming-spec.md](./references/cleanroom-antigaming-spec.md)
   - Full unit tests, repeated canonical benchmarks, **all surrounding functionality checks ($I_{\text{func}}$)**, and **all UI parity checks ($I_{\text{UI}}$)**
   - `dd_campaign.py victory-check --campaign-dir .duodiscover --worktree <STAGED_WS> --min-reevals 2`
3. **Publish ONLY on `CONFIRM`**. On `REJECT`, return to Sentinel to repair or roll back cleanly to the highest-LCB zero-regression snapshot (or untouched baseline $x_0$).

---

## 4. Campaign CLI Quick Reference (`scripts/dd_campaign.py`)

| Subcommand | Actor | Purpose |
|---|---|---|
| `init` | Sentinel | Creates frozen `.duodiscover/contract.json`, ledger, and directories |
| `record-baseline` | Sentinel | Freezes Phase 0 verified surrounding features & UI baseline manifest |
| `snapshot` | Worker / Sentinel | SHA-256 content hash over allowlisted files + `.patch` (no `git commit`) |
| `register-yardstick` | Worker | Registers `(target_id, w_t, kind, c_g, c_f, r)` & local smoke guard |
| `record-yardstick-eval` | Worker | Logs fast inner-loop yardstick evaluations |
| `record-eval` | Evaluator *(sole writer)* | Appends hash-chained 4-stage clean-room result + auto-runs `fidelity-test` |
| `fidelity-test` | Evaluator / Orchestrator | Exact Eq. 1 noise-filtered Kendall's $\tau$ + permutation test + parity false-pass gate |
| `bandit-allocate` | Orchestrator | Progress-adaptive bandit priorities, repair loop dispatches, dedup/transfer/combine/analyst triggers |
| `select-best` | Evaluator / Victory Auditor | Student-$t$ LCB ranking over zero-regression snapshots only |
| `cleanroom-audit` | Evaluator / Victory Auditor | Verifies ledger hash chain, allowlist bounds, and anti-gaming diff rules |
| `victory-check` | Victory Auditor | Non-bypassable final `CONFIRM` / `REJECT` zero-regression release gate |
| `status` | Sentinel / Orchestrator | Live JSON dashboard of noise, best LCB, phase, pending repairs, and actions |

---

## 5. Reference Playbooks (Read On Demand)

- **Math, RL Formulation & Ablations**: [references/duodiscover-rl-architecture.md](./references/duodiscover-rl-architecture.md) — read when tuning fidelity parameters, yardstick kinds, Amdahl headroom, or bandit allocation.
- **Zero-Regression & UI Parity Loop**: [references/regression-parity-and-repair.md](./references/regression-parity-and-repair.md) — **always read before Phase 0** on any app with surrounding features or a UI.
- **Role Contracts & `/teamwork` Brief**: [references/roles-and-prompts.md](./references/roles-and-prompts.md) — read before Phase 1 dispatch (Mode A or Mode B).
- **RL Workloads & Stochastic Objectives**: [references/rl-workloads-playbook.md](./references/rl-workloads-playbook.md) — read when optimizing RL training loops, rollout engines, policies, rewards, or multi-objective SLOs.
- **Clean-Room & Anti-Gaming Spec**: [references/cleanroom-antigaming-spec.md](./references/cleanroom-antigaming-spec.md) — read before Stage A audits or Victory Auditor sign-off.
