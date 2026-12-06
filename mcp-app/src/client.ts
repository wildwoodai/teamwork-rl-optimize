import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps";
import {
  initFrostedRefraction,
  type FrostedRefractionHandle,
} from "./convex-squircle-refract";

type ScreenId = "projects" | "roi" | "tuning" | "benchmarks" | "wins";
type ChromeMode = "frost" | "navy";
type RefractMode = "low" | "off";

interface DiscoveryItem {
  id: string;
  category?: string;
  title?: string;
  benchmark_metric?: string;
  benchmark_unit?: string;
  direction?: string;
  benchmark_summary?: string;
  estimated_hours?: number;
  cost_or_resource_driver?: string;
  may_affect_output_quality?: boolean;
}

interface DiscoveryOption {
  id: string;
  label?: string;
  scope_summary?: string;
  includes_items?: string[];
  extends_option?: string;
  estimated_hours?: number;
  fleet_size?: number;
}

interface AssemblyEligibleFn {
  symbol?: string;
  file?: string;
  instructions?: number;
  note?: string;
}

interface AssemblyAddon {
  backend?: string;
  summary?: string;
  eligible_functions?: AssemblyEligibleFn[];
  toolchain_ready?: boolean;
  prerequisites_missing?: string[];
  extra_hours?: number;
  fleet_size?: number;
}

interface ProjectForecast {
  id: string;
  title?: string;
  baseline_display?: string;
  modest_display?: string;
  ambitious_display?: string;
  expected_gain_summary?: string;
  roi_verdict?: string;
  recommended?: boolean;
  modest_hours?: number;
  ambitious_hours?: number;
  fleet_size?: number;
}

interface GoalTier {
  label?: string;
  target_value?: number;
  absolute_delta?: number;
  pct_improvement?: number;
  direction?: string;
  estimated_hours?: number;
  fleet_size?: number;
  rationale?: string;
  budget_estimate?: {
    ultra_5x_weekly_pct?: { nominal?: number; range_low?: number; range_high?: number };
    ultra_20x_weekly_pct?: { nominal?: number; range_low?: number; range_high?: number };
  };
}

interface GoalsState {
  metric_name?: string;
  unit?: string;
  direction?: string;
  baseline_value?: number;
  selected_goal?: string | null;
  modest?: GoalTier;
  ambitious?: GoalTier;
  custom?: GoalTier;
  project_forecasts?: ProjectForecast[];
  rough_estimate_disclaimer?: string;
}

interface ThreadMessage {
  id?: string;
  author?: "user" | "agent";
  kind?: string;
  text?: string;
  createdAt?: string;
}

interface TrajectoryPoint {
  seq?: number;
  target_id?: string;
  snapshot_hash?: string;
  score?: number;
  raw_score?: number;
  valid?: boolean;
  status?: string;
  direction?: string;
  disqualified?: boolean;
  repair_attempt?: number;
  timestamp?: string;
}

interface WinDoc {
  snapshot_hash?: string;
  target_id?: string;
  title?: string;
  what_changed?: string;
  why_it_worked?: string;
  before_value?: number | string;
  after_value?: number | string;
  unit?: string;
  lift_pct?: number;
  files_changed?: string[];
  repaired_regression?: boolean;
  parity?: {
    unit?: boolean;
    func?: boolean;
    ui?: boolean;
    quality?: boolean;
    audit?: boolean;
  };
  timestamp?: string;
}

interface YardstickInfo {
  yardstick_id?: string;
  target_id?: string;
  worker_id?: string;
  kind?: string;
  w_t?: number;
  yardstick_sec?: number;
  true_eval_sec?: number;
  speedup_ratio_r?: number;
  amdahl_ceiling_x?: number;
  fidelity?: {
    tau?: number | null;
    p_pos?: number | null;
    verdict?: string;
    resolved_states?: number;
  };
  includes_regression_smoke?: boolean;
  includes_quality_guard?: boolean;
}

interface RepairEntry {
  snapshot_hash?: string;
  target_id?: string;
  repair_attempt?: number;
  perf_candidate_score?: number;
  raw_score?: number;
  status?: string;
  func_failures?: string[];
  ui_failures?: string[];
  quality_failures?: string[];
}

interface BestLcbInfo {
  snapshot_hash?: string;
  n_evals?: number;
  median_score?: number;
  median_raw_score?: number;
  lcb_score?: number;
}

interface DashboardState {
  updated_at?: string;
  campaign_dir?: string;
  has_campaign?: boolean;
  platform?: string;
  required_model?: string;
  workflow_stage?: string;
  has_baselines_and_roi?: boolean;
  focusScreen?: ScreenId | null;
  discovery?: {
    items?: DiscoveryItem[];
    options?: DiscoveryOption[];
    assembly_addon?: AssemblyAddon | null;
    platform?: string;
  };
  benchmark_scope?: {
    preset_id?: string;
    selected_projects?: Array<{ id: string }>;
  } | null;
  baseline_progress?: {
    status?: string;
    completed?: number;
    total?: number;
    current_project?: string;
    message?: string;
    project_statuses?: Record<string, string>;
  } | null;
  selection?: {
    preset_id?: string;
    selected_goal?: string | null;
    selected_projects?: Array<{
      id: string;
      hours?: number;
      fleet_size?: number;
      allow_quality_degradation?: boolean;
    }>;
    assembly_addon?: { enabled?: boolean; hours?: number; fleet_size?: number } | null;
    caps?: { max_hours?: number | null; max_ultra_pct?: number | null };
  } | null;
  contract?: {
    project_name?: string;
    metric_name?: string;
    direction?: string;
    platform?: string;
    domain_profile?: string;
  } | null;
  goals?: GoalsState | null;
  ledger_chain_valid?: boolean;
  ledger_count?: number;
  baseline_median?: number | null;
  baseline_raw_median?: number | null;
  best_lcb?: BestLcbInfo | number | null;
  noise?: { measured?: boolean; sigma_hat?: number; df?: number; sample_sigma?: number };
  disqualified_counts?: { total?: number; regressions?: number; quality?: number };
  alloc?: {
    phase?: string;
    strategy?: { effective_level?: number; description?: string };
    goal_status?: {
      has_selected_goal?: boolean;
      selected_goal?: string;
      target_value?: number;
      unit?: string;
      direction?: string;
      current_best_raw?: number;
      goal_achieved?: boolean;
      progress_pct?: number;
    };
    cap_status?: {
      cap_reached?: boolean;
      elapsed_hours?: number;
      estimated_ultra_5x_pct?: number;
      estimated_ultra_20x_pct?: number;
    };
    recommendations?: Array<{
      priority?: string;
      worker_id?: string;
      target_id?: string;
      action?: string;
      reason?: string;
    }>;
  };
  projects?: DiscoveryItem[];
  yardsticks?: YardstickInfo[];
  trajectory?: TrajectoryPoint[];
  wins?: WinDoc[];
  repairs_history?: RepairEntry[];
  memory_md?: string;
  lessons_md?: string;
  thread_messages?: ThreadMessage[];
  recent_campaigns?: Array<{ dir: string; label?: string; updatedAt?: string }>;
}

interface ProjectConfig {
  selected: boolean;
  hours: number;
  fleet_size: number;
  allow_quality_degradation: boolean;
}

interface BlockerItem {
  id: string;
  message: string;
  jumpLabel: string;
  screen: ScreenId;
  targetSelector: string;
}

declare global {
  interface Window {
    __RLPM_PREVIEW_STATE__?: DashboardState;
    __RLPM_PREVIEW_SCREEN__?: ScreenId;
    __RLPM_PREVIEW_CHROME__?: ChromeMode;
    __RLPM_SET_VIEW__?: (opts: {
      screen?: ScreenId;
      chrome?: ChromeMode;
      refract?: RefractMode;
      state?: DashboardState;
    }) => void;
  }
}

const app = new App(
  { name: "Teamwork RL Optimization Manager", version: "3.1.0" },
  {},
  { autoResize: false }
);

const UI = {
  state: null as DashboardState | null,
  activeScreen: "projects" as ScreenId,
  chromeMode: "frost" as ChromeMode,
  refractMode: "low" as RefractMode,
  categoryFilter: "all" as string,
  activePreset: "custom" as string,
  projectConfigs: {} as Record<string, ProjectConfig>,
  configsInitializedFor: "" as string,
  selectedGoal: "" as string,
  customTargetInput: "" as string,
  assemblyEnabled: false,
  capMaxHours: "" as string,
  capMaxUltraPct: "" as string,
  steeringDraft: "" as string,
  connected: false,
  canMessage: false,
  canContext: false,
  busy: false,
  showBlockers: false,
  pollTimer: null as number | null,
  refractHandle: null as FrostedRefractionHandle | null,
};

const NAV_ITEMS: Array<{ id: ScreenId; label: string; shortLabel: string; mobileLabel: string; icon: string }> = [
  {
    id: "projects",
    label: "1. Pick Options",
    shortLabel: "1. Scope",
    mobileLabel: "Scope",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 12l2 2 4-4"/></svg>`,
  },
  {
    id: "roi",
    label: "2. ROI & Goals",
    shortLabel: "2. ROI",
    mobileLabel: "ROI",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/><path d="M16 8h3v3"/></svg>`,
  },
  {
    id: "tuning",
    label: "3. Budget Tuning",
    shortLabel: "3. Budget",
    mobileLabel: "Budget",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 7h16"/><circle cx="9" cy="7" r="2"/><path d="M4 17h16"/><circle cx="15" cy="17" r="2"/></svg>`,
  },
  {
    id: "benchmarks",
    label: "4. Live Benchmarks",
    shortLabel: "4. Live",
    mobileLabel: "Live",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>`,
  },
  {
    id: "wins",
    label: "5. Wins & Thread",
    shortLabel: "5. Wins",
    mobileLabel: "Wins",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v6a5 5 0 0 1-10 0V4z"/></svg>`,
  },
];

function esc(v: unknown): string {
  return String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function fmtNum(val: number | null | undefined, digits = 1): string {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return "—";
  const n = Number(val);
  if (Math.abs(n) >= 1000) {
    return n.toLocaleString("en-US", { maximumFractionDigits: digits });
  }
  return Number.isInteger(n) ? String(n) : n.toFixed(digits);
}

function fmtTime(iso?: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function showToast(message: string, isError = false): void {
  let stack = document.getElementById("mf-toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "mf-toast-stack";
    stack.className = "mf-toast-stack";
    document.body.appendChild(stack);
  }
  const el = document.createElement("div");
  el.className = isError ? "mf-toast mf-toast-error" : "mf-toast";
  el.textContent = message;
  stack.appendChild(el);
  window.setTimeout(() => el.remove(), 3200);
}

// Local synchronous estimator matching dd_campaign.py & server.mjs
function estimateNeonBudget(wallHours: number, fleetSize: number) {
  const hours = Math.max(0.05, Number(wallHours || 0));
  const fleet = Math.max(1, Number(fleetSize || 4));
  const effAgentHours = hours * fleet * 1.15;
  const outM = effAgentHours * 0.1375;
  const totalInM = effAgentHours * (0.425 + 8.084);
  const uncachedInM = totalInM * 0.15;
  const cachedInM = totalInM * 0.85;
  const apiUsd = uncachedInM * 3.0 + cachedInM * 0.15 + outM * 15.0;
  const u5 = (apiUsd / 350.0) * 100.0;
  const u20 = (apiUsd / 1400.0) * 100.0;
  return {
    hours,
    fleet,
    apiUsd,
    u5: Number(u5.toFixed(1)),
    u20: Number(u20.toFixed(1)),
  };
}

function getAllItems(): DiscoveryItem[] {
  const s = UI.state;
  if (!s) return [];
  const items = s.discovery?.items;
  if (Array.isArray(items) && items.length > 0) return items;
  return Array.isArray(s.projects) ? s.projects : [];
}

function getForecastMap(): Record<string, ProjectForecast> {
  const map: Record<string, ProjectForecast> = {};
  const list = UI.state?.goals?.project_forecasts || [];
  for (const f of list) {
    if (f?.id) map[f.id] = f;
  }
  return map;
}

function computeTotals() {
  const items = getAllItems();
  let totalHours = 0;
  let totalUsd = 0;
  let selectedCount = 0;
  const perProject: Record<string, ReturnType<typeof estimateNeonBudget>> = {};

  for (const item of items) {
    const cfg = UI.projectConfigs[item.id];
    if (!cfg || !cfg.selected) continue;
    selectedCount += 1;
    const est = estimateNeonBudget(cfg.hours, cfg.fleet_size);
    perProject[item.id] = est;
    totalHours += cfg.hours;
    totalUsd += est.apiUsd;
  }

  const asm = UI.state?.discovery?.assembly_addon;
  let asmEst: ReturnType<typeof estimateNeonBudget> | null = null;
  if (asm && UI.assemblyEnabled) {
    asmEst = estimateNeonBudget(Number(asm.extra_hours || 2.5), Number(asm.fleet_size || 2));
    totalHours += asmEst.hours;
    totalUsd += asmEst.apiUsd;
  }

  const u5 = Number(((totalUsd / 350.0) * 100.0).toFixed(1));
  const u20 = Number(((totalUsd / 1400.0) * 100.0).toFixed(1));

  return {
    selectedCount,
    totalHours: Number(totalHours.toFixed(2)),
    totalUsd: Number(totalUsd.toFixed(2)),
    u5,
    u20,
    perProject,
    asmEst,
  };
}

function syncConfigsFromState(state: DashboardState, forceReset = false): void {
  const key = `${state.campaign_dir || ""}::${(state.discovery?.items || []).length}::${state.has_baselines_and_roi ? "roi" : "scope"}`;
  const needsInit = forceReset || UI.configsInitializedFor !== key;
  const items = state.discovery?.items?.length ? state.discovery.items : state.projects || [];
  const forecastMap: Record<string, ProjectForecast> = {};
  for (const f of state.goals?.project_forecasts || []) {
    if (f?.id) forecastMap[f.id] = f;
  }

  if (needsInit) {
    UI.configsInitializedFor = key;
    const nextConfigs: Record<string, ProjectConfig> = {};
    const selMap: Record<string, { hours?: number; fleet_size?: number; allow_quality_degradation?: boolean }> = {};
    for (const sp of state.selection?.selected_projects || []) {
      selMap[sp.id] = sp;
    }
    const scopeIds = new Set((state.benchmark_scope?.selected_projects || []).map((p) => p.id));
    const hasSel = Object.keys(selMap).length > 0;
    const hasScope = scopeIds.size > 0;
    const hasForecasts = Object.keys(forecastMap).length > 0;

    for (const item of items) {
      const f = forecastMap[item.id];
      const sp = selMap[item.id];
      const selected = hasSel
        ? Boolean(sp)
        : hasForecasts
          ? f?.recommended !== false
          : hasScope
            ? scopeIds.has(item.id)
            : true;
      const defaultHours =
        sp?.hours ??
        (state.goals?.selected_goal === "ambitious"
          ? f?.ambitious_hours
          : f?.modest_hours) ??
        item.estimated_hours ??
        1.5;
      const defaultFleet = sp?.fleet_size ?? f?.fleet_size ?? 3;
      nextConfigs[item.id] = {
        selected,
        hours: Math.max(0.25, Number(defaultHours || 1.5)),
        fleet_size: Math.max(1, Math.min(8, Number(defaultFleet || 3))),
        allow_quality_degradation: Boolean(sp?.allow_quality_degradation),
      };
    }

    UI.projectConfigs = nextConfigs;
    UI.selectedGoal =
      state.goals?.selected_goal ||
      state.selection?.selected_goal ||
      (state.goals?.modest ? "modest" : "");
    UI.assemblyEnabled = Boolean(state.selection?.assembly_addon?.enabled);
    UI.capMaxHours =
      state.selection?.caps?.max_hours != null ? String(state.selection.caps.max_hours) : "";
    UI.capMaxUltraPct =
      state.selection?.caps?.max_ultra_pct != null ? String(state.selection.caps.max_ultra_pct) : "";
    UI.activePreset = state.selection?.preset_id || state.benchmark_scope?.preset_id || "custom";

    if (state.focusScreen) {
      UI.activeScreen = state.focusScreen;
    } else if (!state.has_campaign) {
      UI.activeScreen = "projects";
    } else if (state.workflow_stage === "optimizing") {
      UI.activeScreen = "benchmarks";
    } else if (
      state.workflow_stage === "running_baselines" ||
      state.workflow_stage === "review_roi_and_goals"
    ) {
      UI.activeScreen = "roi";
    } else {
      UI.activeScreen = "projects";
    }
  } else if (state.focusScreen) {
    UI.activeScreen = state.focusScreen;
  }
}

function getLaunchBlockers(): BlockerItem[] {
  const s = UI.state;
  if (!s?.has_campaign) return [];
  const blockers: BlockerItem[] = [];
  const totals = computeTotals();

  if (totals.selectedCount === 0) {
    blockers.push({
      id: "no_projects",
      message: "Select at least one optimization target before continuing.",
      jumpLabel: "Jump to Targets →",
      screen: s.has_baselines_and_roi ? "roi" : "projects",
      targetSelector: s.has_baselines_and_roi ? "#roi-comparison-table" : "#scope-projects-grid",
    });
  }

  if (s.has_baselines_and_roi) {
    if (!UI.selectedGoal && s.goals?.modest) {
      blockers.push({
        id: "no_goal",
        message: "Pick a Modest, Ambitious, or Custom optimization goal.",
        jumpLabel: "Jump to Goal Cards →",
        screen: "roi",
        targetSelector: "#goal-cards-grid",
      });
    }
    const asm = s.discovery?.assembly_addon;
    if (UI.assemblyEnabled && asm && Array.isArray(asm.prerequisites_missing) && asm.prerequisites_missing.length > 0) {
      blockers.push({
        id: "asm_prereqs",
        message: `Assembly-level pass is enabled, but ${asm.prerequisites_missing.length} prerequisite(s) are missing.`,
        jumpLabel: "Jump to Assembly Toggle →",
        screen: "roi",
        targetSelector: "#asm-optin-card",
      });
    }
  }

  return blockers;
}

function applyGoalPresetBudgets(goalChoice: "modest" | "ambitious"): void {
  const fMap = getForecastMap();
  for (const [id, cfg] of Object.entries(UI.projectConfigs)) {
    const f = fMap[id];
    if (!f) continue;
    const hrs = goalChoice === "ambitious" ? f.ambitious_hours : f.modest_hours;
    if (hrs && Number(hrs) > 0) {
      cfg.hours = Number(hrs);
    }
    if (f.fleet_size && Number(f.fleet_size) > 0) {
      cfg.fleet_size = Number(f.fleet_size);
    }
  }
}

function applyOptionPreset(optId: string): void {
  const opts = UI.state?.discovery?.options || [];
  const match = opts.find((o) => o.id === optId);
  if (!match) return;
  UI.activePreset = optId;
  const included = new Set(match.includes_items || []);
  for (const item of getAllItems()) {
    const cur = UI.projectConfigs[item.id] || {
      selected: false,
      hours: item.estimated_hours || 1.5,
      fleet_size: match.fleet_size || 3,
      allow_quality_degradation: false,
    };
    cur.selected = included.has(item.id);
    if (match.fleet_size) cur.fleet_size = match.fleet_size;
    UI.projectConfigs[item.id] = cur;
  }
  UI.showBlockers = false;
  render();
}

function keepRecommendedOnly(): void {
  const fMap = getForecastMap();
  for (const item of getAllItems()) {
    const cfg = UI.projectConfigs[item.id];
    if (!cfg) continue;
    const f = fMap[item.id];
    cfg.selected = f ? f.recommended !== false : true;
  }
  UI.activePreset = "recommended";
  UI.showBlockers = false;
  showToast("Kept high- and medium-ROI targets; skipped low-ROI items");
  render();
}

async function callServer<T = DashboardState>(
  name: string,
  args: Record<string, unknown> = {}
): Promise<T | null> {
  if (window.__RLPM_PREVIEW_STATE__) {
    showToast(`Preview mode (${name})`);
    return null;
  }
  try {
    const res = await app.callServerTool({ name, arguments: args });
    if (res.isError) {
      const text =
        (res.content?.find((c) => c.type === "text") as { text?: string } | undefined)?.text ||
        `Tool ${name} failed`;
      showToast(text, true);
      return null;
    }
    const sc = (res.structuredContent || null) as (T & DashboardState) | null;
    if (sc && typeof sc === "object" && "has_campaign" in sc) {
      const prevDir = UI.state?.campaign_dir || "";
      UI.state = sc;
      syncConfigsFromState(sc, prevDir !== (sc.campaign_dir || ""));
      scheduleLivePolling();
      render();
    }
    return sc;
  } catch (err) {
    showToast(err instanceof Error ? err.message : "MCP tool call failed", true);
    return null;
  }
}

async function sendToThread(promptText: string, toastOk: string): Promise<boolean> {
  if (window.__RLPM_PREVIEW_STATE__) {
    showToast(toastOk);
    return true;
  }
  if (!UI.canMessage) {
    showToast("Saved locally. Open Teamwork RL from a conversation's + Side Pane to auto-message the thread.");
    return false;
  }
  try {
    const res = await app.sendMessage({
      role: "user",
      content: [{ type: "text", text: promptText }],
    });
    if (res?.isError) {
      showToast("Saved, but host declined automatic thread message.", true);
      return false;
    }
    showToast(toastOk);
    return true;
  } catch (err) {
    showToast(err instanceof Error ? err.message : "Failed sending message to thread", true);
    return false;
  }
}

async function pushModelContext(): Promise<void> {
  if (!UI.state?.has_campaign) return;
  if (!UI.canContext) {
    showToast("Model context sync is available inside a conversation Side Pane.");
    return;
  }
  const s = UI.state;
  const totals = computeTotals();
  const kept = getAllItems()
    .filter((i) => UI.projectConfigs[i.id]?.selected)
    .map((i) => `${i.title || i.id} (${UI.projectConfigs[i.id].hours}h, ${UI.projectConfigs[i.id].fleet_size}w)`);

  const bestRaw =
    typeof s.best_lcb === "object" && s.best_lcb
      ? s.best_lcb.median_raw_score ?? s.best_lcb.lcb_score
      : s.best_lcb;
  const summary = [
    `[Teamwork RL Optimization Manager Context]`,
    `Campaign: ${s.contract?.project_name || s.campaign_dir}`,
    `Platform: ${s.platform} | Stage: ${s.workflow_stage} | Screen: ${UI.activeScreen}`,
    `Selected Targets (${kept.length}): ${kept.join("; ") || "none"}`,
    `Selected Goal: ${UI.selectedGoal || "unset"} | Assembly Opt-In: ${UI.assemblyEnabled ? "ON" : "OFF"}`,
    `Estimated Budget: ${totals.totalHours}h (~${totals.u5}% Ultra 5x / ~${totals.u20}% Ultra 20x)`,
    `Verified Wins: ${(s.wins || []).length} | Baseline Median: ${fmtNum(s.baseline_raw_median ?? s.baseline_median)} | Best Verified: ${fmtNum(bestRaw)}`,
  ].join("\n");

  try {
    await app.updateModelContext({ content: [{ type: "text", text: summary }] });
    showToast("Attached live campaign state to thread model context");
  } catch (err) {
    showToast(err instanceof Error ? err.message : "Failed updating model context", true);
  }
}

function scheduleLivePolling(): void {
  if (UI.pollTimer !== null) {
    window.clearInterval(UI.pollTimer);
    UI.pollTimer = null;
  }
  if (window.__RLPM_PREVIEW_STATE__) return;
  const stage = UI.state?.workflow_stage;
  if (stage === "running_baselines" || stage === "optimizing") {
    UI.pollTimer = window.setInterval(() => {
      const activeTag = document.activeElement?.tagName?.toLowerCase() || "";
      if (activeTag === "input" || activeTag === "textarea" || activeTag === "select") return;
      void callServer("rlpm_get_state", { campaignDir: UI.state?.campaign_dir || undefined });
    }, 4500);
  }
}

function jumpToBlocker(blocker: BlockerItem): void {
  UI.activeScreen = blocker.screen;
  render();
  window.requestAnimationFrame(() => {
    const el = document.querySelector(blocker.targetSelector);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("mf-blocker-highlight");
      void (el as HTMLElement).offsetWidth;
      el.classList.add("mf-blocker-highlight");
    }
  });
}

// ============================================================================
// ACTIONS: STAGE 1 -> STAGE 2, GOAL SELECTION, STAGE 3 -> LAUNCH, THREAD CHAT
// ============================================================================
async function handleRunBaselines(): Promise<void> {
  const s = UI.state;
  if (!s?.has_campaign || UI.busy) return;
  const selectedItems = getAllItems().filter((i) => UI.projectConfigs[i.id]?.selected);
  if (selectedItems.length === 0) {
    UI.showBlockers = true;
    render();
    return;
  }
  UI.busy = true;
  render();
  try {
    const payload = {
      campaignDir: s.campaign_dir,
      preset_id: UI.activePreset || "custom",
      optimize_everything: selectedItems.length === getAllItems().length,
      selected_projects: selectedItems.map((i) => ({
        id: i.id,
        title: i.title || i.id,
        category: i.category || "codebase",
        benchmark_metric: i.benchmark_metric || "",
      })),
    };
    const res = await callServer("rlpm_save_benchmark_scope", payload);
    if (res) {
      UI.activeScreen = "roi";
      UI.showBlockers = false;
      const names = selectedItems.map((i) => `- ${i.title || i.id} (\`${i.id}\`)`).join("\n");
      const prompt = [
        `I selected ${selectedItems.length} optimization option(s) in the Teamwork RL MCP App (Stage 1 — no RL budget committed yet):`,
        names,
        ``,
        `Please proceed to Phase 0.5 now:`,
        `1. Run untouched 4x clean-room baseline benchmarks on the selected option(s) and stream progress via \`dd_campaign.py baseline-progress\`.`,
        `2. Publish measured baselines, per-project lossless ROI forecasts, and Modest vs. Ambitious goals via \`dd_campaign.py set-goals --project-forecasts\`.`,
        `3. Call \`open_rl_manager\` with \`screen: "roi"\` so I can inspect the ROI table and confirm my goal and budget.`,
      ].join("\n");
      await sendToThread(prompt, "Saved scope & asked thread to run 4× baselines");
    }
  } finally {
    UI.busy = false;
    render();
  }
}

async function handleSelectGoal(choice: "modest" | "ambitious" | "custom"): Promise<void> {
  const s = UI.state;
  if (!s?.has_campaign) return;
  let customNum: number | undefined;
  if (choice === "custom") {
    customNum = Number(UI.customTargetInput);
    if (!UI.customTargetInput.trim() || Number.isNaN(customNum)) {
      showToast("Enter a valid numeric custom target first", true);
      return;
    }
  }
  UI.selectedGoal = choice;
  if (choice === "modest" || choice === "ambitious") {
    applyGoalPresetBudgets(choice);
  }
  UI.showBlockers = false;
  render();
  await callServer("rlpm_select_goal", {
    campaignDir: s.campaign_dir,
    choice,
    custom_target: customNum,
  });
  showToast(`Locked ${choice} goal & updated recommended budgets`);
}

async function handleLaunchOptimization(): Promise<void> {
  const s = UI.state;
  if (!s?.has_campaign || UI.busy) return;
  const blockers = getLaunchBlockers();
  if (blockers.length > 0) {
    UI.showBlockers = true;
    render();
    showToast(`Resolve ${blockers.length} item(s) highlighted above the dock first`, true);
    return;
  }
  const selectedItems = getAllItems().filter((i) => UI.projectConfigs[i.id]?.selected);
  const asm = s.discovery?.assembly_addon;
  const maxHrs = UI.capMaxHours.trim() ? Number(UI.capMaxHours) : null;
  const maxUltra = UI.capMaxUltraPct.trim() ? Number(UI.capMaxUltraPct) : null;
  const totals = computeTotals();

  UI.busy = true;
  render();
  try {
    const payload = {
      campaignDir: s.campaign_dir,
      preset_id: UI.activePreset || "custom",
      optimize_everything: selectedItems.length === getAllItems().length,
      selected_goal: UI.selectedGoal || null,
      selected_projects: selectedItems.map((i) => ({
        id: i.id,
        title: i.title || i.id,
        category: i.category || "codebase",
        benchmark_metric: i.benchmark_metric || "",
        hours: UI.projectConfigs[i.id].hours,
        fleet_size: UI.projectConfigs[i.id].fleet_size,
        allow_quality_degradation: UI.projectConfigs[i.id].allow_quality_degradation,
      })),
      assembly_addon: asm
        ? {
            enabled: UI.assemblyEnabled,
            hours: Number(asm.extra_hours || 2.5),
            fleet_size: Number(asm.fleet_size || 2),
            backend: asm.backend || "",
          }
        : { enabled: false },
      caps: {
        max_hours: maxHrs && !Number.isNaN(maxHrs) ? maxHrs : null,
        max_ultra_pct: maxUltra && !Number.isNaN(maxUltra) ? maxUltra : null,
      },
    };
    const res = await callServer("rlpm_save_launch_plan", payload);
    if (res) {
      UI.activeScreen = "benchmarks";
      const listText = selectedItems
        .map(
          (i) =>
            `- ${i.title || i.id} (\`${i.id}\`): ${UI.projectConfigs[i.id].hours}h, ${UI.projectConfigs[i.id].fleet_size} Neon workers, ${UI.projectConfigs[i.id].allow_quality_degradation ? "quality trade-off allowed" : "strict lossless"}`
        )
        .join("\n");
      const prompt = [
        `I confirmed my budget & launch plan in the Teamwork RL MCP App (saved to \`user_selection.json\`):`,
        `- Selected Goal: **${UI.selectedGoal || "default"}**`,
        `- Total Budget: **${totals.totalHours}h** (~${totals.u5}% Ultra 5× / ~${totals.u20}% Ultra 20×)`,
        `- Assembly-Level Pass: **${UI.assemblyEnabled ? "OPTED IN" : "OFF"}**`,
        maxHrs || maxUltra
          ? `- Hard Caps: ${maxHrs ? `${maxHrs}h max` : "no hour cap"} / ${maxUltra ? `${maxUltra}% Ultra cap` : "no % cap"}`
          : `- Hard Caps: none`,
        ``,
        `Kept Targets:`,
        listText,
        ``,
        `Please launch the Gemini 4 Neon optimization swarm (Phases 1–3), enforce strict Keep-Gains-Fix-Regressions and lossless parity gates, document every confirmed win via \`dd_campaign.py document-win\`, and live-refresh \`open_rl_manager\` as clean-room evaluations land.`,
      ].join("\n");
      await sendToThread(prompt, "Confirmed budget & launched optimization in thread");
    }
  } finally {
    UI.busy = false;
    render();
  }
}

async function handleSendSteering(): Promise<void> {
  const text = UI.steeringDraft.trim();
  if (!text || !UI.state?.has_campaign || UI.busy) return;
  UI.busy = true;
  render();
  try {
    const res = await callServer("rlpm_post_steering", {
      campaignDir: UI.state.campaign_dir,
      author: "user",
      note: text,
    });
    if (res) {
      UI.steeringDraft = "";
      const prompt = [
        `[Steering Note from Teamwork RL MCP App — also logged to \`MEMORY.md\`]`,
        text,
        ``,
        `Please incorporate this steering directive in the active optimization campaign and update the MCP App (\`open_rl_manager\`) when ready.`,
      ].join("\n");
      await sendToThread(prompt, "Saved to MEMORY.md & sent to Antigravity thread");
    }
  } finally {
    UI.busy = false;
    render();
  }
}

// ============================================================================
// SCREEN RENDERERS (Pure Midnight Navy · Frosted Glassmorphism v2027.3)
// ============================================================================
function renderEmptyState(): string {
  return `
    <div class="mf-card" style="text-align:center;align-items:center;padding:36px 24px;gap:14px;">
      <div class="mf-brand-mark" style="width:48px;height:48px;">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 18l5-6 4 3 7-9"/>
          <path d="M16 6h4v4"/>
        </svg>
      </div>
      <h2 class="mf-section-title" style="font-size:18px;">No Active Optimization Campaign Yet</h2>
      <p class="mf-section-sub" style="max-width:540px;">
        Launch codebase discovery directly in your Antigravity thread, or load the anonymized
        <strong>Kestrel Analytics (Demo)</strong> campaign to preview all 5 screens, lossless ROI
        comparisons, live clean-room trajectory charts, and two-way thread steering.
      </p>
      <div class="mf-action-grid" style="justify-content:center;margin-top:4px;">
        <button class="mf-btn mf-btn-primary" id="btn-empty-start-thread" type="button">
          Start Discovery in Thread
        </button>
        <button class="mf-btn mf-btn-frosted" id="btn-empty-load-demo" type="button">
          Load Anonymized Demo
        </button>
      </div>
    </div>
  `;
}

function renderWorkflowStepper(): string {
  const s = UI.state;
  const stage = s?.workflow_stage || "select_scope";
  const hasRoi = Boolean(s?.has_baselines_and_roi);
  const isOpt = stage === "optimizing";

  const step1State = hasRoi || stage === "running_baselines" || isOpt ? "done" : "active";
  const step2State = isOpt ? "done" : hasRoi || stage === "running_baselines" ? "active" : "pending";
  const step3State = isOpt ? "done" : UI.activeScreen === "tuning" ? "active" : "pending";

  return `
    <div class="mf-stepper">
      <div class="mf-step-card" data-state="${step1State}">
        <span class="mf-step-num">${step1State === "done" ? "✓" : "1"}</span>
        <div>
          <div style="font-weight:700;color:var(--mf-ink-strong);">Pick Options to Benchmark</div>
          <div style="font-size:11.5px;color:var(--mf-ink-secondary);">No RL tokens committed yet</div>
        </div>
      </div>
      <div class="mf-step-card" data-state="${step2State}">
        <span class="mf-step-num">${step2State === "done" ? "✓" : "2"}</span>
        <div>
          <div style="font-weight:700;color:var(--mf-ink-strong);">Measured Baselines, ROI &amp; Goals</div>
          <div style="font-size:11.5px;color:var(--mf-ink-secondary);">4× clean-room baselines + lossless ROI</div>
        </div>
      </div>
      <div class="mf-step-card" data-state="${step3State}">
        <span class="mf-step-num">${step3State === "done" ? "✓" : "3"}</span>
        <div>
          <div style="font-weight:700;color:var(--mf-ink-strong);">Confirm Budget &amp; Launch Swarm</div>
          <div style="font-size:11.5px;color:var(--mf-ink-secondary);">Optional fine-tuning + hard caps</div>
        </div>
      </div>
    </div>
  `;
}

function categoryBadge(cat?: string): string {
  if (cat === "external-provider") return `<span class="mf-status-pill mf-pill-warning">External Provider</span>`;
  if (cat === "internal-resource") return `<span class="mf-status-pill mf-pill-royal">Internal Resource</span>`;
  return `<span class="mf-status-pill">Codebase</span>`;
}

function renderScreenProjects(): string {
  const s = UI.state!;
  const items = getAllItems();
  const options = s.discovery?.options || [];
  const filtered =
    UI.categoryFilter === "all"
      ? items
      : items.filter((i) => (i.category || "codebase") === UI.categoryFilter);

  const optionsHtml =
    options.length > 0
      ? `
      <div>
        <div class="mf-section-head" style="margin-bottom:12px;">
          <div>
            <h2 class="mf-section-title">Quick Scope Presets (Option A / B / C)</h2>
            <p class="mf-section-sub">Choose which targets get untouched 4× baseline benchmarks first. You will pick your goal and budget after seeing real numbers.</p>
          </div>
          <div class="mf-action-grid">
            <button class="mf-btn mf-btn-frosted" type="button" id="btn-select-all">Select All</button>
            <button class="mf-btn mf-btn-frosted" type="button" id="btn-clear-all">Clear</button>
          </div>
        </div>
        <div class="mf-card-grid-3">
          ${options
            .map((opt) => {
              const active = UI.activePreset === opt.id;
              const count = (opt.includes_items || []).length;
              return `
                <div class="mf-card mf-card-clickable ${active ? "mf-card-selected" : ""}" data-option-preset="${esc(opt.id)}">
                  <div class="mf-section-head" style="gap:6px;">
                    <span class="mf-status-pill ${active ? "mf-pill-royal" : ""}">${count} Target${count === 1 ? "" : "s"}</span>
                    ${opt.extends_option ? `<span class="mf-status-pill">Cumulative</span>` : `<span class="mf-status-pill mf-pill-success">Focused</span>`}
                  </div>
                  <div style="font-weight:700;font-size:13.5px;color:var(--mf-ink-strong);">${esc(opt.label || opt.id)}</div>
                  <p class="mf-section-sub" style="margin:0;">${esc(opt.scope_summary || "")}</p>
                  <div class="mf-card-footer">
                    <span class="mf-mono" style="color:var(--mf-ink-muted);">Est. ${fmtNum(opt.estimated_hours, 1)}h · ${opt.fleet_size || 3}w</span>
                    <span class="mf-status-pill ${active ? "mf-pill-navy" : ""}">${active ? "Selected" : "Choose"}</span>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `
      : "";

  const projectsHtml = filtered
    .map((item) => {
      const cfg = UI.projectConfigs[item.id] || {
        selected: true,
        hours: 1.5,
        fleet_size: 3,
        allow_quality_degradation: false,
      };
      return `
        <label class="mf-card mf-card-clickable ${cfg.selected ? "mf-card-selected" : ""}">
          <div class="mf-section-head" style="align-items:flex-start;">
            <div style="display:flex;align-items:flex-start;gap:10px;min-width:0;">
              <input class="mf-checkbox" type="checkbox" data-toggle-project="${esc(item.id)}" ${cfg.selected ? "checked" : ""} />
              <div>
                <div style="font-weight:700;font-size:13.5px;color:var(--mf-ink-strong);">${esc(item.title || item.id)}</div>
                <div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:6px;">
                  ${categoryBadge(item.category)}
                  ${item.benchmark_metric ? `<span class="mf-code-chip">${esc(item.benchmark_metric)} (${esc(item.direction || "maximize")})</span>` : ""}
                </div>
              </div>
            </div>
            <span class="mf-status-pill mf-pill-success">Lossless</span>
          </div>
          <p class="mf-section-sub" style="margin:0;">${esc(item.benchmark_summary || "")}</p>
          <div class="mf-card-footer">
            <span style="font-size:11.5px;color:var(--mf-ink-muted);">${esc(item.cost_or_resource_driver || "Measured via clean-room benchmark")}</span>
            <span class="mf-mono" style="color:var(--mf-ink-secondary);white-space:nowrap;">${esc(item.benchmark_unit || "")}</span>
          </div>
        </label>
      `;
    })
    .join("");

  return `
    ${renderWorkflowStepper()}
    <div class="mf-banner mf-banner-royal">
      <div class="mf-section-head mf-row-nowrap" style="align-items:center;">
        <div style="flex:1;min-width:0;">
          <strong>Lossless Only by Default:</strong> Every candidate must preserve 100% functional correctness,
          surrounding features, visual UI parity, and bit-exact/zero-loss output quality.
        </div>
        <span class="mf-status-pill mf-pill-navy">${esc(s.required_model || "Gemini 4 Neon")}</span>
      </div>
    </div>
    ${optionsHtml}
    <div>
      <div class="mf-section-head" style="margin-bottom:12px;">
        <div>
          <h2 class="mf-section-title">Discovered Benchmarkable Targets (${items.length})</h2>
          <p class="mf-section-sub">Check every target you want measured on untouched baseline code. Budget sliders stay hidden until baselines &amp; ROI are measured.</p>
        </div>
        <div class="mf-subnav-scroll" data-scroll-subnav="true" role="tablist" style="width:auto;max-width:100%;border-bottom:none;padding-bottom:0;">
          <div class="mf-pill-track" data-soft-refract="true" data-radius="9999" data-disp="6" data-bevel="8" data-blur="16">
            ${[
              ["all", "All"],
              ["codebase", "Codebase"],
              ["internal-resource", "Internal"],
              ["external-provider", "External"],
            ]
              .map(
                ([id, label]) =>
                  `<button class="mf-pill-item" type="button" data-cat-filter="${id}" data-active="${UI.categoryFilter === id}">${label}</button>`
              )
              .join("")}
          </div>
        </div>
      </div>
      <div class="mf-card-grid-2" id="scope-projects-grid">
        ${projectsHtml || `<div class="mf-card-subtle">No targets match this filter.</div>`}
      </div>
    </div>
  `;
}

function roiBadge(verdict?: string): string {
  const v = (verdict || "").toLowerCase();
  if (v.includes("high")) return `<span class="mf-status-pill mf-pill-success">${esc(verdict)}</span>`;
  if (v.includes("low") || v.includes("skip")) return `<span class="mf-status-pill mf-pill-warning">${esc(verdict)}</span>`;
  return `<span class="mf-status-pill mf-pill-royal">${esc(verdict || "Medium ROI")}</span>`;
}

function renderRunningBaselinesBanner(): string {
  const bp = UI.state?.baseline_progress;
  const completed = Number(bp?.completed || 0);
  const total = Math.max(1, Number(bp?.total || 1));
  const pct = Math.min(100, Math.round((completed / total) * 100));
  const statuses = bp?.project_statuses || {};
  const itemMap: Record<string, DiscoveryItem> = {};
  for (const it of getAllItems()) itemMap[it.id] = it;

  const cards = Object.entries(statuses)
    .map(([id, st]) => {
      const pillCls =
        st === "done" ? "mf-pill-success" : st === "running" ? "mf-pill-royal" : "";
      return `
        <div class="mf-card">
          <div class="mf-section-head">
            <strong style="font-size:13px;">${esc(itemMap[id]?.title || id)}</strong>
            <span class="mf-status-pill ${pillCls}">${esc(st)}</span>
          </div>
          <div class="mf-mono" style="color:var(--mf-ink-muted);">${esc(itemMap[id]?.benchmark_metric || id)}</div>
        </div>
      `;
    })
    .join("");

  return `
    ${renderWorkflowStepper()}
    <div class="mf-banner mf-banner-royal">
      <div class="mf-section-head">
        <div>
          <strong style="font-size:14px;">Running Untouched 4× Clean-Room Baselines…</strong>
          <div style="margin-top:2px;color:var(--mf-ink-secondary);">${esc(bp?.message || "Measuring untouched baseline performance and noise σ̂ before recommending budgets.")}</div>
        </div>
        <span class="mf-status-pill mf-pill-navy">${completed} / ${total} Complete (${pct}%)</span>
      </div>
      <div class="mf-progress-track">
        <div class="mf-progress-fill" style="width:${Math.max(8, pct)}%;"></div>
      </div>
    </div>
    <div class="mf-card-grid-2">
      ${cards || `<div class="mf-card-subtle">Waiting for baseline benchmark progress updates from the Antigravity thread…</div>`}
    </div>
  `;
}

function renderGoalCard(tierKey: "modest" | "ambitious", tier: GoalTier | undefined, unit: string): string {
  if (!tier) return "";
  const active = UI.selectedGoal === tierKey;
  const u5 = Number(tier.budget_estimate?.ultra_5x_weekly_pct?.nominal ?? 0);
  const u20 = Number(tier.budget_estimate?.ultra_20x_weekly_pct?.nominal ?? 0);
  const deltaSign = Number(tier.absolute_delta || 0) > 0 ? "+" : "";

  return `
    <div class="mf-card mf-card-clickable ${active ? "mf-card-selected" : ""}" data-select-goal="${tierKey}">
      <div class="mf-section-head">
        <span class="mf-status-pill ${tierKey === "ambitious" ? "mf-pill-royal" : "mf-pill-success"}">
          ${tierKey === "ambitious" ? "Ambitious Goal" : "Modest Goal · Safer Budget"}
        </span>
        <span class="mf-status-pill ${active ? "mf-pill-navy" : ""}">${active ? "Selected Goal" : "Choose Goal"}</span>
      </div>
      <div>
        <div class="mf-kpi-value">${fmtNum(tier.target_value, 1)} <span style="font-size:14px;font-weight:600;color:var(--mf-ink-muted);">${esc(unit)}</span></div>
        <div style="font-size:12.5px;font-weight:700;color:var(--mf-success);margin-top:4px;">
          ${deltaSign}${fmtNum(tier.absolute_delta, 1)} ${esc(unit)} (${fmtNum(tier.pct_improvement, 1)}% lossless gain)
        </div>
      </div>
      <p class="mf-section-sub" style="margin:0;">${esc(tier.rationale || "")}</p>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
        <div>
          <div class="mf-section-head" style="font-size:11.5px;margin-bottom:4px;">
            <span style="color:var(--mf-ink-secondary);">Ultra 5× Weekly Quota (rough est.)</span>
            <strong class="mf-mono">~${fmtNum(u5, 1)}%</strong>
          </div>
          <div class="mf-progress-track">
            <div class="mf-progress-fill ${u5 > 75 ? "mf-progress-fill-warning" : ""}" style="width:${Math.min(100, Math.max(4, u5))}%;"></div>
          </div>
        </div>
        <div>
          <div class="mf-section-head" style="font-size:11.5px;margin-bottom:4px;">
            <span style="color:var(--mf-ink-secondary);">Ultra 20× Weekly Quota (rough est.)</span>
            <strong class="mf-mono">~${fmtNum(u20, 1)}%</strong>
          </div>
          <div class="mf-progress-track">
            <div class="mf-progress-fill mf-progress-fill-success" style="width:${Math.min(100, Math.max(4, u20))}%;"></div>
          </div>
        </div>
      </div>
      <div class="mf-card-footer">
        <span class="mf-mono" style="color:var(--mf-ink-muted);">~${fmtNum(tier.estimated_hours, 2)}h · ${tier.fleet_size || 3} Neon workers</span>
        <span style="font-size:11.5px;font-weight:600;color:var(--mf-royal-600);">Auto-fills recommended budgets</span>
      </div>
    </div>
  `;
}

function renderAssemblyCard(contextId: string): string {
  const asm = UI.state?.discovery?.assembly_addon;
  if (!asm) return "";
  const missing = Array.isArray(asm.prerequisites_missing) ? asm.prerequisites_missing : [];
  const fns = Array.isArray(asm.eligible_functions) ? asm.eligible_functions : [];
  const est = estimateNeonBudget(Number(asm.extra_hours || 2.5), Number(asm.fleet_size || 2));

  return `
    <div class="mf-card ${UI.assemblyEnabled ? "mf-card-selected" : ""}" id="asm-optin-card">
      <div class="mf-section-head">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <h3 class="mf-section-title">Optional Assembly-Level Optimization Pass</h3>
            <span class="mf-status-pill ${UI.assemblyEnabled ? "mf-pill-royal" : ""}">${UI.assemblyEnabled ? "Opted In" : "OFF by Default"}</span>
            <span class="mf-status-pill mf-pill-warning">+${fmtNum(est.hours, 1)}h · +${est.u5}% U5× / +${est.u20}% U20×</span>
          </div>
          <p class="mf-section-sub">${esc(asm.backend || "Formal Kernel-Checked Assembly Equivalence Pass")}</p>
        </div>
        <label class="mf-btn ${UI.assemblyEnabled ? "mf-btn-primary" : "mf-btn-frosted"}" style="cursor:pointer;">
          <input class="mf-checkbox" type="checkbox" id="${esc(contextId)}" data-toggle-assembly="true" ${UI.assemblyEnabled ? "checked" : ""} />
          <span>${UI.assemblyEnabled ? "Assembly Pass Enabled" : "Enable Assembly Pass"}</span>
        </label>
      </div>

      <div class="mf-card-grid-3">
        <div class="mf-card-subtle">
          <strong style="font-size:12.5px;color:var(--mf-ink-strong);">1. What does it actually do?</strong>
          <p class="mf-section-sub" style="margin-top:6px;">
            Rewrites tiny, CPU-bound inner math or parsing loops in hand-tuned assembly beyond what standard compiler <code>-O3</code> emits.
          </p>
        </div>
        <div class="mf-card-subtle">
          <strong style="font-size:12.5px;color:var(--mf-ink-strong);">2. Why can't it silently break my app?</strong>
          <p class="mf-section-sub" style="margin-top:6px;">
            Every loop requires a machine-checked mathematical proof of bit-exact equivalence (Lean 4 / Alive2), preserves codesigning, and still runs your full test suite.
          </p>
        </div>
        <div class="mf-card-subtle">
          <strong style="font-size:12.5px;color:var(--mf-ink-strong);">3. Should I turn it ON or leave it OFF?</strong>
          <p class="mf-section-sub" style="margin-top:6px;">
            <strong>Leave OFF for most runs.</strong> Turn ON only if your profiler shows heavy pure-CPU compute loops and you want extra tokens spent squeezing out final single-core speed.
          </p>
        </div>
      </div>

      ${
        missing.length > 0
          ? `<div class="mf-banner mf-banner-warning">
              <strong>Missing Prerequisites (${missing.length}):</strong>
              <ul class="mf-blocker-list">${missing.map((m) => `<li>• ${esc(m)}</li>`).join("")}</ul>
            </div>`
          : ""
      }

      ${
        fns.length > 0
          ? `<details class="mf-accordion">
              <summary>
                <span>Inspect ${fns.length} Eligible Candidate Hot Loop${fns.length === 1 ? "" : "s"}</span>
                <span class="mf-status-pill">Pure Leaf Loops</span>
              </summary>
              <div class="mf-accordion-body">
                ${fns
                  .map(
                    (fn) => `
                    <div class="mf-section-head">
                      <span class="mf-code-chip">${esc(fn.symbol || "")}</span>
                      <span class="mf-mono" style="color:var(--mf-ink-muted);">${esc(fn.file || "")} · ${fn.instructions || "?"} inst · ${esc(fn.note || "")}</span>
                    </div>
                  `
                  )
                  .join("")}
              </div>
            </details>`
          : ""
      }
    </div>
  `;
}

function renderScreenRoi(): string {
  const s = UI.state!;
  if (s.workflow_stage === "running_baselines" && !s.has_baselines_and_roi) {
    return renderRunningBaselinesBanner();
  }
  if (!s.has_baselines_and_roi || !s.goals) {
    return `
      ${renderWorkflowStepper()}
      <div class="mf-card" style="align-items:center;text-align:center;padding:32px 20px;">
        <h2 class="mf-section-title">Waiting for Stage 1 Scope Selection</h2>
        <p class="mf-section-sub" style="max-width:480px;">
          Pick which targets you want benchmarked on <strong>1. Pick Options</strong> first. Once 4× untouched baselines finish,
          your measured ROI comparison table and Modest vs. Ambitious goal cards will appear here.
        </p>
        <button class="mf-btn mf-btn-primary" type="button" data-nav="projects">Go to 1. Pick Options →</button>
      </div>
    `;
  }

  const goals = s.goals;
  const unit = goals.unit || "";
  const forecasts = goals.project_forecasts || [];
  const totals = computeTotals();
  const itemMap: Record<string, DiscoveryItem> = {};
  for (const it of getAllItems()) itemMap[it.id] = it;

  const rowsHtml = forecasts
    .map((f) => {
      const cfg = UI.projectConfigs[f.id] || {
        selected: f.recommended !== false,
        hours: f.modest_hours || 1.25,
        fleet_size: f.fleet_size || 2,
        allow_quality_degradation: false,
      };
      const est = estimateNeonBudget(cfg.hours, cfg.fleet_size);
      return `
        <tr class="${cfg.selected ? "" : "mf-row-dim"}">
          <td style="width:36px;">
            <input class="mf-checkbox" type="checkbox" data-toggle-project="${esc(f.id)}" ${cfg.selected ? "checked" : ""} />
          </td>
          <td>
            <div style="font-weight:700;color:var(--mf-ink-strong);">${esc(f.title || itemMap[f.id]?.title || f.id)}</div>
            <div style="font-size:11.5px;color:var(--mf-ink-secondary);margin-top:3px;">${esc(f.expected_gain_summary || "")}</div>
          </td>
          <td class="mf-mono">${esc(f.baseline_display || "—")}</td>
          <td>
            <div class="mf-mono" style="font-weight:700;color:var(--mf-success);">${esc(f.modest_display || "—")}</div>
            <div class="mf-mono" style="font-size:11px;color:var(--mf-royal-600);margin-top:2px;">Ambitious: ${esc(f.ambitious_display || "—")}</div>
          </td>
          <td>${roiBadge(f.roi_verdict)}</td>
          <td class="mf-mono" style="white-space:nowrap;">${fmtNum(cfg.hours, 2)}h · ${cfg.fleet_size}w<br/><span style="color:var(--mf-ink-muted);">~${est.u5}% U5×</span></td>
        </tr>
      `;
    })
    .join("");

  const mobileCardsHtml = forecasts
    .map((f) => {
      const cfg = UI.projectConfigs[f.id] || {
        selected: f.recommended !== false,
        hours: f.modest_hours || 1.25,
        fleet_size: f.fleet_size || 2,
        allow_quality_degradation: false,
      };
      const est = estimateNeonBudget(cfg.hours, cfg.fleet_size);
      return `
        <label class="mf-card mf-card-clickable ${cfg.selected ? "mf-card-selected" : "mf-row-dim"}">
          <div class="mf-section-head" style="align-items:flex-start;">
            <div style="display:flex;align-items:flex-start;gap:10px;min-width:0;flex:1;">
              <input class="mf-checkbox" type="checkbox" style="margin-top:2px;" data-toggle-project="${esc(f.id)}" ${cfg.selected ? "checked" : ""} />
              <div style="min-width:0;">
                <div style="font-weight:700;font-size:13.5px;color:var(--mf-ink-strong);">${esc(f.title || itemMap[f.id]?.title || f.id)}</div>
                <div style="font-size:12px;color:var(--mf-ink-secondary);margin-top:3px;">${esc(f.expected_gain_summary || "")}</div>
              </div>
            </div>
            ${roiBadge(f.roi_verdict)}
          </div>
          <div class="mf-card-subtle" style="padding:10px 12px;display:flex;flex-direction:column;gap:4px;">
            <div class="mf-mono" style="font-size:11.5px;color:var(--mf-ink-muted);">Baseline: ${esc(f.baseline_display || "—")}</div>
            <div class="mf-mono" style="font-size:12px;font-weight:700;color:var(--mf-success);">Modest: ${esc(f.modest_display || "—")}</div>
            <div class="mf-mono" style="font-size:11.5px;color:var(--mf-royal-600);">Ambitious: ${esc(f.ambitious_display || "—")}</div>
          </div>
          <div class="mf-card-footer">
            <span class="mf-mono" style="color:var(--mf-ink-muted);">${fmtNum(cfg.hours, 2)}h · ${cfg.fleet_size}w</span>
            <span class="mf-status-pill mf-pill-royal">~${est.u5}% U5×</span>
          </div>
        </label>
      `;
    })
    .join("");

  return `
    ${renderWorkflowStepper()}
    <div>
      <div class="mf-section-head" style="margin-bottom:12px;">
        <div>
          <h2 class="mf-section-title">Measured Baselines &amp; Expected Lossless ROI</h2>
          <p class="mf-section-sub">Compare measured 4× baseline numbers side-by-side and uncheck any low-ROI target before committing RL tokens.</p>
        </div>
        <div class="mf-action-grid">
          <button class="mf-btn mf-btn-frosted" type="button" id="btn-keep-recommended">Keep Recommended Only</button>
        </div>
      </div>
      <div class="mf-table-wrap mf-table-desktop" id="roi-comparison-table">
        <table class="mf-table">
          <thead>
            <tr>
              <th>Keep</th>
              <th>Target &amp; Lossless Mechanism</th>
              <th>Measured Baseline</th>
              <th>Expected Lossless Gain</th>
              <th>ROI Verdict</th>
              <th>Budget Est.</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3">Cumulative Kept Scope (${totals.selectedCount} target${totals.selectedCount === 1 ? "" : "s"}${UI.assemblyEnabled ? " + Assembly Pass" : ""})</td>
              <td colspan="2">Strict Lossless Parity Enforced</td>
              <td class="mf-mono" style="white-space:nowrap;">${totals.totalHours}h · ~${totals.u5}% U5× / ~${totals.u20}% U20×</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="mf-roi-mobile-cards">
        ${mobileCardsHtml}
        <div class="mf-banner mf-banner-royal">
          <strong>Cumulative Kept Scope (${totals.selectedCount} target${totals.selectedCount === 1 ? "" : "s"}${UI.assemblyEnabled ? " + Assembly Pass" : ""})</strong>
          <div class="mf-mono">${totals.totalHours}h · ~${totals.u5}% U5× / ~${totals.u20}% U20× · Strict Lossless Parity</div>
        </div>
      </div>
    </div>

    <div>
      <div class="mf-section-head" style="margin-bottom:12px;">
        <div>
          <h2 class="mf-section-title">Choose Your Optimization Goal (${esc(goals.metric_name || s.contract?.metric_name || "primary metric")})</h2>
          <p class="mf-section-sub">Baseline median: <strong>${fmtNum(goals.baseline_value, 1)} ${esc(unit)}</strong>. Quota percentages are rough planning estimates and vary with prompt cache hit rate.</p>
        </div>
      </div>
      <div class="mf-card-grid-2" id="goal-cards-grid">
        ${renderGoalCard("modest", goals.modest, unit)}
        ${renderGoalCard("ambitious", goals.ambitious, unit)}
      </div>
      <div class="mf-card-subtle" style="margin-top:12px;">
        <div class="mf-section-head">
          <div>
            <strong style="font-size:12.5px;">Or Specify a Custom Target (${esc(unit || "native units")})</strong>
            <div style="font-size:11.5px;color:var(--mf-ink-muted);">Optionally override Modest/Ambitious with your own numeric benchmark target.</div>
          </div>
          <div class="mf-toolbar-group mf-custom-goal-row">
            <input class="mf-input mf-input-compact" id="input-custom-target" type="number" step="any" style="width:150px;" placeholder="e.g. ${fmtNum(goals.ambitious?.target_value, 0)}" value="${esc(UI.customTargetInput)}" />
            <button class="mf-btn mf-btn-frosted" type="button" id="btn-apply-custom-goal">Set Custom Goal</button>
          </div>
        </div>
      </div>
    </div>

    ${renderAssemblyCard("asm-optin-roi")}
  `;
}

function renderScreenTuning(): string {
  const s = UI.state!;
  const items = getAllItems();
  const totals = computeTotals();

  const cardsHtml = items
    .map((item) => {
      const cfg = UI.projectConfigs[item.id] || {
        selected: true,
        hours: 1.5,
        fleet_size: 3,
        allow_quality_degradation: false,
      };
      const est = estimateNeonBudget(cfg.hours, cfg.fleet_size);
      return `
        <div class="mf-card ${cfg.selected ? "mf-card-selected" : "mf-row-dim"}">
          <div class="mf-section-head mf-row-nowrap" style="align-items:flex-start;">
            <label style="display:flex;align-items:flex-start;gap:8px;cursor:pointer;font-weight:700;font-size:13.5px;flex:1;min-width:0;">
              <input class="mf-checkbox" type="checkbox" style="margin-top:2px;" data-toggle-project="${esc(item.id)}" ${cfg.selected ? "checked" : ""} />
              <span>${esc(item.title || item.id)}</span>
            </label>
            <span class="mf-status-pill mf-pill-royal">~${est.u5}% U5× / ~${est.u20}% U20×</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <div>
              <div class="mf-section-head" style="font-size:12px;margin-bottom:4px;">
                <span style="color:var(--mf-ink-secondary);">Time Budget (0.25h steps)</span>
                <strong class="mf-mono">${fmtNum(cfg.hours, 2)}h</strong>
              </div>
              <input class="mf-range" type="range" min="0.25" max="12" step="0.25" value="${cfg.hours}" data-slider-hours="${esc(item.id)}" ${cfg.selected ? "" : "disabled"} />
            </div>
            <div>
              <div class="mf-section-head" style="font-size:12px;margin-bottom:4px;">
                <span style="color:var(--mf-ink-secondary);">Parallel Gemini 4 Neon Workers</span>
                <strong class="mf-mono">${cfg.fleet_size} worker${cfg.fleet_size === 1 ? "" : "s"}</strong>
              </div>
              <input class="mf-range" type="range" min="1" max="8" step="1" value="${cfg.fleet_size}" data-slider-fleet="${esc(item.id)}" ${cfg.selected ? "" : "disabled"} />
            </div>
          </div>

          <div class="mf-card-footer">
            ${
              item.may_affect_output_quality
                ? `<label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
                    <input class="mf-checkbox" type="checkbox" data-toggle-quality="${esc(item.id)}" ${cfg.allow_quality_degradation ? "checked" : ""} />
                    <span>${cfg.allow_quality_degradation ? "Quality trade-off allowed" : "Lossless Only (recommended)"}</span>
                  </label>`
                : `<span class="mf-status-pill mf-pill-success">Strictly Lossless</span>`
            }
            ${categoryBadge(item.category)}
          </div>
        </div>
      `;
    })
    .join("");

  return `
    ${renderWorkflowStepper()}
    <div class="mf-section-head">
      <div>
        <h2 class="mf-section-title">Optional Budget &amp; Worker Fine-Tuning</h2>
        <p class="mf-section-sub">Recommended budgets are already pre-filled from your selected goal (${esc(UI.selectedGoal || "default")}). Override hours, workers, or hard caps below if needed.</p>
      </div>
      <div class="mf-action-grid">
        ${s.goals?.modest ? `<button class="mf-btn mf-btn-frosted" type="button" id="btn-preset-modest">Apply Modest</button>` : ""}
        ${s.goals?.ambitious ? `<button class="mf-btn mf-btn-frosted" type="button" id="btn-preset-ambitious">Apply Ambitious</button>` : ""}
        <button class="mf-btn mf-btn-frosted" type="button" id="btn-reset-lossless">Reset All Lossless</button>
      </div>
    </div>

    <div class="mf-card-grid-2">
      <div class="mf-card">
        <label for="cap-max-hours" style="font-weight:700;font-size:13px;">Optional Hard Cap: Max Wall-Clock Hours</label>
        <input class="mf-input" id="cap-max-hours" type="number" step="0.25" min="0.25" placeholder="e.g. 5.0 (leave blank for none)" value="${esc(UI.capMaxHours)}" />
        <span style="font-size:11.5px;color:var(--mf-ink-muted);">Swarm automatically wraps up cleanly into Victory Audit if reached.</span>
      </div>
      <div class="mf-card">
        <label for="cap-max-ultra" style="font-weight:700;font-size:13px;">Optional Hard Cap: Max Weekly Ultra Quota (%)</label>
        <input class="mf-input" id="cap-max-ultra" type="number" step="1" min="5" max="100" placeholder="e.g. 40 (leave blank for none)" value="${esc(UI.capMaxUltraPct)}" />
        <span style="font-size:11.5px;color:var(--mf-ink-muted);">Current selection estimate: ~${totals.u5}% U5× / ~${totals.u20}% U20×.</span>
      </div>
    </div>

    <div class="mf-card-grid-2">
      ${cardsHtml}
    </div>

    ${renderAssemblyCard("asm-optin-tuning")}
  `;
}

function renderTrajectorySvg(state: DashboardState): string {
  const rawPts = (state.trajectory || []).map((p) => ({
    ...p,
    val: typeof p.raw_score === "number" ? p.raw_score : Number(p.score),
    isDisq: p.valid === false || p.disqualified === true,
    isRepaired: p.status === "REPAIRED_WIN" || (Number(p.repair_attempt || 0) > 0 && p.valid !== false),
  }));
  const pts = rawPts.filter((p) => !Number.isNaN(p.val));
  if (pts.length === 0) {
    return `<div style="font-size:12.5px;color:var(--mf-ink-muted);">Clean-room trajectory points will appear here once Phase 1 evaluations begin.</div>`;
  }

  const W = 740;
  const H = 208;
  const padL = 62;
  const padR = 20;
  const padT = 24;
  const padB = 30;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const dir = (state.contract?.direction || state.goals?.direction || "maximize").toLowerCase();
  const activeGoalKey = state.goals?.selected_goal || "ambitious";
  const goalTier =
    activeGoalKey === "modest"
      ? state.goals?.modest
      : activeGoalKey === "custom"
        ? state.goals?.custom
        : state.goals?.ambitious;
  const goalVal = typeof goalTier?.target_value === "number" ? goalTier.target_value : null;
  const baseVal =
    typeof state.baseline_raw_median === "number"
      ? state.baseline_raw_median
      : typeof state.baseline_median === "number"
        ? state.baseline_median
        : null;

  const allVals = pts.map((p) => p.val);
  if (goalVal !== null) allVals.push(goalVal);
  if (baseVal !== null) allVals.push(baseVal);
  const minV = Math.min(...allVals);
  const maxV = Math.max(...allVals);
  const span = Math.max(1e-6, maxV - minV);
  const yMin = minV - span * 0.14;
  const yMax = maxV + span * 0.14;

  const mapX = (idx: number) =>
    pts.length === 1 ? padL + innerW / 2 : padL + (idx / (pts.length - 1)) * innerW;
  const mapY = (v: number) => {
    const ratio = (v - yMin) / Math.max(1e-6, yMax - yMin);
    return padT + innerH - ratio * innerH;
  };

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const y = padT + innerH * (1 - t);
      const val = yMin + (yMax - yMin) * t;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2eaf3" stroke-width="1"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#586c85" font-size="10.5" font-family="ui-monospace, monospace">${fmtNum(val, 0)}</text>
      `;
    })
    .join("");

  const baseLine =
    baseVal !== null
      ? `<line x1="${padL}" y1="${mapY(baseVal).toFixed(1)}" x2="${W - padR}" y2="${mapY(baseVal).toFixed(1)}" stroke="#586c85" stroke-width="1.25" stroke-dasharray="4 4"/>
         <text x="${W - padR - 4}" y="${(mapY(baseVal) - 6).toFixed(1)}" text-anchor="end" fill="#586c85" font-size="10.5" font-weight="600">Baseline ${fmtNum(baseVal, 0)} ${esc(state.goals?.unit || "")}</text>`
      : "";

  const goalLine =
    goalVal !== null
      ? `<line x1="${padL}" y1="${mapY(goalVal).toFixed(1)}" x2="${W - padR}" y2="${mapY(goalVal).toFixed(1)}" stroke="#047857" stroke-width="1.5" stroke-dasharray="6 4"/>
         <text x="${padL + 6}" y="${(mapY(goalVal) - 6).toFixed(1)}" text-anchor="start" fill="#047857" font-size="10.5" font-weight="700">Goal ${fmtNum(goalVal, 0)} ${esc(state.goals?.unit || "")}</text>`
      : "";

  const verifiedCoords = pts
    .map((p, i) => ({ p, x: mapX(i), y: mapY(p.val) }))
    .filter(({ p }) => !p.isDisq);

  const polyline =
    verifiedCoords.length > 1
      ? `<polyline fill="none" stroke="#1f5698" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${verifiedCoords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ")}"/>`
      : "";

  const areaPath =
    verifiedCoords.length > 1
      ? `<path d="M ${verifiedCoords[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} ${verifiedCoords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ")} L ${verifiedCoords[verifiedCoords.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z" fill="#1f5698" fill-opacity="0.08"/>`
      : "";

  const dots = pts
    .map((p, i) => {
      const cx = mapX(i).toFixed(1);
      const cy = mapY(p.val).toFixed(1);
      const fill = p.isDisq ? "#ffffff" : p.isRepaired ? "#047857" : "#1f5698";
      const stroke = p.isDisq ? "#b91c1c" : p.isRepaired ? "#047857" : "#153d72";
      const label = `${p.snapshot_hash || `eval ${i + 1}`}: ${fmtNum(p.val, 1)} (${p.status || (p.isDisq ? "DISQUALIFIED" : "VERIFIED")})`;
      return `
        <g>
          <circle cx="${cx}" cy="${cy}" r="${p.isDisq ? 4.5 : 5}" fill="${fill}" stroke="${stroke}" stroke-width="2">
            <title>${esc(label)}</title>
          </circle>
          <text x="${cx}" y="${(H - 10).toFixed(1)}" text-anchor="middle" fill="#586c85" font-size="10" font-family="ui-monospace, monospace">#${i + 1}</text>
        </g>
      `;
    })
    .join("");

  return `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="img" aria-label="Clean-room benchmark trajectory (${dir})">
      ${gridLines}
      ${areaPath}
      ${baseLine}
      ${goalLine}
      ${polyline}
      ${dots}
    </svg>
  `;
}

function renderScreenBenchmarks(): string {
  const s = UI.state!;
  const unit = s.goals?.unit || s.alloc?.goal_status?.unit || "";
  const dir = (s.contract?.direction || s.goals?.direction || "maximize").toLowerCase();
  const base = s.baseline_raw_median ?? s.baseline_median ?? null;
  const bestObj = typeof s.best_lcb === "object" && s.best_lcb ? s.best_lcb : null;
  const bestVal =
    bestObj?.median_raw_score ??
    s.alloc?.goal_status?.current_best_raw ??
    (typeof s.best_lcb === "number" ? s.best_lcb : null);
  const lcbVal = bestObj?.lcb_score ?? null;
  const activeGoalKey = s.goals?.selected_goal || s.alloc?.goal_status?.selected_goal || "ambitious";
  const goalTier =
    activeGoalKey === "modest"
      ? s.goals?.modest
      : activeGoalKey === "custom"
        ? s.goals?.custom
        : s.goals?.ambitious;
  const goalTarget = goalTier?.target_value ?? s.alloc?.goal_status?.target_value;

  let pctGain = 0;
  let goalPct = 0;
  if (typeof base === "number" && typeof bestVal === "number" && base !== 0) {
    pctGain = dir === "minimize" ? ((base - bestVal) / base) * 100 : ((bestVal - base) / base) * 100;
  }
  if (typeof s.alloc?.goal_status?.progress_pct === "number") {
    goalPct = Math.max(0, Math.round(s.alloc.goal_status.progress_pct));
  } else if (typeof base === "number" && typeof bestVal === "number" && typeof goalTarget === "number" && goalTarget !== base) {
    goalPct = Math.max(0, Math.round(((bestVal - base) / (goalTarget - base)) * 100));
  }

  const sigmaPct =
    typeof s.noise?.sigma_hat === "number" ? Number((s.noise.sigma_hat * 100).toFixed(2)) : null;
  const cap = s.alloc?.cap_status || {};
  const disq = s.disqualified_counts || { total: 0, regressions: 0, quality: 0 };
  const yardsticks = s.yardsticks || [];
  const recs = s.alloc?.recommendations || [];
  const repairs = s.repairs_history || [];

  return `
    ${
      goalTarget != null
        ? `<div class="mf-banner ${goalPct >= 100 ? "mf-banner-success" : "mf-banner-royal"}">
            <div class="mf-section-head">
              <div>
                <strong>${goalPct >= 100 ? "Active Goal Crossed!" : "Active Optimization Goal"} (${esc(activeGoalKey)})</strong>
                <div style="margin-top:2px;">
                  Baseline <strong>${fmtNum(base, 1)}</strong> → Verified Best <strong>${fmtNum(bestVal, 1)}</strong> → Target <strong>${fmtNum(goalTarget, 1)} ${esc(unit)}</strong>
                </div>
              </div>
              <span class="mf-status-pill ${goalPct >= 100 ? "mf-pill-success" : "mf-pill-navy"}">${goalPct}% of Goal</span>
            </div>
            <div class="mf-progress-track">
              <div class="mf-progress-fill ${goalPct >= 100 ? "mf-progress-fill-success" : ""}" style="width:${Math.min(100, Math.max(4, goalPct))}%;"></div>
            </div>
          </div>`
        : ""
    }

    <div class="mf-kpi-grid">
      <div class="mf-card">
        <div class="mf-kpi-label">Baseline Median</div>
        <div class="mf-kpi-value">${fmtNum(base, 1)} <span style="font-size:13px;font-weight:600;color:var(--mf-ink-muted);">${esc(unit)}</span></div>
        <div class="mf-kpi-sub">df=${s.noise?.df ?? 4} · noise σ̂=${sigmaPct != null ? `${sigmaPct}%` : "—"}</div>
      </div>
      <div class="mf-card">
        <div class="mf-kpi-label">Verified Best</div>
        <div class="mf-kpi-value" style="color:var(--mf-success);">${fmtNum(bestVal, 1)} <span style="font-size:13px;font-weight:600;color:var(--mf-ink-muted);">${esc(unit)}</span></div>
        <div class="mf-kpi-sub">${pctGain >= 0 ? "+" : ""}${fmtNum(pctGain, 1)}% lossless${lcbVal != null ? ` · LCB ${fmtNum(lcbVal, 0)}` : ""}</div>
      </div>
      <div class="mf-card">
        <div class="mf-kpi-label">Swarm Phase &amp; Quota</div>
        <div class="mf-kpi-value" style="font-size:20px;">${esc(s.alloc?.phase || "ACTIVE")}</div>
        <div class="mf-kpi-sub">~${fmtNum(cap.estimated_ultra_5x_pct, 1)}% U5× · ~${fmtNum(cap.estimated_ultra_20x_pct, 1)}% U20×</div>
      </div>
      <div class="mf-card">
        <div class="mf-kpi-label">Ledger &amp; Safety Gates</div>
        <div class="mf-kpi-value" style="font-size:20px;">${s.ledger_chain_valid ? "Valid" : "Check"} <span style="font-size:13px;font-weight:600;color:var(--mf-ink-muted);">(${s.ledger_count || 0})</span></div>
        <div class="mf-kpi-sub">${disq.regressions || 0} reg caught · ${disq.quality || 0} quality blocks</div>
      </div>
    </div>

    <div class="mf-card">
      <div class="mf-section-head">
        <div>
          <h2 class="mf-section-title">Clean-Room Benchmark Trajectory</h2>
          <p class="mf-section-sub">Royal blue = verified lossless evals · Emerald = repaired-regression wins · Hollow red = disqualified regression probes.</p>
        </div>
        <div class="mf-toolbar-group">
          <span class="mf-status-pill mf-pill-royal">Verified</span>
          <span class="mf-status-pill mf-pill-success">Repaired Win</span>
          <span class="mf-status-pill mf-pill-danger">Disqualified</span>
        </div>
      </div>
      <div class="mf-chart-box">
        ${renderTrajectorySvg(s)}
      </div>
    </div>

    <div class="mf-card-grid-2">
      <div class="mf-card">
        <div class="mf-section-head">
          <h3 class="mf-section-title">Co-Discovered Yardsticks (Eq. 1 Kendall's τ)</h3>
          <span class="mf-status-pill">${yardsticks.length} Active</span>
        </div>
        ${
          yardsticks.length > 0
            ? `<div class="mf-table-wrap">
                <table class="mf-table">
                  <thead>
                    <tr><th>Yardstick</th><th>Speedup</th><th>w_t</th><th>Kendall τ</th></tr>
                  </thead>
                  <tbody>
                    ${yardsticks
                      .map((y) => {
                        const spd = y.speedup_ratio_r
                          ? `${fmtNum(y.speedup_ratio_r, 0)}×`
                          : y.true_eval_sec && y.yardstick_sec
                            ? `${(y.true_eval_sec / Math.max(0.05, y.yardstick_sec)).toFixed(0)}×`
                            : "—";
                        const tauVal = y.fidelity?.tau;
                        const verdict = y.fidelity?.verdict || "";
                        const pillCls = verdict === "VALIDATED" ? "mf-pill-success" : "mf-pill-royal";
                        return `
                          <tr>
                            <td>
                              <div class="mf-mono" style="font-weight:700;">${esc(y.yardstick_id)}</div>
                              <div style="font-size:11px;color:var(--mf-ink-muted);">${esc(y.worker_id || "")} · ${esc(y.kind || "")}</div>
                            </td>
                            <td class="mf-mono">${spd}</td>
                            <td class="mf-mono">${fmtNum(y.w_t, 2)}</td>
                            <td><span class="mf-status-pill ${pillCls}">${tauVal != null ? `${fmtNum(tauVal, 2)} ${verdict === "VALIDATED" ? "✓" : ""}` : "—"}</span></td>
                          </tr>
                        `;
                      })
                      .join("")}
                  </tbody>
                </table>
              </div>`
            : `<div class="mf-card-subtle" style="font-size:12.5px;color:var(--mf-ink-muted);">No yardsticks registered yet.</div>`
        }
      </div>

      <div class="mf-card">
        <div class="mf-section-head">
          <h3 class="mf-section-title">Keep-Gains-Fix-Regressions &amp; Directives</h3>
          <span class="mf-status-pill mf-pill-royal">Level ${s.alloc?.strategy?.effective_level || 1}</span>
        </div>
        ${
          repairs.length > 0
            ? repairs
                .map((r) => {
                  const fails = [
                    ...(r.func_failures || []),
                    ...(r.ui_failures || []),
                    ...(r.quality_failures || []),
                  ];
                  return `
                    <div class="mf-card-subtle">
                      <div class="mf-section-head">
                        <span class="mf-code-chip">${esc(r.snapshot_hash)}</span>
                        <span class="mf-status-pill mf-pill-warning">${esc((r.status || "REPAIR").replaceAll("_", " "))}</span>
                      </div>
                      <div style="font-size:12px;color:var(--mf-ink-secondary);margin-top:6px;">
                        Fast candidate (<strong>${fmtNum(r.perf_candidate_score ?? r.raw_score, 1)} ${esc(unit)}</strong>) queued for targeted regression repair${fails.length ? `: ${esc(fails[0])}` : "."}
                      </div>
                    </div>
                  `;
                })
                .join("")
            : `<div class="mf-card-subtle" style="font-size:12.5px;color:var(--mf-ink-muted);">No regression repairs needed yet — all verified snapshots passed parity cleanly.</div>`
        }
        ${
          recs.length > 0
            ? `<div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
                <div class="mf-kpi-label">Bandit Next Directives</div>
                ${recs
                  .slice(0, 3)
                  .map(
                    (rc) => `
                      <div class="mf-card-subtle" style="padding:10px 12px;">
                        <div class="mf-section-head" style="margin-bottom:4px;">
                          <span class="mf-code-chip">${esc(rc.action || "directive")}</span>
                          ${rc.priority ? `<span class="mf-status-pill mf-pill-royal">${esc(rc.priority)}</span>` : ""}
                        </div>
                        <div style="font-size:12px;color:var(--mf-ink-secondary);line-height:1.4;">${esc(rc.reason || "")}</div>
                      </div>
                    `
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    </div>
  `;
}

function renderScreenWins(): string {
  const s = UI.state!;
  const wins = s.wins || [];
  const msgs = s.thread_messages || [];

  const threadFeedHtml =
    msgs.length > 0
      ? msgs
          .map(
            (m) => `
          <div class="mf-thread-msg" data-author="${m.author === "user" ? "user" : "agent"}">
            <div class="mf-thread-meta">
              <span>${m.author === "user" ? "You (Thread Steering)" : "Antigravity Agent"}</span>
              <span>${esc(fmtTime(m.createdAt))}</span>
            </div>
            <div>${esc(m.text)}</div>
          </div>
        `
          )
          .join("")
      : `<div style="font-size:12.5px;color:var(--mf-ink-muted);text-align:center;padding:12px;">No thread updates logged yet. Post a steering note below to message your active Antigravity thread and persist to MEMORY.md.</div>`;

  const documentedWins = wins.filter(
    (w) =>
      (Array.isArray(w.files_changed) && w.files_changed.length > 0) ||
      (w.what_changed && !w.what_changed.startsWith("Verified lossless allowlisted"))
  );
  const displayWins = documentedWins.length > 0 ? documentedWins : wins;
  const intermediateWins = documentedWins.length > 0 ? wins.filter((w) => !documentedWins.includes(w)) : [];

  const winsHtml =
    displayWins.length > 0
      ? displayWins
          .map((w) => {
            const before = Number(w.before_value || 0);
            const after = Number(w.after_value || 0);
            const pct =
              typeof w.lift_pct === "number"
                ? Math.abs(w.lift_pct)
                : before > 0
                  ? Math.abs(((after - before) / before) * 100)
                  : 0;
            const sign = (typeof w.lift_pct === "number" ? w.lift_pct >= 0 : after >= before) ? "+" : "-";
            return `
              <div class="mf-card">
                <div class="mf-section-head">
                  <span class="mf-status-pill mf-pill-success">${fmtNum(before, 1)} → ${fmtNum(after, 1)} ${esc(w.unit || "")} (${sign}${fmtNum(pct, 1)}%)</span>
                  ${w.repaired_regression ? `<span class="mf-status-pill mf-pill-royal">Repaired Regression</span>` : `<span class="mf-status-pill">Lossless Win</span>`}
                </div>
                <h3 class="mf-section-title">${esc(w.title || w.snapshot_hash)}</h3>
                <div style="font-size:12.5px;color:var(--mf-ink-primary);line-height:1.5;">
                  <strong>What Changed:</strong> ${esc(w.what_changed || "")}
                </div>
                <div style="font-size:12.5px;color:var(--mf-ink-secondary);line-height:1.5;">
                  <strong>Why It Worked:</strong> ${esc(w.why_it_worked || "")}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="mf-status-pill mf-pill-success">Correctness ✓</span>
                  <span class="mf-status-pill mf-pill-success">Features ✓</span>
                  <span class="mf-status-pill mf-pill-success">UI Parity ✓</span>
                  <span class="mf-status-pill mf-pill-success">Lossless ✓</span>
                  <span class="mf-status-pill mf-pill-royal">Hash-Chained ✓</span>
                </div>
                <div class="mf-card-footer" style="flex-wrap:wrap;">
                  ${(w.files_changed || []).map((f) => `<span class="mf-code-chip">${esc(f)}</span>`).join("")}
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="mf-card-subtle">Verified optimization wins documented via <code>dd_campaign.py document-win</code> will appear here.</div>`;

  const intermediateHtml =
    intermediateWins.length > 0
      ? `<details class="mf-accordion">
          <summary>
            <span>Intermediate Verified Snapshots (${intermediateWins.length})</span>
            <span class="mf-status-pill">Hash-Chained Ledger</span>
          </summary>
          <div class="mf-accordion-body">
            ${intermediateWins
              .map(
                (w) => `
                <div class="mf-section-head">
                  <span class="mf-code-chip">${esc(w.snapshot_hash || "")}</span>
                  <span class="mf-mono">${fmtNum(Number(w.before_value), 0)} → ${fmtNum(Number(w.after_value), 0)} (${w.lift_pct != null ? `+${fmtNum(w.lift_pct, 1)}%` : "verified"})</span>
                </div>
              `
              )
              .join("")}
          </div>
        </details>`
      : "";

  return `
    <div class="mf-card">
      <div class="mf-section-head">
        <div>
          <h2 class="mf-section-title">Live Thread Steering &amp; Antigravity Chat</h2>
          <p class="mf-section-sub">
            Steer the active optimization swarm directly from this panel. Messages save to <code>MEMORY.md</code> and immediately message your active Antigravity thread.
          </p>
        </div>
        <div class="mf-toolbar-group">
          <span class="mf-status-pill ${UI.canMessage ? "mf-pill-success" : "mf-pill-warning"}">
            ${UI.canMessage ? "Two-Way Thread Linked" : "Side Pane Needed for Auto-Reply"}
          </span>
          <button class="mf-btn mf-btn-frosted" type="button" id="btn-push-context">Sync Model Context</button>
        </div>
      </div>

      <div class="mf-thread-feed" id="thread-feed">
        ${threadFeedHtml}
      </div>

      <div style="display:flex;flex-direction:column;gap:8px;">
        <textarea class="mf-textarea" id="input-steering" placeholder="Example: Focus the next 2 workers on SIMD vector indexing and skip external API batching until tomorrow…">${esc(UI.steeringDraft)}</textarea>
        <div class="mf-section-head">
          <span style="font-size:11.5px;color:var(--mf-ink-muted);">Persists immediately to <code>MEMORY.md</code> + sends directly to the thread.</span>
          <div class="mf-action-grid">
            <button class="mf-btn mf-btn-primary" type="button" id="btn-send-steering" ${UI.busy ? "disabled" : ""}>
              Send to Thread &amp; MEMORY.md
            </button>
          </div>
        </div>
      </div>
    </div>

    <div>
      <div class="mf-section-head" style="margin-bottom:12px;">
        <div>
          <h2 class="mf-section-title">Confirmed Lossless Optimization Wins (${displayWins.length})</h2>
          <p class="mf-section-sub">Every win below passed clean-room measurement, functional regression checks, UI parity, and lossless output verification.</p>
        </div>
      </div>
      <div class="mf-card-grid-2">
        ${winsHtml}
      </div>
    </div>

    ${intermediateHtml}

    ${
      s.lessons_md
        ? `<details class="mf-accordion" open>
            <summary>
              <span>Confirmed Campaign Lessons (LESSONS.md)</span>
              <span class="mf-status-pill mf-pill-royal">Persistent Memory</span>
            </summary>
            <div class="mf-accordion-body">
              <pre class="mf-pre">${esc(s.lessons_md)}</pre>
            </div>
          </details>`
        : ""
    }
  `;
}

function renderFloatingDock(): string {
  const s = UI.state;
  if (!s?.has_campaign) return "";
  const totals = computeTotals();
  const blockers = UI.showBlockers ? getLaunchBlockers() : [];

  const blockerBanner =
    blockers.length > 0
      ? `
      <div class="mf-blocker-banner" role="alert">
        <div>
          <strong>Action needed before continuing:</strong>
          <ul class="mf-blocker-list">
            ${blockers.map((b) => `<li>• ${esc(b.message)}</li>`).join("")}
          </ul>
        </div>
        <div class="mf-toolbar-group">
          ${blockers
            .map(
              (b) =>
                `<button class="mf-btn mf-btn-warning" type="button" data-jump-blocker="${esc(b.id)}">${esc(b.jumpLabel)}</button>`
            )
            .join("")}
        </div>
      </div>
    `
      : "";

  let dockContent = "";
  const documentedWinsCount = (s.wins || []).filter(
    (w) =>
      (Array.isArray(w.files_changed) && w.files_changed.length > 0) ||
      (w.what_changed && !w.what_changed.startsWith("Verified lossless allowlisted"))
  ).length;
  const shownWinsCount = documentedWinsCount > 0 ? documentedWinsCount : (s.wins || []).length;

  if (UI.activeScreen === "projects") {
    dockContent = `
      <span class="mf-dock-stat mf-hide-xs">${totals.selectedCount} Option${totals.selectedCount === 1 ? "" : "s"} Selected</span>
      <span class="mf-dock-divider"></span>
      <span class="mf-dock-stat mf-hide-xs">Stage 1 · Baselines Only</span>
      <button class="mf-btn mf-btn-primary" type="button" id="btn-dock-run-baselines" ${UI.busy ? "disabled" : ""}>
        Run Baselines &amp; Forecast ROI →
      </button>
    `;
  } else if (UI.activeScreen === "roi" && s.workflow_stage === "running_baselines" && !s.has_baselines_and_roi) {
    const bp = s.baseline_progress;
    dockContent = `
      <span class="mf-dock-stat mf-hide-xs">Baselines: ${bp?.completed || 0} / ${bp?.total || 0} Complete</span>
      <span class="mf-dock-divider"></span>
      <button class="mf-btn mf-btn-frosted mf-hide-xs" type="button" data-nav="projects">← Back to Scope</button>
      <button class="mf-btn mf-btn-primary" type="button" id="btn-dock-refresh">Refresh Progress (${bp?.completed || 0}/${bp?.total || 0})</button>
    `;
  } else if (UI.activeScreen === "roi" || UI.activeScreen === "tuning") {
    dockContent = `
      <span class="mf-dock-stat mf-hide-xs">${totals.selectedCount} Kept · ${totals.totalHours}h</span>
      <span class="mf-dock-stat mf-hide-xs">~${totals.u5}% U5× / ~${totals.u20}% U20×</span>
      ${
        UI.activeScreen === "roi"
          ? `<button class="mf-btn mf-btn-frosted mf-hide-xs" type="button" data-nav="tuning">Adjust Budgets</button>`
          : `<button class="mf-btn mf-btn-frosted mf-hide-xs" type="button" data-nav="roi">Back to ROI</button>`
      }
      <button class="mf-btn mf-btn-primary" type="button" id="btn-dock-launch" ${UI.busy ? "disabled" : ""}>
        Confirm Budget &amp; Launch RL
      </button>
    `;
  } else if (UI.activeScreen === "wins") {
    dockContent = `
      <span class="mf-dock-stat mf-hide-xs">${esc(s.contract?.project_name || "Campaign")}</span>
      <span class="mf-dock-stat mf-hide-xs">${shownWinsCount} Documented Win${shownWinsCount === 1 ? "" : "s"}</span>
      <button class="mf-btn mf-btn-frosted mf-hide-xs" type="button" data-nav="benchmarks">← Live Benchmarks</button>
      <button class="mf-btn mf-btn-primary mf-hide-xs" type="button" id="btn-dock-refresh">Refresh Live Data</button>
    `;
  } else {
    dockContent = `
      <span class="mf-dock-stat mf-hide-xs">${esc(s.contract?.project_name || "Campaign")}</span>
      <span class="mf-dock-stat mf-hide-xs">${shownWinsCount} Documented Win${shownWinsCount === 1 ? "" : "s"}</span>
      <button class="mf-btn mf-btn-frosted mf-hide-xs" type="button" id="btn-dock-refresh">Refresh Live Data</button>
      <button class="mf-btn mf-btn-primary" type="button" data-nav="wins">Steer Thread →</button>
    `;
  }

  const wrapCls = UI.activeScreen === "wins" && blockers.length === 0 ? "mf-floating-dock-wrap mf-hide-xs" : "mf-floating-dock-wrap";

  return `
    <div class="${wrapCls}">
      ${blockerBanner}
      <div class="mf-floating-dock" data-soft-refract="true" data-radius="9999" data-disp="7" data-bevel="9" data-blur="18">
        ${dockContent}
      </div>
    </div>
  `;
}

// ============================================================================
// MAIN RENDER & EVENT BINDING
// ============================================================================
function render(): void {
  const root = document.getElementById("app");
  if (!root) return;

  const s = UI.state;
  const hasCampaign = Boolean(s?.has_campaign);
  const projectName = s?.contract?.project_name || (hasCampaign ? "Active Campaign" : "Teamwork RL");
  const platformLabel = (s?.platform || "core").toUpperCase();
  const stageLabel = (s?.workflow_stage || "ready").replaceAll("_", " ");
  const activeNav = NAV_ITEMS.find((n) => n.id === UI.activeScreen) || NAV_ITEMS[0];

  let screenBody = renderEmptyState();
  if (hasCampaign) {
    if (UI.activeScreen === "projects") screenBody = renderScreenProjects();
    else if (UI.activeScreen === "roi") screenBody = renderScreenRoi();
    else if (UI.activeScreen === "tuning") screenBody = renderScreenTuning();
    else if (UI.activeScreen === "benchmarks") screenBody = renderScreenBenchmarks();
    else screenBody = renderScreenWins();
  }

  const badgeCount = (id: ScreenId): string => {
    if (!hasCampaign) return "";
    if (id === "projects") return String(getAllItems().length);
    if (id === "wins") {
      const docCount = (s?.wins || []).filter(
        (w) =>
          (Array.isArray(w.files_changed) && w.files_changed.length > 0) ||
          (w.what_changed && !w.what_changed.startsWith("Verified lossless allowlisted"))
      ).length;
      return String(docCount > 0 ? docCount : (s?.wins || []).length);
    }
    if (id === "benchmarks") return String((s?.trajectory || []).length);
    return "";
  };

  const recentCampaigns = s?.recent_campaigns || [];

  root.innerHTML = `
    <div class="mf-stage mf-stage--app" data-chrome="${UI.chromeMode}">
      <div class="mf-ambient-stage" aria-hidden="true">
        <div class="mf-ambient-orb mf-orb-1"></div>
        <div class="mf-ambient-orb mf-orb-2"></div>
        <div class="mf-ambient-orb mf-orb-3"></div>
      </div>

      <div class="mf-shell mf-shell--app">
        <aside class="mf-sidebar" aria-label="Primary navigation">
          <div class="mf-sidebar-inner">
            <div>
              <div class="mf-brand">
                <div class="mf-brand-mark">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1">
                    <path d="M4 18l5-6 4 3 7-9"/>
                    <path d="M16 6h4v4"/>
                  </svg>
                </div>
                <div style="min-width:0;">
                  <div class="mf-brand-title">Teamwork RL</div>
                  <div class="mf-brand-sub">${esc(projectName)}</div>
                </div>
              </div>

              <div class="mf-nav-group">
                <div class="mf-nav-label">Workflow</div>
                ${NAV_ITEMS.map((item) => {
                  const badge = badgeCount(item.id);
                  return `
                    <button class="mf-nav-item" type="button" data-nav="${item.id}" data-active="${UI.activeScreen === item.id}">
                      <span class="mf-nav-item-left">
                        ${item.icon}
                        <span>${esc(item.label)}</span>
                      </span>
                      ${badge ? `<span class="mf-nav-badge">${badge}</span>` : ""}
                    </button>
                  `;
                }).join("")}
              </div>

              ${
                recentCampaigns.length > 1
                  ? `<div class="mf-nav-group" style="margin-top:14px;">
                      <div class="mf-nav-label">Campaign</div>
                      <select class="mf-select mf-input-compact" id="select-campaign">
                        ${recentCampaigns
                          .map(
                            (c) =>
                              `<option value="${esc(c.dir)}" ${c.dir === s?.campaign_dir ? "selected" : ""}>${esc(c.label || c.dir)}</option>`
                          )
                          .join("")}
                      </select>
                    </div>`
                  : ""
              }
            </div>

            <div class="mf-sidebar-footer">
              <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">
                <button class="mf-btn mf-btn-frosted" type="button" data-toggle-chrome="true" style="padding:0 8px;font-size:11.5px;">
                  ${UI.chromeMode === "frost" ? "Navy Rail" : "Frost Rail"}
                </button>
                <button class="mf-btn mf-btn-frosted" type="button" data-toggle-refract="true" style="padding:0 8px;font-size:11.5px;">
                  ${UI.refractMode === "low" ? "Pure Frost" : "Low Refract"}
                </button>
              </div>
              <div class="mf-sidebar-meta">
                <span>Model: <strong>${esc(s?.required_model || "Gemini 4 Neon")}</strong></span>
                <span>Thread: ${UI.canMessage ? "Connected (Two-Way)" : "Standalone View"}</span>
              </div>
            </div>
          </div>
        </aside>

        <div class="mf-workspace-col">
          <header class="mf-mobile-header" aria-label="Mobile header">
            <div class="mf-mobile-header-left">
              <button class="mf-icon-btn" type="button" id="btn-open-drawer" aria-label="Open navigation menu">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>
                </svg>
              </button>
              <span class="mf-mobile-header-title">${esc(activeNav.label)}</span>
              <span class="mf-status-pill mf-pill-royal">${esc(platformLabel)}</span>
            </div>
            <button class="mf-icon-btn" type="button" id="btn-mobile-refresh" aria-label="Refresh campaign state">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>
              </svg>
            </button>
          </header>

          <header class="mf-topbar">
            <div class="mf-topbar-left">
              <h1 class="mf-page-title">${esc(activeNav.label)}</h1>
              <span class="mf-status-pill mf-pill-royal">${esc(platformLabel)}</span>
              <span class="mf-status-pill">${esc(stageLabel)}</span>
            </div>
            <div class="mf-toolbar-group">
              <button class="mf-btn mf-btn-frosted" type="button" id="btn-topbar-refresh">Refresh</button>
              <button class="mf-btn mf-btn-frosted" type="button" id="btn-topbar-demo">Demo</button>
            </div>
          </header>

          <div class="mf-mobile-nav-wrap">
            <div class="mf-subnav-scroll" data-scroll-subnav="true" role="tablist" style="justify-content:center;border-bottom:none;padding-bottom:0;">
              <div class="mf-pill-track" data-soft-refract="true" data-radius="9999" data-disp="6" data-bevel="8" data-blur="16">
                ${NAV_ITEMS.map(
                  (item) =>
                    `<button class="mf-pill-item" type="button" data-nav="${item.id}" data-active="${UI.activeScreen === item.id}">${esc(item.shortLabel)}</button>`
                ).join("")}
              </div>
            </div>
          </div>

          <main class="mf-content-moat">
            <div class="mf-content-pane">
              ${screenBody}
            </div>
          </main>
        </div>
      </div>

      ${renderFloatingDock()}

      <nav class="mf-bottom-nav" aria-label="Mobile workflow navigation">
        ${NAV_ITEMS.map(
          (item) => `
          <button class="mf-bottom-nav-item" type="button" data-nav="${item.id}" data-active="${UI.activeScreen === item.id}">
            ${item.icon}
            <span>${esc(item.mobileLabel)}</span>
          </button>
        `
        ).join("")}
      </nav>

      <dialog class="mf-mobile-drawer" id="mf-mobile-drawer" data-chrome="${UI.chromeMode}" aria-label="Navigation drawer">
        <div class="mf-mobile-drawer-inner">
          <div>
            <div class="mf-brand" style="justify-content:space-between;">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                <div class="mf-brand-mark">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1">
                    <path d="M4 18l5-6 4 3 7-9"/>
                    <path d="M16 6h4v4"/>
                  </svg>
                </div>
                <div style="min-width:0;">
                  <div class="mf-brand-title">Teamwork RL</div>
                  <div class="mf-brand-sub">${esc(projectName)}</div>
                </div>
              </div>
              <button class="mf-icon-btn" type="button" id="btn-close-drawer" aria-label="Close navigation menu">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18"/><path d="M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <div class="mf-nav-group">
              <div class="mf-nav-label">Workflow</div>
              ${NAV_ITEMS.map((item) => {
                const badge = badgeCount(item.id);
                return `
                  <button class="mf-nav-item" type="button" data-nav="${item.id}" data-active="${UI.activeScreen === item.id}">
                    <span class="mf-nav-item-left">
                      ${item.icon}
                      <span>${esc(item.label)}</span>
                    </span>
                    ${badge ? `<span class="mf-nav-badge">${badge}</span>` : ""}
                  </button>
                `;
              }).join("")}
            </div>

            ${
              recentCampaigns.length > 1
                ? `<div class="mf-nav-group" style="margin-top:14px;">
                    <div class="mf-nav-label">Campaign</div>
                    <select class="mf-select" id="select-campaign-mobile">
                      ${recentCampaigns
                        .map(
                          (c) =>
                            `<option value="${esc(c.dir)}" ${c.dir === s?.campaign_dir ? "selected" : ""}>${esc(c.label || c.dir)}</option>`
                        )
                        .join("")}
                    </select>
                  </div>`
                : ""
            }
          </div>

          <div class="mf-sidebar-footer">
            <div class="mf-action-grid">
              <button class="mf-btn mf-btn-frosted" type="button" data-toggle-chrome="true">
                ${UI.chromeMode === "frost" ? "Navy Rail" : "Frost Rail"}
              </button>
              <button class="mf-btn mf-btn-frosted" type="button" data-toggle-refract="true">
                ${UI.refractMode === "low" ? "Pure Frost" : "Low Refract"}
              </button>
              <button class="mf-btn mf-btn-frosted" type="button" id="btn-drawer-demo">Load Demo</button>
            </div>
            <div class="mf-sidebar-meta">
              <span>Model: <strong>${esc(s?.required_model || "Gemini 4 Neon")}</strong></span>
              <span>Thread: ${UI.canMessage ? "Connected (Two-Way)" : "Standalone View"}</span>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  `;

  bindEvents();
  syncScrollableSubnavs();

  if (!UI.refractHandle) {
    UI.refractHandle = initFrostedRefraction({ mode: UI.refractMode });
  } else {
    UI.refractHandle.setMode(UI.refractMode);
  }
}

/* Mobile Law 5 — Auto-center active horizontal tab via scrollLeft + dynamic overflow edge fades */
function syncScrollableSubnavs(): void {
  document.querySelectorAll<HTMLElement>("[data-scroll-subnav='true']").forEach((track) => {
    const updateEdges = () => {
      const hasStart = track.scrollLeft > 4;
      const hasEnd = track.scrollLeft + track.clientWidth < track.scrollWidth - 4;
      track.dataset.overflowStart = hasStart ? "true" : "false";
      track.dataset.overflowEnd = hasEnd ? "true" : "false";
    };
    const active = track.querySelector<HTMLElement>('[data-active="true"]');
    if (active && track.scrollWidth > track.clientWidth + 4) {
      const targetLeft =
        active.offsetLeft - track.clientWidth / 2 + active.offsetWidth / 2;
      track.scrollLeft = Math.max(0, Math.min(targetLeft, track.scrollWidth - track.clientWidth));
    }
    updateEdges();
    track.addEventListener("scroll", updateEdges, { passive: true });
  });
}

function bindEvents(): void {
  const drawer = document.getElementById("mf-mobile-drawer") as HTMLDialogElement | null;
  document.getElementById("btn-open-drawer")?.addEventListener("click", () => {
    if (drawer && !drawer.open) drawer.showModal();
  });
  document.getElementById("btn-close-drawer")?.addEventListener("click", () => {
    drawer?.close();
  });
  drawer?.addEventListener("click", (e) => {
    if (e.target === drawer) drawer.close();
  });

  document.querySelectorAll<HTMLElement>("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      drawer?.close();
      const next = btn.dataset.nav as ScreenId | undefined;
      if (next && next !== UI.activeScreen) {
        UI.activeScreen = next;
        UI.showBlockers = false;
        render();
      }
    });
  });

  document.querySelectorAll<HTMLElement>("[data-toggle-chrome='true']").forEach((btn) => {
    btn.addEventListener("click", () => {
      UI.chromeMode = UI.chromeMode === "frost" ? "navy" : "frost";
      render();
    });
  });

  document.querySelectorAll<HTMLElement>("[data-toggle-refract='true']").forEach((btn) => {
    btn.addEventListener("click", () => {
      UI.refractMode = UI.refractMode === "low" ? "off" : "low";
      UI.refractHandle?.setMode(UI.refractMode);
      render();
    });
  });

  const doRefresh = () => {
    void callServer("rlpm_get_state", { campaignDir: UI.state?.campaign_dir || undefined });
    showToast("Synced live campaign state");
  };
  document.getElementById("btn-topbar-refresh")?.addEventListener("click", doRefresh);
  document.getElementById("btn-mobile-refresh")?.addEventListener("click", doRefresh);
  document.getElementById("btn-dock-refresh")?.addEventListener("click", doRefresh);

  const doDemo = () => {
    drawer?.close();
    void callServer("rlpm_load_demo", {}).then(() => showToast("Loaded Kestrel Analytics (Demo)"));
  };
  document.getElementById("btn-topbar-demo")?.addEventListener("click", doDemo);
  document.getElementById("btn-drawer-demo")?.addEventListener("click", doDemo);
  document.getElementById("btn-empty-load-demo")?.addEventListener("click", doDemo);

  document.getElementById("btn-empty-start-thread")?.addEventListener("click", () => {
    void sendToThread(
      "Please run Teamwork RL Phase 00 codebase discovery on my active project, record benchmarkable options via `dd_campaign.py record-discovery`, and open `open_rl_manager` in the Side Pane so I can pick which targets to benchmark first.",
      "Asked Antigravity thread to start Phase 00 discovery"
    );
  });

  const onCampaignChange = (e: Event) => {
    drawer?.close();
    const dir = (e.target as HTMLSelectElement).value;
    if (dir) void callServer("rlpm_switch_campaign", { campaignDir: dir });
  };
  document.getElementById("select-campaign")?.addEventListener("change", onCampaignChange);
  document.getElementById("select-campaign-mobile")?.addEventListener("change", onCampaignChange);

  document.querySelectorAll<HTMLElement>("[data-option-preset]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.dataset.optionPreset;
      if (id) applyOptionPreset(id);
    });
  });

  document.getElementById("btn-select-all")?.addEventListener("click", () => {
    for (const cfg of Object.values(UI.projectConfigs)) cfg.selected = true;
    UI.activePreset = "all";
    UI.showBlockers = false;
    render();
  });

  document.getElementById("btn-clear-all")?.addEventListener("click", () => {
    for (const cfg of Object.values(UI.projectConfigs)) cfg.selected = false;
    UI.activePreset = "custom";
    render();
  });

  document.querySelectorAll<HTMLElement>("[data-cat-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      UI.categoryFilter = btn.dataset.catFilter || "all";
      render();
    });
  });

  document.querySelectorAll<HTMLInputElement>("[data-toggle-project]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const id = cb.dataset.toggleProject;
      if (!id) return;
      if (!UI.projectConfigs[id]) {
        UI.projectConfigs[id] = { selected: cb.checked, hours: 1.5, fleet_size: 3, allow_quality_degradation: false };
      } else {
        UI.projectConfigs[id].selected = cb.checked;
      }
      UI.activePreset = "custom";
      UI.showBlockers = false;
      render();
    });
  });

  document.querySelectorAll<HTMLInputElement>("[data-slider-hours]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const id = inp.dataset.sliderHours;
      if (id && UI.projectConfigs[id]) {
        UI.projectConfigs[id].hours = Number(inp.value);
        render();
      }
    });
  });

  document.querySelectorAll<HTMLInputElement>("[data-slider-fleet]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const id = inp.dataset.sliderFleet;
      if (id && UI.projectConfigs[id]) {
        UI.projectConfigs[id].fleet_size = Number(inp.value);
        render();
      }
    });
  });

  document.querySelectorAll<HTMLInputElement>("[data-toggle-quality]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const id = cb.dataset.toggleQuality;
      if (id && UI.projectConfigs[id]) {
        UI.projectConfigs[id].allow_quality_degradation = cb.checked;
        render();
      }
    });
  });

  document.querySelectorAll<HTMLInputElement>("[data-toggle-assembly]").forEach((cb) => {
    cb.addEventListener("change", () => {
      UI.assemblyEnabled = cb.checked;
      UI.showBlockers = false;
      render();
    });
  });

  document.querySelectorAll<HTMLElement>("[data-select-goal]").forEach((card) => {
    card.addEventListener("click", () => {
      const g = card.dataset.selectGoal as "modest" | "ambitious" | undefined;
      if (g) void handleSelectGoal(g);
    });
  });

  document.getElementById("input-custom-target")?.addEventListener("input", (e) => {
    UI.customTargetInput = (e.target as HTMLInputElement).value;
  });

  document.getElementById("btn-apply-custom-goal")?.addEventListener("click", () => {
    void handleSelectGoal("custom");
  });

  document.getElementById("btn-keep-recommended")?.addEventListener("click", keepRecommendedOnly);
  document.getElementById("btn-preset-modest")?.addEventListener("click", () => void handleSelectGoal("modest"));
  document.getElementById("btn-preset-ambitious")?.addEventListener("click", () => void handleSelectGoal("ambitious"));
  document.getElementById("btn-reset-lossless")?.addEventListener("click", () => {
    for (const cfg of Object.values(UI.projectConfigs)) cfg.allow_quality_degradation = false;
    showToast("Reset all targets to strict Lossless Only");
    render();
  });

  document.getElementById("cap-max-hours")?.addEventListener("input", (e) => {
    UI.capMaxHours = (e.target as HTMLInputElement).value;
  });
  document.getElementById("cap-max-ultra")?.addEventListener("input", (e) => {
    UI.capMaxUltraPct = (e.target as HTMLInputElement).value;
  });

  document.getElementById("btn-dock-run-baselines")?.addEventListener("click", () => void handleRunBaselines());
  document.getElementById("btn-dock-launch")?.addEventListener("click", () => void handleLaunchOptimization());

  document.querySelectorAll<HTMLElement>("[data-jump-blocker]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.jumpBlocker;
      const found = getLaunchBlockers().find((b) => b.id === id);
      if (found) jumpToBlocker(found);
    });
  });

  document.getElementById("input-steering")?.addEventListener("input", (e) => {
    UI.steeringDraft = (e.target as HTMLTextAreaElement).value;
  });
  document.getElementById("btn-send-steering")?.addEventListener("click", () => void handleSendSteering());
  document.getElementById("btn-push-context")?.addEventListener("click", () => void pushModelContext());
}

// ============================================================================
// SEP-1865 MCP APP HANDSHAKE (Register handlers BEFORE app.connect()!)
// ============================================================================
app.ontoolinput = () => {
  if (!UI.state) render();
};

app.ontoolresult = (result) => {
  const payload = result.structuredContent as DashboardState | undefined;
  if (payload && typeof payload === "object") {
    const prevDir = UI.state?.campaign_dir || "";
    UI.state = payload;
    syncConfigsFromState(payload, prevDir !== (payload.campaign_dir || ""));
    scheduleLivePolling();
    render();
  }
};

app.onhostcontextchanged = (ctx) => {
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
};

async function bootstrap(): Promise<void> {
  // Offline headless preview hook for 2x Retina design-system auditing & README screenshots
  if (window.__RLPM_PREVIEW_STATE__) {
    UI.state = window.__RLPM_PREVIEW_STATE__;
    UI.canMessage = true;
    UI.canContext = true;
    UI.chromeMode = window.__RLPM_PREVIEW_CHROME__ || "frost";
    syncConfigsFromState(UI.state, true);
    if (window.__RLPM_PREVIEW_SCREEN__) {
      UI.activeScreen = window.__RLPM_PREVIEW_SCREEN__;
    }
    window.__RLPM_SET_VIEW__ = ({ screen, chrome, refract, state }) => {
      if (state) {
        UI.state = state;
        syncConfigsFromState(state, true);
      }
      if (screen) UI.activeScreen = screen;
      if (chrome) UI.chromeMode = chrome;
      if (refract) UI.refractMode = refract;
      render();
    };
    render();
    return;
  }

  render();
  try {
    await app.connect();
    UI.connected = true;
    const ctx = app.getHostContext();
    if (ctx?.theme) applyDocumentTheme(ctx.theme);
    if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);

    const caps = app.getHostCapabilities();
    UI.canMessage = Boolean(caps?.message);
    UI.canContext = Boolean(caps?.updateModelContext);

    if (!UI.state && caps?.serverTools) {
      await callServer("rlpm_get_state");
    } else {
      render();
    }
  } catch (err) {
    render();
    showToast(err instanceof Error ? err.message : "MCP App host connection unavailable", true);
  }
}

window.addEventListener("resize", () => syncScrollableSubnavs(), { passive: true });
void bootstrap();
