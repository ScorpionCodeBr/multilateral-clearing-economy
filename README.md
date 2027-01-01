# The Computerized Economy & The Multilateral Obligation Clearinghouse

**Live Trilingual Editorial Site (EN / PT-BR / ES):**  
https://scorpioncodebr.github.io/multilateral-clearing-economy/

---

## Trilingual Monographs / Monografias / Monografías

- **English (Default):** [`PAPER.en.md`](PAPER.en.md) — *The Computerized Economy and the Multilateral Obligation Clearinghouse: Tokenized Banking Solvency, Smart-Contract Consignment, and Graph-Theoretic Compression of Trade Bills, Checks, Promissory Notes, and Public Receivables.*
- **Português (PT-BR):** [`PAPER.pt-BR.md`](PAPER.pt-BR.md) — *A Economia Computadorizada e a Câmara de Compensação Multilateral de Obrigações: Solvência Bancária Tokenizada, Consignação por Contratos Inteligentes e Compressão Algorítmica de Duplicatas, Cheques, Notas Promissórias e Precatórios.*
- **Español (ES):** [`PAPER.es.md`](PAPER.es.md) — *La Economía Computarizada y la Cámara de Compensación Multilateral de Obligaciones: Solvencia Bancaria Tokenizada, Consignación mediante Contratos Inteligentes y Compresión Algorítmica de Facturas Comerciales, Cheques, Pagarés y Créditos Judiciales Públicos.*

---

## Reference Computational Clearing Engine

This repository includes an executable, zero-float, integer-cent **Lexicographic Convex Minimum-Cost Circulation** clearing engine in [`engine/clearing_engine.py`](engine/clearing_engine.py) that implements:

1. **Proportional Cross-Abatement** across multi-agent networks ($A$ clearing proportionally with $X, Y, Z$);
2. **Risk & Maturity Haircuts (*Taxa de Deságio*)** strictly bounded by each creditor's consent ceiling;
3. **Debt-for-Security Offsetting (*Pagamento Dívida–Título*)**, including tax liabilities owed to the State offset against court-ordered public receivables (*precatórios*);
4. **Strict Conservation of Present Clearing Value** verified at every vertex.

### Solver Core & Tie-Breaking (2026-12-31)

The cycle-canceling core is **aggregated**: each instrument carries a single
state (its total cleared flow) and the residual graph is priced by marginal
tranche costs, so a negative cycle is pushed repeatedly across tranche
breakpoints instead of restarting a full search per saturated tranche edge.
Measured on identical dense random graphs (seed 42, 20 tranches, same
inputs for both cores): 20 agents / 100 instruments 0.57 s → 0.02 s;
50 / 250: 4.90 s → 0.13 s; 100 / 500: 20.83 s → 0.51 s — with identical
total cleared volume on every graph both cores finished. The new core
also completes 100 / 1,000 in ~2.3 s and 200 / 2,000 in ~10 s, sizes the
previous core did not finish in ~50 s / over 4 minutes respectively when
measured in the 2026-12-31 round that proposed this swap.

**Honest tie-break note.** The optimal objective value — total cleared
volume first, then total tranche cost — is unique, but the optimal
clearing *vector* need not be: several per-instrument distributions can
attain the same optimum. This aggregated core may select a **different
equal-cost optimum** than the previous one-tranche-edge-at-a-time core on
some graphs (in a 407-graph equivalence corpus, the per-instrument
distribution differed on ~20% of graphs, always with identical totals and
identical optimal cost). Total cleared volume, optimal cost, conservation,
consent ceilings, and every named case and site preset are unchanged; only
the tie-break among equally optimal distributions can differ. The contract
is pinned permanently by `tests/test_solver_equivalence.py`, which checks
the aggregated core against an independent per-tranche reference solver
and an independent cost oracle. The core swap was approved by the project
author on 2026-12-31 (option A) precisely under this scope.

### Run Tests Locally

```bash
PYTHONPATH=. pytest -q
```

---

## Repository Layout

- `index.html`, `style.css`, `i18n-content.js`, `app.js` — Trilingual classical editorial website (loads in **English** by default, switchable instantaneously between **English**, **Português**, and **Español**) featuring an interactive **Live Multilateral Clearing & Haircut Simulator**.
- `PAPER.en.md`, `PAPER.pt-BR.md`, `PAPER.es.md` — Full policy and software-engineering monographs in three languages.
- `engine/clearing_engine.py` — Pure-Python reference clearing engine.
- `tests/test_clearing_engine.py` — Unit and property tests verifying conservation, haircuts, and proportional fairness.
- `tests/test_solver_equivalence.py` — Equivalence proof of the aggregated solver core against an independent per-tranche reference solver and cost oracle.
- `CHANGELOG.md` — Change history, including the 2026-12-31 solver-core swap and its equivalence evidence.
