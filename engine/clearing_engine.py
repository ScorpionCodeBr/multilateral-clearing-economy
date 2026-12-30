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


class _ResidualEdge:
    __slots__ = ("cap", "cost", "inst_idx", "rev", "to")

    def __init__(self, to: int, rev: int, cap: int, cost: int, inst_idx: int) -> None:
        self.to = to
        self.rev = rev
        self.cap = cap
        self.cost = cost
        self.inst_idx = inst_idx


def _add_edge(
    graph: list[list[_ResidualEdge]],
    u: int,
    v: int,
    cap: int,
    cost: int,
    inst_idx: int,
) -> None:
    fwd = _ResidualEdge(v, len(graph[v]), cap, cost, inst_idx)
    rev = _ResidualEdge(u, len(graph[u]), 0, -cost, -1)
    graph[u].append(fwd)
    graph[v].append(rev)


def _find_parent_cycle(
    parent_node: list[int],
    parent_edge: list[_ResidualEdge | None],
    num_nodes: int,
) -> list[_ResidualEdge] | None:
    """Detect a negative-cost directed cycle in the parent-pointer graph in O(V)."""
    state = [0] * num_nodes  # 0=unvisited, 1=visiting, 2=done
    for start in range(num_nodes):
        if state[start] != 0:
            continue
        curr = start
        path: list[int] = []
        while curr != -1 and state[curr] == 0:
            state[curr] = 1
            path.append(curr)
            curr = parent_node[curr]
        if curr != -1 and state[curr] == 1:
            cycle_edges: list[_ResidualEdge] = []
            v = curr
            while True:
                edge = parent_edge[v]
                if edge is None:
                    break
                cycle_edges.append(edge)
                v = parent_node[v]
                if v == curr:
                    if sum(e.cost for e in cycle_edges) < 0:
                        return cycle_edges
                    break
        for node in path:
            state[node] = 2
    return None


def _cancel_negative_cycles(graph: list[list[_ResidualEdge]], num_nodes: int) -> None:
    """Find and saturate negative-cost directed cycles until optimal circulation."""
    while True:
        dist = [0] * num_nodes
        parent_node = [-1] * num_nodes
        parent_edge: list[_ResidualEdge | None] = [None] * num_nodes
        in_queue = [True] * num_nodes
        queue = deque(range(num_nodes))
        relax_count = 0
        cycle_edges: list[_ResidualEdge] | None = None

        while queue and cycle_edges is None:
            u = queue.popleft()
            in_queue[u] = False
            for edge in graph[u]:
                if edge.cap <= 0:
                    continue
                nd = dist[u] + edge.cost
                if nd < dist[edge.to]:
                    dist[edge.to] = nd
                    parent_node[edge.to] = u
                    parent_edge[edge.to] = edge
                    relax_count += 1
                    if relax_count % num_nodes == 0:
                        cycle_edges = _find_parent_cycle(
                            parent_node, parent_edge, num_nodes
                        )
                        if cycle_edges is not None:
                            break
                    if not in_queue[edge.to]:
                        queue.append(edge.to)
                        in_queue[edge.to] = True

        if cycle_edges is None:
            cycle_edges = _find_parent_cycle(parent_node, parent_edge, num_nodes)
        if cycle_edges is None:
            break

        bottleneck = min(e.cap for e in cycle_edges)
        for e in cycle_edges:
            e.cap -= bottleneck
            graph[e.to][e.rev].cap += bottleneck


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
    graph: list[list[_ResidualEdge]] = [[] for _ in range(num_nodes)]

    # Base reward per cent cleared dominates any tranche penalty across all cycles
    base_reward = (tranches + 5) * max(1, num_nodes + 1)

    for idx, inst in enumerate(items):
        if not inst.is_eligible:
            continue
        cap = inst.present_clearing_cents
        if cap <= 0:
            continue
        u = agent_to_idx[inst.debtor]
        v = agent_to_idx[inst.creditor]

        # Split capacity into K integer tranches with strictly diminishing
        # marginal reward -(base_reward - t) to enforce proportional cross-clearing
        allocated = 0
        for t in range(tranches):
            target_cum = (cap * (t + 1)) // tranches
            chunk = target_cum - allocated
            if chunk > 0:
                _add_edge(graph, u, v, chunk, -(base_reward - t), idx)
                allocated = target_cum

    if num_nodes > 0:
        _cancel_negative_cycles(graph, num_nodes)

    # Aggregate cleared present cents per instrument
    cleared_present = [0] * len(items)
    for u in range(num_nodes):
        for edge in graph[u]:
            if edge.inst_idx >= 0:
                rev_edge = graph[edge.to][edge.rev]
                cleared_present[edge.inst_idx] += rev_edge.cap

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
