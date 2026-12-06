---
name: teamwork-rl-optimize-ios
description: >-
  RL-grounded autonomous optimization for iOS and iPadOS apps (SwiftUI, UIKit,
  Metal, AVFoundation, CoreML/ANE) on Gemini 4 Neon exclusively. Launches a
  Flowbite + Tailwind Visual Project Manager in Antigravity's browser for
  benchmarkable discovery (60/120 Hz ProMotion hitch rate, launch time, peak
  memory vs. Jetsam ceiling, battery/thermal, IPA size, paid API costs), tiered
  Option A/B/C Ultra 5x/20x cost estimates, Phase 0.5 Modest vs. Ambitious
  goals, lossless visual/output quality, and zero iOS UI/gesture/restoration
  regressions via XCUITest + simctl. Don't use for macOS, Windows, web, or
  backend-only apps (use the matching sibling skill).
---

# iOS & iPadOS RL Optimization (`teamwork-rl-optimize-ios`)

Specialized iOS and iPadOS optimization workflow built on the core DuoDiscover + Teamwork RL engine in [teamwork-rl-optimize](../teamwork-rl-optimize/SKILL.md) (running **exclusively on Gemini 4 Neon** with `Model: "inherit"`).

> **Hard Guarantees:**
> 1. **Gemini 4 Neon Only** (`Model: "inherit"` across all subagents/teamwork roles).
> 2. **Lossless Visual & Output Quality by Default:** Never degrade rendered media, Retina resolution, HDR/Display P3 accuracy, animation smoothness, or exported outputs without explicit user opt-in.
> 3. **Zero iOS UI, Touch & Lifecycle Regressions:** Multi-touch gestures, `@MainActor` responsiveness, navigation stacks/modals, Dynamic Type, Dark Mode, Split View/rotation, and background/Jetsam state restoration must work identically.

---

## 1. Shared Engine & Visual Project Manager Paths

All scripts live in the sibling core directory (`CORE=~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize`):
- Campaign CLI: `"$CORE/scripts/dd_campaign.py"` (pass `--platform ios` on `record-discovery` and `init`)
- Visual Project Manager: `"$CORE/scripts/pm_server.py"` (Flowbite + Tailwind UI inside Antigravity's browser)

---

## 2. Phase 00 — iOS/iPadOS Discovery & Visual Project Manager

1. **Profile & Audit the iOS/iPadOS App Across 3 Lenses (Benchmarkable Only!):**
   - **`codebase`:** Scroll/playback FPS & hitch rate (`ms/s` on 60/120 Hz ProMotion via `CADisplayLink` / Instruments Animation Hitches), cold & warm app launch latency (`ms` via `OSSignposter` / XCTMetric), SwiftUI view diffing/re-render storms, CoreData/SwiftData/SQLite query latency, AVFoundation/Metal pipeline latency, CoreML/ANE inference time.
   - **`internal-resource`:** Peak physical memory footprint vs. **Jetsam kill limit** (`XCTMemoryMetric` / `phys_footprint`), GPU/Metal utilization, battery & thermal state (`ProcessInfo.thermalState`), disk I/O & IPA download/install binary size (`MB`).
   - **`external-provider`:** Paid backend/AI API token spend, redundant cellular/Wi-Fi payload egress, uncached image/media fetches, background refresh polling.
2. **Register Benchmarkable Catalog & Launch Visual Project Manager:**
   - Run `"$CORE/scripts/dd_campaign.py" record-discovery --campaign-dir .duodiscover --platform ios --items '<JSON>' --options '<JSON>'`.
   - Start `"$CORE/scripts/pm_server.py" --campaign-dir .duodiscover --port 0` as a daemon and open its URL inside Antigravity's browser.
   - User visually picks projects, Option A/B/C or **Optimize Everything**, per-project hours/workers, lossless quality, and optional hard caps.

---

## 3. Phase 0 & Phase 0.5 — iOS Baseline Parity & Modest vs. Ambitious Goals

1. **Capture Existing-State iOS Baseline on Untouched $x_0$:**
   - **Unit & Performance Tests ($C_{\text{unit}}$):** `swift test` / `xcodebuild test` (`XCTMetric`: `XCTClockMetric`, `XCTMemoryMetric`, `XCTCPUMetric`, `XCTOSSignpostMetric`).
   - **Surrounding iOS Features ($I_{\text{func}}$):** Offline caching, Keychain/UserDefaults/SwiftData persistence, push/deep-link routing, share/export extensions, background/Jetsam kill state restoration (`simctl terminate` + relaunch).
   - **iOS UI & Visual Parity ($I_{\text{UI}}$):** XCUITest flows on iOS Simulator (`simctl`) capturing baseline screenshots across iPhone + iPad orientations, Light/Dark Mode, Dynamic Type accessibility sizes, multi-touch/scroll/modal/sheet interactions, and zero `@MainActor` runtime warnings/crashes.
   - **Lossless Output Quality ($I_{\text{qual}}$):** Bit-exact rendered frames/exports, lossless image/audio fidelity, Display P3/HDR integrity.
2. **Measure Untouched Baseline ($\ge 2\times$) & Publish Phase 0.5 Goals to the Browser UI:**
   - Run `dd_campaign.py set-goals` with calibrated **Modest Goal** and **Ambitious Goal** (exact native units e.g. `-420 ms` launch time or `-8.5 ms/s` hitch rate AND `%` improvement + rough Ultra 5×/20× weekly token % estimates, explicitly noting it could take far fewer or far more tokens).
   - User selects their goal in the Flowbite + Tailwind Project Manager before RL begins.

---

## 4. Phase 1–4 — DuoDiscover RL Loop, Repair Loop & Victory Gate

1. **Fast Inner Loop Yardsticks:** Prefer Tier-1 SwiftPM microbenchmarks (`profiling-harness` / `reduced-inputs` / `filtered-tests`) running in seconds before spending full `xcodebuild` Simulator/device true evaluations.
2. **Five-Stage Clean-Room Gate & Keep-Gains-Fix-Regressions Repair Loop:**
   - Enforce `C_unit ∧ I_func ∧ I_UI ∧ I_qual ∧ A_cleanroom` on every true evaluation (`record-eval`).
   - Salvage high-gain lossless candidates that trigger SwiftUI layout/gesture/modal regressions via the bounded Regression-Repair Worker (max 3 attempts), or quarantine if unrepairable.
   - Record crisp `"What Changed & Why"` cards via `dd_campaign.py document-win` so the Visual Project Manager updates live.
3. **Phase 4 Victory Auditor Gate:**
   - Re-run full XCTest + XCUITest + Simulator visual/restoration checks + repeated benchmark runs ($\ge 2\text{–}3\times$ for Student-$t$ LCB) + `dd_campaign.py victory-check` before publishing. *(Note: if profiling uncovers a pure CPU C/Rust/Swift Arm64 DSP/codec loop, the user may optionally invoke the Lean 4 Arm64 equivalence flow from `../teamwork-rl-optimize/references/lean-arm64-equivalence.md` with explicit extra-token approval.)*
