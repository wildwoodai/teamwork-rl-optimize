import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PLUGIN_ROOT =
  process.env.TEAMWORK_RL_PLUGIN_ROOT ||
  path.resolve(__dirname, "..", "..");
const SCRIPTS_DIR = path.join(PLUGIN_ROOT, "skills", "teamwork-rl-optimize", "scripts");
const PM_SERVER_PY = path.join(SCRIPTS_DIR, "pm_server.py");
const DD_CAMPAIGN_PY = path.join(SCRIPTS_DIR, "dd_campaign.py");
const APP_HTML_FILE =
  process.env.TEAMWORK_RL_APP_HTML ||
  path.join(PLUGIN_ROOT, "mcp-app", "dist", "app.html");

const APP_URI = "ui://teamwork-rl/app.html";
const REQUIRED_MODEL = "Gemini 4 Neon";

// Parse optional --data-dir CLI arg (expanded from ${PLUGIN_DATA})
function parseDataDir() {
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--data-dir" && argv[i + 1]) return path.resolve(argv[i + 1]);
    if (argv[i].startsWith("--data-dir=")) return path.resolve(argv[i].slice("--data-dir=".length));
  }
  return process.env.TEAMWORK_RL_DATA_DIR
    ? path.resolve(process.env.TEAMWORK_RL_DATA_DIR)
    : path.join(PLUGIN_ROOT, ".mcp-data");
}

const DATA_DIR = parseDataDir();
const REGISTRY_FILE = path.join(DATA_DIR, "campaigns.json");

function utcNow() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

function readJson(filePath, fallback = null) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.renameSync(tmp, filePath);
}

// ---------------------------------------------------------------------------
// Active Campaign Registry (persists across aux_pane & global sidebar opens)
// ---------------------------------------------------------------------------
function readRegistry() {
  const reg = readJson(REGISTRY_FILE, { activeCampaignDir: "", recentCampaigns: [] });
  const recent = Array.isArray(reg?.recentCampaigns) ? reg.recentCampaigns : [];
  return {
    activeCampaignDir: String(reg?.activeCampaignDir || ""),
    recentCampaigns: recent.filter((c) => c && c.dir && fs.existsSync(c.dir)),
  };
}

function setActiveCampaign(campaignDir, label = "") {
  const resolved = path.resolve(campaignDir);
  fs.mkdirSync(resolved, { recursive: true });
  const reg = readRegistry();
  const existing = reg.recentCampaigns.filter((c) => path.resolve(c.dir) !== resolved);
  const title = label || path.basename(resolved);
  const updated = {
    activeCampaignDir: resolved,
    recentCampaigns: [
      { dir: resolved, label: title, updatedAt: utcNow() },
      ...existing,
    ].slice(0, 12),
  };
  writeJsonAtomic(REGISTRY_FILE, updated);
  return updated;
}

function resolveCampaignDir(explicitDir) {
  if (explicitDir && String(explicitDir).trim()) {
    const resolved = path.resolve(String(explicitDir).trim());
    setActiveCampaign(resolved);
    return resolved;
  }
  const reg = readRegistry();
  if (reg.activeCampaignDir && fs.existsSync(reg.activeCampaignDir)) {
    return reg.activeCampaignDir;
  }
  if (reg.recentCampaigns.length > 0) {
    return reg.recentCampaigns[0].dir;
  }
  return "";
}

// ---------------------------------------------------------------------------
// Exact Gemini 4 Neon Ultra 5x / 20x Budget Estimator (matches dd_campaign.py)
// ---------------------------------------------------------------------------
function estimateNeonBudget(wallHours, fleetSize = 4, cacheHitRate = 0.85, overheadMultiplier = 1.15) {
  const hours = Math.max(0.05, Number(wallHours || 0));
  const fleet = Math.max(1, Number(fleetSize || 4));
  const effAgentHours = hours * fleet * overheadMultiplier;

  const outM = effAgentHours * 0.1375;
  const totalInM = effAgentHours * (0.425 + 8.084);
  const uncachedInM = totalInM * (1.0 - cacheHitRate);
  const cachedInM = totalInM * cacheHitRate;

  const apiUsd = uncachedInM * 3.0 + cachedInM * 0.15 + outM * 15.0;
  const u5Nom = (apiUsd / 350.0) * 100.0;
  const u20Nom = (apiUsd / 1400.0) * 100.0;

  return {
    model: REQUIRED_MODEL,
    total_wall_hours: Number(hours.toFixed(2)),
    fleet_size: fleet,
    effective_agent_hours: Number(effAgentHours.toFixed(2)),
    assumed_cache_hit_rate: cacheHitRate,
    estimated_api_equivalent_usd: Number(apiUsd.toFixed(2)),
    ultra_5x_weekly_pct: {
      nominal: Number(u5Nom.toFixed(1)),
      range_low: Number((u5Nom / 1.2).toFixed(1)),
      range_high: Number((u5Nom * 1.167).toFixed(1)),
      exceeds_weekly_limit: u5Nom > 100.0,
    },
    ultra_20x_weekly_pct: {
      nominal: Number(u20Nom.toFixed(1)),
      range_low: Number((u20Nom / 1.2).toFixed(1)),
      range_high: Number((u20Nom * 1.167).toFixed(1)),
      exceeds_weekly_limit: u20Nom > 100.0,
    },
  };
}

function estimateSelectionTotals(projects, assemblyAddon) {
  let totalHours = 0;
  let totalUsd = 0;
  const perProject = {};

  for (const p of projects || []) {
    const hrs = Number(p.hours || 1.0);
    const flt = Number(p.fleet_size || 4);
    const est = estimateNeonBudget(hrs, flt);
    perProject[p.id] = est;
    totalHours += hrs;
    totalUsd += est.estimated_api_equivalent_usd;
  }

  let asmEst = null;
  if (assemblyAddon && assemblyAddon.enabled) {
    const hrs = Number(assemblyAddon.hours || 2.5);
    const flt = Number(assemblyAddon.fleet_size || 2);
    asmEst = estimateNeonBudget(hrs, flt);
    totalHours += hrs;
    totalUsd += asmEst.estimated_api_equivalent_usd;
  }

  const u5Nom = (totalUsd / 350.0) * 100.0;
  const u20Nom = (totalUsd / 1400.0) * 100.0;

  return {
    model: REQUIRED_MODEL,
    total_wall_hours: Number(totalHours.toFixed(2)),
    estimated_api_equivalent_usd: Number(totalUsd.toFixed(2)),
    ultra_5x_weekly_pct: {
      nominal: Number(u5Nom.toFixed(1)),
      range_low: Number((u5Nom / 1.2).toFixed(1)),
      range_high: Number((u5Nom * 1.167).toFixed(1)),
    },
    ultra_20x_weekly_pct: {
      nominal: Number(u20Nom.toFixed(1)),
      range_low: Number((u20Nom / 1.2).toFixed(1)),
      range_high: Number((u20Nom * 1.167).toFixed(1)),
    },
    per_project: perProject,
    assembly_addon: asmEst,
  };
}

// ---------------------------------------------------------------------------
// Authoritative Dashboard State Bridge (delegates to pm_server.py --dump-state)
// ---------------------------------------------------------------------------
function readThreadMessages(campaignDir) {
  if (!campaignDir) return [];
  const p = path.join(campaignDir, "thread_messages.json");
  const raw = readJson(p, []);
  return Array.isArray(raw) ? raw : [];
}

function appendThreadMessage(campaignDir, author, text, kind = "note") {
  const p = path.join(campaignDir, "thread_messages.json");
  const list = readThreadMessages(campaignDir);
  const entry = {
    id: `msg_${crypto.randomBytes(4).toString("hex")}`,
    author: author === "agent" ? "agent" : "user",
    kind,
    text: String(text || "").trim(),
    createdAt: utcNow(),
  };
  list.push(entry);
  writeJsonAtomic(p, list.slice(-80));
  return entry;
}

function dumpPythonDashboardState(campaignDir) {
  const reg = readRegistry();
  if (!campaignDir || !fs.existsSync(campaignDir)) {
    return {
      updated_at: utcNow(),
      campaign_dir: "",
      has_campaign: false,
      platform: "core",
      required_model: REQUIRED_MODEL,
      workflow_stage: "empty",
      has_baselines_and_roi: false,
      discovery: { items: [], options: [] },
      benchmark_scope: null,
      baseline_progress: null,
      selection: null,
      contract: null,
      baseline_manifest: null,
      goals: null,
      ledger_chain_valid: true,
      ledger_errors: [],
      ledger_count: 0,
      baseline_median: null,
      baseline_raw_median: null,
      best_lcb: null,
      noise: { measured: false },
      disqualified_counts: { total: 0, regressions: 0, quality: 0 },
      alloc: {
        phase: "DISCOVERY",
        strategy: { effective_level: 1 },
        cap_status: {
          cap_reached: false,
          estimated_ultra_5x_pct: 0,
          estimated_ultra_20x_pct: 0,
        },
        recommendations: [],
        arms: [],
      },
      projects: [],
      yardsticks: [],
      trajectory: [],
      wins: [],
      repairs_history: [],
      memory_md: "",
      lessons_md: "",
      thread_messages: [],
      recent_campaigns: reg.recentCampaigns,
    };
  }

  try {
    const out = execFileSync(
      "python3",
      [PM_SERVER_PY, "--campaign-dir", campaignDir, "--dump-state"],
      {
        encoding: "utf8",
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
        maxBuffer: 8 * 1024 * 1024,
        timeout: 15000,
      }
    );
    const state = JSON.parse(out);
    return {
      ...state,
      has_campaign: true,
      thread_messages: readThreadMessages(campaignDir),
      recent_campaigns: reg.recentCampaigns,
    };
  } catch (err) {
    // Minimal fallback if python3 is temporarily unavailable
    const discovery = readJson(path.join(campaignDir, "discovery_catalog.json"), { items: [], options: [] });
    return {
      updated_at: utcNow(),
      campaign_dir: campaignDir,
      has_campaign: true,
      platform: discovery?.platform || "core",
      required_model: REQUIRED_MODEL,
      workflow_stage: "select_scope",
      has_baselines_and_roi: false,
      discovery,
      benchmark_scope: readJson(path.join(campaignDir, "benchmark_scope.json"), null),
      baseline_progress: readJson(path.join(campaignDir, "baseline_progress.json"), null),
      selection: readJson(path.join(campaignDir, "user_selection.json"), null),
      contract: readJson(path.join(campaignDir, "contract.json"), null),
      baseline_manifest: readJson(path.join(campaignDir, "baseline_manifest.json"), null),
      goals: readJson(path.join(campaignDir, "goals.json"), null),
      projects: discovery?.items || [],
      yardsticks: [],
      trajectory: [],
      wins: [],
      repairs_history: [],
      disqualified_counts: { total: 0, regressions: 0, quality: 0 },
      ledger_chain_valid: true,
      ledger_count: 0,
      alloc: { phase: "DISCOVERY", strategy: { effective_level: 1 }, recommendations: [] },
      thread_messages: readThreadMessages(campaignDir),
      recent_campaigns: reg.recentCampaigns,
      state_error: err instanceof Error ? err.message : String(err),
    };
  }
}

function summaryText(state, note = "") {
  const prefix = note ? `${note}\n` : "";
  if (!state.has_campaign) {
    return `${prefix}Teamwork RL Optimization Manager opened (no active campaign yet — run discovery or load demo).`;
  }
  const title = state.contract?.project_name || path.basename(state.campaign_dir || "Campaign");
  const nProj = (state.projects || []).length;
  const nWins = (state.wins || []).length;
  return `${prefix}Teamwork RL (${title} · ${state.platform} · stage=${state.workflow_stage} · ${nProj} targets · ${nWins} verified wins).`;
}

// ---------------------------------------------------------------------------
// Anonymized Kestrel Analytics Demo Seeder (zero reference to real user apps)
// ---------------------------------------------------------------------------
function seedKestrelDemo(demoDir) {
  if (fs.existsSync(demoDir)) {
    fs.rmSync(demoDir, { recursive: true, force: true });
  }
  fs.mkdirSync(demoDir, { recursive: true });
  const repo = path.join(DATA_DIR, "demo-kestrel-repo");
  fs.mkdirSync(path.join(repo, "src", "engine"), { recursive: true });
  fs.writeFileSync(path.join(repo, "src", "engine", "query_exec.rs"), "// baseline\n", "utf8");

  const items = [
    {
      id: "query_throughput",
      category: "codebase",
      title: "Analytical SQL & Vector Query Throughput",
      benchmark_metric: "queries_per_sec",
      benchmark_unit: "qps",
      direction: "maximize",
      benchmark_summary:
        "Sustained queries/sec across 50M-row hybrid filter + cosine similarity workloads with bit-exact query result hashes.",
      estimated_hours: 1.5,
      cost_or_resource_driver: "Primary interactive query latency & CPU saturation on multi-filter dashboards",
      may_affect_output_quality: false,
    },
    {
      id: "cold_workspace_open",
      category: "codebase",
      title: "Workspace Open-to-Interactive Startup Latency",
      benchmark_metric: "cold_open_ms",
      benchmark_unit: "ms",
      direction: "minimize",
      benchmark_summary:
        "Elapsed ms from opening a 2M-row workspace archive to first interactive dashboard frame on cold and warm cache.",
      estimated_hours: 1.25,
      cost_or_resource_driver: "Sequential metadata deserialization & synchronous schema validation at open",
      may_affect_output_quality: false,
    },
    {
      id: "indexing_energy_ram",
      category: "internal-resource",
      title: "Background Indexing Peak RAM & CPU Energy",
      benchmark_metric: "energy_mj_per_batch",
      benchmark_unit: "mJ/batch",
      direction: "minimize",
      benchmark_summary:
        "Peak unified memory footprint (MB) and CPU energy (mJ) per 100k-row indexing batch under zero-loss float64 precision.",
      estimated_hours: 1.5,
      cost_or_resource_driver: "Thermal throttling & 1.8 GB transient allocation spikes during ingestion",
      may_affect_output_quality: true,
    },
    {
      id: "ai_enrichment_spend",
      category: "external-provider",
      title: "Paid External AI Enrichment API Spend",
      benchmark_metric: "api_usd_per_1k_docs",
      benchmark_unit: "USD/1k",
      direction: "minimize",
      benchmark_summary:
        "Total external LLM API spend per 1,000 enriched documents via content-hash deduplication & batching with identical eval accuracy.",
      estimated_hours: 1.25,
      cost_or_resource_driver: "Redundant per-row API calls & uncached retries across recurring workspaces",
      may_affect_output_quality: true,
    },
  ];

  const options = [
    {
      id: "option_a",
      label: "Option A — Focused Query Engine Win",
      scope_summary: "Optimize core SQL & vector execution hot paths (highest CPU share, fast local benchmark loop).",
      includes_items: ["query_throughput"],
      estimated_hours: 1.5,
      fleet_size: 2,
    },
    {
      id: "option_b",
      label: "Option B — Query Engine + Fast Workspace Open",
      scope_summary: "Everything in Option A plus parallel cold archive loading and lazy index hydration.",
      includes_items: ["query_throughput", "cold_workspace_open"],
      extends_option: "option_a",
      estimated_hours: 3.0,
      fleet_size: 3,
    },
    {
      id: "option_c",
      label: "Option C — Full Stack + Resources + API Spend",
      scope_summary: "All 4 benchmarkable targets across codebase, local RAM/energy, and paid external AI API spend.",
      includes_items: ["query_throughput", "cold_workspace_open", "indexing_energy_ram", "ai_enrichment_spend"],
      extends_option: "option_b",
      estimated_hours: 5.5,
      fleet_size: 4,
    },
  ];

  const asmAddon = {
    backend: "Lean 4 Arm64 Kernel-Checked Observational Equivalence + Build-Time .s Linking",
    summary:
      "Optional extra-token pass rewriting 2 profiled pure-CPU Arm64 inner loops beyond clang -O3 with kernel-checked bit-exact equivalence (100% lossless, preserves codesign/PAC/BTI).",
    eligible_functions: [
      { symbol: "_simd_cosine_dot_f32_arm64", file: "src/engine/vector_index.rs", instructions: 46, note: "pure leaf loop" },
      { symbol: "_varint_decode_block_arm64", file: "src/storage/loader.rs", instructions: 62, note: "pure leaf loop" },
    ],
    toolchain_ready: true,
    prerequisites_missing: [],
    extra_hours: 2.5,
    fleet_size: 2,
  };

  const forecasts = [
    {
      id: "query_throughput",
      title: "Analytical SQL & Vector Query Throughput",
      baseline_display: "1,420 qps median (n=4, σ̂=0.8%)",
      modest_display: "1,960 qps (+38.0%)",
      ambitious_display: "2,650 qps (+86.6%)",
      expected_gain_summary: "Vectorized predicate bitmasks + arena batching eliminate 61% of branch misses losslessly.",
      roi_verdict: "High ROI",
      recommended: true,
      modest_hours: 1.25,
      ambitious_hours: 3.0,
      fleet_size: 3,
    },
    {
      id: "cold_workspace_open",
      title: "Workspace Open-to-Interactive Startup Latency",
      baseline_display: "486 ms cold / 74 ms warm (n=4)",
      modest_display: "310 ms cold (-36.2%)",
      ambitious_display: "195 ms cold (-59.9%)",
      expected_gain_summary: "Memory-mapped header scan + parallel schema decode removes 260 ms of main-thread startup stalls.",
      roi_verdict: "High ROI",
      recommended: true,
      modest_hours: 1.0,
      ambitious_hours: 2.0,
      fleet_size: 2,
    },
    {
      id: "ai_enrichment_spend",
      title: "Paid External AI Enrichment API Spend",
      baseline_display: "$18.40 / 1k docs (n=4)",
      modest_display: "$11.20 / 1k docs (-39.1%)",
      ambitious_display: "$7.80 / 1k docs (-57.6%)",
      expected_gain_summary: "Content-hash dedup + 16-doc request batching cuts duplicate billable tokens with identical eval accuracy.",
      roi_verdict: "Medium ROI",
      recommended: true,
      modest_hours: 1.0,
      ambitious_hours: 1.75,
      fleet_size: 2,
    },
    {
      id: "indexing_energy_ram",
      title: "Background Indexing Peak RAM & CPU Energy",
      baseline_display: "14.2 mJ/batch · 182 MB peak (n=4)",
      modest_display: "13.6 mJ/batch (-4.2%)",
      ambitious_display: "13.1 mJ/batch (-7.7%)",
      expected_gain_summary: "Already I/O-bound near NVMe ceiling; skip to save weekly quota for high-ROI targets.",
      roi_verdict: "Low ROI · Skip",
      recommended: false,
      modest_hours: 1.25,
      ambitious_hours: 2.5,
      fleet_size: 2,
    },
  ];

  const runDd = (args) =>
    execFileSync("python3", [DD_CAMPAIGN_PY, ...args], {
      encoding: "utf8",
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
    });

  runDd([
    "record-discovery", "--campaign-dir", demoDir, "--platform", "macos", "--fleet-size", "3",
    "--items", JSON.stringify(items),
    "--options", JSON.stringify(options),
    "--assembly-addon", JSON.stringify(asmAddon),
  ]);
  runDd([
    "init", "--campaign-dir", demoDir, "--project-name", "Kestrel Analytics (Demo)", "--platform", "macos",
    "--repo-root", repo, "--metric-name", "queries_per_sec", "--direction", "maximize",
    "--true-eval-cmd", "cargo bench --bench query_throughput", "--correctness-cmd", "cargo test",
    "--surrounding-check-cmd", "cargo test --test e2e_features", "--ui-check-cmd", "swift test --filter UIParity",
    "--quality-check-cmd", "cargo test --test exact_hash_parity", "--has-ui", "--allowlist", "src/",
    "--domain-profile", "desktop-app", "--budget-hours", "3.5", "--max-hours", "5.0", "--fleet-size", "3", "--force",
  ]);
  runDd([
    "record-baseline", "--campaign-dir", demoDir, "--baseline-snapshot-hash", "base0001a9c2",
    "--surrounding-features", JSON.stringify([
      { id: "feat_sql_joins", name: "Multi-Table SQL Joins", verified_on_baseline: true },
      { id: "feat_parquet", name: "Lossless Parquet Export", verified_on_baseline: true },
    ]),
    "--ui-checks", JSON.stringify([{ id: "ui_filter_bar", view: "Query Workbench", viewport: "1440x900", verified_on_baseline: true }]),
    "--quality-checks", JSON.stringify([{ id: "qual_sha256", output_artifact: "50m_query_sha256", tolerance: "exact", verified_on_baseline: true }]),
  ]);
  for (const sc of ["1416", "1424", "1419", "1421"]) {
    runDd([
      "record-eval", "--campaign-dir", demoDir, "--target-id", "baseline", "--snapshot-hash", "base0001a9c2",
      "--score", sc, "--func-verified", "--ui-verified", "--quality-verified", "--seconds", "22",
    ]);
  }
  runDd([
    "set-goals", "--campaign-dir", demoDir, "--metric-name", "queries_per_sec", "--unit", "qps",
    "--direction", "maximize", "--baseline-value", "1420",
    "--modest-target", "1960", "--modest-hours", "1.5",
    "--modest-rationale", "Vectorized predicate bitmasks, branchless filter evaluation, and arena scratch buffers with bit-exact result hashes.",
    "--ambitious-target", "2650", "--ambitious-hours", "3.5",
    "--ambitious-rationale", "Cache-aligned columnar scan, SIMD NEON cosine dot-product kernel, parallel partition merge, and lock-free query plan cache.",
    "--fleet-size", "3", "--project-forecasts", JSON.stringify(forecasts),
  ]);
  runDd(["select-goal", "--campaign-dir", demoDir, "--choice", "ambitious"]);
  runDd([
    "register-yardstick", "--campaign-dir", demoDir, "--yardstick-id", "y_columnar_scan", "--target-id", "query_throughput",
    "--worker-id", "w1", "--kind", "reduced-inputs", "--w-t", "0.64", "--yardstick-sec", "0.6", "--true-eval-sec", "22.8",
    "--includes-regression-smoke", "--includes-quality-guard",
  ]);
  runDd([
    "register-yardstick", "--campaign-dir", demoDir, "--yardstick-id", "y_vector_cosine", "--target-id", "query_throughput",
    "--worker-id", "w2", "--kind", "profiling-harness", "--w-t", "0.28", "--yardstick-sec", "0.9", "--true-eval-sec", "22.8",
    "--includes-regression-smoke", "--includes-quality-guard",
  ]);
  for (const [sh, y1, y2] of [
    ["base0001a9c2", 1420, 1418],
    ["snap_1a_bitmask", 1740, 1732],
    ["snap_1b_arena", 1985, 1990],
    ["snap_2a_colscan", 2210, 2225],
    ["snap_2b_simd", 2480, 2490],
    ["snap_3b_repaired", 2560, 2555],
    ["snap_4_combined", 2688, 2682],
  ]) {
    runDd(["record-yardstick-eval", "--campaign-dir", demoDir, "--yardstick-id", "y_columnar_scan", "--worker-id", "w1", "--snapshot-hash", sh, "--score", String(y1)]);
    runDd(["record-yardstick-eval", "--campaign-dir", demoDir, "--yardstick-id", "y_vector_cosine", "--worker-id", "w2", "--snapshot-hash", sh, "--score", String(y2)]);
  }
  for (const [sh, sc] of [["snap_1a_bitmask", "1745"], ["snap_1b_arena", "1992"], ["snap_2a_colscan", "2218"], ["snap_2b_simd", "2486"]]) {
    runDd(["record-eval", "--campaign-dir", demoDir, "--target-id", "query_throughput", "--yardstick-id", "y_columnar_scan", "--snapshot-hash", sh, "--score", sc, "--func-verified", "--ui-verified", "--quality-verified", "--seconds", "23"]);
  }
  runDd([
    "record-eval", "--campaign-dir", demoDir, "--target-id", "query_throughput", "--yardstick-id", "y_vector_cosine",
    "--snapshot-hash", "snap_3a_ui_reg", "--score", "2590", "--func-verified", "--quality-verified", "--ui-failed",
    "--ui-failures", JSON.stringify(["ui_filter_bar: live sort-order badge desynced during async partition merge"]), "--seconds", "23",
  ]);
  runDd([
    "record-eval", "--campaign-dir", demoDir, "--target-id", "query_throughput", "--yardstick-id", "y_columnar_scan",
    "--snapshot-hash", "snap_3b_repaired", "--parent-snapshot", "snap_3a_ui_reg", "--repair-root-snapshot", "snap_3a_ui_reg",
    "--repair-attempt", "1", "--score", "2562", "--func-verified", "--ui-verified", "--quality-verified", "--seconds", "23",
  ]);
  for (const sc of ["2684", "2692"]) {
    runDd(["record-eval", "--campaign-dir", demoDir, "--target-id", "query_throughput", "--yardstick-id", "y_columnar_scan", "--snapshot-hash", "snap_4_combined", "--score", sc, "--func-verified", "--ui-verified", "--quality-verified", "--seconds", "23"]);
  }
  runDd([
    "document-win", "--campaign-dir", demoDir, "--snapshot-hash", "snap_3b_repaired", "--target-id", "query_throughput",
    "--title", "Parallel Partition Merge + Deterministic Sort-Order UI Sync",
    "--what-changed", "Replaced single-threaded partition aggregation with work-stealing shard merge and deterministic tie-break ordering.",
    "--why-it-worked", "Scaled aggregation across 8 P-cores (+80.4% vs baseline) while Repair Attempt 1 fixed the sort-badge UI desync with <1.1% overhead.",
    "--before-value", "1420", "--after-value", "2562", "--unit", "qps",
    "--files-changed", "src/engine/query_exec.rs", "src/engine/partition_merge.rs", "--repaired-regression",
  ]);
  runDd([
    "document-win", "--campaign-dir", demoDir, "--snapshot-hash", "snap_4_combined", "--target-id", "query_throughput",
    "--title", "Combined Columnar SIMD Bitmask + Unrolled NEON Cosine Kernel",
    "--what-changed", "Composed branchless 256-bit predicate bitmasks, cache-aligned arena scratch buffers, and an unrolled NEON f32 dot-product loop.",
    "--why-it-worked", "Eliminated 64% of L1 branch mispredictions and crossed the Ambitious Goal (2,650 -> 2,684+ qps, +89.0%) with zero regressions.",
    "--before-value", "1420", "--after-value", "2684", "--unit", "qps",
    "--files-changed", "src/engine/query_exec.rs", "src/engine/vector_index.rs",
  ]);
  appendThreadMessage(
    demoDir,
    "agent",
    "Completed 4x untouched baselines and crossed the Ambitious Goal (2,684 qps, +89.0% lossless) after automatically repairing 1 UI sort-badge regression. Ready for Phase 4 Victory Audit or your next steering note.",
    "status"
  );
  setActiveCampaign(demoDir, "Kestrel Analytics (Demo)");
}

// ---------------------------------------------------------------------------
// MCP Server Registration (SEP-1865 + Antigravity aux_pane & global)
// ---------------------------------------------------------------------------
const server = new McpServer(
  { name: "teamwork-rl-optimize-rlpm", version: "3.1.0" },
  { capabilities: { resources: {}, tools: {} } }
);

// 1. UI HTML Resource (read fresh on every open; zero external CDN deps)
registerAppResource(
  server,
  "Teamwork RL Optimization Manager UI",
  APP_URI,
  {
    description: "Wildwood Design System (v2027.4) Desktop + Mobile 5-Screen Interactive MCP App for Teamwork RL Optimization",
    _meta: { ui: { prefersBorder: false } },
  },
  async () => {
    const html = fs.existsSync(APP_HTML_FILE)
      ? fs.readFileSync(APP_HTML_FILE, "utf8")
      : `<!doctype html><html><body><p>Build missing: run npm run build in mcp-app/</p></body></html>`;
    return {
      contents: [
        {
          uri: APP_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: html,
          _meta: { ui: { prefersBorder: false } },
        },
      ],
    };
  }
);

// 2. Primary Entrypoint Tool — Opens / Refreshes Side Pane & Global Sidebar
registerAppTool(
  server,
  "open_rl_manager",
  {
    title: "Teamwork RL Manager",
    description:
      "Open or live-refresh the Teamwork RL Optimization Manager MCP App inside Antigravity's side pane (or sidebar). Call after recording Phase 00 discovery, updating baseline-progress, publishing Phase 0.5 ROI & Modest/Ambitious goals, recording clean-room evals, or documenting wins.",
    inputSchema: {
      campaignDir: z
        .string()
        .optional()
        .describe("Absolute path to the campaign directory (created by dd_campaign.py). Omit to open the most recent active campaign."),
      screen: z
        .enum(["projects", "roi", "tuning", "benchmarks", "wins"])
        .optional()
        .describe("Optional screen to focus ('projects', 'roi', 'tuning', 'benchmarks', or 'wins')."),
      note: z
        .string()
        .optional()
        .describe("Optional concise agent update to display in the embedded Thread Steering feed."),
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "aux_pane", title: "Teamwork RL" },
          { type: "global", title: "Teamwork RL" },
        ],
      },
    },
  },
  async ({ campaignDir, screen, note } = {}) => {
    const resolved = resolveCampaignDir(campaignDir);
    if (resolved && note && note.trim()) {
      appendThreadMessage(resolved, "agent", note.trim(), "status");
    }
    const state = dumpPythonDashboardState(resolved);
    return {
      content: [{ type: "text", text: summaryText(state, note || "") }],
      structuredContent: {
        ...state,
        focusScreen: screen || null,
      },
    };
  }
);

// 3. App-Only Live State Refresh
server.registerTool(
  "rlpm_get_state",
  {
    title: "Get Teamwork RL Campaign State",
    description: "Reads authoritative campaign state for the MCP App UI.",
    inputSchema: {
      campaignDir: z.string().optional(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ campaignDir } = {}) => {
    const resolved = resolveCampaignDir(campaignDir);
    const state = dumpPythonDashboardState(resolved);
    return {
      content: [{ type: "text", text: summaryText(state) }],
      structuredContent: state,
    };
  }
);

// 4. App-Only Instant Budget Estimator
server.registerTool(
  "rlpm_estimate_budget",
  {
    title: "Estimate Gemini 4 Neon Ultra Budget",
    description: "Calculates live Gemini 4 Neon Ultra 5x/20x weekly quota percentages for slider changes.",
    inputSchema: {
      projects: z.array(
        z.object({
          id: z.string(),
          hours: z.number(),
          fleet_size: z.number(),
        })
      ),
      assembly_addon: z
        .object({
          enabled: z.boolean(),
          hours: z.number().optional(),
          fleet_size: z.number().optional(),
        })
        .optional(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ projects, assembly_addon }) => {
    const est = estimateSelectionTotals(projects, assembly_addon);
    return {
      content: [{ type: "text", text: `Estimated ${est.total_wall_hours}h (~${est.ultra_5x_weekly_pct.nominal}% U5x / ~${est.ultra_20x_weekly_pct.nominal}% U20x)` }],
      structuredContent: est,
    };
  }
);

// 5. App-Only Save Stage 1 Benchmark Scope (no RL budget committed yet!)
server.registerTool(
  "rlpm_save_benchmark_scope",
  {
    title: "Save Stage 1 Benchmark Scope",
    description: "Persists Stage 1 selected options to benchmark_scope.json and initializes live baseline_progress.json.",
    inputSchema: {
      campaignDir: z.string().optional(),
      preset_id: z.string().default("custom"),
      optimize_everything: z.boolean().default(false),
      selected_projects: z.array(
        z.object({
          id: z.string(),
          title: z.string().optional(),
          category: z.string().optional(),
          benchmark_metric: z.string().optional(),
        })
      ),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async (args) => {
    const resolved = resolveCampaignDir(args.campaignDir);
    if (!resolved) {
      return { isError: true, content: [{ type: "text", text: "No active campaign directory." }] };
    }
    if (!args.selected_projects.length) {
      return { isError: true, content: [{ type: "text", text: "Select at least one optimization project first." }] };
    }
    const scopeRecord = {
      submitted_at: utcNow(),
      required_model: REQUIRED_MODEL,
      stage: "benchmark_only_no_budget_committed",
      preset_id: args.preset_id,
      optimize_everything: args.optimize_everything,
      selected_projects: args.selected_projects,
    };
    writeJsonAtomic(path.join(resolved, "benchmark_scope.json"), scopeRecord);
    const initStatuses = Object.fromEntries(args.selected_projects.map((p) => [p.id, "pending"]));
    writeJsonAtomic(path.join(resolved, "baseline_progress.json"), {
      status: "starting",
      started_at: utcNow(),
      updated_at: utcNow(),
      completed: 0,
      total: args.selected_projects.length,
      current_project: args.selected_projects[0]?.id || "",
      message: `Starting untouched baseline benchmarks on ${args.selected_projects.length} selected option(s)…`,
      project_statuses: initStatuses,
    });
    fs.writeFileSync(path.join(resolved, "benchmark_scope_ready.flag"), utcNow() + "\n", "utf8");
    appendThreadMessage(
      resolved,
      "user",
      `Selected ${args.selected_projects.length} option(s) for untouched baseline benchmarking: ${args.selected_projects.map((p) => p.title || p.id).join(", ")}.`,
      "scope"
    );
    const state = dumpPythonDashboardState(resolved);
    return {
      content: [{ type: "text", text: `Saved benchmark_scope.json (${args.selected_projects.length} projects).` }],
      structuredContent: { saved: true, ...state },
    };
  }
);

// 6. Select Optimization Goal (Model + App)
server.registerTool(
  "rlpm_select_goal",
  {
    title: "Select Optimization Goal",
    description: "Locks the user's Modest, Ambitious, or Custom optimization goal in goals.json.",
    inputSchema: {
      campaignDir: z.string().optional(),
      choice: z.enum(["modest", "ambitious", "custom"]),
      custom_target: z.number().optional(),
    },
    _meta: { ui: { visibility: ["model", "app"] } },
  },
  async ({ campaignDir, choice, custom_target }) => {
    const resolved = resolveCampaignDir(campaignDir);
    if (!resolved) {
      return { isError: true, content: [{ type: "text", text: "No active campaign directory." }] };
    }
    const goalsPath = path.join(resolved, "goals.json");
    const goals = readJson(goalsPath, null);
    if (!goals) {
      return { isError: true, content: [{ type: "text", text: "No goals.json recorded yet." }] };
    }
    if (choice === "custom") {
      if (custom_target === undefined || Number.isNaN(custom_target)) {
        return { isError: true, content: [{ type: "text", text: "custom_target is required for custom goal." }] };
      }
      const base = Number(goals.baseline_value || 0);
      const dir = goals.direction || "maximize";
      const pct = base > 0 ? Math.abs(((custom_target - base) / base) * 100) : 0;
      goals.custom = {
        label: "Custom Goal",
        target_value: Number(custom_target.toFixed(4)),
        absolute_delta: Number((custom_target - base).toFixed(4)),
        pct_improvement: Number(pct.toFixed(2)),
        direction: dir,
        rationale: "User-specified custom target from Teamwork RL MCP App.",
      };
    }
    goals.selected_goal = choice;
    goals.selected_at = utcNow();
    writeJsonAtomic(goalsPath, goals);
    fs.writeFileSync(path.join(resolved, "goal_selected.flag"), `${choice}\n`, "utf8");
    const state = dumpPythonDashboardState(resolved);
    return {
      content: [{ type: "text", text: `Locked optimization goal: ${choice}` }],
      structuredContent: { saved: true, ...state },
    };
  }
);

// 7. App-Only Save Stage 3 Launch Plan & Budget Confirmation
server.registerTool(
  "rlpm_save_launch_plan",
  {
    title: "Confirm Budget & Save Launch Plan",
    description: "Persists confirmed per-project hours, Neon workers, lossless policy, assembly opt-in, and hard caps to user_selection.json.",
    inputSchema: {
      campaignDir: z.string().optional(),
      preset_id: z.string().default("custom"),
      optimize_everything: z.boolean().default(false),
      selected_goal: z.string().nullable().optional(),
      selected_projects: z.array(
        z.object({
          id: z.string(),
          title: z.string().optional(),
          category: z.string().optional(),
          benchmark_metric: z.string().optional(),
          hours: z.number(),
          fleet_size: z.number(),
          allow_quality_degradation: z.boolean().default(false),
        })
      ),
      assembly_addon: z.any().optional(),
      caps: z
        .object({
          max_hours: z.number().nullable().optional(),
          max_ultra_pct: z.number().nullable().optional(),
        })
        .optional(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async (args) => {
    const resolved = resolveCampaignDir(args.campaignDir);
    if (!resolved) {
      return { isError: true, content: [{ type: "text", text: "No active campaign directory." }] };
    }
    if (!args.selected_projects.length) {
      return { isError: true, content: [{ type: "text", text: "Select at least one project before launching." }] };
    }
    const totals = estimateSelectionTotals(args.selected_projects, args.assembly_addon);
    const selRecord = {
      submitted_at: utcNow(),
      required_model: REQUIRED_MODEL,
      preset_id: args.preset_id,
      optimize_everything: args.optimize_everything,
      selected_goal: args.selected_goal || null,
      selected_projects: args.selected_projects,
      assembly_addon: args.assembly_addon || { enabled: false },
      caps: args.caps || {},
      totals,
    };
    writeJsonAtomic(path.join(resolved, "user_selection.json"), selRecord);
    fs.writeFileSync(path.join(resolved, "selection_ready.flag"), utcNow() + "\n", "utf8");
    appendThreadMessage(
      resolved,
      "user",
      `Confirmed RL launch plan (${args.selected_projects.length} targets · ${totals.total_wall_hours}h · ~${totals.ultra_5x_weekly_pct.nominal}% U5x / ~${totals.ultra_20x_weekly_pct.nominal}% U20x · goal=${args.selected_goal || "default"} · assembly=${args.assembly_addon?.enabled ? "ON" : "OFF"}).`,
      "launch"
    );
    const state = dumpPythonDashboardState(resolved);
    return {
      content: [{ type: "text", text: `Saved user_selection.json (${totals.total_wall_hours}h).` }],
      structuredContent: { saved: true, selection: selRecord, ...state },
    };
  }
);

// 8. Post Thread Steering / Agent Update (Model + App)
server.registerTool(
  "rlpm_post_steering",
  {
    title: "Post Optimization Thread Update / Steering Note",
    description:
      "Appends a user steering directive or agent progress update into MEMORY.md ## User Steering Notes and the embedded Thread Chat feed in the Teamwork RL MCP App.",
    inputSchema: {
      campaignDir: z.string().optional(),
      author: z.enum(["user", "agent"]).default("agent"),
      note: z.string().min(1),
    },
    _meta: { ui: { visibility: ["model", "app"] } },
  },
  async ({ campaignDir, author, note }) => {
    const resolved = resolveCampaignDir(campaignDir);
    if (!resolved) {
      return { isError: true, content: [{ type: "text", text: "No active campaign directory." }] };
    }
    const memPath = path.join(resolved, "MEMORY.md");
    const existing = fs.existsSync(memPath)
      ? fs.readFileSync(memPath, "utf8")
      : "# MEMORY\n\n## User Steering Notes\n";
    const line = `- [${utcNow()}] (${author}) ${note.trim()}\n`;
    const next = existing.includes("## User Steering Notes")
      ? `${existing.trimEnd()}\n${line}`
      : `${existing.trimEnd()}\n\n## User Steering Notes\n${line}`;
    fs.writeFileSync(memPath, next, "utf8");
    const msg = appendThreadMessage(resolved, author, note.trim(), "steering");
    const state = dumpPythonDashboardState(resolved);
    return {
      content: [{ type: "text", text: `Logged ${author} note to MEMORY.md and thread feed.` }],
      structuredContent: { saved: true, message: msg, ...state },
    };
  }
);

// 9. App-Only Switch Active Campaign or Load Anonymized Demo
server.registerTool(
  "rlpm_load_demo",
  {
    title: "Load Anonymized Kestrel Analytics Demo",
    description: "Seeds a fresh anonymized Kestrel Analytics demo campaign so users can explore all 5 screens.",
    inputSchema: {},
    _meta: { ui: { visibility: ["app"] } },
  },
  async () => {
    const demoDir = path.join(DATA_DIR, "kestrel-analytics-demo");
    seedKestrelDemo(demoDir);
    const state = dumpPythonDashboardState(demoDir);
    return {
      content: [{ type: "text", text: "Loaded anonymized Kestrel Analytics (Demo) campaign." }],
      structuredContent: state,
    };
  }
);

server.registerTool(
  "rlpm_switch_campaign",
  {
    title: "Switch Active Campaign",
    description: "Switches the MCP App view to a previously opened campaign directory.",
    inputSchema: {
      campaignDir: z.string().min(1),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ campaignDir }) => {
    const resolved = resolveCampaignDir(campaignDir);
    const state = dumpPythonDashboardState(resolved);
    return {
      content: [{ type: "text", text: summaryText(state, "Switched campaign.") }],
      structuredContent: state,
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
