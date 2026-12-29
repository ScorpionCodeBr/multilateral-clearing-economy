/* ==========================================================================
   Trilingual Monograph & UI Dictionary (EN default, PT-BR, ES)
   ========================================================================== */

window.MONOG_I18N = {
  en: {
    htmlLang: "en",
    docTitle: "The Computerized Economy & The Multilateral Obligation Clearinghouse",
    brand: "Public Policy & Financial Systems Monograph",
    themeDarkLabel: "Night mode",
    themeLightLabel: "Paper mode",
    kicker: "Monetary Architecture & Graph-Theoretic Debt Compression",
    title: "The Computerized Economy and the Multilateral Obligation Clearinghouse",
    standfirst:
      "Why digitizing bank balance sheets, commercial receivables, and retail consignment unlocks real-time public solvency—and delivers, as a direct mathematical corollary, a multilateral clearinghouse capable of extinguishing deadlocked trade bills, checks, promissory notes, and judicial public debt.",
    bylineAuthorPrefix: "By",
    bylineDate: "December 29, 2026",
    bylineRead: "14 min read · Full Trilingual Edition",
    abstractTitle: "Core Thesis",
    abstractBody:
      "Digitizing financial assets (CDBs, Treasury LFTs, debentures) on an auditable Central Bank-supervised ledger gives civil society real-time Proof of Solvency and extends via smart contracts into retail inventory consignment. Once credit instruments—trade bills (duplicatas), checks, promissory notes, and court-ordered public receivables (precatórios)—exist as standardized digital tokens, a National Multilateral Obligation Clearinghouse emerges 'for free': modeling payables and receivables as a directed graph, applying holder-consented risk/maturity haircuts, and executing proportional cross-abatement across entire productive chains.",
    tocTitle: "Monograph Structure",
    toc: [
      { id: "sec-solvency", label: "I. Tokenized Banking Solvency & Monetary Precision" },
      { id: "sec-consignment", label: "II. Supply-Chain Telemetry & Smart-Contract Consignment" },
      { id: "sec-corollary", label: "III. The 'For Free' Corollary: Multilateral Debt Clearing" },
      { id: "sec-proportional", label: "IV. Cross-Proportional Netting, Haircuts & Debt-for-Title Balance" },
      { id: "sec-simulator", label: "Interactive Engine: Multilateral Clearing & Haircut Simulator" },
      { id: "sec-software", label: "V. Software Engineering Premises & Graph Architecture" },
      { id: "sec-risks", label: "VI. Systemic Advantages, Operational Risks & Mitigations" },
      { id: "sec-appeal", label: "VII. Open Proposal for Public & Central-Banking Debate" }
    ],
    sectionsHtml: `
      <section class="prose-section" id="sec-solvency">
        <h2 class="section-heading"><span class="section-num">Section I</span>Tokenized Banking Solvency and Monetary Precision</h2>
        <p class="drop-cap">
          Modern financial systems operate under an unsettling asymmetry: retail payments cross continents in milliseconds, yet verifying whether a financial institution is genuinely solvent still depends on retrospective balance-sheet filings audited months after the fact. Citizens, depositors, and productive enterprises are compelled to take institutional health on faith until a sudden liquidity freeze exposes hidden asset-liability mismatches.
        </p>
        <aside class="margin-note">
          <span class="margin-note-label">Cryptographic Solvency</span>
          Merkle sum-tree commitments allow banks to prove continuously that tokenized reserve assets exceed customer liabilities without revealing individual account holders.
        </aside>
        <p>
          Imagine instead an economy computerized at its foundational ledger. When all financial assets held by banks and institutional treasuries—<strong>Certificates of Bank Deposit (CDBs), floating-rate Treasury bills (LFTs / Treasury Selic), corporate debentures, and commercial notes</strong>—are natively digitized on an auditable distributed ledger allocated and supervised on Central Bank infrastructure (evolving initiatives such as the Central Bank of Brazil's <em>Drex</em> platform), civil society gains continuous, mathematical visibility into institutional solvency.
        </p>
        <p>
          Simultaneously, monetary policy acquires surgical precision. Rather than steering credit through lagged statistical estimates, the Central Bank observes exact <strong>net circulating liquidity</strong> (<em>meio circulante líquido</em>) in real time and coordinates compulsory reserve requirements (<em>depósitos e empréstimos compulsórios</em>) programmatically—dampening systemic leverage before fragility turns into contagion.
        </p>
      </section>

      <section class="prose-section" id="sec-consignment">
        <h2 class="section-heading"><span class="section-num">Section II</span>Real-Time Supply-Chain Telemetry and Smart-Contract Consignment</h2>
        <p>
          A computerized economy should not stop at bank vaults; its most transformative dividend lies on factory floors and supermarket shelves. As demonstrated in the landmark study by <strong>Lee, Padmanabhan, and Whang (1997)</strong> in <em>Management Science</em>, conventional supply chains suffer from acute information distortion known as the <strong>Bullwhip Effect</strong>: minor fluctuations in consumer checkout demand amplify into erratic waves of wholesale and factory orders, imposing <strong>10% to 30% in avoidable manufacturing and inventory on-costs</strong> (Metters, 1997).
        </p>
        <blockquote class="pull-quote">
          When regional inventory telemetry meets smart-contract consignment, industry manufactures the exact quantity demanded while retailers stop immobilizing scarce cash to finance unsold shelves.
        </blockquote>
        <p>
          Connecting anonymized regional supermarket inventory telemetry to domestic manufacturers enables factories to calibrate production runs to real consumption rather than distorted batch orders. Even more decisively, programmable ledgers unlock <strong>smart-contract consignment (Scan-Based Trading)</strong>: legal ownership of merchandise remains with the industrial supplier until the exact instant an item is scanned at the supermarket checkout. At that millisecond, the smart contract executes an atomic revenue split—routing the wholesale cost to the manufacturer and the retail margin to the store. Supermarkets eliminate dead-stock spoilage losses and no longer need massive idle cash reserves locked up purely to carry shelf inventory.
        </p>
      </section>

      <section class="prose-section" id="sec-corollary">
        <h2 class="section-heading"><span class="section-num">Section III</span>The Natural Corollary: From Digitized Titles to a Multilateral Clearinghouse</h2>
        <p>
          Consider a classic microeconomic gridlock that silently suffocates commerce every day:
        </p>
        <div class="formula-panel">
          <span class="formula-label">The Circular Liquidity Trap</span>
          Maria owes João $100.00  →  João owes Eduardo $100.00  →  Eduardo owes Maria $100.00<br>
          Gross Debt = $300.00  |  Net Economic Imbalance = $0.00  |  Required Cash Under Bilateral Law = $100.00
        </div>
        <p>
          In an ideal market, all three obligations extinguish instantaneously. In reality, none of the participants perceives the closed loop connecting them. Worse still, classical civil-law compensation statutes—such as <strong>Article 368 of the Brazilian Civil Code</strong>—confine automatic legal set-off (<em>compensação</em>) strictly to <em>bilateral</em> reciprocity ("if two persons are simultaneously creditor and debtor to each other"). When cash is scarce, Maria defaults on João, João defaults on Eduardo, and Eduardo defaults on Maria. Perfectly solvent agents cascade into delinquency simply because their receivables and payables do not align pairwise.
        </p>
        <aside class="margin-note">
          <span class="margin-note-label">30 Years of Macro Proof</span>
          Slovenia's national multilateral clearing system (<strong>AJPES</strong>) cleared <strong>7.58% of GDP</strong> in 1992 and <strong>€683M across 14,000 firms</strong> during the 2012 Eurozone liquidity crunch without bank credit (Fleischman, Dini &amp; Littera, 2020).
        </aside>
        <p>
          Here lies the architectural revelation: <strong>digitizing credit instruments gives us a National Multilateral Obligation Clearinghouse "for free" (<em>de quebra</em>)</strong>. Legal modernization has already begun converting paper claims into verifiable electronic registries—exemplified in Brazil by the <strong>Electronic Trade Bill (<em>Duplicata Escritural</em>, Law No. 13,775/2018 and BCB Resolution No. 339/2023)</strong> tied to electronic tax invoices (<em>NF-e</em>), and by <strong>Constitutional Amendment No. 113/2021 (Art. 100, §11 CF; PGFN Ordinance No. 10,826/2022)</strong> authorizing liquid judicial claims (<em>precatórios</em>) to offset federal debt.
        </p>
        <p>
          Once <strong>trade bills (<em>duplicatas</em>), checks, promissory notes, debentures, CDBs, and <em>precatórios</em></strong> coexist as standardized digital objects, clearing ceases to be a bilateral legal petition and becomes a graph-optimization problem. Empirical studies on real B2B invoice networks (Fleischman et al., 2020) and financial contagion theory (<strong>Eisenberg &amp; Noe, 2001</strong>) confirm that multilateral cycle compression routinely extinguishes <strong>25% to 50% of internal network debt</strong> without moving a single unit of currency.
        </p>
      </section>

      <section class="prose-section" id="sec-proportional">
        <h2 class="section-heading"><span class="section-num">Section IV</span>Proportional Cross-Netting, Risk Haircuts, and Debt-for-Security Balance</h2>
        <p>
          Real commercial networks are far richer than symmetric $100 triangles. An enterprise <strong>Agent A</strong> typically owes varying sums to suppliers <strong>X, Y, and Z</strong> while holding unmatured 90-day trade bills, post-dated checks, promissory notes, or a court-ordered <em>precatório</em>. Our proposed Clearinghouse harmonizes heterogeneous titles through three rules:
        </p>
        <ul class="editorial-list">
          <li><strong>Holder-Consented Haircuts (<em>Taxa de Deságio</em>):</strong> An unmatured 120-day promissory note or long-dated <em>precatório</em> cannot offset an overdue obligation at 1:1 par. Each registered title <em>e</em> of face value <em>F<sub>e</sub></em> receives an objective discount rate <em>h<sub>e</sub> ∈ [0, 1)</em> calibrated by residual duration (anchored to the sovereign yield curve) and debtor credit tier, yielding its <strong>Present Clearing Value</strong> <em>W<sub>e</sub> = F<sub>e</sub>(1 − h<sub>e</sub>)</em>. Every creditor sets a strict <strong>maximum acceptable haircut ceiling</strong>; no title is ever cleared at a discount exceeding its owner's explicit consent.</li>
          <li><strong>Proportional Cross-Abatement Across Agents X, Y, Z:</strong> When Agent A's incoming clearing capacity is smaller than its total payables to X, Y, and Z, the engine abates competing obligations <em>pro rata</em> to their eligible capacities rather than arbitrarily favoring one creditor and starving the others.</li>
          <li><strong>Public–Private Debt-for-Title Balance:</strong> When the State (Federal Union, states, municipalities) participates as a graph node, taxpayers owing fiscal liabilities need not purchase a <em>precatório</em> with scarce cash: multi-hop cycles linking taxpayers, commercial suppliers, and <em>precatório</em> holders extinguish public receivables, tax arrears, and private trade bills in one atomic clearing round.</li>
        </ul>
      </section>
    `,
    sim: {
      kicker: "Executable Reference Engine · Integer-Cent Graph Solver",
      title: "Interactive Multilateral Clearing & Haircut Simulator",
      subtitle:
        "Runs the exact Lexicographic Convex Minimum-Cost Circulation algorithm from engine/clearing_engine.py directly in your browser. Select an institutional preset or add custom trade bills, checks, promissory notes, and precatórios.",
      presets: [
        { id: "triangle", label: "1. Classic Triangle (Maria–João–Eduardo)" },
        { id: "precatorio", label: "2. Tax + Precatório (10% Haircut) + Duplicata" },
        { id: "proportional", label: "3. Proportional Split (Agent A → X, Y, Z)" }
      ],
      metrics: {
        gross: "Registered Gross Debt",
        extinguished: "Extinguished (Zero Cash)",
        discount: "Agreed Haircut Spread",
        residual: "Residual Net Debt",
        compression: "Debt Compression Ratio"
      },
      graphTitle: "Obligation & Clearing Topology",
      legendCleared: "100% Extinguished",
      legendPartial: "Proportionally Abated",
      legendUntouched: "Residual / Excluded by Haircut Ceiling",
      formTitle: "Register Digital Obligation / Receivable",
      fieldType: "Instrument Type",
      fieldDebtor: "Debtor (Owes)",
      fieldCreditor: "Creditor (Receives)",
      fieldFace: "Face Value ($)",
      fieldHaircut: "Market Haircut (%)",
      fieldMaxHaircut: "Max Holder Ceiling (%)",
      addBtn: "Register Title & Recompute Clearing",
      ledgerCaption: "Instrument-by-Instrument Multilateral Settlement Ledger",
      colId: "ID",
      colType: "Instrument",
      colFlow: "Debtor → Creditor",
      colFace: "Face Value",
      colHaircut: "Haircut",
      colExtinguished: "Debt Extinguished",
      colResidual: "Residual Balance",
      colStatus: "State",
      agentsCaption: "Per-Agent Present-Value Conservation Audit (PV Out ≡ PV In)",
      colAgent: "Participant",
      colGrossPay: "Gross Payables",
      colExtPay: "Payables Cleared",
      colGrossRec: "Gross Receivables",
      colSurRec: "Receivables Used",
      colPvCheck: "PV Conservation",
      statusCleared: "EXTINGUISHED",
      statusPartial: "PRO-RATA ABATED",
      statusExcluded: "CEILING PROTECTED",
      statusUntouched: "UNMATCHED",
      types: {
        duplicata: "Trade Bill (Duplicata)",
        check: "Check",
        promissory_note: "Promissory Note",
        precatorio: "Judicial Receivable (Precatório)",
        tax_liability: "Sovereign Tax Liability",
        cdb: "Bank CDB",
        debenture: "Corporate Debenture"
      }
    },
    tailHtml: `
      <section class="prose-section" id="sec-software">
        <h2 class="section-heading"><span class="section-num">Section V</span>Software Engineering Premises and Computational Architecture</h2>
        <p>
          Operating a national clearinghouse over millions of commercial and sovereign titles demands deterministic, fault-tolerant financial software. Our reference architecture (implemented and verified in <a href="https://github.com/ScorpionCodeBr/multilateral-clearing-economy/blob/main/engine/clearing_engine.py" target="_blank" rel="noopener noreferrer"><code>engine/clearing_engine.py</code></a>) rests on six non-negotiable engineering premises:
        </p>
      </section>

      <div class="premises-grid">
        <article class="premise-item">
          <span class="premise-num">Premise 01 · Registry Integrity</span>
          <h4>Cryptographic Uniqueness &amp; Escrow Lock</h4>
          <p>Every title binds debtor/creditor IDs, integer cents, maturity, and electronic tax-invoice (NF-e) or judicial (CVLD) hashes, transitioning atomically to <code>LOCKED_FOR_CLEARING</code> during batch execution to prevent double-pledging.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premise 02 · Numerical Determinism</span>
          <h4>Strict 64/128-Bit Integer Arithmetic</h4>
          <p>Zero <code>IEEE-754</code> floating-point types exist in the clearing core. All face values operate in integer cents and haircuts in integer basis points (<code>10,000 bps = 100%</code>), guaranteeing bit-for-bit reproducibility across auditing nodes.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premise 03 · Graph Optimization</span>
          <h4>Convex Minimum-Cost Circulation</h4>
          <p>Payables form a directed multigraph <em>G = (V, E)</em>. Capacities are partitioned into <em>K</em> discrete convex integer tranches so the solver maximizes global cleared volume first and equalizes proportional abatement across creditors X, Y, Z second.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premise 04 · Accounting Safety</span>
          <h4>Zero-Imbalance Conservation Invariant</h4>
          <p>Before commit, the engine asserts at every vertex <em>v ∈ V</em> that present clearing value extinguished on payables equals present clearing value surrendered on receivables (<code>PV_out(v) ≡ PV_in(v)</code>). Any 1-cent discrepancy aborts the batch.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premise 05 · Commercial Confidentiality</span>
          <h4>TEE Enclaves &amp; Zero-Knowledge Netting</h4>
          <p>To prevent competitors from mapping supply-chain topologies, encrypted edges execute inside attested Trusted Execution Environments with Zero-Knowledge Conservation Proofs, revealing to each firm only its own abated titles.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premise 06 · Settlement Finality</span>
          <h4>Atomic All-or-Nothing DLT Commit</h4>
          <p>Approved clearing vectors settle as a single atomic transaction across Central Bank and accredited registrar ledgers—eliminating partial-execution (Herstatt) risk and updating residual balances instantaneously.</p>
        </article>
      </div>

      <section class="prose-section" id="sec-risks">
        <h2 class="section-heading"><span class="section-num">Section VI</span>Systemic Advantages, Operational Risks, and Mitigations</h2>
        <p>
          Bringing multilateral compression from interbank wholesale derivatives down to everyday commercial credit delivers transformative macroeconomic benefits: <strong>structural reduction of corporate and household delinquency</strong>, <strong>working-capital liberation for SMEs</strong> suffocated by short-term bank spreads, <strong>counter-cyclical liquidity stabilization</strong> during credit crunches without inflationary money printing, and <strong>transparent fiscal-judicial reconciliation</strong>.
        </p>
        <p>
          At the same time, an honest engineering proposal must confront operational attack vectors head-on:
        </p>
      </section>

      <div class="table-wrap">
        <table class="editorial-table">
          <caption>Operational Risk Matrix &amp; Architectural Mitigations</caption>
          <thead>
            <tr>
              <th scope="col" style="width:22%">Operational Risk</th>
              <th scope="col" style="width:36%">Failure Mode / Adversarial Threat</th>
              <th scope="col" style="width:42%">Engineering &amp; Regulatory Solution</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Simulated Invoices (<em>Duplicatas Frias</em>)</strong></td>
              <td>Collusive shell companies issue fictitious trade bills to fabricate clearing credits.</td>
              <td>Mandatory cryptographic linkage to tax-authority electronic invoices (NF-e) plus debtor digital signature (<em>aceite</em>); topological cycle rules prevent fake A→B edges from extracting value from honest C unless C owes the ring.</td>
            </tr>
            <tr>
              <td><strong>2. Adverse Selection &amp; Haircut Abuse</strong></td>
              <td>Participants dump distressed checks or uncollectible promissory notes to extinguish prime debt ("Gresham's Law of credit").</td>
              <td>Strict credit-risk tranching (Sovereign/LFT/<em>Precatório</em>, Bank-Guaranteed, Accepted Trade Bill, Unaccepted Note), yield-curve duration haircuts, and creditor opt-in tier filters.</td>
            </tr>
            <tr>
              <td><strong>3. Supply-Chain Espionage</strong></td>
              <td>Competitors infer customer lists, margins, or supplier dependencies from graph structure.</td>
              <td>Encrypted submission into hardware-attested confidential enclaves (TEEs) paired with Zero-Knowledge Conservation Proofs (<code>ZK-Netting</code>).</td>
            </tr>
            <tr>
              <td><strong>4. Bankruptcy Clawback Risk</strong></td>
              <td>Subsequent insolvency of one node triggers judicial attempts to unwind thousands of settled cross-offsets.</td>
              <td>Statutory Settlement Finality under Payment System Law (analogous to Brazil's Law No. 10,214/2001 for the SPB), rendering settled clearing batches legally irrevocable.</td>
            </tr>
            <tr>
              <td><strong>5. National Graph Scalability</strong></td>
              <td>Naive cycle enumeration explodes exponentially on millions of registered corporate titles.</td>
              <td>Polynomial-time Minimum-Cost Circulation solvers (cost-scaling / network simplex, <em>O(|E| log |V| log C)</em>) running in scheduled hourly or daily batch auctions.</td>
            </tr>
            <tr>
              <td><strong>6. Cyber Single Point of Failure</strong></td>
              <td>Outage or compromise of a single clearing operator halts national receivables settlement.</td>
              <td>Permissioned Byzantine Fault Tolerant (BFT) federation spanning the Central Bank, accredited registrars, and public audit nodes with open-source deterministic verification.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <section class="prose-section" id="sec-appeal">
        <h2 class="section-heading"><span class="section-num">Section VII</span>Open Proposal for Public and Central-Banking Debate</h2>
        <div class="appeal-panel">
          <h3>Institutional Call for Evaluation</h3>
          <p>
            Modernizing a nation's financial architecture requires uniting <strong>asset digitization</strong> with <strong>network clearing intelligence</strong>. Tokenizing bank securities under transparent supervision empowers civil society to monitor banking solvency and gives the Central Bank exact command over liquidity; smart-contract consignment frees retail and manufacturing from deadweight inventory costs; and connecting digitized trade bills, checks, promissory notes, and <em>precatórios</em> unlocks a <strong>Multilateral Obligation Clearinghouse</strong> that extinguishes deadlocked debt through pure mathematical coordination.
          </p>
          <p style="margin-bottom:0">
            We place this monograph and its open-source reference engine into the public domain for rigorous debate, respectfully inviting monetary authorities—in particular the <strong>Presidency and Technical Directorates of the Central Bank of Brazil (BCB)</strong>, the National Treasury, receivable registrars, economists, and software engineers worldwide—to evaluate a regulatory pilot for multilateral debt and receivable clearing.
          </p>
        </div>
      </section>

      <div class="ornament" aria-hidden="true">✦ ✦ ✦</div>

      <section class="references-section" aria-label="References">
        <h2>Selected Academic &amp; Legal References</h2>
        <ol>
          <li><strong>Eisenberg, L., &amp; Noe, T. H. (2001).</strong> <em>Systemic Risk in Financial Systems.</em> Management Science, 47(2), 236–249.</li>
          <li><strong>Fleischman, T., Dini, P., &amp; Littera, G. (2020).</strong> <em>Liquidity-Saving through Obligation-Clearing and Mutual Credit: An Effective Monetary Innovation for SMEs in Times of Crisis.</em> Journal of Risk and Financial Management, 13(12), 295 (AJPES Slovenia &amp; Sardex empirical analysis).</li>
          <li><strong>Lee, H. L., Padmanabhan, V., &amp; Whang, S. (1997).</strong> <em>Information Distortion in a Supply Chain: The Bullwhip Effect.</em> Management Science, 43(4), 546–558.</li>
          <li><strong>Metters, R. (1997).</strong> <em>Quantifying the Bullwhip Effect in Supply Chains.</em> Journal of Operations Management, 15(2), 89–100.</li>
          <li><strong>Federative Republic of Brazil.</strong> <em>Civil Code (Law No. 10,406/2002)</em>, Arts. 368–380; <em>Law No. 10,214/2001</em> (SPB Settlement Finality); <em>Law No. 13,775/2018</em> &amp; <em>BCB Resolution No. 339/2023</em> (Electronic Trade Bills / <em>Duplicatas Escriturais</em>); <em>Constitutional Amendment No. 113/2021</em> (Art. 100, §11 CF) &amp; <em>PGFN Ordinance No. 10,826/2022</em> (<em>Precatórios</em> Debt Offset).</li>
          <li><strong>Banco Central do Brasil (2023–2026).</strong> <em>Drex Pilot Technical Reports: Tokenization of Federal Public Securities and Bank CDBs.</em></li>
        </ol>
      </section>
    `,
    colophonLeft: "Published by ScorpionCodeBr · Trilingual Public-Policy & Software Monograph (EN / PT / ES).",
    colophonRepo: "Source Code & Python Clearing Engine on GitHub",
    colophonTop: "Back to top ↑"
  },

  pt: {
    htmlLang: "pt-BR",
    docTitle: "A Economia Computadorizada e a Câmara de Compensação Multilateral de Obrigações",
    brand: "Monografia de Políticas Públicas e Engenharia Financeira",
    themeDarkLabel: "Modo noite",
    themeLightLabel: "Modo papel",
    kicker: "Arquitetura Monetária e Compressão Algorítmica de Dívidas em Rede",
    title: "A Economia Computadorizada e a Câmara de Compensação Multilateral de Obrigações",
    standfirst:
      "Por que a digitalização dos ativos bancários, dos recebíveis comerciais e do estoque em consignação permite auditar a solvência bancária em tempo real — e entrega, 'de quebra', uma câmara multilateral capaz de abater proporcionalmente duplicatas, cheques, promissórias e precatórios.",
    bylineAuthorPrefix: "Por",
    bylineDate: "29 de dezembro de 2026",
    bylineRead: "Leitura de 14 min · Edição Trilíngue Completa",
    abstractTitle: "Tese Central",
    abstractBody:
      "Quando ativos financeiros (CDBs, Títulos do Tesouro/LFTs, debêntures) são digitalizados em blockchain supervisionada pelo Banco Central (BCB), a sociedade civil acompanha em tempo real a solvência bancária, o BCB governa compulsórios e meio circulante líquido com exatidão, e contratos inteligentes viabilizam estoques de supermercados em consignação sem capital de giro ocioso. Uma vez digitalizados os títulos de crédito — duplicatas, cheques, notas promissórias e precatórios — surge 'de quebra' uma Câmara de Compensação Multilateral: modelando dívidas e créditos como um grafo direcionado, aplicando taxas de deságio consentidas e abatendo saldos cruzados proporcionalmente.",
    tocTitle: "Estrutura do Estudo",
    toc: [
      { id: "sec-solvency", label: "I. Solvência Bancária Tokenizada e Precisão Monetária" },
      { id: "sec-consignment", label: "II. Telemetria Industrial e Consignação por Contratos Inteligentes" },
      { id: "sec-corollary", label: "III. O Corolário 'De Quebra': Câmara Multilateral de Dívidas" },
      { id: "sec-proportional", label: "IV. Compensação Proporcional, Deságio e Encontro Dívida–Título" },
      { id: "sec-simulator", label: "Simulador Interativo: Compensação Multilateral e Deságio" },
      { id: "sec-software", label: "V. Premissas do Código de Software e Arquitetura em Grafo" },
      { id: "sec-risks", label: "VI. Vantagens Sistêmicas, Riscos Operacionais e Soluções" },
      { id: "sec-appeal", label: "VII. Proposta Institucional ao Debate Público e ao Banco Central" }
    ],
    sectionsHtml: `
      <section class="prose-section" id="sec-solvency">
        <h2 class="section-heading"><span class="section-num">Seção I</span>Solvência Bancária Tokenizada e Precisão Monetária</h2>
        <p class="drop-cap">
          O sistema financeiro contemporâneo convive com uma assimetria anacrônica: pagamentos varejistas cruzam o país em milissegundos, mas a aferição da solvência real de um banco ainda depende de balancetes retrospectivos auditados meses depois. Cidadãos, depositantes e empresas são obrigados a confiar cegamente na saúde patrimonial declarada até que uma crise de liquidez exponha descasamentos ocultos.
        </p>
        <aside class="margin-note">
          <span class="margin-note-label">Solvência Criptográfica</span>
          Árvores de soma de Merkle permitem comprovar em tempo real que os ativos tokenizados de um banco superam seus passivos exigíveis sem expor dados pessoais de correntistas.
        </aside>
        <p>
          Quando todos os ativos de instituições financeiras — <strong>CDBs, Títulos do Tesouro (LFTs / Tesouro Selic), debêntures e letras financeiras</strong> — estiverem nativamente digitalizados em blockchain devidamente alocada e supervisionada nos servidores do <strong>Banco Central do Brasil (BCB)</strong> ou órgão público competente (aprofundando a infraestrutura ensaiada no <em>Drex</em>), tornará-se simples para a sociedade civil acompanhar, de forma contínua e matemática, a solvência de cada banco.
        </p>
        <p>
          Ao mesmo tempo, a autoridade monetária ganha precisão inédita: torna-se imediato para o BCB coordenar empréstimos e recolhimentos compulsórios e medir com exatidão instantânea quanto há, de fato, de <strong>meio circulante líquido</strong> na economia brasileira.
        </p>
      </section>

      <section class="prose-section" id="sec-consignment">
        <h2 class="section-heading"><span class="section-num">Seção II</span>Telemetria da Economia Real e Consignação por Contratos Inteligentes</h2>
        <p>
          Computadorizar a economia nacional em sua plenitude significa fornecer informações fidedignas em tempo real ao setor produtivo. Como demonstraram <strong>Lee, Padmanabhan e Whang (1997)</strong> na <em>Management Science</em>, cadeias produtivas opacas sofrem do <strong>Efeito Chicote (<em>Bullwhip Effect</em>)</strong>: pequenas oscilações de venda no varejo amplificam-se em pedidos distorcidos à indústria, gerando <strong>de 10% a 30% de sobrecustos evitáveis</strong> (Metters, 1997).
        </p>
        <blockquote class="pull-quote">
          Com telemetria regional de estoques e consignação via contratos inteligentes, a indústria produz na medida exata da demanda e o supermercado elimina prejuízos de encalhe e capital de giro ocioso.
        </blockquote>
        <p>
          Com dados agregados em tempo real sobre o estoque dos supermercados de cada região, a indústria brasileira passa a produzir exatamente a quantidade demandada. Mais ainda: o uso de <strong>contratos inteligentes para estoque em consignação (<em>Scan-Based Trading</em>)</strong> mantém a propriedade do lote com o fabricante até o exato momento da leitura do código de barras no caixa do supermercado, quando o pagamento é dividido atomicamente entre indústria e varejista. O supermercado deixa de amargar prejuízo quando mercadorias não vendem e elimina a necessidade de imobilizar um caixa gigantesco apenas para sustentar prateleiras cheias.
        </p>
      </section>

      <section class="prose-section" id="sec-corollary">
        <h2 class="section-heading"><span class="section-num">Seção III</span>O Corolário "De Quebra": Da Digitalização dos Títulos à Câmara Multilateral</h2>
        <p>
          Considere uma situação cotidiana que trava silenciosamente o mercado:
        </p>
        <div class="formula-panel">
          <span class="formula-label">O Bloqueio Circular de Liquidez</span>
          Maria deve R$ 100,00 a João  →  João deve R$ 100,00 a Eduardo  →  Eduardo deve R$ 100,00 a Maria<br>
          Dívida Bruta = R$ 300,00  |  Desequilíbrio Líquido = R$ 0,00  |  Caixa Exigido na Regra Bilateral = R$ 100,00
        </div>
        <p>
          Em um cenário ideal, todas essas dívidas seriam compensadas instantaneamente. Contudo, o desconhecimento das conexões financeiras entre os agentes impede a quitação — e o <strong>Artigo 368 do Código Civil Brasileiro</strong> limita a compensação automática estritamente à relação <em>bilateral</em> entre duas pessoas reciprocamente credora e devedora. Sem caixa imediato, Maria atrasa com João, João atrasa com Eduardo e Eduardo atrasa com Maria: empresas solventes entram em inadimplência por puro estrangulamento topológico.
        </p>
        <aside class="margin-note">
          <span class="margin-note-label">Evidência Macroeconômica</span>
          Na Eslovênia, a câmara pública multilateral <strong>AJPES</strong> compensou <strong>7,58% do PIB</strong> em 1992 e <strong>€ 683 milhões entre 14.000 empresas</strong> na crise de 2012 sem exigir crédito bancário (Fleischman, Dini &amp; Littera, 2020).
        </aside>
        <p>
          É aqui que os dois pilares se fundem harmoniosamente: <strong>uma vez digitalizados os títulos de crédito, ganha-se "de quebra" uma Câmara Nacional de Compensação Multilateral de Dívidas e Títulos</strong>. O Brasil já construiu as bases jurídicas dessa digitalização com a <strong>Duplicata Escritural (Lei nº 13.775/2018 e Resolução BCB nº 339/2023)</strong> vinculada à <em>NF-e</em> e com a <strong>EC nº 113/2021 (Art. 100, § 11 da CF; Portaria PGFN nº 10.826/2022)</strong>, que permite quitar dívida ativa da União com <strong>precatórios</strong>.
        </p>
        <p>
          Reunindo digitalmente <strong>duplicatas, cheques, notas promissórias, debêntures, CDBs e precatórios</strong>, a compensação deixa de ser um favor bilateral e torna-se otimização matemática em rede — método que, segundo estudos empíricos em redes B2B (Fleischman et al., 2020) e a teoria de vetores de compensação (<strong>Eisenberg &amp; Noe, 2001</strong>), extingue entre <strong>25% e 50% da dívida interna</strong> sem movimentar um centavo de moeda corrente.
        </p>
      </section>

      <section class="prose-section" id="sec-proportional">
        <h2 class="section-heading"><span class="section-num">Seção IV</span>Compensação Cruzada Proporcional, Deságio e Pagamento Dívida–Título</h2>
        <p>
          Na economia real, um <strong>Agente A</strong> possui obrigações perante múltiplos credores (<strong>X, Y e Z</strong>) enquanto detém duplicatas a prazo, cheques, promissórias ou precatórios de prazos e riscos distintos. A Câmara soluciona essa heterogeneidade com três mecanismos:
        </p>
        <ul class="editorial-list">
          <li><strong>Taxa de Deságio Consentida (<em>Haircut</em>):</strong> Uma promissória para 120 dias ou um precatório não tem a mesma liquidez imediata de um tributo vencido. Cada título <em>e</em> de valor de face <em>F<sub>e</sub></em> recebe uma taxa objetiva de deságio <em>h<sub>e</sub> ∈ [0, 1)</em> conforme prazo residual (curva Selic/DI) e risco de crédito, definindo seu <strong>Valor Presente de Compensação</strong> <em>W<sub>e</sub> = F<sub>e</sub>(1 − h<sub>e</sub>)</em>. O titular fixa previamente o teto máximo de deságio que aceita; nenhum título sofre desconto acima do autorizado.</li>
          <li><strong>Abatimento Cruzado Proporcional entre X, Y e Z:</strong> Quando o crédito entrante do Agente A é menor que suas dívidas somadas perante X, Y e Z, o algoritmo abate os títulos concorrentes <em>na exata proporção</em> de seus valores elegíveis, garantindo equidade isonômica entre fornecedores.</li>
          <li><strong>Pagamento Dívida–Título e Equilíbrio com a União:</strong> Integrando a União e fazendas públicas como nós do grafo, quem deve tributos pode compensá-los em ciclos multilaterais cruzados com detentores de precatórios e duplicatas comerciais, funcionando como um verdadeiro balanço nacional de obrigações.</li>
        </ul>
      </section>
    `,
    sim: {
      kicker: "Motor de Referência Executável · Otimizador em Centavos Inteiros",
      title: "Simulador Interativo de Compensação Multilateral e Deságio",
      subtitle:
        "Executa no navegador o mesmo algoritmo de Circulação de Custo Mínimo Convexa Lexicográfica de engine/clearing_engine.py. Escolha um cenário institucional ou cadastre duplicatas, cheques, promissórias e precatórios.",
      presets: [
        { id: "triangle", label: "1. Triângulo Clássico (Maria–João–Eduardo)" },
        { id: "precatorio", label: "2. Tributo + Precatório (10% Deságio) + Duplicata" },
        { id: "proportional", label: "3. Rateio Proporcional (Agente A → X, Y, Z)" }
      ],
      metrics: {
        gross: "Dívida Bruta Registrada",
        extinguished: "Dívida Extinta (Zero Caixa)",
        discount: "Deságio Acordado",
        residual: "Saldo Devedor Residual",
        compression: "Taxa de Compressão"
      },
      graphTitle: "Topologia do Grafo de Obrigações",
      legendCleared: "100% Quitada",
      legendPartial: "Abatida Proporcionalmente",
      legendUntouched: "Residual / Protegida por Teto de Deságio",
      formTitle: "Registrar Título / Obrigação Digital",
      fieldType: "Espécie de Título",
      fieldDebtor: "Devedor (Quem Deve)",
      fieldCreditor: "Credor (Quem Recebe)",
      fieldFace: "Valor de Face (R$)",
      fieldHaircut: "Taxa de Deságio (%)",
      fieldMaxHaircut: "Teto Aceito pelo Credor (%)",
      addBtn: "Registrar Título e Recalcular Compensação",
      ledgerCaption: "Extrato Multilateral de Abatimento por Título",
      colId: "ID",
      colType: "Espécie",
      colFlow: "Devedor → Credor",
      colFace: "Valor de Face",
      colHaircut: "Deságio",
      colExtinguished: "Dívida Abatida",
      colResidual: "Saldo Residual",
      colStatus: "Situação",
      agentsCaption: "Auditoria de Conservação de Valor Presente por Agente (PV Saída ≡ PV Entrada)",
      colAgent: "Participante",
      colGrossPay: "A Pagar Bruto",
      colExtPay: "Dívidas Abatidas",
      colGrossRec: "A Receber Bruto",
      colSurRec: "Créditos Usados",
      colPvCheck: "Conservação PV",
      statusCleared: "QUITADO",
      statusPartial: "ABATIDO PRO-RATA",
      statusExcluded: "PROTEGIDO PELO TETO",
      statusUntouched: "SEM CICLO",
      types: {
        duplicata: "Duplicata Escritural",
        check: "Cheque",
        promissory_note: "Nota Promissória",
        precatorio: "Precatório Judicial",
        tax_liability: "Dívida Tributária / União",
        cdb: "CDB Bancário",
        debenture: "Debênture"
      }
    },
    tailHtml: `
      <section class="prose-section" id="sec-software">
        <h2 class="section-heading"><span class="section-num">Seção V</span>Premissas do Código de Software e Arquitetura Computacional</h2>
        <p>
          Para processar milhões de títulos nacionais com segurança jurídica e exatidão matemática, o software da Câmara (cujo núcleo verificável encontra-se em <a href="https://github.com/ScorpionCodeBr/multilateral-clearing-economy/blob/main/engine/clearing_engine.py" target="_blank" rel="noopener noreferrer"><code>engine/clearing_engine.py</code></a>) obedece a seis premissas rigorosas de engenharia:
        </p>
      </section>

      <div class="premises-grid">
        <article class="premise-item">
          <span class="premise-num">Premissa 01 · Unicidade e Escrow</span>
          <h4>Vínculo Fiscal e Bloqueio Anti-Duplicidade</h4>
          <p>Cada título vincula criptograficamente CNPJ/CPF, centavos inteiros, vencimento e hash da NF-e ou certidão CVLD do precatório, entrando em estado <code>LOCKED_FOR_CLEARING</code> durante o lote para impedir duplo desconto bancário.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premissa 02 · Determinismo Numérico</span>
          <h4>Aritmética Inteira de 64/128 Bits (Zero Float)</h4>
          <p>É proibido o uso de ponto flutuante (<code>IEEE-754</code>). Valores operam em centavos inteiros e deságios em pontos-base inteiros (<code>10.000 bps = 100%</code>), garantindo reprodutibilidade exata em qualquer nó auditor.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premissa 03 · Otimização em Rede</span>
          <h4>Circulação de Custo Mínimo Convexa</h4>
          <p>As dívidas formam um multigrafo direcionado <em>G = (V, E)</em>. Cada aresta é dividida em <em>K</em> tranches inteiras convexas: o algoritmo maximiza primeiro o volume global extinto e equaliza proporcionalmente o rateio entre X, Y e Z em seguida.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premissa 04 · Segurança Contábil</span>
          <h4>Invariante Estrita de Conservação de Saldo</h4>
          <p>Antes da liquidação, o código verifica em cada agente <em>v ∈ V</em> que o valor presente das dívidas abatidas é idêntico ao valor presente dos créditos cedidos (<code>PV_out(v) ≡ PV_in(v)</code>). Divergência de 1 centavo aborta o lote.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premissa 05 · Sigilo Comercial</span>
          <h4>Enclaves Confidenciais (TEE) + ZK-Netting</h4>
          <p>Para impedir espionagem industrial da cadeia de fornecedores, o grafo cifrado é resolvido em enclaves de hardware atestados com provas de conhecimento zero, revelando a cada empresa apenas seus próprios títulos abatidos.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premissa 06 · Finalidade Atômica</span>
          <h4>Liquidação Indivisível Tudo-ou-Nada</h4>
          <p>Os ciclos aprovados liquidam em transação atômica única entre BCB e registradoras: ou todas as pontas do ciclo são baixadas simultaneamente ou nenhuma se altera, eliminando risco de liquidação parcial.</p>
        </article>
      </div>

      <section class="prose-section" id="sec-risks">
        <h2 class="section-heading"><span class="section-num">Seção VI</span>Vantagens Sistêmicas, Riscos Operacionais e Soluções</h2>
        <p>
          A implantação da Câmara gera ganhos estruturais imediatos: <strong>queda acentuada da inadimplência</strong>, <strong>aumento da confiabilidade do mercado</strong>, <strong>agilidade nas trocas voluntárias de bens e serviços</strong> sem dependência de capital de giro bancário caro, <strong>efeito estabilizador anticíclico</strong> em crises de liquidez e <strong>regularização ordenada de tributos e precatórios</strong>.
        </p>
        <p>
          Para garantir solidez operacional, mapeamos os seis principais riscos práticos e suas respectivas soluções técnicas e jurídicas:
        </p>
      </section>

      <div class="table-wrap">
        <table class="editorial-table">
          <caption>Matriz de Riscos Operacionais e Soluções de Engenharia e Regulação</caption>
          <thead>
            <tr>
              <th scope="col" style="width:22%">Risco Operacional</th>
              <th scope="col" style="width:36%">Vetor de Falha ou Fraude</th>
              <th scope="col" style="width:42%">Solução Técnica e Regulatória</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Duplicatas Frias (Simulação)</strong></td>
              <td>Empresas de fachada emitem títulos fictícios em conluio para fabricar créditos artificiais.</td>
              <td>Vínculo criptográfico obrigatório à NF-e validada na SEFAZ + aceite digital assinado pelo sacado; isolamento topológico impede que aresta falsa A→B abata dívida perante C sem que C deva à rede de A.</td>
            </tr>
            <tr>
              <td><strong>2. Seleção Adversa no Deságio</strong></td>
              <td>Tentativa de usar cheques sem fundos ou promissórias inadimplidas para quitar dívidas nobres ("Lei de Gresham").</td>
              <td>Segregação em classes de risco (Soberano/LFT/Precatório, Garantia Bancária/CDB, Duplicata Aceita, Promissória/Cheque), deságio algorítmico por curva de juros e filtro de rating aceito pelo credor.</td>
            </tr>
            <tr>
              <td><strong>3. Espionagem da Cadeia Produtiva</strong></td>
              <td>Concorrentes tentam mapear fornecedores, clientes e margens pela topologia do grafo.</td>
              <td>Processamento cifrado em Enclaves Confidenciais (TEE) com Prova de Conhecimento Zero (<code>ZK-Netting</code>); sigilo total das arestas de terceiros.</td>
            </tr>
            <tr>
              <td><strong>4. Risco de Falência (Ação Revocatória)</strong></td>
              <td>Falência ulterior de um participante ameaça anular retroativamente milhares de compensações cruzadas.</td>
              <td>Amparo expresso sob a <strong>Lei nº 10.214/2001</strong> (irrevogabilidade e finalidade de liquidação no Sistema de Pagamentos Brasileiro — SPB).</td>
            </tr>
            <tr>
              <td><strong>5. Escala Nacional (Milhões de Títulos)</strong></td>
              <td>Busca exaustiva de ciclos explode exponencialmente em grafos densos.</td>
              <td>Algoritmos polinomiais de Circulação de Custo Mínimo (<em>cost-scaling / network simplex</em>, <em>O(|E| log |V| log C)</em>) em leilões discretos horários ou diários.</td>
            </tr>
            <tr>
              <td><strong>6. Resiliência Cibernética</strong></td>
              <td>Queda ou ataque a um servidor único interrompe a compensação nacional.</td>
              <td>Federação BFT (Tolerante a Falhas Bizantinas) distribuída entre servidores do BCB, registradoras credenciadas e nós de auditoria pública.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <section class="prose-section" id="sec-appeal">
        <h2 class="section-heading"><span class="section-num">Seção VII</span>Conclusão e Proposta Institucional ao Banco Central e ao Debate Público</h2>
        <div class="appeal-panel">
          <h3>Solicitação Pública de Avaliação Institucional</h3>
          <p>
            A modernização definitiva do Sistema Financeiro Nacional nasce da convergência entre a <strong>digitalização integral de ativos e títulos</strong> e a <strong>compensação algorítmica em rede</strong>. Digitalizar CDBs, títulos do Tesouro e debêntures sob supervisão pública dá à sociedade civil transparência real sobre a solvência bancária e ao BCB domínio exato do meio circulante líquido; contratos inteligentes de consignação libertam o varejo e a indústria do peso financeiro dos estoques; e a integração digital de duplicatas, cheques, promissórias e precatórios viabiliza uma <strong>Câmara de Compensação Multilateral de Dívidas</strong> que destrava a economia real sem gerar inflação.
          </p>
          <p style="margin-bottom:0">
            Submetemos esta proposta e seu código de referência ao escrutínio público e solicitamos respeitosamente que a <strong>Presidência e as Diretorias Técnicas do Banco Central do Brasil (BCB)</strong>, em diálogo com o Tesouro Nacional, a PGFN, as registradoras de recebíveis e as entidades produtivas, avaliem a viabilidade de um projeto-piloto regulatório para a Câmara de Compensação Multilateral de Obrigações.
          </p>
        </div>
      </section>

      <div class="ornament" aria-hidden="true">✦ ✦ ✦</div>

      <section class="references-section" aria-label="Referências">
        <h2>Referências Acadêmicas e Normativas</h2>
        <ol>
          <li><strong>Eisenberg, L., &amp; Noe, T. H. (2001).</strong> <em>Systemic Risk in Financial Systems.</em> Management Science, 47(2), 236–249.</li>
          <li><strong>Fleischman, T., Dini, P., &amp; Littera, G. (2020).</strong> <em>Liquidity-Saving through Obligation-Clearing and Mutual Credit: An Effective Monetary Innovation for SMEs in Times of Crisis.</em> Journal of Risk and Financial Management, 13(12), 295 (Dados oficiais AJPES Eslovênia e rede Sardex).</li>
          <li><strong>Lee, H. L., Padmanabhan, V., &amp; Whang, S. (1997).</strong> <em>Information Distortion in a Supply Chain: The Bullwhip Effect.</em> Management Science, 43(4), 546–558.</li>
          <li><strong>Metters, R. (1997).</strong> <em>Quantifying the Bullwhip Effect in Supply Chains.</em> Journal of Operations Management, 15(2), 89–100.</li>
          <li><strong>República Federativa do Brasil.</strong> <em>Código Civil (Lei nº 10.406/2002)</em>, Arts. 368–380; <em>Lei nº 10.214/2001</em> (Finalidade no SPB); <em>Lei nº 13.775/2018</em> e <em>Resolução BCB nº 339/2023</em> (Duplicatas Escriturais); <em>EC nº 113/2021</em> (Art. 100, § 11 da CF) e <em>Portaria PGFN nº 10.826/2022</em> (Compensação com Precatórios).</li>
          <li><strong>Banco Central do Brasil (2023–2026).</strong> <em>Relatórios Técnicos do Piloto Drex — Tokenização de Títulos Públicos Federais e CDBs.</em></li>
        </ol>
      </section>
    `,
    colophonLeft: "Publicado por ScorpionCodeBr · Monografia Trilíngue de Políticas Públicas e Engenharia (EN / PT / ES).",
    colophonRepo: "Código-Fonte e Motor Python no GitHub",
    colophonTop: "Voltar ao topo ↑"
  },

  es: {
    htmlLang: "es",
    docTitle: "La Economía Computarizada y la Cámara de Compensación Multilateral de Obligaciones",
    brand: "Monografía de Políticas Públicas e Ingeniería Financiera",
    themeDarkLabel: "Modo noche",
    themeLightLabel: "Modo papel",
    kicker: "Arquitectura Monetaria y Compresión Algorítmica de Deudas en Red",
    title: "La Economía Computarizada y la Cámara de Compensación Multilateral de Obligaciones",
    standfirst:
      "Por qué digitalizar los activos bancarios, los títulos comerciales y el inventario en consignación permite auditar la solvencia bancaria en tiempo real —y brinda, por añadidura, una cámara multilateral capaz de compensar proporcionalmente facturas, cheques, pagarés y créditos públicos.",
    bylineAuthorPrefix: "Por",
    bylineDate: "29 de diciembre de 2026",
    bylineRead: "Lectura de 14 min · Edición Trilingüe Completa",
    abstractTitle: "Tesis Central",
    abstractBody:
      "Cuando los activos financieros (CDBs, bonos del Tesoro/LFTs, debentures) se tokenizan en un registro distribuido supervisado por el Banco Central, la sociedad civil verifica continuamente la solvencia bancaria, la autoridad monetaria coordina encajes y liquidez neta en tiempo real, y los contratos inteligentes habilitan inventario minorista en consignación sin inmovilizar caja. Una vez digitalizados los títulos de crédito —facturas conformadas (duplicatas), cheques, pagarés y sentencias firmes contra el Estado (precatórios)— surge como corolario directo una Cámara Multilateral de Compensación que modela obligaciones en un grafo dirigido, aplica tasas de descuento consentidas y ejecuta el abatimiento cruzado proporcional.",
    tocTitle: "Estructura del Estudio",
    toc: [
      { id: "sec-solvency", label: "I. Solvencia Bancaria Tokenizada y Precisión Monetaria" },
      { id: "sec-consignment", label: "II. Telemetría Productiva y Consignación Inteligente" },
      { id: "sec-corollary", label: "III. El Corolario Directo: Cámara Multilateral de Deudas" },
      { id: "sec-proportional", label: "IV. Neteo Proporcional, Tasas de Descuento y Cruce Deuda–Título" },
      { id: "sec-simulator", label: "Simulador Interactivo: Compensación Multilateral y Descuento" },
      { id: "sec-software", label: "V. Premisas del Código de Software y Arquitectura en Grafo" },
      { id: "sec-risks", label: "VI. Ventajas Sistémicas, Riesgos Operativos y Soluciones" },
      { id: "sec-appeal", label: "VII. Propuesta Abierta al Debate Público y de Banca Central" }
    ],
    sectionsHtml: `
      <section class="prose-section" id="sec-solvency">
        <h2 class="section-heading"><span class="section-num">Sección I</span>Solvencia Bancaria Tokenizada y Precisión Monetaria</h2>
        <p class="drop-cap">
          Los sistemas financieros modernos operan bajo una asimetría persistente: mientras los pagos minoristas se liquidan en milisegundos, comprobar si un banco es verdaderamente solvente sigue dependiendo de balances retrospectivos auditados meses después. Los ciudadanos, depositantes y empresas se ven obligados a confiar a ciegas en las cifras declaradas hasta que una crisis repentina destapa descalces patrimoniales.
        </p>
        <aside class="margin-note">
          <span class="margin-note-label">Solvencia Criptográfica</span>
          Los árboles de suma de Merkle permiten demostrar continuamente que los activos tokenizados superan a los pasivos exigibles sin exponer la identidad de los depositantes.
        </aside>
        <p>
          Cuando todos los activos de las entidades financieras —<strong>certificados de depósito (CDBs), bonos del Tesoro (LFTs), obligaciones negociables/debentures y letras comerciales</strong>— se digitalizan en una blockchain supervisada en servidores del Banco Central (evolucionando plataformas mayoristas como <em>Drex</em> del Banco Central de Brasil), la sociedad civil obtiene verificación matemática y continua de la solvencia bancaria.
        </p>
        <p>
          Simultáneamente, la autoridad monetaria alcanza precisión instantánea para coordinar los encajes y préstamos obligatorios y conocer en todo momento el volumen real del <strong>medio circulante líquido</strong>.
        </p>
      </section>

      <section class="prose-section" id="sec-consignment">
        <h2 class="section-heading"><span class="section-num">Sección II</span>Telemetría Productiva y Consignación mediante Contratos Inteligentes</h2>
        <p>
          Una economía verdaderamente computarizada lleva datos fidedignos en tiempo real hasta las fábricas y los supermercados. Como demostraron <strong>Lee, Padmanabhan y Whang (1997)</strong> en <em>Management Science</em>, las cadenas de suministro opacas padecen el <strong>Efecto Látigo (<em>Bullwhip Effect</em>)</strong>: leves variaciones en las ventas minoristas se amplifican en oscilaciones severas en los pedidos fabriles, provocando <strong>entre un 10% y un 30% de sobrecostos evitables</strong> (Metters, 1997).
        </p>
        <blockquote class="pull-quote">
          Al unir telemetría regional de inventarios y consignación por contratos inteligentes, la industria produce la cantidad exacta demandada y los supermercados eliminan pérdidas por merma y reservas ociosas de caja.
        </blockquote>
        <p>
          Con visibilidad agregada del stock regional de los supermercados, la industria ajusta su producción al consumo real. Además, mediante <strong>contratos inteligentes de consignación (<em>Scan-Based Trading</em>)</strong>, la propiedad de la mercadería permanece en el fabricante hasta el segundo exacto en que se escanea el producto en la línea de cajas (POS), dividiendo atómicamente el cobro entre proveedor y minorista. El supermercado evita pérdidas por productos invendidos y deja de inmovilizar enormes sumas de efectivo para sostener su inventario.
        </p>
      </section>

      <section class="prose-section" id="sec-corollary">
        <h2 class="section-heading"><span class="section-num">Sección III</span>El Corolario Natural: De Títulos Digitalizados a la Cámara Multilateral</h2>
        <p>
          Examinemos un bloqueo cotidiano de liquidez en el mercado:
        </p>
        <div class="formula-panel">
          <span class="formula-label">La Trampa Circular de Liquidez</span>
          María debe $100,00 a Juan  →  Juan debe $100,00 a Eduardo  →  Eduardo debe $100,00 a María<br>
          Deuda Bruta = $300,00  |  Desequilibrio Neto = $0,00  |  Efectivo Exigido bajo Regla Bilateral = $100,00
        </div>
        <p>
          En condiciones ideales, las tres obligaciones deberían cancelarse al instante. Sin embargo, ninguno de los agentes conoce la cadena completa que los une, y las reglas clásicas de compensación civil —como el <strong>Artículo 368 del Código Civil Brasileño</strong> y sus equivalentes iberoamericanos— limitan la compensación legal exclusivamente a deudas <em>bilaterales</em>. Ante la falta de efectivo inmediato, los tres caen en mora pese a ser patrimonialmente solventes.
        </p>
        <aside class="margin-note">
          <span class="margin-note-label">30 Años de Evidencia Real</span>
          En Eslovenia, el sistema nacional multilateral <strong>AJPES</strong> compensó el <strong>7,58% del PIB</strong> en 1992 y <strong>€ 683 millones entre 14.000 firmas</strong> en la crisis de 2012 sin requerir crédito bancario (Fleischman, Dini &amp; Littera, 2020).
        </aside>
        <p>
          Aquí emerge la conexión fundamental: <strong>digitalizar los títulos de crédito nos entrega, por añadidura, una Cámara Nacional de Compensación Multilateral de Deudas y Títulos</strong>. Reformas como la <strong>Factura Electrónica Negociable / <em>Duplicata Escritural</em> (Ley Nº 13.775/2018 y Resolución BCB Nº 339/2023)</strong> vinculada a la factura fiscal electrónica (<em>NF-e</em>), junto con la <strong>Enmienda Constitucional Nº 113/2021 (Art. 100, §11 CF; Ordenanza PGFN Nº 10.826/2022)</strong> sobre uso de sentencias judiciales públicas (<em>precatórios</em>) contra deuda tributaria, ya han creado los cimientos digitales.
        </p>
        <p>
          Al integrar digitalmente <strong>facturas comerciales (<em>duplicatas</em>), cheques, pagarés, debentures, CDBs y <em>precatórios</em></strong>, el neteo multilateral permite extinguir <strong>entre el 25% y el 50% de la deuda comercial interna</strong> sin mover dinero bancario, tal como demuestran los estudios empíricos sobre redes B2B (Fleischman et al., 2020) y los vectores de compensación de <strong>Eisenberg y Noe (2001)</strong>.
        </p>
      </section>

      <section class="prose-section" id="sec-proportional">
        <h2 class="section-heading"><span class="section-num">Sección IV</span>Compensación Cruzada Proporcional, Descuentos y Cruce Deuda–Título</h2>
        <p>
          En la práctica comercial, un <strong>Agente A</strong> adeuda distintos montos a los agentes <strong>X, Y y Z</strong> mientras posee facturas por vencer, cheques diferidos, pagarés o un <em>precatório</em> estatal. La Cámara armoniza títulos heterogéneos mediante tres reglas:
        </p>
        <ul class="editorial-list">
          <li><strong>Tasas de Descuento Consentidas (<em>Deságio / Haircut</em>):</strong> Un pagaré a 120 días o un <em>precatório</em> recibe una tasa objetiva de descuento <em>h<sub>e</sub> ∈ [0, 1)</em> según plazo residual y tramo de riesgo, fijando su <strong>Valor Presente de Compensación</strong> <em>W<sub>e</sub> = F<sub>e</sub>(1 − h<sub>e</sub>)</em>. Cada acreedor fija su techo máximo de descuento aceptado; ningún título se liquida por debajo del límite autorizado por su dueño.</li>
          <li><strong>Abatimiento Cruzado Proporcional frente a X, Y y Z:</strong> Cuando el crédito entrante del Agente A es inferior a sus pasivos frente a X, Y y Z, el motor abate las deudas concurrentes <em>a prorrata</em> de sus capacidades elegibles, tratando con equidad a toda la cadena de proveedores.</li>
          <li><strong>Cruce Deuda–Título con el Estado:</strong> Al incorporar al Tesoro/Estado como nodo del grafo, las deudas impositivas pueden compensarse en ciclos multilaterales cruzados con tenedores de <em>precatórios</em> y facturas comerciales privadas.</li>
        </ul>
      </section>
    `,
    sim: {
      kicker: "Motor de Referencia Ejecutable · Optimizador en Centavos Enteros",
      title: "Simulador Interactivo de Compensación Multilateral y Descuento",
      subtitle:
        "Ejecuta en su navegador el mismo algoritmo de Circulación de Costo Mínimo Convexa Lexicográfica de engine/clearing_engine.py. Elija un escenario institucional o agregue facturas, cheques, pagarés y precatórios.",
      presets: [
        { id: "triangle", label: "1. Triángulo Clásico (María–Juan–Eduardo)" },
        { id: "precatorio", label: "2. Impuesto + Precatório (10% Descuento) + Factura" },
        { id: "proportional", label: "3. Prorrateo Proporcional (Agente A → X, Y, Z)" }
      ],
      metrics: {
        gross: "Deuda Bruta Registrada",
        extinguished: "Deuda Extinguida (Cero Caja)",
        discount: "Descuento Acordado",
        residual: "Saldo Deudor Residual",
        compression: "Tasa de Compresión"
      },
      graphTitle: "Topología del Grafo de Obligaciones",
      legendCleared: "100% Extinguida",
      legendPartial: "Abatida Proporcionalmente",
      legendUntouched: "Residual / Protegida por Techo de Descuento",
      formTitle: "Registrar Título / Obligación Digital",
      fieldType: "Tipo de Instrumento",
      fieldDebtor: "Deudor (Quien Debe)",
      fieldCreditor: "Acreedor (Quien Cobra)",
      fieldFace: "Valor Nominal ($)",
      fieldHaircut: "Tasa de Descuento (%)",
      fieldMaxHaircut: "Techo Aceptado por Acreedor (%)",
      addBtn: "Registrar Título y Recalcular Compensación",
      ledgerCaption: "Libro Mayor Multilateral de Liquidación por Instrumento",
      colId: "ID",
      colType: "Instrumento",
      colFlow: "Deudor → Acreedor",
      colFace: "Valor Nominal",
      colHaircut: "Descuento",
      colExtinguished: "Deuda Abatida",
      colResidual: "Saldo Residual",
      colStatus: "Estado",
      agentsCaption: "Auditoría de Conservación de Valor Presente por Agente (PV Salida ≡ PV Entrada)",
      colAgent: "Participante",
      colGrossPay: "Pasivo Bruto",
      colExtPay: "Pasivo Abatido",
      colGrossRec: "Crédito Bruto",
      colSurRec: "Crédito Usado",
      colPvCheck: "Conservación PV",
      statusCleared: "EXTINGUIDO",
      statusPartial: "PRORRATEADO",
      statusExcluded: "PROTEGIDO POR TECHO",
      statusUntouched: "SIN CICLO",
      types: {
        duplicata: "Factura Comercial (Duplicata)",
        check: "Cheque",
        promissory_note: "Pagaré (Nota Promissória)",
        precatorio: "Crédito Judicial Público (Precatório)",
        tax_liability: "Deuda Tributaria / Estado",
        cdb: "CDB Bancario",
        debenture: "Obligación Negociable (Debenture)"
      }
    },
    tailHtml: `
      <section class="prose-section" id="sec-software">
        <h2 class="section-heading"><span class="section-num">Sección V</span>Premisas del Código de Software y Arquitectura Computacional</h2>
        <p>
          Procesar millones de obligaciones comerciales y públicas con certeza jurídica exige ingeniería informática determinista. Nuestro motor verificable (<a href="https://github.com/ScorpionCodeBr/multilateral-clearing-economy/blob/main/engine/clearing_engine.py" target="_blank" rel="noopener noreferrer"><code>engine/clearing_engine.py</code></a>) se fundamenta en seis premisas:
        </p>
      </section>

      <div class="premises-grid">
        <article class="premise-item">
          <span class="premise-num">Premisa 01 · Integridad Registral</span>
          <h4>Unicidad Criptográfica y Bloqueo Escrow</h4>
          <p>Cada título vincula identificadores fiscales, centavos enteros, vencimiento y el hash de la factura electrónica (NF-e) o certificado judicial (CVLD), pasando a <code>LOCKED_FOR_CLEARING</code> para impedir el doble descuento.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premisa 02 · Determinismo Numérico</span>
          <h4>Aritmética Entera de 64/128 Bits (Cero Float)</h4>
          <p>Se prohíbe el punto flotante (<code>IEEE-754</code>). Todo monto opera en centavos enteros y los descuentos en puntos básicos enteros (<code>10.000 bps = 100%</code>), asegurando reproducibilidad exacta entre nodos auditores.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premisa 03 · Optimización en Grafo</span>
          <h4>Circulación de Costo Mínimo Convexa</h4>
          <p>Las deudas forman un multigrafo dirigido <em>G = (V, E)</em> con capacidades divididas en <em>K</em> tramos enteros convexos: el algoritmo maximiza primero la deuda global extinguida y luego iguala proporcionalmente el prorrateo entre X, Y y Z.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premisa 04 · Seguridad Contable</span>
          <h4>Invariante Estricta de Conservación</h4>
          <p>Antes de confirmar el lote, el sistema verifica en cada nodo <em>v ∈ V</em> que el valor presente de pasivos extinguidos coincide exactamente con el de créditos entregados (<code>PV_out(v) ≡ PV_in(v)</code>).</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premisa 05 · Confidencialidad Comercial</span>
          <h4>Enclaves TEE y Zero-Knowledge Netting</h4>
          <p>Para evitar el espionaje industrial de proveedores y clientes, el grafo cifrado se procesa en enclaves confidenciales atestados con pruebas de conocimiento cero, revelando a cada firma solo sus propios títulos compensados.</p>
        </article>
        <article class="premise-item">
          <span class="premise-num">Premisa 06 · Firmeza Atómica</span>
          <h4>Liquidación Indivisible Todo o Nada</h4>
          <p>Los ciclos aprobados se asientan mediante una única transacción atómica sobre los registros del Banco Central y las registradoras, eliminando por completo el riesgo de ejecución parcial.</p>
        </article>
      </div>

      <section class="prose-section" id="sec-risks">
        <h2 class="section-heading"><span class="section-num">Sección VI</span>Ventajas Sistémicas, Riesgos Operativos y Soluciones</h2>
        <p>
          Democratizar el neteo multilateral aporta beneficios macroeconómicos decisivos: <strong>reducción estructural de la morosidad</strong>, <strong>mayor confianza y agilidad en los intercambios voluntarios de bienes y servicios</strong>, <strong>ahorro de capital de trabajo para pymes</strong>, <strong>estabilización anticíclica</strong> sin emisión inflacionaria y <strong>transparencia fiscal y bancaria</strong>.
        </p>
        <p>
          A continuación se detallan los seis principales riesgos operativos y sus mitigaciones técnicas y regulatorias:
        </p>
      </section>

      <div class="table-wrap">
        <table class="editorial-table">
          <caption>Matriz de Riesgos Operativos y Soluciones Arquitectónicas</caption>
          <thead>
            <tr>
              <th scope="col" style="width:22%">Riesgo Operativo</th>
              <th scope="col" style="width:36%">Modo de Falla o Amenaza</th>
              <th scope="col" style="width:42%">Solución de Ingeniería y Regulación</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Facturas Simuladas (<em>Títulos Fríos</em>)</strong></td>
              <td>Empresas fantasma coluden para emitir facturas falsas e inflar créditos artificiales.</td>
              <td>Vínculo criptográfico obligatorio a factura fiscal electrónica (NF-e) + aceptación digital del deudor; aislamiento topológico que impide afectar a terceros honestos fuera del anillo.</td>
            </tr>
            <tr>
              <td><strong>2. Selección Adversa en Descuentos</strong></td>
              <td>Intento de entregar cheques sin fondos o pagarés incobrables para cancelar deuda sólida ("Ley de Gresham").</td>
              <td>Clasificación objetiva por tramos de riesgo (Soberano/LFT/<em>Precatório</em>, Aval Bancario, Factura Aceptada, Pagaré/Cheque), curvas automáticas de descuento y filtros por acreedor.</td>
            </tr>
            <tr>
              <td><strong>3. Espionaje de Cadena Productiva</strong></td>
              <td>Inferencia de clientes, volúmenes y proveedores estratégicos a partir del grafo.</td>
              <td>Cómputo cifrado en Enclaves Confidenciales (TEE) junto con Pruebas de Conocimiento Cero de Conservación (<code>ZK-Netting</code>).</td>
            </tr>
            <tr>
              <td><strong>4. Revocación por Quiebra</strong></td>
              <td>Insolvencia posterior de un participante que amenace con revertir miles de compensaciones cruzadas.</td>
              <td>Protección legal de Firmeza de Liquidación bajo normativa de Sistemas de Pagos (análoga a la Ley Nº 10.214/2001 del SPB brasileño).</td>
            </tr>
            <tr>
              <td><strong>5. Escalabilidad Nacional</strong></td>
              <td>La enumeración ingenua de ciclos explota exponencialmente con millones de títulos.</td>
              <td>Solucionadores polinomiales de Circulación de Costo Mínimo (<em>O(|E| log |V| log C)</em>) ejecutados en subastas por lotes horarios o diarios.</td>
            </tr>
            <tr>
              <td><strong>6. Riesgo Cibernético Centralizado</strong></td>
              <td>Caída o intrusión en un único servidor detiene la liquidación comercial.</td>
              <td>Federación tolerante a fallas bizantinas (BFT) operada entre el Banco Central, registradoras autorizadas y nodos de auditoría pública.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <section class="prose-section" id="sec-appeal">
        <h2 class="section-heading"><span class="section-num">Sección VII</span>Conclusión y Propuesta Abierta al Debate Público y de Banca Central</h2>
        <div class="appeal-panel">
          <h3>Llamado Institucional a Evaluación Técnica</h3>
          <p>
            Modernizar de raíz la infraestructura financiera exige conectar la <strong>digitalización integral de activos y títulos</strong> con la <strong>optimización multilateral en red</strong>. Tokenizar títulos bancarios y públicos permite a la ciudadanía auditar la solvencia bancaria y al Banco Central medir con exactitud el medio circulante líquido; los contratos inteligentes de consignación eliminan mermas e inmovilización de caja en supermercados e industrias; y el registro digital de facturas, cheques, pagarés y <em>precatórios</em> habilita una <strong>Cámara de Compensación Multilateral de Deudas</strong> que multiplica la eficiencia productiva sin inflación.
          </p>
          <p style="margin-bottom:0">
            Ponemos esta monografía y su motor de código abierto a disposición del debate público, invitando respetuosamente a las autoridades monetarias —en particular a la <strong>Presidencia y Directorios Técnicos del Banco Central de Brasil (BCB)</strong> y bancos centrales pares, ministerios de Hacienda, registradoras y cámaras empresariales— a evaluar un piloto regulatorio para la Cámara de Compensación Multilateral de Obligaciones.
          </p>
        </div>
      </section>

      <div class="ornament" aria-hidden="true">✦ ✦ ✦</div>

      <section class="references-section" aria-label="Referencias">
        <h2>Referencias Académicas y Normativas</h2>
        <ol>
          <li><strong>Eisenberg, L., &amp; Noe, T. H. (2001).</strong> <em>Systemic Risk in Financial Systems.</em> Management Science, 47(2), 236–249.</li>
          <li><strong>Fleischman, T., Dini, P., &amp; Littera, G. (2020).</strong> <em>Liquidity-Saving through Obligation-Clearing and Mutual Credit: An Effective Monetary Innovation for SMEs in Times of Crisis.</em> Journal of Risk and Financial Management, 13(12), 295 (Datos de AJPES Eslovenia y red Sardex).</li>
          <li><strong>Lee, H. L., Padmanabhan, V., &amp; Whang, S. (1997).</strong> <em>Information Distortion in a Supply Chain: The Bullwhip Effect.</em> Management Science, 43(4), 546–558.</li>
          <li><strong>Metters, R. (1997).</strong> <em>Quantifying the Bullwhip Effect in Supply Chains.</em> Journal of Operations Management, 15(2), 89–100.</li>
          <li><strong>República Federativa del Brasil.</strong> <em>Código Civil (Ley Nº 10.406/2002)</em>, Arts. 368–380; <em>Ley Nº 10.214/2001</em> (Firmeza SPB); <em>Ley Nº 13.775/2018</em> y <em>Resolución BCB Nº 339/2023</em> (<em>Duplicatas Escriturais</em>); <em>EC Nº 113/2021</em> (Art. 100, §11 CF) y <em>Ordenanza PGFN Nº 10.826/2022</em>.</li>
          <li><strong>Banco Central do Brasil (2023–2026).</strong> <em>Informes Técnicos del Piloto Drex — Tokenización de Títulos Públicos Federales y CDBs.</em></li>
        </ol>
      </section>
    `,
    colophonLeft: "Publicado por ScorpionCodeBr · Monografía Trilingüe de Políticas Públicas e Ingeniería (EN / PT / ES).",
    colophonRepo: "Código Fuente y Motor Python en GitHub",
    colophonTop: "Volver arriba ↑"
  }
};
