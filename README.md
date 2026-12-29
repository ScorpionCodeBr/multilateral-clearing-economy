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
