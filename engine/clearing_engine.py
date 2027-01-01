"""Reference Multilateral Obligation & Receivable Clearing Engine.

Implements integer-exact, proportional multilateral debt-and-receivable
compression with authorized risk/maturity haircuts (discounts) and
public-private debt-for-security offsetting (e.g., tax liabilities vs.
court-ordered public receivables / precatórios).

Mathematical Model
------------------
Let G = (V, E) be a directed multigraph of economic agents V (individuals,
corporations, banks, and sovereign entities) and digitized credit instruments E
(trade bills / duplicatas, checks, promissory notes, CDBs, debentures,
Treasury LFTs, and precatórios).

Each instrument e in E from debtor u to creditor v carries:
  - face_value_cents (F_e > 0, integer cents)
  - haircut_bps (h_e in [0, 9999], discount rate in basis points)
  - max_accepted_haircut_bps (creditor's explicit consent ceiling)

Its Present Clearing Value in integer cents is:
    W_e = (F_e * (10_000 - h_e)) // 10_000

We solve a lexicographic Convex Minimum-Cost Circulation over integer cents:
  1. Primary objective: Maximize total multilateral present clearing flow
     sum_{e in E} x_e subject to:
       0 <= x_e <= W_e                        (instrument capacity)
       sum_{e in out(v)} x_e == sum_{e in in(v)} x_e   for all v in V
                                              (strict conservation of value)
  2. Secondary objective: Equalize fractional abatement ratios (x_e / W_e)
     across competing claims (Agents X, Y, Z) via piecewise-linear convex
     tranche costs, guaranteeing proportional cross-clearing.

Zero floating-point arithmetic is used anywhere in the clearing core.
"""

from __future__ import annotations

from bisect import bisect_left, bisect_right
from collections import deque
from collections.abc import Iterable
from dataclasses import dataclass

BPS_SCALE = 10_000
VALID_INSTRUMENT_TYPES = frozenset({
    "duplicata",
    "check",
    "promissory_note",
    "cdb",
    "debenture",
    "treasury_lft",
    "precatorio",
    "tax_liability",
})


class ClearingValidationError(ValueError):
    """Raised when an instrument or clearing batch violates protocol invariants."""


@dataclass(frozen=True)
class RegisteredInstrument:
    """A digitized credit title or obligation locked for a clearing epoch."""

    instrument_id: str
    instrument_type: str
    debtor: str
    creditor: str
    face_value_cents: int
    haircut_bps: int = 0
    max_accepted_haircut_bps: int = 0

    def __post_init__(self) -> None:
        if not self.instrument_id or not self.instrument_id.strip():
            raise ClearingValidationError("instrument_id must be non-empty")
        if self.instrument_type not in VALID_INSTRUMENT_TYPES:
            raise ClearingValidationError(
                f"unsupported instrument_type: {self.instrument_type!r}"
            )
        if not self.debtor or not self.creditor:
            raise ClearingValidationError("debtor and creditor must be non-empty")
        if self.debtor == self.creditor:
            raise ClearingValidationError("self-obligations are invalid")
        if (
            isinstance(self.face_value_cents, bool)
            or not isinstance(self.face_value_cents, int)
            or self.face_value_cents <= 0
        ):
            raise ClearingValidationError("face_value_cents must be a positive integer")
        for field_name in ("haircut_bps", "max_accepted_haircut_bps"):
            val = getattr(self, field_name)
            if isinstance(val, bool) or not isinstance(val, int) or not (0 <= val < BPS_SCALE):
                raise ClearingValidationError(
                    f"{field_name} must be an integer in [0, {BPS_SCALE - 1}]"
                )

    @property
    def is_eligible(self) -> bool:
        """True iff the applied haircut respects the creditor's consent ceiling."""
        return self.haircut_bps <= self.max_accepted_haircut_bps

    @property
    def present_clearing_cents(self) -> int:
        """Haircut-adjusted clearing capacity W_e in integer cents."""
        return (self.face_value_cents * (BPS_SCALE - self.haircut_bps)) // BPS_SCALE


@dataclass(frozen=True)
class InstrumentSettlement:
    """Resulting multilateral abatement for a single registered instrument."""

    instrument_id: str
    instrument_type: str
    debtor: str
    creditor: str
    face_value_cents: int
    haircut_bps: int
    present_clearing_capacity_cents: int
    cleared_present_cents: int
    extinguished_face_cents: int
    discount_cents: int
    residual_face_cents: int
    eligible: bool


@dataclass(frozen=True)
class AgentSummary:
    """Conservation-verified clearing balance sheet for one participant."""

    agent: str
    gross_payables_cents: int
    gross_receivables_cents: int
    extinguished_payables_face_cents: int
    surrendered_receivables_face_cents: int
    cleared_present_in_cents: int
    cleared_present_out_cents: int
    residual_payables_face_cents: int
    residual_receivables_face_cents: int


@dataclass(frozen=True)
class ClearingBatchReport:
    """Complete deterministic output of a multilateral clearing epoch."""

    total_registered_face_cents: int
    total_eligible_face_cents: int
    total_cleared_present_cents: int
    total_extinguished_face_cents: int
    total_discount_cents: int
    total_residual_face_cents: int
    compression_ratio_bps: int
    settlements: tuple[InstrumentSettlement, ...]
    agents: tuple[AgentSummary, ...]


def _marginal_cost_slack(
    flow: int, cap: int, cums: list[int], base_reward: int, sign: int
) -> tuple[int, int] | None:
    """Marginal tranche cost and slack of one aggregated instrument edge.

    sign > 0 describes increasing the cleared flow: the next cent enters the
    first tranche whose cumulative bound exceeds ``flow`` and may advance up
    to that bound. sign < 0 describes decreasing it: the last filled cent
    leaves the tranche that currently holds it and may retreat to that
    tranche's lower bound. Returns None when the direction is closed
    (flow already at capacity, or at zero).
    """
    if sign > 0:
        if flow >= cap:
            return None
        t = bisect_right(cums, flow)
        return (-(base_reward - t), cums[t] - flow)
    if flow <= 0:
        return None
    t = bisect_left(cums, flow)
    prev = cums[t - 1] if t > 0 else 0
    return (base_reward - t, flow - prev)


def _extract_parent_cycle(
    parent_node: list[int],
    parent_edge: list[tuple[int, int] | None],
    start: int,
    num_nodes: int,
) -> list[tuple[int, int]] | None:
    """Collect the directed cycle in the parent-pointer graph reachable from
    ``start`` by walking parent pointers (each entry is (edge_idx, sign) as
    traversed into its node). Returns None if the walk leaves the graph."""
    y = start
    for _ in range(num_nodes):
        y = parent_node[y]
        if y == -1:
            return None
    cycle: list[tuple[int, int]] = []
    curr = y
    while True:
        entry = parent_edge[curr]
        if entry is None:
            return None
        cycle.append(entry)
        curr = parent_node[curr]
        if curr == y:
            return cycle
        if curr == -1:
            return None


def _find_negative_cycle(
    adjacency: list[list[tuple[int, int, int]]],
    flows: list[int],
    caps: list[int],
    cums: list[list[int]],
    base_reward: int,
    num_nodes: int,
) -> list[tuple[int, int]] | None:
    """SPFA over the aggregated residual graph (marginal tranche costs).

    Returns one negative-cost directed cycle as a list of (edge_idx, sign),
    or None when no negative cycle exists (the circulation is optimal).
    Marginal costs are static while flows do not change, so parent-pointer
    cycles extracted mid-search carry the same costs the search relaxed on.
    """
    # Flows do not change during a search, so every marginal cost is static
    # for its whole duration: price each edge once per direction instead of
    # recomputing the tranche bisect on every relaxation. The cached values
    # are exactly what _marginal_cost_slack would return on each call, so
    # the search trajectory (relaxation order, parents, extracted cycle) is
    # unchanged — this is a trajectory-identical speed fix only.
    marginal: list[tuple[tuple[int, int] | None, tuple[int, int] | None]] = [
        (
            _marginal_cost_slack(flows[i], caps[i], cums[i], base_reward, -1),
            _marginal_cost_slack(flows[i], caps[i], cums[i], base_reward, 1),
        )
        for i in range(len(flows))
    ]

    # Same reasoning, one step further: attach each open direction's static
    # cost to its adjacency entry once, dropping closed directions (the old
    # loop skipped them with `continue`). Entry order is preserved exactly,
    # so relaxations happen in the same order with the same costs.
    priced_adjacency: list[list[tuple[int, int, int, int]]] = []
    for entries in adjacency:
        priced: list[tuple[int, int, int, int]] = []
        for head, idx, sign in entries:
            mg = marginal[idx][1] if sign > 0 else marginal[idx][0]
            if mg is not None:
                priced.append((head, mg[0], idx, sign))
        priced_adjacency.append(priced)

    dist = [0] * num_nodes
    parent_node = [-1] * num_nodes
    parent_edge: list[tuple[int, int] | None] = [None] * num_nodes
    in_queue = [True] * num_nodes
    queue = deque(range(num_nodes))
    relax_count = 0

    def cycle_cost(cycle: list[tuple[int, int]]) -> int | None:
        total = 0
        for idx, sign in cycle:
            mg = marginal[idx][1] if sign > 0 else marginal[idx][0]
            if mg is None:
                return None
            total += mg[0]
        return total

    while queue:
        u = queue.popleft()
        in_queue[u] = False
        for head, cost, idx, sign in priced_adjacency[u]:
            nd = dist[u] + cost
            if nd < dist[head]:
                dist[head] = nd
                parent_node[head] = u
                parent_edge[head] = (idx, sign)
                relax_count += 1
                if relax_count % num_nodes == 0:
                    cycle = _extract_parent_cycle(parent_node, parent_edge, head, num_nodes)
                    if cycle is not None:
                        cost = cycle_cost(cycle)
                        if cost is not None and cost < 0:
                            return cycle
                if not in_queue[head]:
                    queue.append(head)
                    in_queue[head] = True
    return None


def _solve_clearing_flows(
    edges: list[tuple[int, int, int]],
    num_nodes: int,
    tranches: int,
    base_reward: int,
) -> list[int]:
    """Aggregated cycle-canceling solver over per-instrument total flows.

    Instead of one residual edge per tranche, each instrument carries a
    single aggregated state (its total cleared flow); the residual graph is
    priced by marginal tranche costs. A negative cycle, once found, is
    pushed repeatedly — recomputing marginal costs at every tranche
    breakpoint, in O(cycle length) per push — until it stops being negative
    or one of its edges saturates/empties, instead of restarting a full
    shortest-path search per saturated tranche edge.

    The optimal objective value (total cleared volume, then total tranche
    cost) is identical to the previous one-tranche-edge-at-a-time core.
    Among multiple equal-cost optima the per-instrument distribution may
    differ: only the tie-break changed (author decision, 2026-12-31).
    """
    caps = [cap for (_, _, cap) in edges]
    cums = [
        [(cap * (t + 1)) // tranches for t in range(tranches)] for cap in caps
    ]
    adjacency: list[list[tuple[int, int, int]]] = [[] for _ in range(num_nodes)]
    for idx, (u, v, _cap) in enumerate(edges):
        adjacency[u].append((v, idx, 1))
        adjacency[v].append((u, idx, -1))

    flows = [0] * len(edges)
    while True:
        cycle = _find_negative_cycle(adjacency, flows, caps, cums, base_reward, num_nodes)
        if cycle is None:
            return flows
        # Push along this cycle until it is exhausted: each push advances at
        # least one edge to its next tranche breakpoint (or to saturation),
        # and marginal costs along the cycle never decrease as it is pushed,
        # so this inner loop terminates.
        while True:
            total_cost = 0
            bottleneck: int | None = None
            closed = False
            for idx, sign in cycle:
                mg = _marginal_cost_slack(
                    flows[idx], caps[idx], cums[idx], base_reward, sign
                )
                if mg is None:
                    closed = True
                    break
                total_cost += mg[0]
                bottleneck = mg[1] if bottleneck is None else min(bottleneck, mg[1])
            if closed or total_cost >= 0 or not bottleneck:
                break
            for idx, sign in cycle:
                flows[idx] += sign * bottleneck


def run_multilateral_clearing(
    instruments: Iterable[RegisteredInstrument],
    *,
    tranches: int = 20,
) -> ClearingBatchReport:
    """Execute proportional multilateral obligation clearing over integer cents.

    Guarantees:
      1. Exact Present-Value Conservation at every agent:
         cleared_present_out_cents == cleared_present_in_cents
      2. Explicit Haircut Consent:
         No instrument is cleared if haircut_bps > max_accepted_haircut_bps.
      3. Global Maximum Multilateral Compression with Proportional Fairness
         across competing counterparties (X, Y, Z).
    """
    items = list(instruments)
    if tranches < 1 or tranches > 100:
        raise ClearingValidationError("tranches must be between 1 and 100")

    seen_ids: set[str] = set()
    agents_set: set[str] = set()
    for inst in items:
        if inst.instrument_id in seen_ids:
            raise ClearingValidationError(
                f"duplicate instrument_id: {inst.instrument_id!r}"
            )
        seen_ids.add(inst.instrument_id)
        agents_set.add(inst.debtor)
        agents_set.add(inst.creditor)

    ordered_agents = sorted(agents_set)
    agent_to_idx = {name: i for i, name in enumerate(ordered_agents)}
    num_nodes = len(ordered_agents)

    # Base reward per cent cleared dominates any tranche penalty across all cycles
    base_reward = (tranches + 5) * max(1, num_nodes + 1)

    # One aggregated solver edge per eligible instrument with positive
    # capacity. Its capacity is conceptually split into K integer tranches
    # with strictly diminishing marginal reward -(base_reward - t) to
    # enforce proportional cross-clearing; the aggregated solver prices the
    # tranches marginally instead of materializing one edge per tranche.
    solver_edges: list[tuple[int, int, int]] = []
    solver_pos: dict[int, int] = {}
    for idx, inst in enumerate(items):
        if not inst.is_eligible:
            continue
        cap = inst.present_clearing_cents
        if cap <= 0:
            continue
        solver_pos[idx] = len(solver_edges)
        solver_edges.append(
            (agent_to_idx[inst.debtor], agent_to_idx[inst.creditor], cap)
        )

    flows = (
        _solve_clearing_flows(solver_edges, num_nodes, tranches, base_reward)
        if solver_edges and num_nodes > 0
        else []
    )

    # Aggregate cleared present cents per instrument
    cleared_present = [0] * len(items)
    for idx, pos in solver_pos.items():
        cleared_present[idx] = flows[pos]

    settlements: list[InstrumentSettlement] = []
    gross_pay: dict[str, int] = {a: 0 for a in ordered_agents}
    gross_rec: dict[str, int] = {a: 0 for a in ordered_agents}
    ext_pay_face: dict[str, int] = {a: 0 for a in ordered_agents}
    sur_rec_face: dict[str, int] = {a: 0 for a in ordered_agents}
    pv_out: dict[str, int] = {a: 0 for a in ordered_agents}
    pv_in: dict[str, int] = {a: 0 for a in ordered_agents}

    total_reg_face = 0
    total_elig_face = 0
    total_cleared_pv = 0
    total_ext_face = 0
    total_discount = 0

    for idx, inst in enumerate(items):
        cap_pv = inst.present_clearing_cents if inst.is_eligible else 0
        cpv = cleared_present[idx]
        if cpv == 0:
            ext_face = 0
        elif cpv == cap_pv:
            ext_face = inst.face_value_cents
        else:
            ext_face = min(
                inst.face_value_cents,
                (cpv * BPS_SCALE) // (BPS_SCALE - inst.haircut_bps),
            )
        discount = ext_face - cpv
        residual = inst.face_value_cents - ext_face

        settlements.append(
            InstrumentSettlement(
                instrument_id=inst.instrument_id,
                instrument_type=inst.instrument_type,
                debtor=inst.debtor,
                creditor=inst.creditor,
                face_value_cents=inst.face_value_cents,
                haircut_bps=inst.haircut_bps,
                present_clearing_capacity_cents=cap_pv,
                cleared_present_cents=cpv,
                extinguished_face_cents=ext_face,
                discount_cents=discount,
                residual_face_cents=residual,
                eligible=inst.is_eligible,
            )
        )

        total_reg_face += inst.face_value_cents
        if inst.is_eligible:
            total_elig_face += inst.face_value_cents
        total_cleared_pv += cpv
        total_ext_face += ext_face
        total_discount += discount

        gross_pay[inst.debtor] += inst.face_value_cents
        gross_rec[inst.creditor] += inst.face_value_cents
        ext_pay_face[inst.debtor] += ext_face
        sur_rec_face[inst.creditor] += ext_face
        pv_out[inst.debtor] += cpv
        pv_in[inst.creditor] += cpv

    agent_summaries: list[AgentSummary] = []
    for a in ordered_agents:
        # Strict conservation invariant check
        if pv_out[a] != pv_in[a]:
            raise AssertionError(
                f"Conservation invariant violated for {a}: "
                f"out={pv_out[a]} != in={pv_in[a]}"
            )
        agent_summaries.append(
            AgentSummary(
                agent=a,
                gross_payables_cents=gross_pay[a],
                gross_receivables_cents=gross_rec[a],
                extinguished_payables_face_cents=ext_pay_face[a],
                surrendered_receivables_face_cents=sur_rec_face[a],
                cleared_present_in_cents=pv_in[a],
                cleared_present_out_cents=pv_out[a],
                residual_payables_face_cents=gross_pay[a] - ext_pay_face[a],
                residual_receivables_face_cents=gross_rec[a] - sur_rec_face[a],
            )
        )

    compression_bps = (
        (total_ext_face * BPS_SCALE) // total_reg_face if total_reg_face > 0 else 0
    )

    return ClearingBatchReport(
        total_registered_face_cents=total_reg_face,
        total_eligible_face_cents=total_elig_face,
        total_cleared_present_cents=total_cleared_pv,
        total_extinguished_face_cents=total_ext_face,
        total_discount_cents=total_discount,
        total_residual_face_cents=total_reg_face - total_ext_face,
        compression_ratio_bps=compression_bps,
        settlements=tuple(settlements),
        agents=tuple(agent_summaries),
    )
