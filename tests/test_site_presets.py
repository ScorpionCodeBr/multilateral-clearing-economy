"""Golden outputs for the three simulator presets published on the site.

The preset inputs below are byte-identical copies of the `en` presets built
by `PRESET_BUILDERS` in `app.js` (triangle / precatorio / proportional), and
the expected outputs were cross-verified on 2026-12-31 by executing the
site's own JavaScript solver (`solveMultilateralClearing` in `app.js`,
TRANCHES = 20) under Node and the reference engine in
`engine/clearing_engine.py` on the same inputs: every total, every
per-instrument settlement and every per-agent flow matched exactly.

If a future change to the engine (or to the presets) makes this test fail,
site and engine have drifted apart — fix the drift, do not just re-golden.
"""

from __future__ import annotations

from engine.clearing_engine import RegisteredInstrument, run_multilateral_clearing


def _settlements(report):
    return [
        (
            s.instrument_id,
            s.cleared_present_cents,
            s.extinguished_face_cents,
            s.discount_cents,
            s.residual_face_cents,
        )
        for s in report.settlements
    ]


def test_triangle_preset_matches_site():
    instruments = [
        RegisteredInstrument("PRM-01", "promissory_note", "Maria", "João", 10000, 0, 0),
        RegisteredInstrument("CHK-02", "check", "João", "Eduardo", 10000, 0, 0),
        RegisteredInstrument("DUP-03", "duplicata", "Eduardo", "Maria", 10000, 0, 0),
    ]
    report = run_multilateral_clearing(instruments)
    assert report.total_registered_face_cents == 30000
    assert report.total_extinguished_face_cents == 30000
    assert report.total_discount_cents == 0
    assert report.total_residual_face_cents == 0
    assert report.compression_ratio_bps == 10000
    assert _settlements(report) == [
        ("PRM-01", 10000, 10000, 0, 0),
        ("CHK-02", 10000, 10000, 0, 0),
        ("DUP-03", 10000, 10000, 0, 0),
    ]


def test_precatorio_preset_matches_site():
    instruments = [
        RegisteredInstrument("TAX-01", "tax_liability", "Maria", "Treasury", 9000000, 0, 0),
        RegisteredInstrument("PRC-02", "precatorio", "Treasury", "Eduardo", 10000000, 1000, 1200),
        RegisteredInstrument("DUP-03", "duplicata", "Eduardo", "João", 12000000, 0, 0),
        RegisteredInstrument("PRM-04", "promissory_note", "João", "Maria", 9000000, 0, 0),
    ]
    report = run_multilateral_clearing(instruments)
    assert report.total_registered_face_cents == 40000000
    assert report.total_extinguished_face_cents == 37000000
    assert report.total_discount_cents == 1000000
    assert report.total_residual_face_cents == 3000000
    assert report.compression_ratio_bps == 9250
    assert _settlements(report) == [
        ("TAX-01", 9000000, 9000000, 0, 0),
        ("PRC-02", 9000000, 10000000, 1000000, 0),
        ("DUP-03", 9000000, 9000000, 0, 3000000),
        ("PRM-04", 9000000, 9000000, 0, 0),
    ]


def test_proportional_preset_matches_site():
    instruments = [
        RegisteredInstrument("DUP-AX", "duplicata", "Agent A", "Supplier X", 6000000, 0, 0),
        RegisteredInstrument("PRM-AY", "promissory_note", "Agent A", "Supplier Y", 4000000, 0, 0),
        RegisteredInstrument("DUP-XZ", "duplicata", "Supplier X", "Retailer Z", 6000000, 0, 0),
        RegisteredInstrument("CHK-YZ", "check", "Supplier Y", "Retailer Z", 4000000, 0, 0),
        RegisteredInstrument("DUP-ZA", "duplicata", "Retailer Z", "Agent A", 5000000, 0, 0),
    ]
    report = run_multilateral_clearing(instruments)
    assert report.total_registered_face_cents == 25000000
    assert report.total_extinguished_face_cents == 15000000
    assert report.total_discount_cents == 0
    assert report.total_residual_face_cents == 10000000
    assert report.compression_ratio_bps == 6000
    assert _settlements(report) == [
        ("DUP-AX", 3000000, 3000000, 0, 3000000),
        ("PRM-AY", 2000000, 2000000, 0, 2000000),
        ("DUP-XZ", 3000000, 3000000, 0, 3000000),
        ("CHK-YZ", 2000000, 2000000, 0, 2000000),
        ("DUP-ZA", 5000000, 5000000, 0, 0),
    ]
