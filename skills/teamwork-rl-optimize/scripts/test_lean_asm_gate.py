#!/usr/bin/env python3
"""Unit tests for lean_asm_gate.py."""

from __future__ import annotations

import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))

import lean_asm_gate as lg  # noqa: E402


class TestLeanAsmGate(unittest.TestCase):
    def _run_cli(self, *args: str) -> subprocess.CompletedProcess:
        return subprocess.run(
            [sys.executable, str(SCRIPT_DIR / "lean_asm_gate.py"), *args],
            capture_output=True, text=True, check=False,
        )

    def test_eligibility_accepts_clean_leaf_and_rejects_jumptable_svc_recursion(self) -> None:
        clean = """
        _crc_loop:
            paciasp
            ldr x11, [x19], #8
            crc32x w0, w0, x11
            cmp x19, x8
            b.ne _crc_loop
            retab
        """
        r_ok = lg.check_arm64_eligibility(clean, "_crc_loop")
        self.assertTrue(r_ok["eligible"])
        self.assertEqual(r_ok["recommended_proof_strategy"], "pre_postcondition_leaf_function")

        bad = """
        _bad_fn:
            br x9
            svc #0x80
            bl _bad_fn
        """
        r_bad = lg.check_arm64_eligibility(bad, "_bad_fn")
        self.assertFalse(r_bad["eligible"])
        codes = {b["code"] for b in r_bad["blockers"]}
        self.assertEqual(codes, {"INDIRECT_JUMP_OR_JUMPTABLE", "DIRECT_SYSCALL_SVC", "NON_TAIL_RECURSION"})

    def test_security_checks_pac_bti_below_sp_and_constant_time(self) -> None:
        orig = "bti c\npaciasp\nstp x29, x30, [sp, #-16]!\nldp x29, x30, [sp], #16\nretab\n"
        good_rew = "bti c\npaciasp\nstp x29, x30, [sp, #-16]!\nadd x0, x0, x1\nldp x29, x30, [sp], #16\nretab\n"
        self.assertTrue(lg.check_arm64_security(orig, good_rew, constant_time=True)["passed"])

        dropped_pac = "bti c\nadd x0, x0, x1\nret\n"
        r1 = lg.check_arm64_security(orig, dropped_pac)
        self.assertFalse(r1["passed"])
        self.assertIn("DROPPED_PAC_SIGN", {v["code"] for v in r1["violations"]})

        below_sp_and_div = "bti c\npaciasp\nstr x8, [sp, #-16]\nudiv x0, x0, x1\nretab\n"
        r2 = lg.check_arm64_security(orig, below_sp_and_div, constant_time=True)
        self.assertFalse(r2["passed"])
        codes = {v["code"] for v in r2["violations"]}
        self.assertIn("STORE_BELOW_STACK_POINTER", codes)
        self.assertIn("CONSTANT_TIME_VARIABLE_DIV", codes)

    def test_verify_proof_catches_sorry_and_byte_mismatch(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            bin_f = root / "rewrite.bin"
            raw = b"\x7f\x23\x03\xd5\xc0\x03\x5f\xd6"
            bin_f.write_bytes(raw)
            sha = hashlib.sha256(raw).hexdigest()

            good_lean = root / "ProofOk.lean"
            good_lean.write_text(f"-- sha256: {sha}\ntheorem equiv : True := trivial\n", encoding="utf-8")
            v_ok = lg.verify_lean_proof_and_bytes(good_lean, assembled_bin_path=bin_f, run_kernel=False)
            self.assertTrue(v_ok["passed"])
            self.assertTrue(v_ok["bytes_matched"])

            cheat_lean = root / "ProofSorry.lean"
            cheat_lean.write_text(f"-- sha256: {sha}\ntheorem equiv : True := by sorry\n", encoding="utf-8")
            v_bad = lg.verify_lean_proof_and_bytes(cheat_lean, assembled_bin_path=bin_f, run_kernel=False)
            self.assertFalse(v_bad["passed"])
            self.assertIn("SORRY_ESCAPE_HATCH", v_bad["cheats_detected"])

            mismatch = lg.verify_lean_proof_and_bytes(good_lean, rewrite_bytes_hex="deadbeef", assembled_bin_path=bin_f)
            self.assertFalse(mismatch["passed"])
            self.assertFalse(mismatch["bytes_matched"])

    def test_tacit_11_run_ab_benchmark_and_ledger_cli(self) -> None:
        orig = [1.00, 1.01, 0.99, 1.00, 1.01, 1.00, 0.99, 1.00, 1.01, 1.00, 1.00]
        fast = [0.75, 0.76, 0.75, 0.74, 0.75, 0.76, 0.75, 0.75, 0.74, 0.75, 0.75]
        noisy_same = [0.99, 1.01, 1.00, 0.99, 1.00, 1.01, 0.99, 1.00, 1.01, 0.99, 1.00]
        ca = [1.00, 1.01, 0.99, 1.00, 1.00, 1.01, 0.99, 1.00, 1.00, 1.01, 0.99]
        cb = [1.00, 1.00, 1.00, 1.01, 0.99, 1.00, 1.00, 1.01, 0.99, 1.00, 1.00]

        r_fast = lg.evaluate_tacit_ab_stats(orig, fast, ca, cb)
        self.assertTrue(r_fast["accepted"])
        self.assertGreater(r_fast["median_speedup"], 1.30)

        r_noise = lg.evaluate_tacit_ab_stats(orig, noisy_same, ca, cb)
        self.assertFalse(r_noise["accepted"])

        with tempfile.TemporaryDirectory() as tmp:
            sdir = Path(tmp) / ".lean-asm-opt"
            rc = self._run_cli(
                "record-proof", "--state-dir", str(sdir), "--function-name", "_yuv_to_rgb",
                "--proof-file", "Proof.lean", "--assembled-sha256", "abc123",
                "--kernel-proved", "--security-passed", "--median-speedup", "1.33", "--ab-accepted",
            )
            self.assertEqual(rc.returncode, 0, rc.stderr)
            rec = json.loads(rc.stdout)
            self.assertTrue(rec["accepted_for_link"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
