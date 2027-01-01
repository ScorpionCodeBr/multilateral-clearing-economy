# Changelog

## 2027-01-01 — Trajectory-identical SPFA pricing cache + versioned benchmark

- **Speed, no behavior change:** inside one negative-cycle search the
  flows — and therefore every marginal tranche cost — are static, yet the
  search recomputed the tranche bisect on every relaxation (1,382,061
  calls in one 100-agent/500-edge profile, ~41% of the run). The search
  now prices each edge once per direction, attaches the static cost to
  its adjacency entries and drops closed directions up front. Relaxation
  order and costs are unchanged, so the search trajectory — and the
  exact per-instrument distribution, not just totals — is identical.
- **Equivalence, proven before publishing:** against a snapshot of the
  previous engine, 154 graphs (150 uniform fuzz graphs + the fixed dense
  benchmark graphs) match exactly on every settlement line: totals
  154/154, per-instrument distribution 154/154.
- **Speed (fixed generator v1, interleaved old/new on the same loaded
  VM, load ~6–11):** 20/100 0.47 s → 0.13 s; 50/250 1.38 s → 1.29 s;
  100/500 5.98 s → 4.10 s; the 154-graph equivalence harness itself
  dropped 20.1 s → 12.7 s. Absolute numbers vary with shared-VM load;
  cleared totals are identical on every graph.
- **Benchmark:** new `bench/benchmark_clearing.py` pins the dense-graph
  generator as GENERATOR_VERSION 1 (identical to the generator in
  `tests/test_large_scale_fuzz.py`), so speed numbers from different
  rounds are finally comparable 1:1 — earlier rounds lost their
  generators with /tmp.

## 2026-12-31 — Aggregated solver core (author-approved, option A)

- **Changed:** the clearing engine's cycle-canceling core
  (`engine/clearing_engine.py`) now aggregates each instrument into a
  single state priced by marginal tranche costs, instead of materializing
  one residual edge per tranche and restarting a full SPFA search per
  saturated tranche edge.
- **Speed (dense random graphs, seed 42, 20 tranches, this VM; both cores
  on identical inputs):** 20 agents/100 instruments 0.57 s → 0.02 s;
  50/250 4.90 s → 0.13 s; 100/500 20.83 s → 0.51 s (~41×), with identical
  total cleared volume on every graph both cores finished. The new core
  also completes 100/1,000 in 2.25 s and 200/2,000 in 10.25 s — sizes the
  previous core did not finish in ~50 s / >4 min respectively when
  measured in the 2026-12-31 21:04 round that proposed this swap.
- **Equivalence, re-proven before publishing:** across a 407-graph corpus
  (named cases + site presets + the repo generators' 250 uniform and 150
  adversarial fuzz graphs), total cleared volume was identical in 407/407
  and optimal objective cost — recomputed by an independent oracle — was
  identical in 407/407. Named cases and site presets match exactly, 7/7.
- **Behavior change, honestly scoped:** the per-instrument distribution
  differed on 82/407 graphs (~20%), always an equal-cost optimum — only
  the tie-break among equally optimal distributions changed. Totals,
  optimal cost, conservation, consent ceilings and all invariants are
  unchanged. This swap was explicitly approved by the project author on
  2026-12-31 under exactly this scope; any total/cost divergence would
  have blocked publication.
- **Tests:** new `tests/test_solver_equivalence.py` pins the contract
  permanently (independent per-tranche reference solver + cost oracle).
  Full suite: 18/18 green.
