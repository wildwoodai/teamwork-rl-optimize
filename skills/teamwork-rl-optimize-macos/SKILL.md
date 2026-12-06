---
name: teamwork-rl-optimize-macos
description: >-
  RL-grounded autonomous optimization for macOS desktop apps (AppKit, SwiftUI
  macOS, Mac Catalyst, Metal, VideoToolbox, native C/C++/Rust/Swift, macOS
  Electron/Tauri) on Gemini 4 Neon exclusively. Launches a Flowbite + Tailwind
  Visual Project Manager in Antigravity's browser for benchmarkable discovery,
  tiered Option A/B/C Ultra 5x/20x cost estimates, Phase 0.5 Modest vs.
  Ambitious goals, lossless visual/output parity, zero macOS UI/menu/window
  regressions, and an OPT-IN Lean 4 kernel-checked Arm64 assembly tier (always
  asking before spending extra tokens). Don't use for Windows, iOS, web, or
  backend-only apps (use the matching sibling skill).
---

# macOS Desktop RL Optimization (`teamwork-rl-optimize-macos`)

Specialized macOS desktop optimization workflow built on the core DuoDiscover + Teamwork RL engine in [teamwork-rl-optimize](../teamwork-rl-optimize/SKILL.md) (running **exclusively on Gemini 4 Neon** with `Model: "inherit"`).

> **Hard Guarantees:**
> 1. **Gemini 4 Neon Only** (`Model: "inherit"` across all subagents/teamwork roles).
> 2. **Lossless Visual & Output Quality by Default:** Never drop frames, downscale resolution/Retina backing scale, disable HDR/EDR/color-space fidelity, or degrade exported media without explicit user opt-in.
> 3. **Zero macOS App/UI Regressions:** Menus, `Cmd` shortcuts, multi-window `NSDocument` lifecycles, sheets, resize/fullscreen transitions, and surrounding features must work identically.
> 4. **Assembly Tier is Explicitly Opt-In:** Never spend additional weekly tokens on Lean 4 Arm64 assembly proofs unless the user explicitly enables the add-on in the Project Manager or chat.

---

## 1. Shared Engine & Visual Project Manager Paths

All scripts live in the sibling core directory (`CORE=~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize`):
- Campaign CLI: `"$CORE/scripts/dd_campaign.py"` (pass `--platform macos` on `record-discovery` and `init`)
- Visual Project Manager: `"$CORE/scripts/pm_server.py"` (Flowbite + Tailwind UI inside Antigravity's browser)
- Lean 4 Assembly Gate: `"$CORE/scripts/lean_asm_gate.py"`

---

## 2. Phase 00 — macOS Application Discovery & Visual Project Manager

1. **Profile & Audit the macOS App Across 3 Lenses (Benchmarkable Only!):**
   - **`codebase`:** Sustained video/canvas/Metal FPS & 1% low pacing (`CVDisplayLink` / `CAMetalDisplayLink`), file-open-to-playback-ready latency (`ms`), cold/warm launch time (`os_signpost`), codec/demuxer/parser throughput, Swift/C++/Rust hot paths.
   - **`internal-resource`:** Unified Memory / VRAM spikes (`vmmap` / `footprint`), Metal GPU pass time & shader stalls (Instruments `xctrace` / Metal System Trace), CPU/thermal/wattage draw (`powermetrics` / `sample`), disk read amplification, thread/MainActor lock contention.
   - **`external-provider`:** Paid external AI/transcription/cloud API spend, redundant iCloud/S3/GCS transfers, uncached network calls, polling loops.
2. **Check Pure-CPU Arm64 Assembly Eligibility (Without Spending Proof Tokens Yet!):**
   - Run `lean_asm_gate.py probe-env` and inspect top CPU functions from release `-O3` profiling (`sample` / `xctrace`).
   - Identify pure single-threaded CPU functions (pixel/planar YUV↔RGB conversion, 10-bit/HDR packing, CRC/checksums, demuxer bitstream scans, audio DSP, Unicode/parsers) that pass `lean_asm_gate.py check-eligibility`.
   - Pass them via `--assembly-addon '<JSON>'` into `dd_campaign.py record-discovery --platform macos` so the Project Manager displays the **⚡ Optional Extra-Token Tier: Lean 4 Arm64 Assembly Optimization** toggle (**OFF by default**, showing exact extra hours & extra Ultra 5×/20× % cost!).
3. **Launch Visual Project Manager in Antigravity Browser:**
   - Start `"$CORE/scripts/pm_server.py" --campaign-dir .duodiscover --port 0` as a daemon and open its URL in Antigravity's browser.
   - Let the user visually pick projects, Option A/B/C or **Optimize Everything**, adjust per-project hours/workers, confirm **`🔒 Lossless Only`**, optionally toggle **Spend Extra Tokens for Assembly Pass?**, and set any hard cap.

---

## 3. Phase 0 & Phase 0.5 — macOS Baseline Parity & Modest vs. Ambitious Goals

1. **Capture Existing-State macOS Baseline on Untouched $x_0$:**
   - **Unit & Integration Tests ($C_{\text{unit}}$):** `swift test` / `xcodebuild test` / `cargo test` / `ctest`.
   - **Surrounding macOS Features ($I_{\text{func}}$):** File open/save/export, `NSDocument` multi-window, undo/redo, preferences, sandbox bookmarks, CLI/IPC helpers.
   - **macOS UI & Visual Parity ($I_{\text{UI}}$):** macOS XCUITest + menu/Cmd-shortcut/sheet/resize checks + **`real-world-qa`** 30–60 fps continuous temporal glitch audit (zero black flashes, zero quadrant/scissor blackouts, zero HDR↔SDR tone snaps, zero broken hover/drag/scrub states!).
   - **Lossless Output Quality ($I_{\text{qual}}$):** Bit-exact rendered frame SHA-256 hashes (or lossless PSNR/SSIM + exact color-space/HDR metadata) & exported artifact checksums.
   - **Signing Integrity:** Verify `codesign --verify --deep --strict` on the baseline app bundle.
2. **Measure Untouched Baseline ($\ge 2\times$) & Publish Phase 0.5 Goals to the Browser UI:**
   - Run `dd_campaign.py set-goals` with calibrated **Modest Goal** and **Ambitious Goal** (exact native units e.g. `+16.7 fps` / `-320 ms` AND `%` improvement + rough Ultra 5×/20× weekly token % estimates, explicitly noting it could take far fewer or far more tokens).
   - User clicks their target goal inside the Flowbite + Tailwind Project Manager before RL begins.

---

## 4. Phase 1–4 — DuoDiscover RL Loop, Repair Loop & Opt-In Lean 4 Arm64 Assembly Pass

1. **Standard DuoDiscover + Teamwork RL Search (Phases 1–3):**
   - Execute full [core protocol](../teamwork-rl-optimize/SKILL.md) (co-discovered yardsticks, Eq. 1 fidelity testing, L1–L4 escalation, Keep-Gains-Fix-Regressions repair loop, live benchmark updates + `document-win` cards in the Visual Project Manager).
2. **Opt-In Lean 4 Arm64 Assembly Pass *(ONLY if user explicitly enabled `assembly_addon` and approved the extra weekly tokens!)*:**
   - Read [lean-arm64-equivalence.md](../teamwork-rl-optimize/references/lean-arm64-equivalence.md) and [macos-desktop-integration.md](../teamwork-rl-optimize/references/macos-desktop-integration.md).
   - For each eligible pure-CPU Arm64 hot function:
     1. Rewrite the function in faster Arm64 assembly (e.g., hardware `crc32x`, register-resident pointers with original-code fallback, wide loads within original bounds).
     2. Prove **Lean 4 kernel-checked observational equivalence** ($\forall s.\; s \Downarrow_O t_1 \implies \exists t_2.\; s \Downarrow_R t_2 \land t_1 \approx t_2$) — 100% mathematically guaranteeing zero visual/output degradation!
     3. Run `lean_asm_gate.py check-security` (PAC `paciasp`/`autiasp`/`retab`, BTI, zero writes below `sp`, optional `--constant-time`) and `lean_asm_gate.py verify-proof --run-kernel` (zero `sorry`/`axiom`, exact byte match).
     4. Link via **macOS build-time `.s` substitution** (gated by `__aarch64__`, never runtime binary patching!) so Hardened Runtime, `lipo` universal binaries, `codesign --verify --deep --strict`, and Apple Notarization remain 100% intact.
     5. Re-extract linked bytes from the final binary, re-verify with `verify-proof`, and confirm real speedup via `lean_asm_gate.py ab-benchmark --runs 11` (`gain > 2 × control_spread`).
3. **Phase 4 Victory Auditor Gate:**
   - Re-run tests, benchmarks ($\ge 2\text{–}3\times$ for Student-$t$ LCB), surrounding macOS features, macOS UI/`real-world-qa` temporal checks, lossless output-quality hashes, `codesign --verify --deep --strict`, and `dd_campaign.py victory-check` before publishing.
