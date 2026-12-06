---
name: teamwork-rl-optimize-windows
description: >-
  RL-grounded autonomous optimization for Windows desktop apps (WinUI 3, WPF,
  WinForms, Win32/C++/Rust, Direct3D/DX12/MediaFoundation, Windows
  Electron/Tauri) on Gemini 4 Neon exclusively. Launches a Flowbite + Tailwind
  Visual Project Manager in Antigravity's browser for benchmarkable discovery,
  tiered Option A/B/C Ultra 5x/20x cost estimates, Phase 0.5 Modest vs.
  Ambitious goals, lossless visual/output parity, zero Windows UI/DPI/file-lock
  regressions, and an OPT-IN verified assembly/low-level tier (Lean 4 on
  Windows ARM64; Alive2 LLVM-IR + Lean bv_decide on x86-64 — always asking
  before spending extra tokens). Don't use for macOS, iOS, web, or backend-only
  apps (use the matching sibling skill).
---

# Windows Desktop RL Optimization (`teamwork-rl-optimize-windows`)

Specialized Windows desktop optimization workflow built on the core DuoDiscover + Teamwork RL engine in [teamwork-rl-optimize](../teamwork-rl-optimize/SKILL.md) (running **exclusively on Gemini 4 Neon** with `Model: "inherit"`).

> **Hard Guarantees:**
> 1. **Gemini 4 Neon Only** (`Model: "inherit"` across all subagents/teamwork roles).
> 2. **Lossless Visual & Output Quality by Default:** Never degrade rendered visual quality, frame accuracy, color/HDR output, DPI sharpness, or exported files without explicit user opt-in.
> 3. **Zero Windows App/UI Regressions:** High-DPI scaling (`100%/125%/150%/200%`), DispatcherQueue/STA responsiveness, modal z-order, Win32 file locking (`ERROR_SHARING_VIOLATION`), and surrounding features must work identically.
> 4. **Assembly / Low-Level Verification Tier is Explicitly Opt-In:** Never spend additional weekly tokens on assembly-level formal verification unless the user explicitly enables the add-on in the Project Manager or chat.

---

## 1. Shared Engine & Visual Project Manager Paths

All scripts live in the sibling core directory (`CORE=~/.gemini/config/plugins/teamwork-rl-optimize/skills/teamwork-rl-optimize`):
- Campaign CLI: `"$CORE/scripts/dd_campaign.py"` (pass `--platform windows` on `record-discovery` and `init`)
- Visual Project Manager: `"$CORE/scripts/pm_server.py"` (Flowbite + Tailwind UI inside Antigravity's browser)
- Assembly / Timing Gate: `"$CORE/scripts/lean_asm_gate.py"`

---

## 2. Phase 00 — Windows Application Discovery & Visual Project Manager

1. **Profile & Audit the Windows App Across 3 Lenses (Benchmarkable Only!):**
   - **`codebase`:** Sustained DXGI/D3D12/MediaFoundation FPS & frame-pacing (`ms`/frame), file-open-to-ready latency, cold/warm app launch (MSIX / Win32 / .NET AOT), native C++/Rust/C# hot paths, IPC/serialization overhead.
   - **`internal-resource`:** Working-set RAM & DXGI VRAM spikes, GPU pass timings (PIX for Windows / ETW / `wpr`), CPU utilization & DispatcherQueue UI-thread blocking (PerfView), NTFS file I/O & handle contention.
   - **`external-provider`:** Paid external AI/cloud API spend, Azure/AWS/GCS egress & DB reads, uncached polling/retries.
2. **Check Low-Level / Assembly Tier Eligibility (Honest Architecture Routing!):**
   - Run `lean_asm_gate.py probe-env` to detect **Windows ARM64 (Snapdragon X / ARM64EC)** vs. **Windows x86-64 (Intel/AMD)**:
     - **Windows ARM64:** Full **Lean 4 Arm64 kernel-checked observational equivalence** + Clang-CL/MSVC build-time `.s` substitution (same sound model as Tacit Research!).
     - **Windows x86-64:** Do **NOT** invent an unsound toy x86-64 ISA model in Lean! Route to **LLVM-IR / Clang-CL + Alive2 (`alive-tv`) translation validation + Lean 4 `bv_decide`** on pure straight-line/AVX2/bit-manipulation kernels.
   - Pass eligible CPU hot functions via `--assembly-addon '<JSON>'` to `dd_campaign.py record-discovery --platform windows` so the Project Manager shows the **⚡ Optional Extra-Token Tier** (**OFF by default**, stating exact backend + additional hours & Ultra 5×/20× % cost!).
3. **Launch Visual Project Manager in Antigravity Browser:**
   - Start `"$CORE/scripts/pm_server.py" --campaign-dir .duodiscover --port 0` as a daemon and open its URL in Antigravity's browser.
   - User visually picks projects, Option A/B/C or **Optimize Everything**, per-project hours/workers, lossless quality, optional assembly add-on toggle, and hard caps.

---

## 3. Phase 0 & Phase 0.5 — Windows Baseline Parity & Modest vs. Ambitious Goals

1. **Capture Existing-State Windows Baseline on Untouched $x_0$:**
   - **Unit & Integration Tests ($C_{\text{unit}}$):** `dotnet test` / `ctest` / `cargo test` / MSBuild test suite.
   - **Surrounding Windows Features ($I_{\text{func}}$):** File open/save/export without `ERROR_SHARING_VIOLATION` lock leaks, MSIX packaging/registry/AppData persistence, shortcuts, tray/menu actions.
   - **Windows UI & Visual Parity ($I_{\text{UI}}$):** FlaUI UIA3 automated UI flows + multi-DPI (`100%/150%`) layout checks + modal z-order & focus restoration + `real-world-qa` visual/temporal glitch checks where applicable.
   - **Lossless Output Quality ($I_{\text{qual}}$):** Bit-exact rendered frame/output hashes or strict lossless visual/audio/data parity.
2. **Measure Untouched Baseline ($\ge 2\times$) & Publish Phase 0.5 Goals to the Browser UI:**
   - Run `dd_campaign.py set-goals` with calibrated **Modest Goal** and **Ambitious Goal** (exact native units + `%` improvement + rough Ultra 5×/20× weekly token % estimates, explicitly noting it could take far fewer or far more tokens).
   - User clicks their target goal inside the Flowbite + Tailwind Project Manager before RL begins.

---

## 4. Phase 1–4 — DuoDiscover RL Loop, Repair Loop & Opt-In Assembly Tier

1. **Standard DuoDiscover + Teamwork RL Search (Phases 1–3):**
   - Execute full [core protocol](../teamwork-rl-optimize/SKILL.md) (co-discovered yardsticks, Eq. 1 fidelity testing, L1–L4 escalation, Keep-Gains-Fix-Regressions repair loop, live benchmark updates + `document-win` cards in the Visual Project Manager).
2. **Opt-In Assembly / Low-Level Verification Pass *(ONLY if user explicitly enabled `assembly_addon` and approved extra tokens!)*:**
   - Read [lean-arm64-equivalence.md](../teamwork-rl-optimize/references/lean-arm64-equivalence.md) and [macos-desktop-integration.md](../teamwork-rl-optimize/references/macos-desktop-integration.md) (§3 Windows/x86-64).
   - **On Windows ARM64:** Rewrite eligible pure-CPU Arm64 function → prove Lean 4 kernel equivalence → run `lean_asm_gate.py check-security` & `verify-proof --run-kernel` → build-time `.s` link (preserving Authenticode signing) → confirm speedup via `lean_asm_gate.py ab-benchmark --runs 11` (`gain > 2 × control_spread`).
   - **On Windows x86-64:** Optimize hot pure-CPU C/C++/Rust/AVX2 kernel → formally verify equivalence via **`alive-tv` (LLVM-IR Alive2)** and/or **Lean 4 `bv_decide`** → confirm speedup via `lean_asm_gate.py ab-benchmark --runs 11` (`gain > 2 × control_spread`).
3. **Phase 4 Victory Auditor Gate:**
   - Re-run tests, benchmarks ($\ge 2\text{–}3\times$ for Student-$t$ LCB), surrounding Windows features, FlaUI/DPI UI parity, lossless output-quality checks, and `dd_campaign.py victory-check` before publishing.
