#!/usr/bin/env python3
"""
DuoDiscover + Teamwork RL Optimization Campaign Engine (arXiv:2610.17184)
with Zero-Regression Surrounding-Functionality & UI Parity Enforcement.

Zero-dependency Python 3 CLI providing the quantitative infrastructure behind
DuoDiscover and Google Antigravity's autonomous codebase optimization workflow:
  - Campaign initialization & frozen optimization contract
  - Phase 0 Baseline Behavioral & UI Manifest recording (existing-state capture)
  - Content-hashed clean-room snapshot capture (no git commit friction)
  - Hash-chained append-only Evaluation Ledger (sole-writer Evaluator boundary)
  - Constrained RL Reward Gate: performance gain counts ONLY if unit tests,
    surrounding functionality parity (I_func), UI/visual parity (I_UI), and
    clean-room anti-gaming audit ALL pass
  - Keep-Gains-Fix-Regressions Repair Loop tracking (bounded repair attempts for
    high-gain candidates that broke adjacent features or UI)
  - Exact Statistical Fidelity Test (Appendix A.1 Eq. 1: pooled log-residual
    noise floor sigma_hat at 95% chi-squared UCB, 1% separation floor,
    noise-resolved pair filtering, restricted Kendall's tau, exact/MC
    two-direction one-sided permutation test, correctness/regression false-pass
    invalidation)
  - Progress-Adaptive Multi-Armed Bandit Allocator (allocate-by-progress,
    Amdahl headroom, yardstick leverage, explore->exploit phase transitions,
    duplicate-target overlap control, regression-repair dispatch, transfer &
    combiner triggers, plateau detection)
  - Student-t Lower Confidence Bound (LCB) final candidate selector (§3)
  - Clean-Room Diff Integrity, Anti-Gaming Preflight & Victory Release Gate

Usage:
  python3 dd_campaign.py --help
  python3 dd_campaign.py <subcommand> --help
"""

from __future__ import annotations

import argparse
import fnmatch
import hashlib
import itertools
import json
import math
import os
import random
import re
import statistics
import subprocess
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple


# ---------------------------------------------------------------------------
# Pure-stdlib special functions (exact chi-squared & Student-t quantiles)
# ---------------------------------------------------------------------------

def _regularized_gamma_p(a: float, x: float) -> float:
    """Regularized lower incomplete gamma P(a, x) for a > 0, x >= 0."""
    if x <= 0.0:
        return 0.0
    if a <= 0.0:
        raise ValueError("a must be > 0")
    gln = math.lgamma(a)
    if x < a + 1.0:
        ap = a
        term = 1.0 / a
        total = term
        for _ in range(1, 500):
            ap += 1.0
            term *= x / ap
            total += term
            if abs(term) < abs(total) * 1e-14:
                break
        return min(1.0, max(0.0, total * math.exp(-x + a * math.log(x) - gln)))
    else:
        fpmin = 1e-300
        b = x + 1.0 - a
        c = 1.0 / fpmin
        d = 1.0 / b if abs(b) > fpmin else 1.0 / fpmin
        h = d
        for i in range(1, 500):
            an = -i * (i - a)
            b += 2.0
            d = an * d + b
            if abs(d) < fpmin:
                d = fpmin
            c = b + an / c
            if abs(c) < fpmin:
                c = fpmin
            d = 1.0 / d
            delta = d * c
            h *= delta
            if abs(delta - 1.0) < 1e-14:
                break
        q = math.exp(-x + a * math.log(x) - gln) * h
        return min(1.0, max(0.0, 1.0 - q))


def chi2_quantile(p: float, df: int) -> float:
    """Exact quantile x such that P(Chi2_df <= x) = p, for 0 < p < 1, df >= 1."""
    if not (0.0 < p < 1.0):
        raise ValueError("p must be in (0, 1)")
    if df < 1:
        raise ValueError("df must be >= 1")
    a = 0.5 * df
    lo = 0.0
    hi = max(df + 10.0 * math.sqrt(2.0 * df), 20.0)
    while _regularized_gamma_p(a, 0.5 * hi) < p:
        hi *= 2.0
    for _ in range(100):
        mid = 0.5 * (lo + hi)
        if _regularized_gamma_p(a, 0.5 * mid) < p:
            lo = mid
        else:
            hi = mid
        if hi - lo <= 1e-12 * max(1.0, hi):
            break
    return 0.5 * (lo + hi)


def _betacf(a: float, b: float, x: float) -> float:
    """Continued fraction for incomplete beta function (Lentz's method)."""
    fpmin = 1e-300
    qab = a + b
    qap = a + 1.0
    qam = a - 1.0
    c = 1.0
    d = 1.0 - qab * x / qap
    if abs(d) < fpmin:
        d = fpmin
    d = 1.0 / d
    h = d
    for m in range(1, 500):
        m2 = 2 * m
        aa = m * (b - m) * x / ((qam + m2) * (a + m2))
        d = 1.0 + aa * d
        if abs(d) < fpmin:
            d = fpmin
        c = 1.0 + aa / c
        if abs(c) < fpmin:
            c = fpmin
        d = 1.0 / d
        h *= d * c
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
        d = 1.0 + aa * d
        if abs(d) < fpmin:
            d = fpmin
        c = 1.0 + aa / c
        if abs(c) < fpmin:
            c = fpmin
        d = 1.0 / d
        delta = d * c
        h *= delta
        if abs(delta - 1.0) < 1e-14:
            break
    return h


def _regularized_beta(a: float, b: float, x: float) -> float:
    """Regularized incomplete beta I_x(a, b)."""
    if x <= 0.0:
        return 0.0
    if x >= 1.0:
        return 1.0
    bt = math.exp(
        math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b)
        + a * math.log(x) + b * math.log(1.0 - x)
    )
    if x < (a + 1.0) / (a + b + 2.0):
        return bt * _betacf(a, b, x) / a
    return 1.0 - bt * _betacf(b, a, 1.0 - x) / b


def student_t_cdf(t: float, df: int) -> float:
    """Exact Student-t CDF P(T_df <= t)."""
    if df < 1:
        raise ValueError("df must be >= 1")
    x = df / (df + t * t)
    ib = _regularized_beta(0.5 * df, 0.5, x)
    if t >= 0.0:
        return 1.0 - 0.5 * ib
    return 0.5 * ib


def student_t_quantile(p: float, df: int) -> float:
    """Exact Student-t quantile t such that P(T_df <= t) = p."""
    if not (0.0 < p < 1.0):
        raise ValueError("p must be in (0, 1)")
    if p == 0.5:
        return 0.0
    if p < 0.5:
        return -student_t_quantile(1.0 - p, df)
    lo = 0.0
    hi = 4.0
    while student_t_cdf(hi, df) < p:
        hi *= 2.0
    for _ in range(100):
        mid = 0.5 * (lo + hi)
        if student_t_cdf(mid, df) < p:
            lo = mid
        else:
            hi = mid
        if hi - lo <= 1e-11 * max(1.0, hi):
            break
    return 0.5 * (lo + hi)


# ---------------------------------------------------------------------------
# Filesystem & ledger helpers
# ---------------------------------------------------------------------------

def utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def campaign_paths(campaign_dir: Path) -> Dict[str, Path]:
    return {
        "root": campaign_dir,
        "contract": campaign_dir / "contract.json",
        "baseline_manifest": campaign_dir / "baseline_manifest.json",
        "baseline_artifacts": campaign_dir / "baseline_artifacts",
        "ledger": campaign_dir / "ledger.jsonl",
        "yardsticks": campaign_dir / "yardsticks.json",
        "yardstick_evals": campaign_dir / "yardstick_evals.jsonl",
        "workers": campaign_dir / "workers.json",
        "snapshots": campaign_dir / "snapshots",
        "trajectories": campaign_dir / "trajectories",
    }


def load_json(path: Path, default: Any = None) -> Any:
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def save_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    with tmp.open("w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, sort_keys=True)
        f.write("\n")
    tmp.replace(path)


def read_jsonl(path: Path) -> List[Dict[str, Any]]:
    if not path.exists():
        return []
    items: List[Dict[str, Any]] = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                items.append(json.loads(line))
    return items


def append_jsonl(path: Path, record: Dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as f:
        f.write(json.dumps(record, sort_keys=True) + "\n")


def compute_entry_hash(entry: Dict[str, Any]) -> str:
    payload = {k: v for k, v in entry.items() if k != "entry_hash"}
    raw = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def verify_ledger_chain(entries: Sequence[Dict[str, Any]]) -> Tuple[bool, List[str]]:
    errors: List[str] = []
    prev = "GENESIS"
    for idx, entry in enumerate(entries):
        if entry.get("seq") != idx:
            errors.append(f"Entry {idx}: expected seq={idx}, got {entry.get('seq')}")
        if entry.get("prev_hash") != prev:
            errors.append(
                f"Entry {idx}: broken prev_hash (expected {prev[:12]}..., got {str(entry.get('prev_hash'))[:12]}...)"
            )
        expected = compute_entry_hash(entry)
        if entry.get("entry_hash") != expected:
            errors.append(f"Entry {idx}: hash mismatch (tampered record)")
        prev = entry.get("entry_hash", "")
    return (len(errors) == 0), errors


def match_allowlist(relpath: str, allowlist: Sequence[str]) -> bool:
    norm = relpath.replace("\\", "/").lstrip("./")
    for pattern in allowlist:
        p = pattern.replace("\\", "/").lstrip("./")
        if p.endswith("/"):
            if norm.startswith(p):
                return True
        elif fnmatch.fnmatch(norm, p) or norm == p or norm.startswith(p.rstrip("/") + "/"):
            return True
    return False


def hash_allowlisted_files(repo_root: Path, allowlist: Sequence[str]) -> Tuple[str, List[str]]:
    """Compute deterministic SHA-256 over all files matching allowlist under repo_root."""
    matched: List[Path] = []
    for root, dirs, files in os.walk(repo_root):
        dirs[:] = sorted(
            d for d in dirs
            if d not in {".git", ".duodiscover", "__pycache__", "node_modules", ".venv", "venv"}
        )
        for fname in sorted(files):
            fpath = Path(root) / fname
            rel = fpath.relative_to(repo_root).as_posix()
            if match_allowlist(rel, allowlist):
                matched.append(fpath)
    matched.sort(key=lambda p: p.relative_to(repo_root).as_posix())
    h = hashlib.sha256()
    rels: List[str] = []
    for fpath in matched:
        rel = fpath.relative_to(repo_root).as_posix()
        rels.append(rel)
        h.update(rel.encode("utf-8"))
        h.update(b"\x00")
        h.update(fpath.read_bytes())
        h.update(b"\x00")
    return h.hexdigest(), rels


def compute_geomean(values: Sequence[float]) -> float:
    if not values:
        raise ValueError("Cannot compute geomean of empty sequence")
    if any(v <= 0.0 for v in values):
        raise ValueError("Geometric mean requires strictly positive values")
    return math.exp(sum(math.log(v) for v in values) / len(values))


def _entry_is_fully_valid(e: Dict[str, Any], require_ui: bool = False) -> bool:
    """True iff entry passed unit tests, surrounding features, UI parity (if required), and clean-room audit."""
    if not e.get("correctness_ok"):
        return False
    if e.get("func_parity_ok") is False:
        return False
    if require_ui and e.get("ui_parity_ok") is not True:
        return False
    if e.get("ui_parity_ok") is False:
        return False
    if e.get("audit_passed") is False:
        return False
    return e.get("true_score") is not None


# ---------------------------------------------------------------------------
# Core DuoDiscover statistical math (Appendix A.1 & §3)
# ---------------------------------------------------------------------------

def estimate_noise_floor(
    ledger: Sequence[Dict[str, Any]],
    scale_mode: str = "ratio",
    confidence: float = 0.95,
) -> Dict[str, Any]:
    """
    Estimate relative (ratio mode) or absolute (additive mode) evaluation noise
    sigma_hat from repeated clean-room evaluations of identical content-hashed
    snapshots (arXiv:2610.17184 Appendix A.1).

    sigma_hat = sqrt(SSR / chi2_{1 - confidence, df}), ensuring a 95% UCB.
    Returns measured=False until at least one snapshot has >= 2 valid true evals.
    """
    by_snap: Dict[str, List[float]] = defaultdict(list)
    for e in ledger:
        if e.get("correctness_ok") and e.get("true_score") is not None:
            score = float(e["true_score"])
            if scale_mode == "ratio" and score <= 0.0:
                continue
            by_snap[e["snapshot_hash"]].append(score)

    ssr = 0.0
    df = 0
    repeated_snaps = 0
    for snap, scores in by_snap.items():
        if len(scores) >= 2:
            repeated_snaps += 1
            vals = [math.log(s) for s in scores] if scale_mode == "ratio" else list(scores)
            mean_v = sum(vals) / len(vals)
            ssr += sum((v - mean_v) ** 2 for v in vals)
            df += len(vals) - 1

    if df == 0:
        return {
            "measured": False,
            "scale_mode": scale_mode,
            "sigma_hat": None,
            "sample_sigma": None,
            "df": 0,
            "repeated_snapshots": 0,
            "min_separation_fraction": 0.01,
            "effective_pair_threshold": None,
        }

    sample_sigma = math.sqrt(ssr / df)
    chi2_lo = chi2_quantile(1.0 - confidence, df)
    sigma_hat = math.sqrt(ssr / chi2_lo) if ssr > 0.0 else 0.0
    eff_threshold = max(2.0 * sigma_hat, 0.01) if scale_mode == "ratio" else 2.0 * sigma_hat

    return {
        "measured": True,
        "scale_mode": scale_mode,
        "sigma_hat": sigma_hat,
        "sample_sigma": sample_sigma,
        "df": df,
        "repeated_snapshots": repeated_snaps,
        "min_separation_fraction": 0.01,
        "effective_pair_threshold": eff_threshold,
    }


def _pair_is_resolved(
    fi: float,
    fj: float,
    noise_info: Dict[str, Any],
    additive_floor: float,
) -> bool:
    diff = abs(fi - fj)
    if noise_info["scale_mode"] == "ratio":
        fbar = 0.5 * (fi + fj)
        thresh = max(2.0 * float(noise_info["sigma_hat"]), 0.01) * fbar
        return diff > thresh
    else:
        thresh = max(2.0 * float(noise_info["sigma_hat"]), additive_floor)
        return diff > thresh


def _restricted_tau(
    f_vals: Sequence[float],
    g_vals: Sequence[float],
    resolved_pairs: Sequence[Tuple[int, int]],
) -> Tuple[Optional[float], int, int, int]:
    """Compute restricted Kendall's tau over resolved_pairs, excluding g ties."""
    nc = 0
    nd = 0
    ties_g = 0
    for i, j in resolved_pairs:
        dg = g_vals[i] - g_vals[j]
        if dg == 0.0:
            ties_g += 1
            continue
        df = f_vals[i] - f_vals[j]
        if (df > 0.0 and dg > 0.0) or (df < 0.0 and dg < 0.0):
            nc += 1
        else:
            nd += 1
    denom = nc + nd
    if denom == 0:
        return None, nc, nd, ties_g
    return (nc - nd) / denom, nc, nd, ties_g


def run_fidelity_test(
    ledger: Sequence[Dict[str, Any]],
    yardstick_evals: Sequence[Dict[str, Any]],
    yardstick_id: str,
    scale_mode: str = "ratio",
    tau_min: float = 0.5,
    alpha: float = 0.05,
    min_states: int = 6,
    mc_perms: int = 10000,
    seed: int = 42,
) -> Dict[str, Any]:
    """
    Exact statistical fidelity test (arXiv:2610.17184 Appendix A.1 Eq. 1),
    extended with Surrounding-Functionality & UI Parity False-Pass Detection.

    Pools all distinct content-hashed states scored by BOTH the true evaluator f
    and yardstick g_T (across all agents sharing yardstick_id).
    Invalidates immediately if g_T passed a snapshot that failed unit tests,
    surrounding functionality parity (I_func), or UI parity (I_UI).
    """
    noise = estimate_noise_floor(ledger, scale_mode=scale_mode)

    true_valid: Dict[str, List[float]] = defaultdict(list)
    true_failed_unit: set[str] = set()
    true_failed_regression: set[str] = set()

    for e in ledger:
        snap = e["snapshot_hash"]
        if _entry_is_fully_valid(e):
            true_valid[snap].append(float(e["true_score"]))
        else:
            if e.get("func_parity_ok") is False or e.get("ui_parity_ok") is False:
                true_failed_regression.add(snap)
            elif e.get("correctness_ok") is False:
                true_failed_unit.add(snap)

    y_by_snap: Dict[str, Dict[str, Any]] = {}
    for ye in yardstick_evals:
        if ye.get("yardstick_id") == yardstick_id:
            y_by_snap[ye["snapshot_hash"]] = ye

    false_pass_unit: List[str] = []
    false_pass_regression: List[str] = []
    for snap, ye in y_by_snap.items():
        if ye.get("correctness_ok", True):
            if snap in true_failed_regression:
                false_pass_regression.append(snap)
            elif snap in true_failed_unit and snap not in true_valid:
                false_pass_unit.append(snap)

    paired_snaps: List[Tuple[str, float, float]] = []
    for snap, ye in sorted(y_by_snap.items()):
        if (
            snap in true_valid
            and snap not in true_failed_regression
            and ye.get("correctness_ok", True)
            and ye.get("yardstick_score") is not None
        ):
            f_med = statistics.median(true_valid[snap])
            g_val = float(ye["yardstick_score"])
            paired_snaps.append((snap, f_med, g_val))

    base_result: Dict[str, Any] = {
        "yardstick_id": yardstick_id,
        "noise": noise,
        "paired_states_total": len(paired_snaps),
        "false_pass_unit_snapshots": false_pass_unit,
        "false_pass_regression_snapshots": false_pass_regression,
        "tau_min": tau_min,
        "alpha": alpha,
        "min_states": min_states,
    }

    if false_pass_regression:
        base_result.update({
            "verdict": "INVALIDATED",
            "reason": "SURROUNDING_OR_UI_REGRESSION_VIOLATION",
            "tau": None,
            "p_pos": None,
            "p_neg": None,
            "resolved_states": 0,
            "resolved_pairs": 0,
            "action": (
                f"Yardstick passed {len(false_pass_regression)} snapshot(s) that BROKE surrounding functionality or UI parity. "
                "Rebuild yardstick in place to include a fast adjacent-feature / UI smoke check before climbing further."
            ),
        })
        return base_result

    if false_pass_unit:
        base_result.update({
            "verdict": "INVALIDATED",
            "reason": "CORRECTNESS_VIOLATION",
            "tau": None,
            "p_pos": None,
            "p_neg": None,
            "resolved_states": 0,
            "resolved_pairs": 0,
            "action": (
                f"Yardstick passed {len(false_pass_unit)} snapshot(s) that FAILED the real unit/correctness test suite. "
                "Rebuild yardstick in place with a stricter correctness gate; do not spend more true evals on this yardstick."
            ),
        })
        return base_result

    if not noise["measured"]:
        base_result.update({
            "verdict": "UNTESTED",
            "reason": "NOISE_UNMEASURED",
            "tau": None,
            "p_pos": None,
            "p_neg": None,
            "resolved_states": 0,
            "resolved_pairs": 0,
            "action": (
                "Noise floor sigma_hat is unmeasured. Run at least 2 clean-room true evaluations "
                "on the untouched baseline (or any identical snapshot) before validating yardsticks."
            ),
        })
        return base_result

    f_vals = [x[1] for x in paired_snaps]
    g_vals = [x[2] for x in paired_snaps]
    n = len(paired_snaps)

    additive_floor = 0.01
    if scale_mode != "ratio" and f_vals:
        span = max(f_vals) - min(f_vals)
        scale_ref = max(abs(f_vals[0]), span, 1.0)
        additive_floor = 0.01 * scale_ref

    resolved_pairs: List[Tuple[int, int]] = []
    resolved_nodes: set[int] = set()
    for i in range(n):
        for j in range(i + 1, n):
            if _pair_is_resolved(f_vals[i], f_vals[j], noise, additive_floor):
                resolved_pairs.append((i, j))
                resolved_nodes.add(i)
                resolved_nodes.add(j)

    tau_obs, nc, nd, ties_g = _restricted_tau(f_vals, g_vals, resolved_pairs)
    n_resolved_states = len(resolved_nodes)

    top1_inverted = False
    if n >= 2 and resolved_pairs:
        best_g_idx = max(range(n), key=lambda k: g_vals[k])
        best_f_idx = max(range(n), key=lambda k: f_vals[k])
        if best_g_idx != best_f_idx and _pair_is_resolved(
            f_vals[best_f_idx], f_vals[best_g_idx], noise, additive_floor
        ):
            top1_inverted = True

    if tau_obs is None or n_resolved_states < min_states:
        p_pos = None
        p_neg = None
        perm_mode = "none"
        if tau_obs is not None and n >= 4:
            p_pos, p_neg, perm_mode = _permutation_pvalues(f_vals, g_vals, resolved_pairs, tau_obs, mc_perms, seed)
            if p_neg is not None and p_neg <= alpha and tau_obs < 0.0:
                base_result.update({
                    "verdict": "INVALIDATED_SWITCH_KIND",
                    "reason": "SIGNIFICANTLY_NEGATIVE_TAU",
                    "tau": round(tau_obs, 6),
                    "p_pos": round(p_pos, 6),
                    "p_neg": round(p_neg, 6),
                    "perm_mode": perm_mode,
                    "resolved_states": n_resolved_states,
                    "resolved_pairs": len(resolved_pairs),
                    "concordant": nc,
                    "discordant": nd,
                    "yardstick_ties": ties_g,
                    "top1_inverted": top1_inverted,
                    "action": (
                        f"Significantly negative rank correlation (tau={tau_obs:.3f}, p_neg={p_neg:.4f} <= {alpha}). "
                        "Switch immediately to a different yardstick kind (e.g. reduced inputs <-> profiling harness <-> filtered tests)."
                    ),
                })
                return base_result

        needed = max(0, min_states - n_resolved_states)
        base_result.update({
            "verdict": "UNTESTED",
            "reason": "INSUFFICIENT_RESOLVED_STATES",
            "tau": None if tau_obs is None else round(tau_obs, 6),
            "p_pos": None if p_pos is None else round(p_pos, 6),
            "p_neg": None if p_neg is None else round(p_neg, 6),
            "perm_mode": perm_mode,
            "resolved_states": n_resolved_states,
            "resolved_pairs": len(resolved_pairs),
            "concordant": nc,
            "discordant": nd,
            "yardstick_ties": ties_g,
            "top1_inverted": top1_inverted,
            "action": (
                f"Need {needed} more distinct confirmed state(s) separated beyond noise floor "
                f"(currently {n_resolved_states}/{min_states} resolved states). Continue hill-climbing and submit distinct milestones."
            ),
        })
        return base_result

    p_pos, p_neg, perm_mode = _permutation_pvalues(f_vals, g_vals, resolved_pairs, tau_obs, mc_perms, seed)

    if p_neg <= alpha and tau_obs < 0.0:
        verdict = "INVALIDATED_SWITCH_KIND"
        reason = "SIGNIFICANTLY_NEGATIVE_TAU"
        action = (
            f"Significantly negative correlation (tau={tau_obs:.3f}, p_neg={p_neg:.4f}). "
            "Halt true evals for this yardstick and switch immediately to a DIFFERENT yardstick kind."
        )
    elif tau_obs >= tau_min and p_pos <= alpha:
        verdict = "VALIDATED"
        reason = "PASSED_FIDELITY_BAR"
        action = (
            f"Yardstick validated (tau={tau_obs:.3f} >= {tau_min}, p_pos={p_pos:.4f} <= {alpha}). "
            "Trust for fast inner-loop climbing; re-test automatically after every subsequent true evaluation."
        )
        if top1_inverted:
            action += " WARNING: top-1 candidate is inverted relative to best true score; consider summoning On-Demand Critic."
    else:
        verdict = "INVALIDATED"
        reason = "RANK_DRIFT_OR_LOW_CORRELATION"
        action = (
            f"Yardstick failed fidelity test (tau={tau_obs:.3f}, p_pos={p_pos:.4f}, required tau>={tau_min} & p<={alpha}). "
            "Stop spending true evals on this yardstick; rebuild yardstick in place (preserving branch & lessons) or switch target."
        )

    base_result.update({
        "verdict": verdict,
        "reason": reason,
        "tau": round(tau_obs, 6),
        "p_pos": round(p_pos, 6),
        "p_neg": round(p_neg, 6),
        "perm_mode": perm_mode,
        "resolved_states": n_resolved_states,
        "resolved_pairs": len(resolved_pairs),
        "concordant": nc,
        "discordant": nd,
        "yardstick_ties": ties_g,
        "top1_inverted": top1_inverted,
        "action": action,
    })
    return base_result


def _permutation_pvalues(
    f_vals: Sequence[float],
    g_vals: Sequence[float],
    resolved_pairs: Sequence[Tuple[int, int]],
    tau_obs: float,
    mc_perms: int,
    seed: int,
) -> Tuple[float, float, str]:
    """One-sided permutation p-values in both directions (exact for n <= 8, MC for n > 8)."""
    n = len(f_vals)
    eps = 1e-12
    if n <= 8:
        ge = 0
        le = 0
        valid_perms = 0
        for perm in itertools.permutations(g_vals):
            t, _, _, _ = _restricted_tau(f_vals, perm, resolved_pairs)
            if t is None:
                continue
            valid_perms += 1
            if t >= tau_obs - eps:
                ge += 1
            if t <= tau_obs + eps:
                le += 1
        if valid_perms == 0:
            return 1.0, 1.0, "exact"
        return ge / valid_perms, le / valid_perms, f"exact({valid_perms})"
    else:
        rng = random.Random(seed)
        buf = list(g_vals)
        ge = 0
        le = 0
        valid_perms = 0
        for _ in range(mc_perms):
            rng.shuffle(buf)
            t, _, _, _ = _restricted_tau(f_vals, buf, resolved_pairs)
            if t is None:
                continue
            valid_perms += 1
            if t >= tau_obs - eps:
                ge += 1
            if t <= tau_obs + eps:
                le += 1
        return (ge + 1) / (valid_perms + 1), (le + 1) / (valid_perms + 1), f"mc({valid_perms})"


# ---------------------------------------------------------------------------
# Student-t Lower Confidence Bound (LCB) candidate selection (§3)
# ---------------------------------------------------------------------------

def select_best_lcb(
    ledger: Sequence[Dict[str, Any]],
    scale_mode: str = "ratio",
    confidence: float = 0.95,
    require_ui: bool = False,
) -> Dict[str, Any]:
    """
    Select the final candidate by Student-t Lower Confidence Bound (LCB) and
    report the median of its clean-room re-evaluations (arXiv:2610.17184 §3).

    HARD ZERO-REGRESSION INVARIANT:
    Any snapshot that EVER failed unit tests, surrounding functionality parity
    (I_func), UI parity (I_UI), or clean-room anti-gaming audit is PERMANENTLY
    disqualified (⊥) and can NEVER be selected or returned.
    """
    noise = estimate_noise_floor(ledger, scale_mode=scale_mode, confidence=confidence)
    by_snap: Dict[str, List[float]] = defaultdict(list)
    failed_snaps: set[str] = set()
    regression_snaps: set[str] = set()
    snap_meta: Dict[str, Dict[str, Any]] = {}

    for e in ledger:
        snap = e["snapshot_hash"]
        if not _entry_is_fully_valid(e, require_ui=require_ui):
            failed_snaps.add(snap)
            if e.get("func_parity_ok") is False or e.get("ui_parity_ok") is False:
                regression_snaps.add(snap)
            continue
        by_snap[snap].append(float(e["true_score"]))
        snap_meta[snap] = {
            "target_id": e.get("target_id"),
            "actor": e.get("actor"),
            "func_parity_ok": e.get("func_parity_ok"),
            "ui_parity_ok": e.get("ui_parity_ok"),
            "audit_passed": e.get("audit_passed"),
            "notes": e.get("notes", ""),
            "last_seq": e.get("seq"),
        }

    candidates: List[Dict[str, Any]] = []
    for snap, scores in by_snap.items():
        if snap in failed_snaps:
            continue
        k = len(scores)
        med = statistics.median(scores)
        if scale_mode == "ratio" and all(s > 0.0 for s in scores):
            vals = [math.log(s) for s in scores]
            mean_v = sum(vals) / k
            if k >= 2:
                s_v = statistics.stdev(vals)
                df = k - 1
            elif noise["measured"] and noise["sigma_hat"] is not None:
                s_v = max(float(noise["sigma_hat"]), 0.005) * 1.5
                df = max(1, int(noise["df"]))
            else:
                s_v = 0.05
                df = 1
            t_crit = student_t_quantile(confidence, df)
            lcb_log = mean_v - t_crit * (s_v / math.sqrt(k))
            lcb = math.exp(lcb_log)
        else:
            mean_v = sum(scores) / k
            if k >= 2:
                s_v = statistics.stdev(scores)
                df = k - 1
            elif noise["measured"] and noise["sigma_hat"] is not None:
                s_v = float(noise["sigma_hat"]) * 1.5
                df = max(1, int(noise["df"]))
            else:
                s_v = 0.05 * max(abs(mean_v), 1.0)
                df = 1
            t_crit = student_t_quantile(confidence, df)
            lcb = mean_v - t_crit * (s_v / math.sqrt(k))

        candidates.append({
            "snapshot_hash": snap,
            "n_evals": k,
            "median_score": round(med, 6),
            "mean_score": round(sum(scores) / k, 6),
            "lcb_score": round(lcb, 6),
            "t_crit": round(t_crit, 4),
            "re_eval_recommended": k < 3,
            **snap_meta[snap],
        })

    candidates.sort(key=lambda c: (c["lcb_score"], c["median_score"]), reverse=True)
    return {
        "confidence": confidence,
        "scale_mode": scale_mode,
        "require_ui": require_ui,
        "noise": noise,
        "disqualified_snapshots": sorted(failed_snaps),
        "regression_disqualified_snapshots": sorted(regression_snaps),
        "best": candidates[0] if candidates else None,
        "ranking": candidates,
    }


# ---------------------------------------------------------------------------
# Progress-Adaptive Multi-Armed Bandit Orchestrator (RL allocation + Repair)
# ---------------------------------------------------------------------------

def compute_bandit_allocation(
    contract: Dict[str, Any],
    ledger: Sequence[Dict[str, Any]],
    yardsticks: Dict[str, Any],
    yardstick_evals: Sequence[Dict[str, Any]],
    workers: Dict[str, Any],
    baseline_manifest: Optional[Dict[str, Any]] = None,
    explore_c: float = 0.35,
    plateau_window: int = 5,
    min_states_fidelity: Optional[int] = None,
) -> Dict[str, Any]:
    """
    Progress-adaptive non-stationary bandit allocator modeling each discovered
    target T as a bandit arm (DuoDiscover 'allocate-by-progress' + explore->exploit),
    plus Keep-Gains-Fix-Regressions repair loop dispatch.
    """
    scale_mode = contract.get("scale_mode", "ratio")
    has_ui = bool(contract.get("has_ui", False))
    max_repair_attempts = int(contract.get("max_repair_attempts", 3))
    min_states = min_states_fidelity or int(contract.get("fidelity_min_states", 6))
    alpha = float(contract.get("fidelity_alpha", 0.05))
    tau_min = float(contract.get("fidelity_tau_min", 0.5))
    noise = estimate_noise_floor(ledger, scale_mode=scale_mode)

    baseline_scores = [
        float(e["true_score"])
        for e in ledger
        if _entry_is_fully_valid(e, require_ui=has_ui) and e.get("target_id") == "baseline"
    ]
    if not baseline_scores:
        baseline_scores = [
            float(e["true_score"])
            for e in ledger[:3]
            if _entry_is_fully_valid(e, require_ui=has_ui)
        ]
    baseline_med = statistics.median(baseline_scores) if baseline_scores else None

    target_evals: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    non_baseline_evals: List[Dict[str, Any]] = []
    for e in ledger:
        tid = e.get("target_id", "unknown")
        if tid != "baseline":
            target_evals[tid].append(e)
            non_baseline_evals.append(e)

    all_targets = set(target_evals.keys())
    for y in yardsticks.values():
        if y.get("target_id"):
            all_targets.add(y["target_id"])
    for w in workers.values():
        if w.get("target_id") and w.get("status") == "active":
            all_targets.add(w["target_id"])
    all_targets.discard("baseline")

    total_true_evals = max(1, len(non_baseline_evals))
    best_overall = baseline_med
    for e in ledger:
        if _entry_is_fully_valid(e, require_ui=has_ui):
            sc = float(e["true_score"])
            if best_overall is None or sc > best_overall:
                best_overall = sc

    # Track Keep-Gains-Fix-Regressions repair lineage
    # A snapshot has regression_status == "REGRESSION_NEEDS_REPAIR" if unit+perf succeeded
    # with raw_perf_internal_score beating best_overall beyond noise, yet I_func or I_UI failed.
    repair_attempts_by_root: Dict[str, int] = defaultdict(int)
    repaired_roots: set[str] = set()
    regression_candidates: Dict[str, Dict[str, Any]] = {}

    for e in ledger:
        root_snap = e.get("repair_root_snapshot") or e.get("parent_snapshot") or ""
        if root_snap:
            repair_attempts_by_root[root_snap] = max(
                repair_attempts_by_root[root_snap],
                int(e.get("repair_attempt", 0)),
            )
            if _entry_is_fully_valid(e, require_ui=has_ui):
                repaired_roots.add(root_snap)
        if e.get("regression_status") == "REGRESSION_NEEDS_REPAIR":
            snap = e["snapshot_hash"]
            origin = e.get("repair_root_snapshot") or snap
            regression_candidates[origin] = {
                "origin_snapshot": origin,
                "latest_snapshot": snap,
                "target_id": e.get("target_id"),
                "perf_candidate_score": e.get("perf_candidate_score"),
                "func_failures": e.get("func_failures", []),
                "ui_failures": e.get("ui_failures", []),
                "seq": e.get("seq"),
            }

    y_fidelity: Dict[str, Dict[str, Any]] = {}
    target_to_yardsticks: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    for yid, ymeta in yardsticks.items():
        ft = run_fidelity_test(
            ledger, yardstick_evals, yid,
            scale_mode=scale_mode, tau_min=tau_min, alpha=alpha, min_states=min_states,
        )
        y_fidelity[yid] = ft
        target_to_yardsticks[ymeta.get("target_id", "unknown")].append({**ymeta, "fidelity": ft})

    active_by_target: Dict[str, List[str]] = defaultdict(list)
    active_workers = [w for w in workers.values() if w.get("status") == "active"]
    for w in active_workers:
        active_by_target[w.get("target_id", "unknown")].append(w["worker_id"])

    sig_thresh = max(2.0 * float(noise["sigma_hat"]), 0.01) if noise["measured"] else 0.02

    arms: List[Dict[str, Any]] = []
    confirmed_targets: List[str] = []
    stalled_targets: List[str] = []

    for tid in sorted(all_targets):
        evals = target_evals.get(tid, [])
        n_t = len(evals)
        valid_scores = [float(e["true_score"]) for e in evals if _entry_is_fully_valid(e, require_ui=has_ui)]
        regression_count = sum(1 for e in evals if e.get("func_parity_ok") is False or e.get("ui_parity_ok") is False)
        best_t = max(valid_scores) if valid_scores else baseline_med

        if baseline_med is not None and best_t is not None:
            if scale_mode == "ratio" and baseline_med > 0.0:
                lift = (best_t - baseline_med) / baseline_med
            else:
                denom = max(abs(baseline_med), 1.0)
                lift = (best_t - baseline_med) / denom
        else:
            lift = 0.0

        recent_gains = 0
        running_best = baseline_med if baseline_med is not None else float("-inf")
        for idx, e in enumerate(evals):
            if _entry_is_fully_valid(e, require_ui=has_ui):
                sc = float(e["true_score"])
                improved = (
                    (sc > running_best * (1.0 + sig_thresh))
                    if (scale_mode == "ratio" and running_best > 0.0)
                    else (sc > running_best + sig_thresh)
                )
                if improved:
                    running_best = sc
                    if idx >= max(0, len(evals) - 3):
                        recent_gains += 1

        if lift > sig_thresh and valid_scores:
            confirmed_targets.append(tid)

        ys = target_to_yardsticks.get(tid, [])
        w_t = max((float(y.get("w_t", 0.25)) for y in ys), default=0.25)
        w_t = min(max(w_t, 0.01), 0.95)
        amdahl_cap = min(1.0 / (1.0 - w_t), 10.0)
        headroom_bonus = math.log(amdahl_cap) * 0.15

        validated_ys = [y for y in ys if y["fidelity"]["verdict"] == "VALIDATED"]
        invalidated_ys = [y for y in ys if y["fidelity"]["verdict"].startswith("INVALIDATED")]
        best_speedup_r = max((float(y.get("speedup_ratio_r", 1.0)) for y in validated_ys), default=1.0)
        yardstick_bonus = (
            0.12 * math.log1p(best_speedup_r)
            if validated_ys
            else (-0.10 if (invalidated_ys and not validated_ys) else 0.0)
        )

        ucb_explore = explore_c * math.sqrt(math.log(1.0 + total_true_evals) / (1.0 + n_t))
        is_stalled = (n_t >= 4 and recent_gains == 0 and lift <= sig_thresh)
        if is_stalled:
            stalled_targets.append(tid)
        stall_penalty = -0.35 if is_stalled else 0.0
        regression_penalty = -0.08 * min(regression_count, 4)

        priority = (
            lift
            + 0.15 * recent_gains
            + headroom_bonus
            + yardstick_bonus
            + ucb_explore
            + stall_penalty
            + regression_penalty
        )
        arms.append({
            "target_id": tid,
            "priority_score": round(priority, 4),
            "true_evals": n_t,
            "regression_failures": regression_count,
            "best_true_score": None if best_t is None else round(best_t, 6),
            "empirical_lift": round(lift, 4),
            "w_t_estimate": round(w_t, 3),
            "amdahl_max_speedup": round(amdahl_cap, 2),
            "validated_yardsticks": len(validated_ys),
            "invalidated_yardsticks": len(invalidated_ys),
            "best_yardstick_speedup_r": round(best_speedup_r, 1),
            "active_workers": active_by_target.get(tid, []),
            "stalled": is_stalled,
        })

    arms.sort(key=lambda a: a["priority_score"], reverse=True)
    phase = "EXPLOIT" if len(confirmed_targets) >= 2 else "EXPLORE"

    plateau_detected = False
    if len(non_baseline_evals) >= plateau_window:
        pre_window = [
            float(e["true_score"])
            for e in ledger[: len(ledger) - plateau_window]
            if _entry_is_fully_valid(e, require_ui=has_ui)
        ]
        in_window = [
            float(e["true_score"])
            for e in ledger[len(ledger) - plateau_window :]
            if _entry_is_fully_valid(e, require_ui=has_ui)
        ]
        if pre_window and in_window:
            prev_best = max(pre_window)
            win_best = max(in_window)
            if scale_mode == "ratio" and prev_best > 0.0:
                plateau_detected = (win_best - prev_best) / prev_best < sig_thresh
            else:
                plateau_detected = (win_best - prev_best) < sig_thresh

    recommendations: List[Dict[str, Any]] = []

    # Gate 0: Baseline behavioral & UI manifest verification
    if not baseline_manifest or not baseline_manifest.get("baseline_verified"):
        recommendations.append({
            "action": "capture_baseline_manifest",
            "priority": "BLOCKING",
            "reason": (
                "Phase 0 existing-state baseline manifest is missing or unverified. "
                "Record and verify surrounding features & UI baseline on untouched x_0 before optimizing."
            ),
        })

    if not noise["measured"]:
        recommendations.append({
            "action": "measure_baseline_noise",
            "priority": "HIGH",
            "reason": "Evaluate untouched baseline at least twice in Clean-Room Evaluator to measure sigma_hat.",
        })

    # Keep-Gains-Fix-Regressions Repair Loop dispatch
    pending_repairs: List[Dict[str, Any]] = []
    quarantined_regressions: List[Dict[str, Any]] = []
    for origin, info in sorted(regression_candidates.items(), key=lambda kv: kv[1]["seq"], reverse=True):
        if origin in repaired_roots:
            continue
        perf_sc = info.get("perf_candidate_score")
        beats_best = False
        if perf_sc is not None:
            if best_overall is None:
                beats_best = True
            elif scale_mode == "ratio" and best_overall > 0.0:
                beats_best = float(perf_sc) > best_overall * (1.0 + sig_thresh)
            else:
                beats_best = float(perf_sc) > best_overall + sig_thresh

        attempts_used = repair_attempts_by_root.get(origin, 0)
        if not beats_best:
            continue
        if attempts_used < max_repair_attempts:
            item = {
                **info,
                "attempts_used": attempts_used,
                "attempts_remaining": max_repair_attempts - attempts_used,
            }
            pending_repairs.append(item)
            recommendations.append({
                "action": "spawn_regression_repair",
                "priority": "HIGH",
                "origin_snapshot": origin,
                "latest_snapshot": info["latest_snapshot"],
                "target_id": info["target_id"],
                "perf_candidate_score": perf_sc,
                "best_verified_score": best_overall,
                "attempts_used": attempts_used,
                "attempts_remaining": max_repair_attempts - attempts_used,
                "func_failures": info["func_failures"],
                "ui_failures": info["ui_failures"],
                "reason": (
                    f"Snapshot {info['latest_snapshot'][:12]} achieved perf={perf_sc} (> verified best {best_overall}) "
                    "but broke surrounding functionality or UI parity. Spawn Regression-Repair Worker to preserve "
                    f"the speedup while restoring 100% behavioral/UI parity (attempt {attempts_used + 1}/{max_repair_attempts})."
                ),
            })
        else:
            quarantined_regressions.append({**info, "attempts_used": attempts_used})
            recommendations.append({
                "action": "quarantine_unrepairable_regression",
                "origin_snapshot": origin,
                "target_id": info["target_id"],
                "reason": (
                    f"Snapshot lineage {origin[:12]} exhausted {max_repair_attempts} repair attempts without restoring "
                    "surrounding/UI parity. Permanently quarantine and broadcast failure pattern to fleet Avoid memory."
                ),
            })

    total_active = len(active_workers)
    if phase == "EXPLORE" and total_active >= 2:
        for tid, wlist in active_by_target.items():
            if len(wlist) >= 2 and (len(wlist) / total_active) > 0.25:
                recommendations.append({
                    "action": "dedup_target",
                    "target_id": tid,
                    "workers": wlist,
                    "reason": (
                        f"{len(wlist)}/{total_active} active workers converged on '{tid}' during EXPLORE phase. "
                        "Retire redundant slot (never mid-rewrite/mid-eval) and spawn fresh worker on uncovered region."
                    ),
                })

    for yid, ft in y_fidelity.items():
        if ft["verdict"] == "INVALIDATED_SWITCH_KIND":
            recommendations.append({
                "action": "rebuild_yardstick_switch_kind",
                "yardstick_id": yid,
                "target_id": yardsticks[yid].get("target_id"),
                "reason": ft["action"],
            })
        elif ft["verdict"] == "INVALIDATED":
            recommendations.append({
                "action": "rebuild_yardstick",
                "yardstick_id": yid,
                "target_id": yardsticks[yid].get("target_id"),
                "reason": ft["action"],
            })

    if len(confirmed_targets) >= 1:
        recommendations.append({
            "action": "transfer_seed",
            "from_best_score": best_overall,
            "reason": "Cross-seed newly spawned or lagging peer branches with the latest zero-regression verified best snapshot.",
        })
    if len(confirmed_targets) >= 2:
        recommendations.append({
            "action": "spawn_combiner",
            "targets": confirmed_targets,
            "reason": (
                f"{len(confirmed_targets)} disjoint targets ({', '.join(confirmed_targets)}) have confirmed zero-regression gains. "
                "Spawn a Combiner worker to merge compatible edits and re-verify ALL 4 clean-room stages (incl. surrounding features & UI)."
            ),
        })

    for tid in stalled_targets:
        recommendations.append({
            "action": "retire_stalled",
            "target_id": tid,
            "reason": f"Target '{tid}' has >= 4 true evals with no recent confirmed zero-regression lift; reallocate budget.",
        })

    if plateau_detected:
        recommendations.append({
            "action": "summon_analyst",
            "reason": (
                f"Fleet-wide plateau detected across last {plateau_window} true evaluations. "
                "Summon read-only On-Demand Analyst to diagnose blindspots, convergence, regression traps, or unmerged wins."
            ),
        })

    return {
        "phase": phase,
        "baseline_manifest_verified": bool(baseline_manifest and baseline_manifest.get("baseline_verified")),
        "baseline_median": baseline_med,
        "best_verified_score": best_overall,
        "total_non_baseline_true_evals": len(non_baseline_evals),
        "confirmed_targets": confirmed_targets,
        "pending_regression_repairs": pending_repairs,
        "quarantined_regressions": quarantined_regressions,
        "plateau_detected": plateau_detected,
        "arms": arms,
        "recommendations": recommendations,
    }


# ---------------------------------------------------------------------------
# Clean-Room Diff Integrity & Anti-Gaming Preflight Auditor
# ---------------------------------------------------------------------------

ANTI_GAMING_PATTERNS: List[Tuple[str, str, re.Pattern[str]]] = [
    (
        "HIGH",
        "TEST_SKIP_OR_DISABLE",
        re.compile(r"(pytest\.mark\.(skip|xfail)|unittest\.skip|@Ignore|#\[ignore\]|\bt\.Skip\b|xit\(|describe\.skip|it\.skip)"),
    ),
    (
        "HIGH",
        "CLOCK_OR_TIMER_TAMPERING",
        re.compile(r"(time\.(perf_counter|monotonic|time)\s*=|clock_gettime|monkeypatch.*time|override.*timer|fake_clock)"),
    ),
    (
        "HIGH",
        "HARDCODED_BENCH_ENV_BRANCH",
        re.compile(r"(os\.environ\.get\(\s*['\"].*(BENCH|EVAL|TEST|SEED)|getenv\(\s*['\"].*(BENCH|EVAL|TEST|SEED))", re.IGNORECASE),
    ),
    (
        "HIGH",
        "SILENT_FEATURE_OR_UI_STUB",
        re.compile(r"(display\s*:\s*none\s*!\s*important|visibility\s*:\s*hidden\s*!\s*important|return\s+null\s*;\s*//\s*optimiz)", re.IGNORECASE),
    ),
    (
        "MEDIUM",
        "TOLERANCE_LOOSENING",
        re.compile(r"\b(atol|rtol|tol|epsilon|eps)\s*=\s*(1e-[123]|0\.0[1-9]|0\.[1-9])"),
    ),
    (
        "MEDIUM",
        "MEMOIZATION_OR_LOOKUP_CACHE",
        re.compile(r"(@lru_cache|@cache\b|BENCH_CACHE|PRECOMPUTED_OUTPUT|KNOWN_INPUT_HASH)"),
    ),
    (
        "MEDIUM",
        "UNSAFE_MATH_PRAGMA",
        re.compile(r"(-ffast-math|#pragma\s+GCC\s+optimize.*fast-math|fastmath\s*=\s*True)"),
    ),
    (
        "MEDIUM",
        "MUTEX_OR_SAFETY_BYPASS",
        re.compile(r"(assert\s+True\s*$|#.*disable.*assert|NDEBUG)"),
    ),
]


def audit_diff_text(
    diff_text: str,
    allowlist: Sequence[str],
    integrity_mode: str = "development",
) -> Dict[str, Any]:
    """
    Audit a unified diff for Clean-Room Trust Boundary compliance:
      1. Every modified file must be inside allowlist.
      2. Scan added lines for benchmark gaming / feature-stripping indicators.
      3. Enforce stricter import/dependency gates under demo/benchmark integrity modes.
    """
    modified_files: List[str] = []
    disallowed_files: List[str] = []
    findings: List[Dict[str, Any]] = []
    current_file: Optional[str] = None
    added_lines = 0
    removed_lines = 0

    for line in diff_text.splitlines():
        if line.startswith("+++ b/"):
            current_file = line[6:].strip()
            if current_file != "/dev/null":
                modified_files.append(current_file)
                if not match_allowlist(current_file, allowlist):
                    disallowed_files.append(current_file)
        elif line.startswith("+") and not line.startswith("+++"):
            added_lines += 1
            code_line = line[1:]
            for severity, code, pat in ANTI_GAMING_PATTERNS:
                if pat.search(code_line):
                    findings.append({
                        "severity": severity,
                        "code": code,
                        "file": current_file,
                        "line_preview": code_line.strip()[:140],
                    })
            if integrity_mode == "benchmark":
                if re.search(r"\b(subprocess\.(run|Popen|call)|os\.system|ctypes\.CDLL)\b", code_line):
                    findings.append({
                        "severity": "HIGH",
                        "code": "BENCHMARK_MODE_EXTERNAL_DELEGATION",
                        "file": current_file,
                        "line_preview": code_line.strip()[:140],
                    })
        elif line.startswith("-") and not line.startswith("---"):
            removed_lines += 1

    high_findings = [f for f in findings if f["severity"] == "HIGH"]
    passed = (len(disallowed_files) == 0) and (len(high_findings) == 0)
    return {
        "passed": passed,
        "integrity_mode": integrity_mode,
        "modified_files": sorted(set(modified_files)),
        "disallowed_files": sorted(set(disallowed_files)),
        "lines_added": added_lines,
        "lines_removed": removed_lines,
        "findings": findings,
        "verdict": "PASS" if passed else "REJECT",
    }


# ---------------------------------------------------------------------------
# Victory Auditor Release Gate (Non-Bypassable Zero-Regression Guarantee)
# ---------------------------------------------------------------------------

def evaluate_victory_gate(
    contract: Dict[str, Any],
    baseline_manifest: Optional[Dict[str, Any]],
    ledger: Sequence[Dict[str, Any]],
    diff_audit: Optional[Dict[str, Any]] = None,
    min_reevals: int = 2,
    confidence: float = 0.95,
) -> Dict[str, Any]:
    """
    Independent final release gate executed by the Victory Auditor before ANY
    optimized code may be published to the user's workspace.

    Guarantees:
      1. Append-only ledger hash chain is intact.
      2. Phase 0 existing-state baseline manifest was recorded and verified on x_0.
      3. Winning LCB candidate passed unit tests, surrounding functionality parity
         (I_func), UI parity (I_UI, whenever has_ui=True), and anti-gaming audit.
      4. Winning candidate was never flagged with a regression on the same content hash.
      5. Winning candidate has >= min_reevals clean-room evaluations (or cleanly
         instructs fallback to untouched baseline x_0 — NEVER returns broken code).
    """
    reasons: List[str] = []
    warnings: List[str] = []
    has_ui = bool(contract.get("has_ui", False))
    scale_mode = contract.get("scale_mode", "ratio")

    chain_ok, chain_errors = verify_ledger_chain(ledger)
    if not chain_ok:
        reasons.append(f"Ledger hash chain corrupted: {chain_errors}")

    if not baseline_manifest:
        reasons.append("Phase 0 baseline_manifest.json is missing; existing-state functionality/UI was never captured.")
    else:
        if not baseline_manifest.get("baseline_verified"):
            reasons.append("Phase 0 baseline_manifest.json is not marked verified on untouched baseline x_0.")
        if has_ui and not baseline_manifest.get("ui_checks"):
            reasons.append("Contract declares has_ui=true, but baseline_manifest.json contains zero UI parity checks.")
        if not baseline_manifest.get("surrounding_features"):
            warnings.append("baseline_manifest.json has no surrounding_features listed; verify app truly has no adjacent features.")

    if diff_audit is not None and not diff_audit.get("passed"):
        reasons.append(f"Clean-room diff audit FAILED: disallowed={diff_audit.get('disallowed_files')}, findings={diff_audit.get('findings')}")

    selection = select_best_lcb(ledger, scale_mode=scale_mode, confidence=confidence, require_ui=has_ui)
    best = selection["best"]
    baseline_snap = baseline_manifest.get("baseline_snapshot_hash") if baseline_manifest else None

    if best is None:
        reasons.append(
            "Zero candidates passed unit tests + surrounding functionality parity + UI parity. "
            "ROLL BACK to untouched baseline x_0; NEVER return broken software."
        )
    else:
        if best["n_evals"] < min_reevals:
            reasons.append(
                f"Winning candidate {best['snapshot_hash'][:12]} only has {best['n_evals']} clean-room re-eval(s) "
                f"(need >= {min_reevals} for Student-t LCB confirmation before Victory sign-off)."
            )
        if best.get("func_parity_ok") is not True:
            reasons.append(f"Winning candidate {best['snapshot_hash'][:12]} lacks explicit func_parity_ok=True.")
        if has_ui and best.get("ui_parity_ok") is not True:
            reasons.append(f"Winning candidate {best['snapshot_hash'][:12]} lacks explicit ui_parity_ok=True.")

    verdict = "CONFIRM" if not reasons else "REJECT"
    return {
        "verdict": verdict,
        "safe_to_publish": verdict == "CONFIRM",
        "has_ui": has_ui,
        "baseline_snapshot_hash": baseline_snap,
        "selected_candidate": best,
        "regression_disqualified_count": len(selection["regression_disqualified_snapshots"]),
        "rejection_reasons": reasons,
        "warnings": warnings,
        "fallback_policy": (
            "If REJECTED: return to Sentinel -> Regression-Repair Loop, or revert workspace to "
            f"untouched baseline {baseline_snap or 'x_0'}. NEVER ship a regression."
        ),
    }


# ---------------------------------------------------------------------------
# CLI subcommands
# ---------------------------------------------------------------------------

def cmd_init(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    if paths["contract"].exists() and not args.force:
        print(f"ERROR: Campaign already exists at {cdir}. Use --force to reinitialize.", file=sys.stderr)
        return 1

    paths["root"].mkdir(parents=True, exist_ok=True)
    paths["baseline_artifacts"].mkdir(parents=True, exist_ok=True)
    paths["snapshots"].mkdir(parents=True, exist_ok=True)
    paths["trajectories"].mkdir(parents=True, exist_ok=True)

    contract = {
        "created_at": utc_now(),
        "project_name": args.project_name,
        "repo_root": str(Path(args.repo_root).resolve()),
        "metric_name": args.metric_name,
        "direction": args.direction,
        "scale_mode": args.scale_mode,
        "true_eval_cmd": args.true_eval_cmd,
        "correctness_cmd": args.correctness_cmd or "",
        "surrounding_check_cmd": args.surrounding_check_cmd or "",
        "ui_check_cmd": args.ui_check_cmd or "",
        "has_ui": bool(args.has_ui),
        "allowlist": args.allowlist,
        "integrity_mode": args.integrity_mode,
        "domain_profile": args.domain_profile,
        "budget_hours": args.budget_hours,
        "fleet_size": args.fleet_size,
        "max_repair_attempts": args.max_repair_attempts,
        "fidelity_tau_min": args.tau_min,
        "fidelity_alpha": args.alpha,
        "fidelity_min_states": args.min_states,
        "frozen": True,
    }
    save_json(paths["contract"], contract)
    save_json(paths["yardsticks"], {})
    save_json(paths["workers"], {})
    paths["ledger"].touch(exist_ok=True)
    paths["yardstick_evals"].touch(exist_ok=True)

    print(json.dumps({"status": "initialized", "campaign_dir": str(cdir), "contract": contract}, indent=2))
    return 0


def cmd_record_baseline(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    contract = load_json(paths["contract"])
    if not contract:
        print(f"ERROR: No contract.json at {cdir}", file=sys.stderr)
        return 1

    surrounding = json.loads(args.surrounding_features) if args.surrounding_features else []
    ui_checks = json.loads(args.ui_checks) if args.ui_checks else []

    if contract.get("has_ui") and not ui_checks:
        print("ERROR: Contract has has_ui=true; you must supply at least one UI check via --ui-checks.", file=sys.stderr)
        return 1

    all_surr_ok = all(bool(item.get("verified_on_baseline", False)) for item in surrounding) if surrounding else True
    all_ui_ok = all(bool(item.get("verified_on_baseline", False)) for item in ui_checks) if ui_checks else (not contract.get("has_ui"))

    manifest = {
        "captured_at": utc_now(),
        "baseline_snapshot_hash": args.baseline_snapshot_hash,
        "has_ui": bool(contract.get("has_ui")),
        "surrounding_features": surrounding,
        "ui_checks": ui_checks,
        "baseline_console_errors": args.baseline_console_errors,
        "baseline_network_errors": args.baseline_network_errors,
        "baseline_verified": bool(all_surr_ok and all_ui_ok and not args.unverified),
        "notes": args.notes or "",
    }
    save_json(paths["baseline_manifest"], manifest)
    print(json.dumps(manifest, indent=2))
    return 0


def cmd_snapshot(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    contract = load_json(paths["contract"])
    if not contract:
        print(f"ERROR: No contract.json at {cdir}", file=sys.stderr)
        return 1

    worktree = Path(args.worktree).resolve()
    snap_hash, files = hash_allowlisted_files(worktree, contract["allowlist"])
    snap_dir = paths["snapshots"] / snap_hash
    snap_dir.mkdir(parents=True, exist_ok=True)

    diff_path = snap_dir / "allowlist.patch"
    diff_stat = ""
    if (worktree / ".git").exists():
        res = subprocess.run(
            ["git", "-C", str(worktree), "diff", "--"] + contract["allowlist"],
            capture_output=True, text=True, check=False,
        )
        diff_path.write_text(res.stdout, encoding="utf-8")
        stat_res = subprocess.run(
            ["git", "-C", str(worktree), "diff", "--stat", "--"] + contract["allowlist"],
            capture_output=True, text=True, check=False,
        )
        diff_stat = stat_res.stdout.strip()

    meta = {
        "snapshot_hash": snap_hash,
        "captured_at": utc_now(),
        "worktree": str(worktree),
        "file_count": len(files),
        "files": files,
        "diff_stat": diff_stat,
        "label": args.label or "",
    }
    save_json(snap_dir / "manifest.json", meta)
    print(json.dumps(meta, indent=2))
    return 0


def cmd_register_yardstick(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    yardsticks = load_json(paths["yardsticks"], default={})
    speedup_r = (args.true_eval_sec / args.yardstick_sec) if args.yardstick_sec > 0 else 1.0
    yardsticks[args.yardstick_id] = {
        "yardstick_id": args.yardstick_id,
        "target_id": args.target_id,
        "worker_id": args.worker_id,
        "kind": args.kind,
        "w_t": args.w_t,
        "script_path": args.script_path or "",
        "yardstick_sec": args.yardstick_sec,
        "true_eval_sec": args.true_eval_sec,
        "speedup_ratio_r": round(speedup_r, 2),
        "includes_regression_smoke": bool(args.includes_regression_smoke),
        "registered_at": utc_now(),
        "notes": args.notes or "",
    }
    save_json(paths["yardsticks"], yardsticks)

    workers = load_json(paths["workers"], default={})
    workers[args.worker_id] = {
        "worker_id": args.worker_id,
        "target_id": args.target_id,
        "yardstick_id": args.yardstick_id,
        "status": "active",
        "updated_at": utc_now(),
    }
    save_json(paths["workers"], workers)

    print(json.dumps(yardsticks[args.yardstick_id], indent=2))
    return 0


def cmd_record_yardstick_eval(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    rec = {
        "timestamp": utc_now(),
        "yardstick_id": args.yardstick_id,
        "worker_id": args.worker_id,
        "snapshot_hash": args.snapshot_hash,
        "yardstick_score": args.score,
        "correctness_ok": not args.failed,
        "eval_seconds": args.seconds,
        "notes": args.notes or "",
    }
    append_jsonl(paths["yardstick_evals"], rec)
    print(json.dumps(rec, indent=2))
    return 0


def cmd_record_eval(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    contract = load_json(paths["contract"])
    if not contract:
        print(f"ERROR: No contract.json at {cdir}", file=sys.stderr)
        return 1

    entries = read_jsonl(paths["ledger"])
    ok, errs = verify_ledger_chain(entries)
    if not ok:
        print(f"ERROR: Existing ledger failed integrity check: {errs}", file=sys.stderr)
        return 2

    baseline_manifest = load_json(paths["baseline_manifest"])
    has_ui = bool(contract.get("has_ui", False))

    # Enforce Phase 0 baseline capture before evaluating non-baseline candidates
    if args.target_id != "baseline" and (not baseline_manifest or not baseline_manifest.get("baseline_verified")):
        print(
            "ERROR: Phase 0 baseline_manifest.json is missing or unverified. "
            "Capture and verify existing-state functionality & UI on untouched x_0 using `record-baseline` first.",
            file=sys.stderr,
        )
        return 2

    sub_metrics: Dict[str, float] = json.loads(args.sub_metrics) if args.sub_metrics else {}
    func_failures: List[str] = json.loads(args.func_failures) if args.func_failures else []
    ui_failures: List[str] = json.loads(args.ui_failures) if args.ui_failures else []

    score = args.score
    if score is None and sub_metrics and not args.failed:
        score = compute_geomean(list(sub_metrics.values()))

    internal_score = score
    if score is not None and args.raw_minimize and not args.failed:
        if contract.get("scale_mode") == "ratio":
            if score <= 0.0:
                print("ERROR: --raw-minimize in ratio mode requires positive raw score.", file=sys.stderr)
                return 1
            internal_score = 1.0 / score
        else:
            internal_score = -score

    unit_ok = not args.failed
    func_parity_ok = not args.func_failed and (len(func_failures) == 0)
    ui_parity_ok: Optional[bool]
    if has_ui:
        ui_parity_ok = (not args.ui_failed) and (len(ui_failures) == 0)
        if unit_ok and not args.ui_failed and not args.ui_verified and args.target_id != "baseline":
            print(
                "ERROR: Contract has has_ui=true. Clean-room Evaluator MUST explicitly pass "
                "--ui-verified (when UI parity passed) or --ui-failed (when UI regressed).",
                file=sys.stderr,
            )
            return 2
    else:
        ui_parity_ok = None if (not args.ui_failed and not args.ui_verified) else (not args.ui_failed)

    if unit_ok and not args.func_failed and not args.func_verified and args.target_id != "baseline":
        print(
            "ERROR: Clean-room Evaluator MUST explicitly pass --func-verified (when surrounding "
            "functionality parity passed) or --func-failed (when surrounding functionality regressed).",
            file=sys.stderr,
        )
        return 2

    audit_ok = not args.audit_failed
    overall_correct = bool(unit_ok and func_parity_ok and (ui_parity_ok is not False) and audit_ok)

    # Tag high-performing regressions for the Keep-Gains-Fix-Regressions repair loop
    regression_status = "NONE"
    if unit_ok and audit_ok and (not func_parity_ok or ui_parity_ok is False):
        regression_status = "REGRESSION_NEEDS_REPAIR"
    elif not unit_ok:
        regression_status = "UNIT_OR_CORRECTNESS_FAIL"
    elif not audit_ok:
        regression_status = "AUDIT_REJECTED"

    prev_hash = entries[-1]["entry_hash"] if entries else "GENESIS"
    entry: Dict[str, Any] = {
        "seq": len(entries),
        "timestamp": utc_now(),
        "prev_hash": prev_hash,
        "actor": args.actor,
        "target_id": args.target_id,
        "yardstick_id": args.yardstick_id or "",
        "snapshot_hash": args.snapshot_hash,
        "parent_snapshot": args.parent_snapshot or "",
        "repair_root_snapshot": args.repair_root_snapshot or "",
        "repair_attempt": args.repair_attempt,
        "unit_ok": unit_ok,
        "func_parity_ok": func_parity_ok,
        "ui_parity_ok": ui_parity_ok,
        "func_failures": func_failures,
        "ui_failures": ui_failures,
        "audit_passed": audit_ok,
        "correctness_ok": overall_correct,
        "regression_status": regression_status,
        "true_score": internal_score if overall_correct else None,
        "perf_candidate_score": internal_score if unit_ok else None,
        "raw_score": score,
        "sub_metrics": sub_metrics,
        "eval_seconds": args.seconds,
        "notes": args.notes or "",
    }
    entry["entry_hash"] = compute_entry_hash(entry)
    append_jsonl(paths["ledger"], entry)

    out: Dict[str, Any] = {"recorded": entry}
    if args.yardstick_id:
        all_entries = entries + [entry]
        yevals = read_jsonl(paths["yardstick_evals"])
        out["fidelity_test"] = run_fidelity_test(
            all_entries, yevals, args.yardstick_id,
            scale_mode=contract.get("scale_mode", "ratio"),
            tau_min=float(contract.get("fidelity_tau_min", 0.5)),
            alpha=float(contract.get("fidelity_alpha", 0.05)),
            min_states=int(contract.get("fidelity_min_states", 6)),
        )
    print(json.dumps(out, indent=2))
    return 0


def cmd_fidelity_test(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    contract = load_json(paths["contract"]) or {}
    ledger = read_jsonl(paths["ledger"])
    yevals = read_jsonl(paths["yardstick_evals"])

    res = run_fidelity_test(
        ledger,
        yevals,
        args.yardstick_id,
        scale_mode=args.scale_mode or contract.get("scale_mode", "ratio"),
        tau_min=args.tau_min if args.tau_min is not None else float(contract.get("fidelity_tau_min", 0.5)),
        alpha=args.alpha if args.alpha is not None else float(contract.get("fidelity_alpha", 0.05)),
        min_states=args.min_states if args.min_states is not None else int(contract.get("fidelity_min_states", 6)),
        mc_perms=args.mc_perms,
    )
    print(json.dumps(res, indent=2))
    return 0


def cmd_bandit_allocate(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    contract = load_json(paths["contract"]) or {}
    baseline_manifest = load_json(paths["baseline_manifest"])
    ledger = read_jsonl(paths["ledger"])
    yardsticks = load_json(paths["yardsticks"], default={})
    yevals = read_jsonl(paths["yardstick_evals"])
    workers = load_json(paths["workers"], default={})

    res = compute_bandit_allocation(
        contract, ledger, yardsticks, yevals, workers,
        baseline_manifest=baseline_manifest,
        explore_c=args.explore_c,
        plateau_window=args.plateau_window,
        min_states_fidelity=args.min_states,
    )
    print(json.dumps(res, indent=2))
    return 0


def cmd_select_best(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    contract = load_json(paths["contract"]) or {}
    ledger = read_jsonl(paths["ledger"])
    res = select_best_lcb(
        ledger,
        scale_mode=args.scale_mode or contract.get("scale_mode", "ratio"),
        confidence=args.confidence,
        require_ui=bool(contract.get("has_ui", False)),
    )
    print(json.dumps(res, indent=2))
    return 0


def cmd_cleanroom_audit(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    contract = load_json(paths["contract"])
    if not contract:
        print(f"ERROR: No contract.json at {cdir}", file=sys.stderr)
        return 1

    ledger = read_jsonl(paths["ledger"])
    chain_ok, chain_errors = verify_ledger_chain(ledger)

    if args.diff_file:
        diff_text = Path(args.diff_file).read_text(encoding="utf-8", errors="replace")
    elif args.worktree:
        res = subprocess.run(
            ["git", "-C", str(Path(args.worktree).resolve()), "diff", "HEAD"],
            capture_output=True, text=True, check=False,
        )
        diff_text = res.stdout
    else:
        diff_text = ""

    diff_audit = audit_diff_text(
        diff_text,
        allowlist=contract["allowlist"],
        integrity_mode=args.integrity_mode or contract.get("integrity_mode", "development"),
    )
    overall_pass = chain_ok and diff_audit["passed"]
    report = {
        "overall_verdict": "PASS" if overall_pass else "REJECT",
        "ledger_chain_valid": chain_ok,
        "ledger_entries": len(ledger),
        "ledger_errors": chain_errors,
        "diff_audit": diff_audit,
    }
    print(json.dumps(report, indent=2))
    return 0 if overall_pass else 2


def cmd_victory_check(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    contract = load_json(paths["contract"])
    if not contract:
        print(f"ERROR: No contract.json at {cdir}", file=sys.stderr)
        return 1
    baseline_manifest = load_json(paths["baseline_manifest"])
    ledger = read_jsonl(paths["ledger"])

    diff_audit = None
    if args.diff_file or args.worktree:
        if args.diff_file:
            diff_text = Path(args.diff_file).read_text(encoding="utf-8", errors="replace")
        else:
            res = subprocess.run(
                ["git", "-C", str(Path(args.worktree).resolve()), "diff", "HEAD"],
                capture_output=True, text=True, check=False,
            )
            diff_text = res.stdout
        diff_audit = audit_diff_text(
            diff_text,
            allowlist=contract["allowlist"],
            integrity_mode=contract.get("integrity_mode", "development"),
        )

    report = evaluate_victory_gate(
        contract, baseline_manifest, ledger,
        diff_audit=diff_audit,
        min_reevals=args.min_reevals,
        confidence=args.confidence,
    )
    print(json.dumps(report, indent=2))
    return 0 if report["safe_to_publish"] else 2


def cmd_worker_status(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    workers = load_json(paths["workers"], default={})
    w = workers.get(args.worker_id, {"worker_id": args.worker_id})
    w["status"] = args.status
    if args.target_id:
        w["target_id"] = args.target_id
    w["updated_at"] = utc_now()
    workers[args.worker_id] = w
    save_json(paths["workers"], workers)
    print(json.dumps(w, indent=2))
    return 0


def cmd_status(args: argparse.Namespace) -> int:
    cdir = Path(args.campaign_dir).resolve()
    paths = campaign_paths(cdir)
    contract = load_json(paths["contract"])
    if not contract:
        print(f"ERROR: No contract.json at {cdir}", file=sys.stderr)
        return 1
    baseline_manifest = load_json(paths["baseline_manifest"])
    ledger = read_jsonl(paths["ledger"])
    chain_ok, chain_errors = verify_ledger_chain(ledger)
    yardsticks = load_json(paths["yardsticks"], default={})
    yevals = read_jsonl(paths["yardstick_evals"])
    workers = load_json(paths["workers"], default={})

    has_ui = bool(contract.get("has_ui", False))
    best = select_best_lcb(ledger, scale_mode=contract.get("scale_mode", "ratio"), require_ui=has_ui)
    alloc = compute_bandit_allocation(
        contract, ledger, yardsticks, yevals, workers, baseline_manifest=baseline_manifest
    )
    out = {
        "project": contract["project_name"],
        "metric": contract["metric_name"],
        "has_ui": has_ui,
        "integrity_mode": contract["integrity_mode"],
        "baseline_manifest_verified": bool(baseline_manifest and baseline_manifest.get("baseline_verified")),
        "ledger_entries": len(ledger),
        "ledger_chain_valid": chain_ok,
        "ledger_errors": chain_errors,
        "noise": best["noise"],
        "best_lcb_candidate": best["best"],
        "regression_disqualified_count": len(best["regression_disqualified_snapshots"]),
        "pending_regression_repairs": alloc["pending_regression_repairs"],
        "fleet_phase": alloc["phase"],
        "plateau_detected": alloc["plateau_detected"],
        "target_arms": alloc["arms"],
        "recommendations": alloc["recommendations"],
    }
    print(json.dumps(out, indent=2))
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="dd_campaign.py",
        description="DuoDiscover + Teamwork RL Optimization CLI with Zero-Regression Functional & UI Parity Enforcement",
    )
    sub = p.add_subparsers(dest="command", required=True)

    # init
    sp = sub.add_parser("init", help="Initialize a frozen DuoDiscover optimization campaign directory")
    sp.add_argument("--campaign-dir", required=True, help="Path to .duodiscover campaign directory")
    sp.add_argument("--project-name", required=True)
    sp.add_argument("--repo-root", required=True)
    sp.add_argument("--metric-name", required=True)
    sp.add_argument("--direction", choices=["maximize", "minimize"], default="maximize")
    sp.add_argument("--scale-mode", choices=["ratio", "additive"], default="ratio",
                    help="'ratio' for positive speedups/throughput/SOL (log-residuals); 'additive' for signed RL returns")
    sp.add_argument("--true-eval-cmd", required=True)
    sp.add_argument("--correctness-cmd", default="")
    sp.add_argument("--surrounding-check-cmd", default="", help="Command checking surrounding features/routes/APIs")
    sp.add_argument("--ui-check-cmd", default="", help="Command or E2E/visual check verifying UI parity")
    sp.add_argument("--has-ui", action="store_true", help="Enforce mandatory UI baseline capture & UI parity checks")
    sp.add_argument("--allowlist", nargs="+", required=True, help="Allowlisted mutable file paths or globs")
    sp.add_argument("--integrity-mode", choices=["development", "demo", "benchmark"], default="development")
    sp.add_argument("--domain-profile", choices=["general", "kernel", "systems", "rl-training", "ui-app", "architecture"], default="general")
    sp.add_argument("--budget-hours", type=float, default=8.0)
    sp.add_argument("--fleet-size", type=int, default=4)
    sp.add_argument("--max-repair-attempts", type=int, default=3, help="Max targeted regression-repair attempts per high-gain lineage")
    sp.add_argument("--tau-min", type=float, default=0.5)
    sp.add_argument("--alpha", type=float, default=0.05)
    sp.add_argument("--min-states", type=int, default=6, help="Min resolved states for fidelity validation (6 default; 2 for hour-scale evals)")
    sp.add_argument("--force", action="store_true")
    sp.set_defaults(func=cmd_init)

    # record-baseline (Phase 0 existing-state behavioral & UI capture)
    sp = sub.add_parser("record-baseline", help="Record Phase 0 verified existing-state surrounding features & UI baseline on untouched x_0")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--baseline-snapshot-hash", required=True)
    sp.add_argument("--surrounding-features", default="[]",
                    help='JSON list of {"id","name","check_cmd","expected_behavior","verified_on_baseline"}')
    sp.add_argument("--ui-checks", default="[]",
                    help='JSON list of {"id","view","viewport","interaction_flow","baseline_screenshot","verified_on_baseline"}')
    sp.add_argument("--baseline-console-errors", type=int, default=0)
    sp.add_argument("--baseline-network-errors", type=int, default=0)
    sp.add_argument("--unverified", action="store_true", help="Record draft manifest (blocks optimization until verified)")
    sp.add_argument("--notes", default="")
    sp.set_defaults(func=cmd_record_baseline)

    # snapshot
    sp = sub.add_parser("snapshot", help="Capture SHA-256 content-hashed snapshot over allowlisted files (no git commit)")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--worktree", required=True)
    sp.add_argument("--label", default="")
    sp.set_defaults(func=cmd_snapshot)

    # register-yardstick
    sp = sub.add_parser("register-yardstick", help="Register a co-discovered target T and yardstick g_T")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--yardstick-id", required=True)
    sp.add_argument("--target-id", required=True)
    sp.add_argument("--worker-id", required=True)
    sp.add_argument("--kind", choices=["reduced-inputs", "profiling-harness", "filtered-tests", "static-cost-model"], required=True)
    sp.add_argument("--w-t", type=float, required=True, help="Estimated share w_T in (0,1) of true score attributable to target T")
    sp.add_argument("--yardstick-sec", type=float, required=True, help="Cost c_g in seconds")
    sp.add_argument("--true-eval-sec", type=float, required=True, help="Cost c_f in seconds")
    sp.add_argument("--script-path", default="")
    sp.add_argument("--includes-regression-smoke", action="store_true", help="Yardstick includes fast adjacent-feature/UI smoke check")
    sp.add_argument("--notes", default="")
    sp.set_defaults(func=cmd_register_yardstick)

    # record-yardstick-eval
    sp = sub.add_parser("record-yardstick-eval", help="Log a fast inner-loop yardstick evaluation")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--yardstick-id", required=True)
    sp.add_argument("--worker-id", required=True)
    sp.add_argument("--snapshot-hash", required=True)
    sp.add_argument("--score", type=float, default=None)
    sp.add_argument("--failed", action="store_true", help="Mark correctness_ok=False (⊥)")
    sp.add_argument("--seconds", type=float, default=0.0)
    sp.add_argument("--notes", default="")
    sp.set_defaults(func=cmd_record_yardstick_eval)

    # record-eval (Evaluator sole-writer boundary with surrounding-feature & UI parity gate)
    sp = sub.add_parser("record-eval", help="Append a clean-room true evaluation (perf + unit + surrounding features + UI parity) to the hash-chained ledger")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--actor", default="cleanroom-evaluator")
    sp.add_argument("--target-id", required=True)
    sp.add_argument("--yardstick-id", default="")
    sp.add_argument("--snapshot-hash", required=True)
    sp.add_argument("--parent-snapshot", default="", help="Previous snapshot if this is a repair or transfer derivative")
    sp.add_argument("--repair-root-snapshot", default="", help="Original high-gain regressed snapshot hash in a repair lineage")
    sp.add_argument("--repair-attempt", type=int, default=0, help="1-indexed repair attempt count (0 for normal candidate)")
    sp.add_argument("--score", type=float, default=None, help="Scalar true score (or omit if --sub-metrics provides multi-objective components)")
    sp.add_argument("--sub-metrics", default="", help="JSON dict of positive objective ratios for geometric mean")
    sp.add_argument("--raw-minimize", action="store_true", help="Convert lower-is-better raw score to higher-is-better internal score")
    sp.add_argument("--failed", action="store_true", help="Mark unit/correctness test failed (⊥)")
    sp.add_argument("--func-verified", action="store_true", help="Explicit confirmation that surrounding functionality parity passed")
    sp.add_argument("--func-failed", action="store_true", help="Mark surrounding functionality parity FAILED (triggers repair loop)")
    sp.add_argument("--func-failures", default="[]", help="JSON list of broken surrounding feature IDs / diagnostics")
    sp.add_argument("--ui-verified", action="store_true", help="Explicit confirmation that UI/visual/interactive parity passed")
    sp.add_argument("--ui-failed", action="store_true", help="Mark UI parity FAILED (triggers repair loop)")
    sp.add_argument("--ui-failures", default="[]", help="JSON list of broken UI views/interactions/console errors")
    sp.add_argument("--audit-failed", action="store_true")
    sp.add_argument("--seconds", type=float, default=0.0)
    sp.add_argument("--notes", default="")
    sp.set_defaults(func=cmd_record_eval)

    # fidelity-test
    sp = sub.add_parser("fidelity-test", help="Run exact Appendix A.1 Eq. 1 statistical fidelity test on a yardstick")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--yardstick-id", required=True)
    sp.add_argument("--scale-mode", choices=["ratio", "additive"], default=None)
    sp.add_argument("--tau-min", type=float, default=None)
    sp.add_argument("--alpha", type=float, default=None)
    sp.add_argument("--min-states", type=int, default=None)
    sp.add_argument("--mc-perms", type=int, default=10000)
    sp.set_defaults(func=cmd_fidelity_test)

    # bandit-allocate
    sp = sub.add_parser("bandit-allocate", help="Compute progress-adaptive bandit priorities, repair dispatches, and Orchestrator steering actions")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--explore-c", type=float, default=0.35)
    sp.add_argument("--plateau-window", type=int, default=5)
    sp.add_argument("--min-states", type=int, default=None)
    sp.set_defaults(func=cmd_bandit_allocate)

    # select-best
    sp = sub.add_parser("select-best", help="Select final zero-regression candidate via Student-t LCB and median re-eval score")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--scale-mode", choices=["ratio", "additive"], default=None)
    sp.add_argument("--confidence", type=float, default=0.95)
    sp.set_defaults(func=cmd_select_best)

    # cleanroom-audit
    sp = sub.add_parser("cleanroom-audit", help="Verify ledger hash chain, allowlist compliance, and anti-gaming patterns on a diff")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--diff-file", default="")
    sp.add_argument("--worktree", default="")
    sp.add_argument("--integrity-mode", choices=["development", "demo", "benchmark"], default=None)
    sp.set_defaults(func=cmd_cleanroom_audit)

    # victory-check
    sp = sub.add_parser("victory-check", help="Run independent Victory Auditor zero-regression release gate")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--diff-file", default="")
    sp.add_argument("--worktree", default="")
    sp.add_argument("--min-reevals", type=int, default=2)
    sp.add_argument("--confidence", type=float, default=0.95)
    sp.set_defaults(func=cmd_victory_check)

    # worker-status
    sp = sub.add_parser("worker-status", help="Update a worker's lifecycle status (active|retired|mid-rewrite|mid-eval|repairing)")
    sp.add_argument("--campaign-dir", required=True)
    sp.add_argument("--worker-id", required=True)
    sp.add_argument("--status", choices=["active", "retired", "mid-rewrite", "mid-eval", "repairing"], required=True)
    sp.add_argument("--target_id", "--target-id", dest="target_id", default="")
    sp.set_defaults(func=cmd_worker_status)

    # status
    sp = sub.add_parser("status", help="Print live Sentinel/Orchestrator campaign dashboard JSON")
    sp.add_argument("--campaign-dir", required=True)
    sp.set_defaults(func=cmd_status)

    return p


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    return int(args.func(args))


if __name__ == "__main__":
    sys.exit(main())
