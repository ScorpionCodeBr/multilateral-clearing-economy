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


def _build_adversarial_graph(rng: random.Random, graph_idx: int) -> list[RegisteredInstrument]:
    """Adversarial shapes the uniform generator rarely produces: dense rings
    with parallel multiedges, hub-and-spoke stars, two-agent ping-pong,
    near-total haircuts (9999 bps) at the consent boundary, and face values
    up to 10^12 cents. Deterministic under the caller's seeded rng.
    """
    shape = graph_idx % 5
    instruments: list[RegisteredInstrument] = []

    def add(e: int, debtor: str, creditor: str, face: int, haircut: int, max_haircut: int) -> None:
        instruments.append(
            RegisteredInstrument(
                instrument_id=f"X{graph_idx}-E{e}",
                instrument_type=rng.choice(INSTRUMENT_TYPES),
                debtor=debtor,
                creditor=creditor,
                face_value_cents=face,
                haircut_bps=haircut,
                max_accepted_haircut_bps=max_haircut,
            )
        )

    if shape == 0:  # dense ring with parallel multiedges
        n = rng.randint(3, 8)
        agents = [f"R{i}" for i in range(n)]
        e = 0
        for i in range(n):
            for _ in range(rng.randint(1, 4)):
                add(e, agents[i], agents[(i + 1) % n], rng.randint(1, 10_000) * 100, 0, 0)
                e += 1
    elif shape == 1:  # hub-and-spoke with a closing rim
        n = rng.randint(4, 10)
        spokes = [f"S{i}" for i in range(n)]
        e = 0
        for s in spokes:
            add(e, "HUB", s, rng.randint(1, 50_000) * 100, 0, 0)
            e += 1
            add(e, s, "HUB", rng.randint(1, 50_000) * 100, 0, 0)
            e += 1
        for i in range(n):
            add(e, spokes[i], spokes[(i + 1) % n], rng.randint(1, 20_000) * 100, 0, 0)
            e += 1
    elif shape == 2:  # two-agent ping-pong, parallel edges both directions
        e = 0
        for _ in range(rng.randint(2, 12)):
            add(e, "P", "Q", rng.randint(1, 100_000) * 100, 0, 0)
            e += 1
            add(e, "Q", "P", rng.randint(1, 100_000) * 100, 0, 0)
            e += 1
    elif shape == 3:  # consent-boundary haircuts: 9999 bps, equal-to-ceiling, 1 bp over
        n = rng.randint(3, 7)
        agents = [f"B{i}" for i in range(n)]
        for i in range(n):
            mode = rng.randint(0, 2)
            if mode == 0:
                haircut, ceiling = BPS_SCALE - 1, BPS_SCALE - 1
            elif mode == 1:
                haircut = rng.randint(0, BPS_SCALE - 1)
                ceiling = haircut
            else:
                ceiling = rng.randint(0, BPS_SCALE - 2)
                haircut = ceiling + 1
            add(i, agents[i], agents[(i + 1) % n], rng.randint(1, 250_000) * 100, haircut, ceiling)
    else:  # giant faces (up to 10^12 cents) on a small cycle
        n = rng.randint(3, 6)
        agents = [f"G{i}" for i in range(n)]
        for i in range(n):
            add(i, agents[i], agents[(i + 1) % n], rng.randint(10**9, 10**12), 0, 0)
    return instruments


def test_adversarial_fuzz_invariants_and_independent_recount():
    """150 adversarial graphs: same invariants as the uniform fuzz, plus an
    independent recount of per-agent conservation computed in the test from
    the settlement lines alone (never from the engine's own agent sums).
    """
    rng = random.Random(20270101)
    for g in range(150):
        instruments = _build_adversarial_graph(rng, g)
        tranches = rng.choice([1, 3, 7, 20])
        report = run_multilateral_clearing(instruments, tranches=tranches)

        by_id = {inst.instrument_id: inst for inst in instruments}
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

        # Independent recount: rebuild per-agent in/out purely from settlements.
        pv_in: dict[str, int] = {}
        pv_out: dict[str, int] = {}
        for line in report.settlements:
            inst = by_id[line.instrument_id]
            _assert_all_int([line.cleared_present_cents, line.extinguished_face_cents])
            if not inst.is_eligible:
                assert line.cleared_present_cents == 0
                assert line.residual_face_cents == inst.face_value_cents
            pv_out[line.debtor] = pv_out.get(line.debtor, 0) + line.cleared_present_cents
            pv_in[line.creditor] = pv_in.get(line.creditor, 0) + line.cleared_present_cents
        for agent in set(pv_in) | set(pv_out):
            assert pv_in.get(agent, 0) == pv_out.get(agent, 0), (
                f"independent recount: conservation violated for {agent}"
            )
        engine_agents = {a.agent: a for a in report.agents}
        for agent, total_in in pv_in.items():
            assert engine_agents[agent].cleared_present_in_cents == total_in
        assert sum(pv_in.values()) == report.total_cleared_present_cents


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
