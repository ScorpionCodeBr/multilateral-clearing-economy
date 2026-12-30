"""Deterministic seeded property-based invariant tests for clearing_engine.

Fuzzes 250 randomized multilateral debt/receivable multigraphs (including
haircuts, unauthorized discount ceilings, disconnected components, and
public-private precatorio/tax loops) to verify mathematical invariants
without external dependencies.
"""

from __future__ import annotations

import random

from engine.clearing_engine import (
    BPS_SCALE,
    VALID_INSTRUMENT_TYPES,
    RegisteredInstrument,
    run_multilateral_clearing,
)

INSTRUMENT_TYPES = tuple(sorted(VALID_INSTRUMENT_TYPES))


def _assert_all_int(values: list[object]) -> None:
    for val in values:
        assert type(val) is int, f"Expected exact int, got {type(val).__name__}: {val!r}"


def _build_random_graph(rng: random.Random, graph_idx: int) -> list[RegisteredInstrument]:
    num_agents = rng.randint(2, 9)
    agents = [f"A{i}" for i in range(num_agents)]
    num_edges = rng.randint(1, 24)
    instruments: list[RegisteredInstrument] = []
    for e in range(num_edges):
        debtor, creditor = rng.sample(agents, 2)
        inst_type = rng.choice(INSTRUMENT_TYPES)
        face = rng.randint(1, 250_000) * 100  # exact integer cents
        # Mix zero-haircut, authorized haircut, and unauthorized haircut cases
        mode = rng.randint(0, 3)
        if mode == 0:
            haircut, max_haircut = 0, 0
        elif mode == 1:
            max_haircut = rng.choice([100, 500, 1000, 1500, 2500])
            haircut = rng.randint(0, max_haircut)
        elif mode == 2:
            haircut = rng.choice([250, 1000, 2000])
            max_haircut = haircut
        else:
            max_haircut = rng.choice([0, 200, 500])
            haircut = rng.randint(max_haircut + 1, min(BPS_SCALE - 1, max_haircut + 1500))
        instruments.append(
            RegisteredInstrument(
                instrument_id=f"G{graph_idx}-E{e}",
                instrument_type=inst_type,
                debtor=debtor,
                creditor=creditor,
                face_value_cents=face,
                haircut_bps=haircut,
                max_accepted_haircut_bps=max_haircut,
            )
        )
    return instruments


def test_seeded_fuzz_250_graphs_core_invariants():
    """Verify conservation, exact integer arithmetic, haircut protection, and
    per-agent flow balance across 250 seeded random multigraphs.
    """
    rng = random.Random(20261230)
    for g in range(250):
        instruments = _build_random_graph(rng, g)
        tranches = rng.choice([1, 4, 10])
        report = run_multilateral_clearing(instruments, tranches=tranches)

        _assert_all_int([
            report.total_registered_face_cents,
            report.total_eligible_face_cents,
            report.total_cleared_present_cents,
            report.total_extinguished_face_cents,
            report.total_discount_cents,
            report.total_residual_face_cents,
            report.compression_ratio_bps,
        ])

        expected_face = sum(inst.face_value_cents for inst in instruments)
        assert report.total_registered_face_cents == expected_face
        assert (
            report.total_extinguished_face_cents + report.total_residual_face_cents
            == report.total_registered_face_cents
        )
        assert (
            report.total_cleared_present_cents + report.total_discount_cents
            == report.total_extinguished_face_cents
        )
        assert 0 <= report.compression_ratio_bps <= BPS_SCALE

        by_id = {inst.instrument_id: inst for inst in instruments}
        for line in report.settlements:
            inst = by_id[line.instrument_id]
            _assert_all_int([
                line.face_value_cents,
                line.haircut_bps,
                line.present_clearing_capacity_cents,
                line.cleared_present_cents,
                line.extinguished_face_cents,
                line.discount_cents,
                line.residual_face_cents,
            ])
            assert line.eligible == inst.is_eligible
            if not inst.is_eligible:
                assert line.cleared_present_cents == 0
                assert line.extinguished_face_cents == 0
                assert line.discount_cents == 0
                assert line.residual_face_cents == inst.face_value_cents
            else:
                assert 0 <= line.cleared_present_cents <= line.present_clearing_capacity_cents
                assert 0 <= line.extinguished_face_cents <= line.face_value_cents
                assert line.extinguished_face_cents + line.residual_face_cents == line.face_value_cents
                assert line.cleared_present_cents + line.discount_cents == line.extinguished_face_cents

        for agent in report.agents:
            _assert_all_int([
                agent.cleared_present_in_cents,
                agent.cleared_present_out_cents,
                agent.residual_payables_face_cents,
                agent.residual_receivables_face_cents,
            ])
            assert agent.cleared_present_in_cents == agent.cleared_present_out_cents
            assert agent.residual_payables_face_cents >= 0
            assert agent.residual_receivables_face_cents >= 0


def test_residual_graph_is_idempotent_zero_further_compression():
    """After multilateral clearing completes, re-running clearing on the
    remaining residual instruments must extinguish zero additional cents
    (proof that no positive clearing cycle was left behind).
    """
    rng = random.Random(20261231)
    for g in range(80):
        instruments = _build_random_graph(rng, g)
        first = run_multilateral_clearing(instruments, tranches=6)

        residuals: list[RegisteredInstrument] = []
        by_id = {inst.instrument_id: inst for inst in instruments}
        for line in first.settlements:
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
            second = run_multilateral_clearing(residuals, tranches=6)
            assert second.total_cleared_present_cents == 0
            assert second.total_extinguished_face_cents == 0


def test_acyclic_chain_clears_zero():
    """A pure directed path without any return cycle cannot self-clear."""
    instruments = [
        RegisteredInstrument("E1", "duplicata", "A", "B", 50_000_00),
        RegisteredInstrument("E2", "check", "B", "C", 50_000_00),
        RegisteredInstrument("E3", "promissory_note", "C", "D", 50_000_00),
    ]
    report = run_multilateral_clearing(instruments)
    assert report.total_cleared_present_cents == 0
    assert report.total_extinguished_face_cents == 0
    assert report.total_residual_face_cents == 150_000_00
    assert report.compression_ratio_bps == 0
