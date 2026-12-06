# Phase 00: Application Discovery, Tiered Cost Options, Lossless Quality Policy & Gemini Ultra Quota Budgeting

Before writing a single optimization edit (and before locking `contract.json`), `teamwork-rl-optimize` runs **Phase 00 — Application Discovery & Costed Selection** so the user sees *everything worthwhile and benchmarkable* across the app, understands *exactly what will be measured*, chooses their scope & depth (**Option A / Option B / Custom / Optimize Everything**), confirms the **Lossless Output-Quality Policy**, and optionally sets a hard **wall-clock / Ultra weekly quota cap**.

---

## 1. Model Requirement: Gemini 4 Neon Exclusively

- This skill runs **exclusively on Gemini 4 Neon** (passing `Model: "inherit"` on every subagent/teamwork invocation so all workers, orchestrators, critics, evaluators, and auditors inherit the active Gemini 4 Neon model & effort level).
- **Never** downgrade workers to Flash, Hydrogen, Lite, or any other model tier.
- If the active session is not currently on Gemini 4 Neon, inform the user to switch to **Gemini 4 Neon** before starting optimization.

---

## 2. Studying the Application: 3 Optimization Lenses (Benchmarkable Only!)

Study the full repository, runtime configs, dependencies, build scripts, and external SDK/API clients across **three lenses**:

| Category (`category`) | What to Scan For | Concrete Examples |
|---|---|---|
| **`codebase`** *(Always included)* | Compute hot paths, render/playback loops, startup/load time, latency, throughput, memory allocations, DB queries/indexes, bundle/binary size, lock contention | Video playback FPS; file-open-to-playback-ready latency; SQL query p95; parser throughput; cold start ms; bundle KB |
| **`internal-resource`** | Expensive local compute & hardware resources: RAM/VRAM spikes, GPU/Metal/CUDA utilization, disk I/O thrashing, CPU/battery/thermal burn, redundant background threads/caches | Peak VRAM MB during 4K decode; CPU wattage/utilization during idle/playback; disk read amplification; worker pool idle memory |
| **`external-provider`** | Paid external services & metered usage: LLM/AI API token spend, redundant external API calls, uncached cloud DB/storage/egress queries, polling loops, excessive retries, cloud GPU/compute hours | Paid LLM/transcription API \$ per 100 jobs; redundant cloud DB reads/sec; S3/GCS egress MB per session; paid third-party webhook/geocoding calls |

### Hard Benchmarkability Filter
- **NEVER list anything that cannot be objectively benchmarked** with a repeatable, automated scalar (or multi-objective geometric mean) command.
- Skip vague hygiene items ("cleaner code", "better readability", "general refactoring") unless they directly move a measurable benchmark.
- Every listed item MUST include a **brief, plain-English explanation of what will be benchmarked** (exact metric, unit, direction, workload/fixture, and how it is measured):
  - *Example (Framecraft desktop video app):*
    1. **Video Playback FPS** (`codebase`) — *Benchmarked on:* median sustained FPS and 1% low frame-pacing jitter playing canonical 4K/60 test clips under strict bit-exact / lossless visual frame parity.
    2. **File-Open to Playback-Ready Time** (`internal-resource`) — *Benchmarked on:* elapsed milliseconds from file-open trigger to first decoded playable frame rendered on cold & warm cache.

---

## 3. Tiered Scope-vs-Cost Options (Option A / B / C / Optimize Everything)

Always present **both**:
1. **Individual benchmarkable items** (so the user can cherry-pick specific items OR choose **"Optimize Everything"**), AND
2. **Tiered Depth / Architecture Options** showing incremental scope against estimated **wall-clock hours** and **% of weekly quota for Gemini Ultra 5× and Ultra 20×**:

*Illustrative Example (Backend / Data App):*

| Option | Scope | Est. Hours | Ultra 5× Weekly % | Ultra 20× Weekly % |
|---|---|---|---|---|
| **Option A** *(Recommended baseline)* | Query plans, indexing, connection pooling & benchmarking candidate DB engines (`codebase` + `internal-resource`) | ~1.5 h | ~12% *(10–14%)* | ~3.0% *(2.5–3.5%)* |
| **Option B** | **Everything in Option A** + rewriting the hot query/ingest engine in Rust with FFI benchmarks | ~4.0 h | ~32% *(27–37%)* | ~8.0% *(6.7–9.3%)* |
| **Option C — Optimize Everything** | Option B + paid external API call caching & token-spend reduction (`external-provider`) | ~5.5 h | ~44% *(37–51%)* | ~11.0% *(9.2–12.8%)* |

Validate and compute exact estimates automatically using `dd_campaign.py record-discovery`:
```bash
python3 ~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize/scripts/dd_campaign.py record-discovery \
  --campaign-dir .duodiscover \
  --fleet-size 4 \
  --items '<JSON_ARRAY_OF_BENCHMARKABLE_ITEMS>' \
  --options '<JSON_ARRAY_OF_OPTION_A_B_C_PACKAGES>'
```
*(The CLI rejects any item missing `benchmark_metric`, `benchmark_unit`, or `benchmark_summary`, or marked `benchmarkable: false`.)*

---

## 4. Gemini 4 Neon Quota Calibration (Ultra 5× & Ultra 20×) & User Caps

Use `dd_campaign.py estimate-budget` to compute transparent, calibrated estimates before asking the user for approval:

```bash
python3 ~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize/scripts/dd_campaign.py estimate-budget \
  --hours 4.0 --fleet-size 4 --num-targets 1
```

### Reference Table (4-Agent Gemini 4 Neon Fleet, ~85% Prompt Cache Hit Rate, 1.15× Orchestrator/Evaluator Overhead)

| Wall-Clock Budget | Est. API-Equiv (Gemini 4 Neon) | Est. Ultra 5× Weekly Limit | Est. Ultra 20× Weekly Limit | Typical Campaign Scope |
|---|---|---|---|---|
| **1.0 hour** | ~\$28 | ~8% *(6.7–9.4%)* | ~2.0% *(1.7–2.3%)* | Single focused bottleneck / quick L1–L2 pass |
| **2.0 hours** | ~\$56 | ~16% *(13–19%)* | ~4.0% *(3.4–4.7%)* | Standard single-feature DuoDiscover run |
| **4.0 hours** | ~\$113 | ~32% *(27–38%)* | ~8.0% *(6.7–9.4%)* | Multi-target optimization or targeted native rewrite |
| **8.0 hours** | ~\$225 | ~64% *(54–75%)* | ~16.1% *(13.4–18.8%)* | Full deep DuoDiscover campaign across codebase |

*Calibration transparency:* Derived from Gemini 4 Neon published API rates (\$3.00 / \$0.15 / \$15.00 per 1M uncached input / cached input / output tokens) and DuoDiscover Appendix F.3 multi-agent turn volume. Because Google AI Ultra weekly pools are dynamic, **always remind the user to verify current headroom with `/usage`** and **explicitly ask if they want to set a hard cap** (`--max-hours`, `--max-true-evals`, `--max-ultra-5x-pct`, or `--max-ultra-20x-pct`). Once set in `contract.json`, `dd_campaign.py bandit-allocate` automatically halts search and triggers Phase 4 Victory Audit as soon as the cap is reached.

---

## 5. Strict Zero-Output-Quality-Degradation Policy (Lossless by Default)

- **Default Rule = ALWAYS NO** to any optimization that degrades output quality — visual fidelity, rendered frames, color/HDR accuracy, audio quality, model/LLM output quality, compression quality, or numerical precision.
- For example, when optimizing video playback FPS on Framecraft:
  - **ALLOWED:** Zero-copy GPU texture uploads, better decode queue pipelining, hardware decoder reuse, reduced mutex contention, smarter frame prefetching, SIMD/memory-layout optimizations that produce **identical visual output**.
  - **STRICTLY FORBIDDEN (unless explicitly approved by the user):** Dropping frames, lowering decode resolution/bitrate, disabling HDR/tone-mapping/anti-aliasing, aggressive chroma subsampling, or loosening visual quality tolerances.
- During the Phase 00 selection prompt, **flag any discovered item where `may_affect_output_quality=true`** and state:
  > *"By default, all optimizations will be strictly lossless (zero degradation to visual, audio, numerical, or exported output quality). Would you like to keep lossless quality strictly enforced (Recommended), or are you open to any controlled quality trade-offs on specific items?"*
- Only pass `--allow-quality-degradation` to `dd_campaign.py init` if the user explicitly opts in; otherwise `allow_quality_degradation=false` is frozen in `contract.json` and machine-enforced by `record-eval`, `fidelity-test`, `cleanroom-audit`, `select-best`, and `victory-check`.

---

## 6. Visual Project Manager (Flowbite + Tailwind Inside Antigravity Browser)

To avoid dumping giant walls of text into chat, launch the built-in Flowbite + Tailwind visual Project Manager right after `record-discovery`:

```bash
# Run as a background daemon (IsDaemon: true); prints {"url": "http://127.0.0.1:<PORT>", ...}
python3 ~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize/scripts/pm_server.py \
  --campaign-dir .duodiscover --port 0
```

Then immediately open the returned URL in Antigravity's built-in browser via `invoke_subagent(TypeName="browser", Model="inherit", ...)`:
- **Tab 1 — Projects, Resource Allocation & Phase 0.5 Goals:** Visual project cards (grouped by Codebase / Internal Resources / External Providers), Option A/B/C & **Optimize Everything** preset cards, per-project time & Gemini 4 Neon worker sliders, live Ultra 5× / 20× weekly quota progress bars, `🔒 Lossless Only` badges, optional Hard Cap inputs, one-click **Confirm Plan & Launch** (saves `.duodiscover/user_selection.json`), AND — immediately after initial baseline measurements land — side-by-side **Modest Goal vs. Ambitious Goal** cards showing exact native-unit deltas (`+16.7 fps` / `-320 ms`), percentage improvements (`+40.4%` / `-38.1%`), engineering rationale, and estimated Ultra 5×/20× weekly token percentages (with an explicit *"estimates only — could take far fewer or far more tokens"* disclaimer).
- **Tab 2 — Live Benchmarks & Swarm:** Auto-refreshing KPI cards, active **Goal Progress Banner**, SVG clean-room trajectory chart (with dashed Baseline + Target Goal lines), yardstick Kendall's $\tau$ fidelity cards, bandit directives, and the Regression-Repair Loop tracker.
- **Tab 3 — Confirmed Optimizations & Docs:** Short visual documentation card for every confirmed lossless optimization (recorded via `dd_campaign.py document-win`), confirmed `LESSONS.md`, and a live mid-run steering input that appends directly to `.duodiscover/MEMORY.md`.
