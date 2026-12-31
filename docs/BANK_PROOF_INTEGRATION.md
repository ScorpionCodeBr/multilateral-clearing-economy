# Architectural Bridge: BankProof + Multilateral Obligation Clearinghouse

This document specifies how [**`ScorpionCodeBr/bank-proof`**](https://github.com/ScorpionCodeBr/bank-proof) (cryptographic Merkle-Sum Tree proof of bank solvency and liability completeness) composes with [**`ScorpionCodeBr/multilateral-clearing-economy`**](https://github.com/ScorpionCodeBr/multilateral-clearing-economy) (integer-exact multilateral obligation compression) into a unified, real-time auditable financial infrastructure.

## 1. Why the Two Systems Need Each Other

| Layer | Repository | Guarantee Provided |
| --- | --- | --- |
| **Balance-Sheet Solvency & Completeness** | `bank-proof` | Proves that a bank's published liability total equals the exact sum of the depositor/creditor leaves committed in its Merkle-Sum Tree (negative leaves are rejected by construction, so no fake negative balance can offset a real liability; Basel ratios CET1/Leverage/LCR/NSFR are re-checked deterministically against the reported snapshot). The commitment binds the leaf set the bank supplied: an account omitted from that set is exposed when its holder checks inclusion and finds no path — completeness against omission rests on those inclusion checks, exactly as BankProof's own README states. |
| **Systemic Multilateral Netting** | `multilateral-clearing-economy` | Compresses circular chains of digitized payables and receivables (duplicatas, checks, promissory notes, CDBs, debentures, Treasury LFTs, precatórios, tax liabilities) proportionally in integer cents without cash movement. |

Together, they close the two classic blind spots of paper/opaque finance:
1. **Individual solvency opacity:** Solved by `bank-proof` snapshots committed on every clearing epoch.
2. **Systemic liquidity gridlock:** Solved by the clearinghouse's convex minimum-cost circulation engine.

## 2. Epoch Transition Protocol (Pre-Clearing -> Clearing -> Post-Clearing)

At each logical clearing epoch $t$:

1. **Pre-Clearing Commitment (`bank-proof`):**
   - Each participating institution $B_i$ publishes a signed `Snapshot_pre(t)` containing its Merkle-Sum root `R_pre(t)` over all liabilities (minor units, strictly non-negative `ℕ`) and registered credit titles.
   - Any depositor, counterparty, or regulator (BCB) can verify inclusion of their claim against `R_pre(t)` in $O(\log N)$ hashes.

2. **Deterministic Multilateral Clearing (`multilateral-clearing-economy`):**
   - Locked instruments with verified creditor haircut ceilings (`haircut_bps <= max_accepted_haircut_bps`) enter `run_multilateral_clearing(instruments)`.
   - The engine computes an exact integer-cent settlement vector:
     - `cleared_present_in_cents == cleared_present_out_cents` for every agent $v$;
     - `extinguished_face_cents + residual_face_cents == face_value_cents` for every instrument $e$;
     - `0` additional compression remaining on the residual graph (optimality).

3. **Post-Clearing Solvency Proof (`bank-proof`):**
   - Each institution $B_i$ publishes `Snapshot_post(t)` with updated Merkle-Sum root `R_post(t)` reflecting only `residual_face_cents` for extinguished/partially abated obligations, plus a public reference to the clearing batch hash `H_batch(t)`.
   - **Public Audit Invariant:**
     - `TotalLiabilities(R_pre(t)) - TotalLiabilities(R_post(t)) == ClearedPayablesFace(B_i, t)`
     - Post-clearing ratio behaviour is mechanical only where the formula makes it so: with net equity invariant, shrinking circular gross exposures mechanically improves or preserves the `CET1` ratio (denominator RWA does not grow) and the `Leverage` ratio (denominator total exposure shrinks). `LCR` and `NSFR` are composition-dependent (which instruments cleared, their maturities and run-off factors), so they are **not** asserted monotonic here — they must be re-verified on `Snapshot_post(t)` by the same deterministic checks BankProof applies to any snapshot, and the epoch record carries the re-verified values, not an assumption.

## 3. Privacy & Zero-Leakage Properties

- Retail depositors and SMEs verify only their own Merkle-Sum inclusion path and their own extinguished instrument receipts — no participant sees the full liability book of a competitor.
- The Central Bank (or public verifier) verifies systemic compression, net circulating liquidity, compulsory reserve coverage, and solvency ratios deterministically from signed roots and batch summaries.
