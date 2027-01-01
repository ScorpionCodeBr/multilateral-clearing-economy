"""Equivalence proof for the aggregated clearing solver core.

On 2026-12-31 the engine's cycle-canceling core was replaced, with the
author's explicit approval (option A), by an aggregated solver that prices
tranches marginally instead of materializing one residual edge per
tranche. The approval covers ONLY a change of tie-break among equal-cost
optima: total cleared volume and optimal objective cost must remain
identical, as must every named case and every site preset.

This test pins that contract permanently. It carries an independent
reference implementation of the previous core (per-tranche residual edges
with one-at-a-time SPFA cycle canceling) plus an independent objective
oracle that rebuilds the piecewise tranche cost of a settlement vector
from first principles. Across seeded fuzz corpora from the repo's own
generators it asserts: identical total cleared, identical optimal cost,
and exact distributions on the named cases and site presets.
"""

from __future__ import annotations

import random
from collections import deque

from test_invariants_fuzz import _build_adversarial_graph, _build_random_graph

from engine.clearing_engine import RegisteredInstrument, run_multilateral_clearing

# --------------------------------------------------------------------------
# Independent reference: the previous solver core (per-tranche edges).
# --------------------------------------------------------------------------

def _reference_clear(instruments, tranches: int) -> dict[str, int]:
    items = list(instruments)
    agents = sorted({a for i in items for a in (i.debtor, i.creditor)})
    idx = {a: k for k, a in enumerate(agents)}
    n = len(agents)
    base_reward = (tranches + 5) * max(1, n + 1)
    # graph[u] = list of [to, rev_index, cap, cost, inst_pos]
    graph: list[list[list]] = [[] for _ in range(n)]

    def add_edge(u, v, cap, cost, pos):
        graph[u].append([v, len(graph[v]), cap, cost, pos])
        graph[v].append([u, len(graph[u]) - 1, 0, -cost, -1])

    pos_of: dict[int, int] = {}
    for k, inst in enumerate(items):
        if not inst.is_eligible or inst.present_clearing_cents <= 0:
            continue
        pos_of[k] = len(pos_of)
        cap = inst.present_clearing_cents
        allocated = 0
        for t in range(tranches):
            cum = (cap * (t + 1)) // tranches
            if cum - allocated > 0:
                add_edge(idx[inst.debtor], idx[inst.creditor],
                         cum - allocated, -(base_reward - t), pos_of[k])
            allocated = cum

    def scan_parents(pn, pe):
        # look for a negative cycle in the parent-pointer graph
        state = [0] * n
        for s in range(n):
            if state[s]:
                continue
            path, cur = [], s
            while cur != -1 and state[cur] == 0:
                state[cur] = 1
                path.append(cur)
                cur = pn[cur]
            if cur != -1 and state[cur] == 1:
                cyc, v = [], cur
                while True:
                    e = pe[v]
                    if e is None:
                        break
                    cyc.append(e)
                    v = pn[v]
                    if v == cur:
                        if sum(x[3] for x in cyc) < 0:
                            return cyc
                        break
            for node in path:
                state[node] = 2
        return None

    def find_cycle():
        dist = [0] * n
        pn = [-1] * n
        pe: list[list | None] = [None] * n
        inq = [True] * n
        q = deque(range(n))
        relax = 0
        while q:
            u = q.popleft()
            inq[u] = False
            for e in graph[u]:
                if e[2] <= 0:
                    continue
                if dist[u] + e[3] < dist[e[0]]:
                    dist[e[0]] = dist[u] + e[3]
                    pn[e[0]] = u
                    pe[e[0]] = e
                    relax += 1
                    if relax % max(1, n) == 0:
                        cyc = scan_parents(pn, pe)
                        if cyc is not None:
                            return cyc
                    if not inq[e[0]]:
                        q.append(e[0])
                        inq[e[0]] = True
        return scan_parents(pn, pe)

    while True:
        cyc = find_cycle()
        if cyc is None:
            break
        b = min(e[2] for e in cyc)
        for e in cyc:
            e[2] -= b
            graph[e[0]][e[1]][2] += b

    cleared = {inst.instrument_id: 0 for inst in items}
    for u in range(n):
        for e in graph[u]:
            if e[4] >= 0:
                rev = graph[e[0]][e[1]]
                for k, p in pos_of.items():
                    if p == e[4]:
                        cleared[items[k].instrument_id] += rev[2]
    return cleared


def _oracle_cost(instruments, cleared: dict[str, int], tranches: int) -> int:
    """Objective cost of a clearing vector, rebuilt from first principles."""
    agents = {a for i in instruments for a in (i.debtor, i.creditor)}
    base_reward = (tranches + 5) * max(1, len(agents) + 1)
    total = 0
    for inst in instruments:
        if not inst.is_eligible:
            continue
        cap = inst.present_clearing_cents
        x = cleared[inst.instrument_id]
        prev = 0
        for t in range(tranches):
            cum = (cap * (t + 1)) // tranches
            total += min(max(x - prev, 0), cum - prev) * (-(base_reward - t))
            prev = cum
    return total


def _assert_equivalent(instruments, tranches: int, *, exact: bool = False) -> None:
    ref = _reference_clear(instruments, tranches)
    report = run_multilateral_clearing(instruments, tranches=tranches)
    got = {s.instrument_id: s.cleared_present_cents for s in report.settlements}
    assert report.total_cleared_present_cents == sum(ref.values())
    assert _oracle_cost(instruments, ref, tranches) == _oracle_cost(
        instruments, got, tranches
    )
    if exact:
        assert got == ref


def test_named_cases_and_presets_exact():
    cases = [
        [RegisteredInstrument("T1", "promissory_note", "Maria", "Joao", 100_00),
         RegisteredInstrument("T2", "check", "Joao", "Eduardo", 100_00),
         RegisteredInstrument("T3", "duplicata", "Eduardo", "Maria", 100_00)],
        [RegisteredInstrument("TAX-1", "tax_liability", "Maria", "Uniao", 90_000_00),
         RegisteredInstrument("PREC-1", "precatorio", "Uniao", "Eduardo", 100_000_00,
                              haircut_bps=1000, max_accepted_haircut_bps=1200),
         RegisteredInstrument("DUP-1", "duplicata", "Eduardo", "Joao", 120_000_00),
         RegisteredInstrument("PROM-1", "promissory_note", "Joao", "Maria", 90_000_00)],
        [RegisteredInstrument("AX", "duplicata", "Agent_A", "Agent_X", 60_000_00),
         RegisteredInstrument("AY", "promissory_note", "Agent_A", "Agent_Y", 40_000_00),
         RegisteredInstrument("XZ", "duplicata", "Agent_X", "Agent_Z", 60_000_00),
         RegisteredInstrument("YZ", "check", "Agent_Y", "Agent_Z", 40_000_00),
         RegisteredInstrument("ZA", "duplicata", "Agent_Z", "Agent_A", 50_000_00)],
        [RegisteredInstrument("PRM-01", "promissory_note", "Maria", "João", 10000),
         RegisteredInstrument("CHK-02", "check", "João", "Eduardo", 10000),
         RegisteredInstrument("DUP-03", "duplicata", "Eduardo", "Maria", 10000)],
        [RegisteredInstrument("TAX-01", "tax_liability", "Maria", "Treasury", 9000000),
         RegisteredInstrument("PRC-02", "precatorio", "Treasury", "Eduardo", 10000000, 1000, 1200),
         RegisteredInstrument("DUP-03", "duplicata", "Eduardo", "João", 12000000),
         RegisteredInstrument("PRM-04", "promissory_note", "João", "Maria", 9000000)],
        [RegisteredInstrument("DUP-AX", "duplicata", "Agent A", "Supplier X", 6000000),
         RegisteredInstrument("PRM-AY", "promissory_note", "Agent A", "Supplier Y", 4000000),
         RegisteredInstrument("DUP-XZ", "duplicata", "Supplier X", "Retailer Z", 6000000),
         RegisteredInstrument("CHK-YZ", "check", "Supplier Y", "Retailer Z", 4000000),
         RegisteredInstrument("DUP-ZA", "duplicata", "Retailer Z", "Agent A", 5000000)],
    ]
    for insts in cases:
        _assert_equivalent(insts, 20, exact=True)


def test_fuzz_total_and_cost_equivalence():
    rng = random.Random(20261230)
    for g in range(120):
        insts = _build_random_graph(rng, g)
        _assert_equivalent(insts, rng.choice([1, 4, 10]))
    rng = random.Random(20270101)
    for g in range(80):
        insts = _build_adversarial_graph(rng, g)
        _assert_equivalent(insts, rng.choice([1, 3, 7, 20]))
