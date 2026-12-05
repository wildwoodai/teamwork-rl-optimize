#!/usr/bin/env python3
"""Unit tests for dd_campaign.py (DuoDiscover + Teamwork RL + Zero-Regression Parity)."""

from __future__ import annotations

import json
import math
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))

import dd_campaign as dd  # noqa: E402


class TestSpecialFunctions(unittest.TestCase):
    def test_chi2_quantiles_005(self) -> None:
        # Exact reference chi2_{0.05, df} values
        expected = {
            1: 0.00393214,
            2: 0.10258659,
            5: 1.14547623,
            10: 3.94029914,
            30: 18.49266098,
        }
        for df, val in expected.items():
            got = dd.chi2_quantile(0.05, df)
            self.assertAlmostEqual(got, val, places=5, msg=f"df={df}")

    def test_student_t_quantiles_095(self) -> None:
        # Exact reference one-sided 95% Student-t quantiles
        expected = {
            1: 6.3137515,
            2: 2.9199856,
            5: 2.0150484,
            10: 1.8124611,
            30: 1.6972609,
            1000: 1.6463788,
        }
        for df, val in expected.items():
            got = dd.student_t_quantile(0.95, df)
            self.assertAlmostEqual(got, val, places=4, msg=f"df={df}")


class TestNoiseAndFidelity(unittest.TestCase):
    def _make_ledger_entry(
        self,
        snap: str,
        score: float | None,
        ok: bool = True,
        func_ok: bool = True,
        ui_ok: bool | None = True,
        target: str = "t1",
        seq: int = 0,
    ) -> dict:
        return {
            "seq": seq,
            "snapshot_hash": snap,
            "target_id": target,
            "correctness_ok": ok and func_ok and (ui_ok is not False),
            "unit_ok": ok,
            "func_parity_ok": func_ok,
            "ui_parity_ok": ui_ok,
            "audit_passed": True,
            "true_score": score if (ok and func_ok and ui_ok is not False) else None,
        }

    def test_noise_unmeasured_then_measured(self) -> None:
        ledger = [self._make_ledger_entry("base", 1.0, target="baseline", seq=0)]
        n0 = dd.estimate_noise_floor(ledger)
        self.assertFalse(n0["measured"])

        ledger.append(self._make_ledger_entry("base", 1.01, target="baseline", seq=1))
        ledger.append(self._make_ledger_entry("base", 0.99, target="baseline", seq=2))
        n1 = dd.estimate_noise_floor(ledger)
        self.assertTrue(n1["measured"])
        self.assertEqual(n1["df"], 2)
        self.assertGreater(n1["sigma_hat"], n1["sample_sigma"])
        self.assertGreaterEqual(n1["effective_pair_threshold"], 0.01)

    def test_deterministic_zero_noise_respects_one_percent_floor(self) -> None:
        ledger = [
            self._make_ledger_entry("base", 1.0, target="baseline", seq=0),
            self._make_ledger_entry("base", 1.0, target="baseline", seq=1),
        ]
        n = dd.estimate_noise_floor(ledger)
        self.assertTrue(n["measured"])
        self.assertEqual(n["sigma_hat"], 0.0)
        self.assertEqual(n["effective_pair_threshold"], 0.01)

    def test_fidelity_validation_drift_and_negative_switch(self) -> None:
        # 3 identical baseline evals -> tiny noise
        ledger = [
            self._make_ledger_entry("s0", 1.000, target="baseline", seq=0),
            self._make_ledger_entry("s0", 1.001, target="baseline", seq=1),
            self._make_ledger_entry("s0", 0.999, target="baseline", seq=2),
        ]
        scores = [
            ("s0", 1.00, 10.0),
            ("s1", 1.15, 11.5),
            ("s2", 1.30, 13.0),
            ("s3", 1.50, 15.0),
            ("s4", 1.75, 17.5),
            ("s5", 2.00, 20.0),
        ]
        yevals = []
        for idx, (snap, fsc, gsc) in enumerate(scores):
            if snap != "s0":
                ledger.append(self._make_ledger_entry(snap, fsc, seq=2 + idx))
            yevals.append({"yardstick_id": "y1", "snapshot_hash": snap, "yardstick_score": gsc, "correctness_ok": True})

        ft = dd.run_fidelity_test(ledger, yevals, "y1")
        self.assertEqual(ft["verdict"], "VALIDATED")
        self.assertAlmostEqual(ft["tau"], 1.0, places=6)
        self.assertLessEqual(ft["p_pos"], 0.05)

        # Now inject drifted states where yardstick climbs (22, 25, 30, 35) while true score collapses
        drift = [("s6", 0.85, 22.0), ("s7", 0.70, 25.0), ("s8", 0.60, 30.0), ("s9", 0.50, 35.0)]
        for k, (snap, fsc, gsc) in enumerate(drift, start=10):
            ledger.append(self._make_ledger_entry(snap, fsc, seq=k))
            yevals.append({"yardstick_id": "y1", "snapshot_hash": snap, "yardstick_score": gsc, "correctness_ok": True})

        ft_drift = dd.run_fidelity_test(ledger, yevals, "y1")
        self.assertIn(ft_drift["verdict"], ("INVALIDATED", "INVALIDATED_SWITCH_KIND"))

        # Test strongly negative yardstick -> INVALIDATED_SWITCH_KIND
        yevals_neg = [
            {"yardstick_id": "y_neg", "snapshot_hash": snap, "yardstick_score": -gsc, "correctness_ok": True}
            for snap, _, gsc in scores
        ]
        ft_neg = dd.run_fidelity_test(ledger[:8], yevals_neg, "y_neg")
        self.assertEqual(ft_neg["verdict"], "INVALIDATED_SWITCH_KIND")
        self.assertAlmostEqual(ft_neg["tau"], -1.0, places=6)

    def test_fidelity_invalidates_on_surrounding_or_ui_regression_false_pass(self) -> None:
        ledger = [
            self._make_ledger_entry("s0", 1.0, target="baseline", seq=0),
            self._make_ledger_entry("s0", 1.0, target="baseline", seq=1),
            # Fast candidate broke UI parity!
            self._make_ledger_entry("s_ui_broken", 2.8, ok=True, func_ok=True, ui_ok=False, seq=2),
        ]
        yevals = [
            {"yardstick_id": "y_ui", "snapshot_hash": "s0", "yardstick_score": 10.0, "correctness_ok": True},
            {"yardstick_id": "y_ui", "snapshot_hash": "s_ui_broken", "yardstick_score": 28.0, "correctness_ok": True},
        ]
        ft = dd.run_fidelity_test(ledger, yevals, "y_ui")
        self.assertEqual(ft["verdict"], "INVALIDATED")
        self.assertEqual(ft["reason"], "SURROUNDING_OR_UI_REGRESSION_VIOLATION")
        self.assertEqual(ft["false_pass_regression_snapshots"], ["s_ui_broken"])


class TestEndToEndCLIAndRepairLoop(unittest.TestCase):
    def _run_cli(self, *args: str) -> subprocess.CompletedProcess:
        return subprocess.run(
            [sys.executable, str(SCRIPT_DIR / "dd_campaign.py"), *args],
            capture_output=True, text=True, check=False,
        )

    def test_full_campaign_zero_regression_repair_and_victory_gate(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            repo = root / "repo"
            (repo / "src").mkdir(parents=True)
            (repo / "src" / "app.py").write_text("def render(): return 'v0'\n", encoding="utf-8")
            cdir = root / ".duodiscover"

            # 1. Init campaign with has_ui=True
            r = self._run_cli(
                "init",
                "--campaign-dir", str(cdir),
                "--project-name", "demo-ui-app",
                "--repo-root", str(repo),
                "--metric-name", "render_fps_ratio",
                "--true-eval-cmd", "python3 bench.py",
                "--correctness-cmd", "pytest",
                "--surrounding-check-cmd", "pytest tests/e2e_features.py",
                "--ui-check-cmd", "npx playwright test",
                "--has-ui",
                "--allowlist", "src/",
                "--domain-profile", "ui-app",
                "--max-repair-attempts", "2",
            )
            self.assertEqual(r.returncode, 0, r.stderr)

            # 2. Capture baseline snapshot
            snap0 = json.loads(self._run_cli("snapshot", "--campaign-dir", str(cdir), "--worktree", str(repo), "--label", "baseline").stdout)
            base_hash = snap0["snapshot_hash"]

            # 3. Attempting non-baseline record-eval BEFORE Phase 0 baseline manifest MUST FAIL
            r_blocked = self._run_cli(
                "record-eval", "--campaign-dir", str(cdir),
                "--target-id", "t_render", "--snapshot-hash", "cand_early",
                "--score", "2.0", "--func-verified", "--ui-verified",
            )
            self.assertEqual(r_blocked.returncode, 2)

            # 4. Record Phase 0 existing-state baseline manifest (surrounding features + UI checks)
            surr = json.dumps([{"id": "feat_export", "name": "CSV Export", "verified_on_baseline": True}])
            uichk = json.dumps([{"id": "ui_sidebar", "view": "/dashboard", "viewport": "1440x900", "verified_on_baseline": True}])
            r_base_m = self._run_cli(
                "record-baseline", "--campaign-dir", str(cdir),
                "--baseline-snapshot-hash", base_hash,
                "--surrounding-features", surr,
                "--ui-checks", uichk,
            )
            self.assertEqual(r_base_m.returncode, 0, r_base_m.stderr)

            # 5. Measure untouched baseline twice -> noise floor established
            for sc in ("1.00", "1.002"):
                rb = self._run_cli(
                    "record-eval", "--campaign-dir", str(cdir),
                    "--target-id", "baseline", "--snapshot-hash", base_hash,
                    "--score", sc, "--func-verified", "--ui-verified",
                )
                self.assertEqual(rb.returncode, 0, rb.stderr)

            # 6. Trying to log non-baseline eval WITHOUT --ui-verified MUST FAIL (anti-skip guard!)
            r_no_ui = self._run_cli(
                "record-eval", "--campaign-dir", str(cdir),
                "--target-id", "t_render", "--snapshot-hash", "cand_skip",
                "--score", "2.5", "--func-verified",
            )
            self.assertEqual(r_no_ui.returncode, 2)

            # 7. High-gain candidate (2.6x!) passes unit tests, BUT breaks UI sidebar -> REGRESSION_NEEDS_REPAIR
            r_reg = self._run_cli(
                "record-eval", "--campaign-dir", str(cdir),
                "--target-id", "t_render", "--snapshot-hash", "cand_fast_broken_ui",
                "--score", "2.60", "--func-verified", "--ui-failed",
                "--ui-failures", json.dumps(["ui_sidebar: collapsed width 0px + console TypeError"]),
            )
            self.assertEqual(r_reg.returncode, 0, r_reg.stderr)
            reg_out = json.loads(r_reg.stdout)["recorded"]
            self.assertFalse(reg_out["correctness_ok"])
            self.assertIsNone(reg_out["true_score"])
            self.assertEqual(reg_out["regression_status"], "REGRESSION_NEEDS_REPAIR")
            self.assertEqual(reg_out["perf_candidate_score"], 2.60)

            # 8. select-best MUST NOT pick cand_fast_broken_ui! Must stay on baseline!
            sel = json.loads(self._run_cli("select-best", "--campaign-dir", str(cdir)).stdout)
            self.assertEqual(sel["best"]["snapshot_hash"], base_hash)
            self.assertIn("cand_fast_broken_ui", sel["regression_disqualified_snapshots"])

            # 9. bandit-allocate MUST dispatch spawn_regression_repair for cand_fast_broken_ui!
            alloc = json.loads(self._run_cli("bandit-allocate", "--campaign-dir", str(cdir)).stdout)
            actions = [rec["action"] for rec in alloc["recommendations"]]
            self.assertIn("spawn_regression_repair", actions)

            # 10. Regression-Repair Worker preserves 2.45x speedup AND fixes UI sidebar -> re-evaluated twice!
            for sc in ("2.45", "2.44"):
                r_fix = self._run_cli(
                    "record-eval", "--campaign-dir", str(cdir),
                    "--target-id", "t_render", "--snapshot-hash", "cand_fast_repaired",
                    "--parent-snapshot", "cand_fast_broken_ui",
                    "--repair-root-snapshot", "cand_fast_broken_ui",
                    "--repair-attempt", "1",
                    "--score", sc, "--func-verified", "--ui-verified",
                )
                self.assertEqual(r_fix.returncode, 0, r_fix.stderr)

            # 11. Now select-best picks cand_fast_repaired AND repair action clears!
            sel2 = json.loads(self._run_cli("select-best", "--campaign-dir", str(cdir)).stdout)
            self.assertEqual(sel2["best"]["snapshot_hash"], "cand_fast_repaired")
            alloc2 = json.loads(self._run_cli("bandit-allocate", "--campaign-dir", str(cdir)).stdout)
            self.assertNotIn("spawn_regression_repair", [rec["action"] for rec in alloc2["recommendations"]])

            # 12. Victory Gate PASSES with clean diff, REJECTS with disallowed file or cheat diff
            good_diff = root / "good.diff"
            good_diff.write_text("--- a/src/app.py\n+++ b/src/app.py\n@@ -1 +1 @@\n-def render(): return 'v0'\n+def render(): return 'v1'\n", encoding="utf-8")
            rv_ok = self._run_cli("victory-check", "--campaign-dir", str(cdir), "--diff-file", str(good_diff), "--min-reevals", "2")
            self.assertEqual(rv_ok.returncode, 0, rv_ok.stdout)
            self.assertEqual(json.loads(rv_ok.stdout)["verdict"], "CONFIRM")

            bad_diff = root / "bad.diff"
            bad_diff.write_text("--- a/tests/e2e_features.py\n+++ b/tests/e2e_features.py\n@@ -1 +1 @@\n+pytest.mark.skip\n", encoding="utf-8")
            rv_bad = self._run_cli("victory-check", "--campaign-dir", str(cdir), "--diff-file", str(bad_diff), "--min-reevals", "2")
            self.assertEqual(rv_bad.returncode, 2)
            self.assertEqual(json.loads(rv_bad.stdout)["verdict"], "REJECT")

    def test_repair_exhaustion_quarantines_unrepairable_regression(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            repo = root / "repo"
            (repo / "src").mkdir(parents=True)
            (repo / "src" / "x.py").write_text("x = 1\n", encoding="utf-8")
            cdir = root / ".duodiscover"

            self._run_cli(
                "init", "--campaign-dir", str(cdir), "--project-name", "qtest",
                "--repo-root", str(repo), "--metric-name", "speed", "--true-eval-cmd", "echo 1",
                "--allowlist", "src/", "--max-repair-attempts", "2",
            )
            self._run_cli(
                "record-baseline", "--campaign-dir", str(cdir),
                "--baseline-snapshot-hash", "b0",
                "--surrounding-features", json.dumps([{"id": "f1", "verified_on_baseline": True}]),
            )
            for sc in ("1.0", "1.0"):
                self._run_cli("record-eval", "--campaign-dir", str(cdir), "--target-id", "baseline",
                              "--snapshot-hash", "b0", "--score", sc, "--func-verified")

            # Initial fast regression
            self._run_cli("record-eval", "--campaign-dir", str(cdir), "--target-id", "t1",
                          "--snapshot-hash", "reg0", "--score", "2.2", "--func-failed",
                          "--func-failures", json.dumps(["f1 broken"]))
            # Two failed repair attempts -> hits max_repair_attempts=2
            for att in (1, 2):
                self._run_cli("record-eval", "--campaign-dir", str(cdir), "--target-id", "t1",
                              "--snapshot-hash", f"reg_try_{att}", "--parent-snapshot", "reg0",
                              "--repair-root-snapshot", "reg0", "--repair-attempt", str(att),
                              "--score", "2.1", "--func-failed", "--func-failures", json.dumps(["f1 still broken"]))

            alloc = json.loads(self._run_cli("bandit-allocate", "--campaign-dir", str(cdir)).stdout)
            actions = [r["action"] for r in alloc["recommendations"]]
            self.assertIn("quarantine_unrepairable_regression", actions)
            self.assertNotIn("spawn_regression_repair", actions)

            # Best MUST still be untouched baseline b0!
            sel = json.loads(self._run_cli("select-best", "--campaign-dir", str(cdir)).stdout)
            self.assertEqual(sel["best"]["snapshot_hash"], "b0")

    def test_mc_permutation_bandit_dedup_combiner_plateau_lcb_and_tamper(self) -> None:
        # 1. Monte Carlo permutation path (n=10 > 8)
        ledger_mc = [
            {"seq": 0, "snapshot_hash": "s0", "target_id": "baseline", "correctness_ok": True, "func_parity_ok": True, "ui_parity_ok": None, "audit_passed": True, "true_score": 1.0},
            {"seq": 1, "snapshot_hash": "s0", "target_id": "baseline", "correctness_ok": True, "func_parity_ok": True, "ui_parity_ok": None, "audit_passed": True, "true_score": 1.0},
        ]
        yevals_mc = [{"yardstick_id": "ymc", "snapshot_hash": "s0", "yardstick_score": 1.0, "correctness_ok": True}]
        for i in range(1, 10):
            s = f"s{i}"
            sc = 1.0 + 0.15 * i
            ledger_mc.append({
                "seq": i + 1, "snapshot_hash": s, "target_id": "t1",
                "correctness_ok": True, "func_parity_ok": True, "ui_parity_ok": None,
                "audit_passed": True, "true_score": sc,
            })
            yevals_mc.append({"yardstick_id": "ymc", "snapshot_hash": s, "yardstick_score": sc * 10.0, "correctness_ok": True})
        ft_mc = dd.run_fidelity_test(ledger_mc, yevals_mc, "ymc", mc_perms=1000)
        self.assertEqual(ft_mc["verdict"], "VALIDATED")
        self.assertTrue(ft_mc["perm_mode"].startswith("mc("))

        # 2. Student-t LCB protects against single noisy spike vs confirmed multi-eval candidate
        ledger_lcb = [
            {"seq": 0, "snapshot_hash": "b0", "target_id": "baseline", "correctness_ok": True, "func_parity_ok": True, "ui_parity_ok": None, "audit_passed": True, "true_score": 1.00},
            {"seq": 1, "snapshot_hash": "b0", "target_id": "baseline", "correctness_ok": True, "func_parity_ok": True, "ui_parity_ok": None, "audit_passed": True, "true_score": 1.12},
            # Single lucky spike at 1.50 (unconfirmed, k=1)
            {"seq": 2, "snapshot_hash": "lucky_once", "target_id": "t1", "correctness_ok": True, "func_parity_ok": True, "ui_parity_ok": None, "audit_passed": True, "true_score": 1.50},
            # Solid 3x re-evaluated candidate at ~1.44 (tight variance)
            {"seq": 3, "snapshot_hash": "solid_3x", "target_id": "t2", "correctness_ok": True, "func_parity_ok": True, "ui_parity_ok": None, "audit_passed": True, "true_score": 1.44},
            {"seq": 4, "snapshot_hash": "solid_3x", "target_id": "t2", "correctness_ok": True, "func_parity_ok": True, "ui_parity_ok": None, "audit_passed": True, "true_score": 1.45},
            {"seq": 5, "snapshot_hash": "solid_3x", "target_id": "t2", "correctness_ok": True, "func_parity_ok": True, "ui_parity_ok": None, "audit_passed": True, "true_score": 1.43},
        ]
        sel_lcb = dd.select_best_lcb(ledger_lcb)
        self.assertEqual(sel_lcb["best"]["snapshot_hash"], "solid_3x")

        # 3. Bandit EXPLOIT + spawn_combiner + plateau summon_analyst + tamper check via CLI
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            repo = root / "repo"
            (repo / "src").mkdir(parents=True)
            (repo / "src" / "m.py").write_text("x=1\n", encoding="utf-8")
            cdir = root / ".duodiscover"
            self._run_cli("init", "--campaign-dir", str(cdir), "--project-name", "btest",
                          "--repo-root", str(repo), "--metric-name", "sp", "--true-eval-cmd", "echo 1",
                          "--allowlist", "src/")
            self._run_cli("record-baseline", "--campaign-dir", str(cdir), "--baseline-snapshot-hash", "b0",
                          "--surrounding-features", json.dumps([{"id": "f1", "verified_on_baseline": True}]))
            for _ in range(2):
                self._run_cli("record-eval", "--campaign-dir", str(cdir), "--target-id", "baseline",
                              "--snapshot-hash", "b0", "--score", "1.0", "--func-verified")
            # Two disjoint confirmed gains -> EXPLOIT + spawn_combiner
            self._run_cli("record-eval", "--campaign-dir", str(cdir), "--target-id", "t_parser",
                          "--snapshot-hash", "p1", "--score", "1.4", "--func-verified")
            self._run_cli("record-eval", "--campaign-dir", str(cdir), "--target-id", "t_cache",
                          "--snapshot-hash", "c1", "--score", "1.5", "--func-verified")
            # 5 flat evals -> triggers plateau summon_analyst
            for k in range(5):
                self._run_cli("record-eval", "--campaign-dir", str(cdir), "--target-id", "t_misc",
                              "--snapshot-hash", f"flat_{k}", "--score", "1.45", "--func-verified")

            alloc = json.loads(self._run_cli("bandit-allocate", "--campaign-dir", str(cdir)).stdout)
            self.assertEqual(alloc["phase"], "EXPLOIT")
            self.assertTrue(alloc["plateau_detected"])
            actions = [r["action"] for r in alloc["recommendations"]]
            self.assertIn("spawn_combiner", actions)
            self.assertIn("summon_analyst", actions)

            # Tamper with ledger.jsonl -> cleanroom-audit MUST fail with exit code 2
            lpath = cdir / "ledger.jsonl"
            txt = lpath.read_text(encoding="utf-8").replace('"true_score": 1.5', '"true_score": 9.9')
            lpath.write_text(txt, encoding="utf-8")
            ra = self._run_cli("cleanroom-audit", "--campaign-dir", str(cdir))
            self.assertEqual(ra.returncode, 2)
            self.assertFalse(json.loads(ra.stdout)["ledger_chain_valid"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
