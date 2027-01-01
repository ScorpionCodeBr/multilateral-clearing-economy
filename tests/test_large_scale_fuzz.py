"""Large-scale and extra-seed fuzz for the aggregated clearing solver.

The v1.0 fuzz corpora use small graphs (<=10 agents, <=24 instruments).
This module extends queue item (b) in two directions, deterministically:

* dense graphs at the scale of the published speed measurements
  (20-100 agents, 100-500 instruments, tranches=20), checking the same
  invariants plus an independent per-agent recount computed only from the
  settlement lines, and residual idempotence (re-clearing the residuals
  must extinguish nothing further);
* 300 additional uniform graphs from a fresh seed family, with tranches
  up to 20, so the small-graph corpus is not the only seed ever run.

No timing assertions: speed is measured in the round report, never
enforced by the suite (shared CI hardware makes wall-clock gates flaky).
"""

from __future__ import annotations

import random

from test_invariants_fuzz import _assert_all_int, _build_random_graph

from engine.clearing_engine import (
    BPS_SCALE,
    VALID_INSTRUMENT_TYPES,
    RegisteredInstrument,
    run_multilateral_clearing,
)

INSTRUMENT_TYPES = tuple(sorted(VALID_INSTRUMENT_TYPES))


def _build_dense_graph(
    rng: random.Random, num_agents: int, num_edges: int, prefix: str
) -> list[RegisteredInstrument]:
    agents = [f"A{i}" for i in range(num_agents)]
    instruments: list[RegisteredInstrument] = []
    for e in range(num_edges):
        debtor, creditor = rng.sample(agents, 2)
        mode = rng.randint(0, 2)
        if mode == 0:
            haircut, max_haircut = 0, 0
        elif mode == 1:
            max_haircut = rng.choice([100, 500, 1000, 2500])
            haircut = rng.randint(0, max_haircut)
        else:
            haircut = max_haircut = rng.choice([250, 1000, 2000])
        instruments.append(
            RegisteredInstrument(
                instrument_id=f"{prefix}-E{e}",
                instrument_type=rng.choice(INSTRUMENT_TYPES),
                debtor=debtor,
                creditor=creditor,
                face_value_cents=rng.randint(1, 250_000) * 100,
                haircut_bps=haircut,
                max_accepted_haircut_bps=max_haircut,
            )
        )
    return instruments


def _assert_invariants_with_recount(instruments, report) -> None:
    by_id = {inst.instrument_id: inst for inst in instruments}
    _assert_all_int([
        report.total_registered_face_cents,
        report.total_cleared_present_cents,
        report.total_extinguished_face_cents,
        report.total_discount_cents,
        report.total_residual_face_cents,
        report.compression_ratio_bps,
    ])
    assert report.total_registered_face_cents == sum(
        inst.face_value_cents for inst in instruments
    )
    assert (
        report.total_extinguished_face_cents + report.total_residual_face_cents
        == report.total_registered_face_cents
    )
    assert (
        report.total_cleared_present_cents + report.total_discount_cents
        == report.total_extinguished_face_cents
    )
    assert 0 <= report.compression_ratio_bps <= BPS_SCALE

    pv_in: dict[str, int] = {}
    pv_out: dict[str, int] = {}
    for line in report.settlements:
        inst = by_id[line.instrument_id]
        if not inst.is_eligible:
            assert line.cleared_present_cents == 0
            assert line.residual_face_cents == inst.face_value_cents
        else:
            assert 0 <= line.cleared_present_cents <= line.present_clearing_capacity_cents
            assert line.extinguished_face_cents + line.residual_face_cents == (
                inst.face_value_cents
            )
            assert line.cleared_present_cents + line.discount_cents == (
                line.extinguished_face_cents
            )
        pv_out[line.debtor] = pv_out.get(line.debtor, 0) + line.cleared_present_cents
        pv_in[line.creditor] = pv_in.get(line.creditor, 0) + line.cleared_present_cents
    for agent in set(pv_in) | set(pv_out):
        assert pv_in.get(agent, 0) == pv_out.get(agent, 0), (
            f"independent recount: conservation violated for {agent}"
        )
    assert sum(pv_in.values()) == report.total_cleared_present_cents


def _assert_residual_idempotent(instruments, report, tranches: int) -> None:
    by_id = {inst.instrument_id: inst for inst in instruments}
    residuals: list[RegisteredInstrument] = []
    for line in report.settlements:
        if line.residual_face_cents > 0:
            orig = by_id[line.instrument_id]
            residuals.append(
                RegisteredInstrument(
                    instrument_id=orig.instrument_id,
                    instrument_type=orig.instrument_type,
                    debtor=orig.debtor,
                    creditor=orig.creditor,
                    face_value_cents=line.residual_face_cents,
                    haircut_bps=orig.haircut_bps,
                    max_accepted_haircut_bps=orig.max_accepted_haircut_bps,
                )
            )
    if residuals:
        second = run_multilateral_clearing(residuals, tranches=tranches)
        assert second.total_cleared_present_cents == 0
        assert second.total_extinguished_face_cents == 0


def test_dense_large_graphs_invariants_recount_idempotence():
    """Dense graphs at benchmark scale under the aggregated solver."""
    cases = [
        (42, 20, 100),
        (42, 50, 250),
        (20270103, 30, 150),
        (20270103, 60, 300),
        (7, 80, 400),
    ]
    for seed, num_agents, num_edges in cases:
        rng = random.Random(seed)
        instruments = _build_dense_graph(rng, num_agents, num_edges, f"L{num_agents}")
        report = run_multilateral_clearing(instruments, tranches=20)
        _assert_invariants_with_recount(instruments, report)
        _assert_residual_idempotent(instruments, report, 20)


def test_extra_seed_family_uniform_fuzz():
    """300 uniform graphs from a seed family disjoint from the v1.0 corpus."""
    rng = random.Random(20270102)
    for g in range(300):
        instruments = _build_random_graph(rng, 10_000 + g)
        tranches = rng.choice([1, 4, 10, 20])
        report = run_multilateral_clearing(instruments, tranches=tranches)
        _assert_invariants_with_recount(instruments, report)
