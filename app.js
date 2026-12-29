/* ==========================================================================
   Trilingual Monograph Controller & Integer-Cent Multilateral Clearing Solver
   Default initial language: English ('en')
   ========================================================================== */

(function () {
  "use strict";

  const BPS_SCALE = 10000;
  const TRANCHES = 20;

  // Determine initial language: strictly 'en' unless ?lang=pt or ?lang=es is in URL
  const urlParams = new URLSearchParams(window.location.search);
  const queryLang = (urlParams.get("lang") || "").toLowerCase();
  let currentLang = ["en", "pt", "es"].includes(queryLang) ? queryLang : "en";
  let currentPreset = "precatorio";
  let customCounter = 10;

  // Presets with localized agent names per language
  const PRESET_BUILDERS = {
    triangle: function (lang) {
      const names =
        lang === "es"
          ? ["María", "Juan", "Eduardo"]
          : ["Maria", "João", "Eduardo"];
      return [
        { id: "PRM-01", type: "promissory_note", debtor: names[0], creditor: names[1], faceCents: 10000, haircutBps: 0, maxHaircutBps: 0 },
        { id: "CHK-02", type: "check", debtor: names[1], creditor: names[2], faceCents: 10000, haircutBps: 0, maxHaircutBps: 0 },
        { id: "DUP-03", type: "duplicata", debtor: names[2], creditor: names[0], faceCents: 10000, haircutBps: 0, maxHaircutBps: 0 }
      ];
    },
    precatorio: function (lang) {
      const union =
        lang === "en" ? "Treasury" : lang === "es" ? "Estado" : "União";
      const juan = lang === "es" ? "Juan" : "João";
      const maria = lang === "es" ? "María" : "Maria";
      return [
        { id: "TAX-01", type: "tax_liability", debtor: maria, creditor: union, faceCents: 9000000, haircutBps: 0, maxHaircutBps: 0 },
        { id: "PRC-02", type: "precatorio", debtor: union, creditor: "Eduardo", faceCents: 10000000, haircutBps: 1000, maxHaircutBps: 1200 },
        { id: "DUP-03", type: "duplicata", debtor: "Eduardo", creditor: juan, faceCents: 12000000, haircutBps: 0, maxHaircutBps: 0 },
        { id: "PRM-04", type: "promissory_note", debtor: juan, creditor: maria, faceCents: 9000000, haircutBps: 0, maxHaircutBps: 0 }
      ];
    },
    proportional: function (lang) {
      const a = lang === "en" ? "Agent A" : "Agente A";
      const x = lang === "en" ? "Supplier X" : lang === "es" ? "Proveedor X" : "Fornecedor X";
      const y = lang === "en" ? "Supplier Y" : lang === "es" ? "Proveedor Y" : "Fornecedor Y";
      const z = lang === "en" ? "Retailer Z" : lang === "es" ? "Supermercado Z" : "Supermercado Z";
      return [
        { id: "DUP-AX", type: "duplicata", debtor: a, creditor: x, faceCents: 6000000, haircutBps: 0, maxHaircutBps: 0 },
        { id: "PRM-AY", type: "promissory_note", debtor: a, creditor: y, faceCents: 4000000, haircutBps: 0, maxHaircutBps: 0 },
        { id: "DUP-XZ", type: "duplicata", debtor: x, creditor: z, faceCents: 6000000, haircutBps: 0, maxHaircutBps: 0 },
        { id: "CHK-YZ", type: "check", debtor: y, creditor: z, faceCents: 4000000, haircutBps: 0, maxHaircutBps: 0 },
        { id: "DUP-ZA", type: "duplicata", debtor: z, creditor: a, faceCents: 5000000, haircutBps: 0, maxHaircutBps: 0 }
      ];
    }
  };

  let instruments = PRESET_BUILDERS[currentPreset](currentLang);

  // ========================================================================
  // Exact Integer-Cent Convex Minimum-Cost Circulation Solver
  // Mirrors engine/clearing_engine.py
  // ========================================================================
  function solveMultilateralClearing(items) {
    const agentSet = new Set();
    items.forEach(function (it) {
      agentSet.add(it.debtor);
      agentSet.add(it.creditor);
    });
    const agents = Array.from(agentSet).sort();
    const agentIdx = {};
    agents.forEach(function (a, i) {
      agentIdx[a] = i;
    });

    const n = agents.length;
    const graph = Array.from({ length: n }, function () {
      return [];
    });

    function addEdge(u, v, cap, cost, instIdx) {
      const fwd = { to: v, rev: graph[v].length, cap: cap, cost: cost, instIdx: instIdx };
      const rev = { to: u, rev: graph[u].length, cap: 0, cost: -cost, instIdx: -1 };
      graph[u].push(fwd);
      graph[v].push(rev);
    }

    const baseReward = (TRANCHES + 5) * Math.max(1, n + 1);

    items.forEach(function (it, idx) {
      const eligible = it.haircutBps <= it.maxHaircutBps;
      if (!eligible) return;
      const cap = Math.floor((it.faceCents * (BPS_SCALE - it.haircutBps)) / BPS_SCALE);
      if (cap <= 0) return;
      const u = agentIdx[it.debtor];
      const v = agentIdx[it.creditor];

      let allocated = 0;
      for (let t = 0; t < TRANCHES; t++) {
        const targetCum = Math.floor((cap * (t + 1)) / TRANCHES);
        const chunk = targetCum - allocated;
        if (chunk > 0) {
          addEdge(u, v, chunk, -(baseReward - t), idx);
          allocated = targetCum;
        }
      }
    });

    // Cancel negative-cost directed cycles (SPFA cycle-canceling)
    while (n > 0) {
      const dist = new Array(n).fill(0);
      const parentNode = new Array(n).fill(-1);
      const parentEdge = new Array(n).fill(null);
      const inQueue = new Array(n).fill(true);
      const updates = new Array(n).fill(0);
      const queue = [];
      for (let i = 0; i < n; i++) queue.push(i);

      let cycleVertex = -1;
      while (queue.length > 0 && cycleVertex === -1) {
        const u = queue.shift();
        inQueue[u] = false;
        const edges = graph[u];
        for (let i = 0; i < edges.length; i++) {
          const e = edges[i];
          if (e.cap <= 0) continue;
          const nd = dist[u] + e.cost;
          if (nd < dist[e.to]) {
            dist[e.to] = nd;
            parentNode[e.to] = u;
            parentEdge[e.to] = e;
            updates[e.to] += 1;
            if (updates[e.to] >= n) {
              cycleVertex = e.to;
              break;
            }
            if (!inQueue[e.to]) {
              queue.push(e.to);
              inQueue[e.to] = true;
            }
          }
        }
      }

      if (cycleVertex === -1) break;

      let curr = cycleVertex;
      for (let i = 0; i < n; i++) curr = parentNode[curr];

      const cycleEdges = [];
      let v = curr;
      do {
        cycleEdges.push(parentEdge[v]);
        v = parentNode[v];
      } while (v !== curr);

      let bottleneck = Infinity;
      cycleEdges.forEach(function (e) {
        if (e.cap < bottleneck) bottleneck = e.cap;
      });

      cycleEdges.forEach(function (e) {
        e.cap -= bottleneck;
        graph[e.to][e.rev].cap += bottleneck;
      });
    }

    const clearedPv = new Array(items.length).fill(0);
    for (let u = 0; u < n; u++) {
      graph[u].forEach(function (e) {
        if (e.instIdx >= 0) {
          clearedPv[e.instIdx] += graph[e.to][e.rev].cap;
        }
      });
    }

    let totalFace = 0;
    let totalExtFace = 0;
    let totalDiscount = 0;

    const grossPay = {};
    const grossRec = {};
    const extPay = {};
    const surRec = {};
    const pvOut = {};
    const pvIn = {};
    agents.forEach(function (a) {
      grossPay[a] = 0;
      grossRec[a] = 0;
      extPay[a] = 0;
      surRec[a] = 0;
      pvOut[a] = 0;
      pvIn[a] = 0;
    });

    const settlements = items.map(function (it, idx) {
      const eligible = it.haircutBps <= it.maxHaircutBps;
      const capPv = eligible
        ? Math.floor((it.faceCents * (BPS_SCALE - it.haircutBps)) / BPS_SCALE)
        : 0;
      const cpv = clearedPv[idx];
      let extFace = 0;
      if (cpv > 0) {
        if (cpv === capPv) {
          extFace = it.faceCents;
        } else {
          extFace = Math.min(
            it.faceCents,
            Math.floor((cpv * BPS_SCALE) / (BPS_SCALE - it.haircutBps))
          );
        }
      }
      const discount = extFace - cpv;
      const residual = it.faceCents - extFace;

      totalFace += it.faceCents;
      totalExtFace += extFace;
      totalDiscount += discount;

      grossPay[it.debtor] += it.faceCents;
      grossRec[it.creditor] += it.faceCents;
      extPay[it.debtor] += extFace;
      surRec[it.creditor] += extFace;
      pvOut[it.debtor] += cpv;
      pvIn[it.creditor] += cpv;

      return {
        id: it.id,
        type: it.type,
        debtor: it.debtor,
        creditor: it.creditor,
        faceCents: it.faceCents,
        haircutBps: it.haircutBps,
        maxHaircutBps: it.maxHaircutBps,
        eligible: eligible,
        clearedPvCents: cpv,
        extinguishedFaceCents: extFace,
        discountCents: discount,
        residualFaceCents: residual
      };
    });

    const agentSummaries = agents.map(function (a) {
      return {
        agent: a,
        grossPay: grossPay[a],
        extPay: extPay[a],
        grossRec: grossRec[a],
        surRec: surRec[a],
        pvOut: pvOut[a],
        pvIn: pvIn[a],
        conserved: pvOut[a] === pvIn[a]
      };
    });

    const compressionBps =
      totalFace > 0 ? Math.floor((totalExtFace * BPS_SCALE) / totalFace) : 0;

    return {
      totalFace: totalFace,
      totalExtFace: totalExtFace,
      totalDiscount: totalDiscount,
      totalResidual: totalFace - totalExtFace,
      compressionBps: compressionBps,
      settlements: settlements,
      agents: agentSummaries
    };
  }

  // ========================================================================
  // Formatting & Escaping Helpers
  // ========================================================================
  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMoney(cents) {
    const symbol = currentLang === "pt" ? "R$ " : "$";
    const locale = currentLang === "pt" ? "pt-BR" : currentLang === "es" ? "es-ES" : "en-US";
    const val = (cents / 100).toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return symbol + val;
  }

  function formatCompactMoney(cents) {
    const symbol = currentLang === "pt" ? "R$" : "$";
    const units = cents / 100;
    if (units >= 1000) {
      return symbol + (units / 1000).toFixed(units % 1000 === 0 ? 0 : 1) + "k";
    }
    return symbol + units.toFixed(0);
  }

  // ========================================================================
  // SVG Network Graph Renderer
  // ========================================================================
  function renderGraphSvg(report) {
    const svg = document.getElementById("clearing-graph-svg");
    if (!svg) return;

    const agents = report.agents.map(function (a) {
      return a.agent;
    });
    const n = agents.length;
    const width = 520;
    const height = 290;
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.min(185, width * 0.36);
    const ry = Math.min(102, height * 0.35);

    const coords = {};
    agents.forEach(function (name, i) {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(1, n);
      coords[name] = {
        x: cx + rx * Math.cos(angle),
        y: cy + ry * Math.sin(angle)
      };
    });

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const colCleared = isDark ? "#6ad19b" : "#256343";
    const colPartial = isDark ? "#eab364" : "#965a18";
    const colMuted = isDark ? "#68707d" : "#949ca8";
    const nodeFill = isDark ? "#1c222d" : "#fbf8f1";
    const nodeStroke = isDark ? "#d8d0c0" : "#1f2937";
    const textFill = isDark ? "#efe9dc" : "#161e29";

    let defs = `
      <defs>
        <marker id="arrow-cleared" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="${colCleared}"></path>
        </marker>
        <marker id="arrow-partial" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="${colPartial}"></path>
        </marker>
        <marker id="arrow-muted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="${colMuted}"></path>
        </marker>
      </defs>
    `;

    let edgesSvg = "";
    report.settlements.forEach(function (s, idx) {
      const p1 = coords[s.debtor];
      const p2 = coords[s.creditor];
      if (!p1 || !p2) return;

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;

      const padStart = 28;
      const padEnd = 31;
      const sx = p1.x + ux * padStart;
      const sy = p1.y + uy * padStart;
      const ex = p2.x - ux * padEnd;
      const ey = p2.y - uy * padEnd;

      // Slight perpendicular curve so bidirectional edges don't overlap
      const curveOffset = 18 + (idx % 2) * 8;
      const mx = (sx + ex) / 2 - uy * curveOffset;
      const my = (sy + ey) / 2 + ux * curveOffset;

      let stroke = colMuted;
      let marker = "url(#arrow-muted)";
      let dash = 'stroke-dasharray="4 3"';
      if (s.extinguishedFaceCents === s.faceCents && s.faceCents > 0) {
        stroke = colCleared;
        marker = "url(#arrow-cleared)";
        dash = "";
      } else if (s.extinguishedFaceCents > 0) {
        stroke = colPartial;
        marker = "url(#arrow-partial)";
        dash = "";
      }

      const labelX = 0.25 * sx + 0.5 * mx + 0.25 * ex;
      const labelY = 0.25 * sy + 0.5 * my + 0.25 * ey;
      const labelText =
        formatCompactMoney(s.extinguishedFaceCents) +
        " / " +
        formatCompactMoney(s.faceCents);

      edgesSvg += `
        <path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}"
              fill="none" stroke="${stroke}" stroke-width="2.1" ${dash} marker-end="${marker}"></path>
        <text x="${labelX.toFixed(1)}" y="${(labelY - 4).toFixed(1)}" text-anchor="middle"
              font-family="JetBrains Mono, monospace" font-size="10.2" font-weight="600" fill="${stroke}">
          ${escHtml(labelText)}
        </text>
      `;
    });

    let nodesSvg = "";
    agents.forEach(function (name) {
      const c = coords[name];
      nodesSvg += `
        <g>
          <rect x="${(c.x - 46).toFixed(1)}" y="${(c.y - 16).toFixed(1)}" width="92" height="32" rx="4"
                fill="${nodeFill}" stroke="${nodeStroke}" stroke-width="1.4"></rect>
          <text x="${c.x.toFixed(1)}" y="${(c.y + 4).toFixed(1)}" text-anchor="middle"
                font-family="Inter, sans-serif" font-size="11.2" font-weight="600" fill="${textFill}">
            ${escHtml(name.length > 13 ? name.slice(0, 12) + "…" : name)}
          </text>
        </g>
      `;
    });

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.innerHTML = defs + edgesSvg + nodesSvg;
  }

  // ========================================================================
  // Render Interactive Simulator State
  // ========================================================================
  function renderSimulator() {
    const dict = window.MONOG_I18N[currentLang].sim;
    const report = solveMultilateralClearing(instruments);

    document.getElementById("sim-kicker").textContent = dict.kicker;
    document.getElementById("sim-title").textContent = dict.title;
    document.getElementById("sim-subtitle").textContent = dict.subtitle;

    // Preset buttons
    const presetBar = document.getElementById("preset-bar");
    presetBar.innerHTML = dict.presets
      .map(function (p) {
        const activeClass = p.id === currentPreset ? "preset-btn active" : "preset-btn";
        return `<button type="button" class="${activeClass}" data-preset="${p.id}">${escHtml(p.label)}</button>`;
      })
      .join("");

    presetBar.querySelectorAll("button[data-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentPreset = btn.getAttribute("data-preset");
        instruments = PRESET_BUILDERS[currentPreset](currentLang);
        renderSimulator();
      });
    });

    // Metrics strip
    const compPct = (report.compressionBps / 100).toFixed(1) + "%";
    document.getElementById("sim-metrics").innerHTML = `
      <div class="metric-box">
        <span class="metric-label">${escHtml(dict.metrics.gross)}</span>
        <span class="metric-value">${escHtml(formatMoney(report.totalFace))}</span>
      </div>
      <div class="metric-box highlight">
        <span class="metric-label">${escHtml(dict.metrics.extinguished)}</span>
        <span class="metric-value">${escHtml(formatMoney(report.totalExtFace))}</span>
      </div>
      <div class="metric-box">
        <span class="metric-label">${escHtml(dict.metrics.discount)}</span>
        <span class="metric-value">${escHtml(formatMoney(report.totalDiscount))}</span>
      </div>
      <div class="metric-box">
        <span class="metric-label">${escHtml(dict.metrics.residual)}</span>
        <span class="metric-value">${escHtml(formatMoney(report.totalResidual))}</span>
      </div>
      <div class="metric-box highlight">
        <span class="metric-label">${escHtml(dict.metrics.compression)}</span>
        <span class="metric-value">${escHtml(compPct)}</span>
      </div>
    `;

    // Graph labels & SVG
    document.getElementById("graph-panel-title").textContent = dict.graphTitle;
    document.getElementById("legend-cleared").textContent = dict.legendCleared;
    document.getElementById("legend-partial").textContent = dict.legendPartial;
    document.getElementById("legend-untouched").textContent = dict.legendUntouched;
    renderGraphSvg(report);

    // Form labels
    document.getElementById("form-panel-title").textContent = dict.formTitle;
    document.getElementById("lbl-type").textContent = dict.fieldType;
    document.getElementById("lbl-debtor").textContent = dict.fieldDebtor;
    document.getElementById("lbl-creditor").textContent = dict.fieldCreditor;
    document.getElementById("lbl-face").textContent = dict.fieldFace;
    document.getElementById("lbl-haircut").textContent = dict.fieldHaircut;
    document.getElementById("lbl-max-haircut").textContent = dict.fieldMaxHaircut;
    document.getElementById("btn-add-title").textContent = dict.addBtn;

    const typeSelect = document.getElementById("inp-type");
    const prevType = typeSelect.value || "duplicata";
    typeSelect.innerHTML = Object.keys(dict.types)
      .map(function (k) {
        const sel = k === prevType ? " selected" : "";
        return `<option value="${k}"${sel}>${escHtml(dict.types[k])}</option>`;
      })
      .join("");

    // Settlement Ledger Table
    let ledgerRows = report.settlements
      .map(function (s, idx) {
        let badgeClass = "status-tag status-untouched";
        let badgeText = dict.statusUntouched;
        if (!s.eligible) {
          badgeText = dict.statusExcluded;
        } else if (s.extinguishedFaceCents === s.faceCents && s.faceCents > 0) {
          badgeClass = "status-tag status-cleared";
          badgeText = dict.statusCleared;
        } else if (s.extinguishedFaceCents > 0) {
          badgeClass = "status-tag status-partial";
          badgeText = dict.statusPartial;
        }

        const typeLabel = dict.types[s.type] || s.type;
        const hPct = (s.haircutBps / 100).toFixed(1) + "%";

        return `
          <tr>
            <td><code>${escHtml(s.id)}</code></td>
            <td>${escHtml(typeLabel)}</td>
            <td><strong>${escHtml(s.debtor)}</strong> → ${escHtml(s.creditor)}</td>
            <td class="num-col">${escHtml(formatMoney(s.faceCents))}</td>
            <td class="num-col">${escHtml(hPct)}</td>
            <td class="num-col">${escHtml(formatMoney(s.extinguishedFaceCents))}</td>
            <td class="num-col">${escHtml(formatMoney(s.residualFaceCents))}</td>
            <td><span class="${badgeClass}">${escHtml(badgeText)}</span></td>
            <td style="text-align:right">
              <button type="button" class="remove-row-btn" data-remove-idx="${idx}" title="Remove">×</button>
            </td>
          </tr>
        `;
      })
      .join("");

    document.getElementById("settlement-table-container").innerHTML = `
      <table class="editorial-table">
        <caption>${escHtml(dict.ledgerCaption)}</caption>
        <thead>
          <tr>
            <th>${escHtml(dict.colId)}</th>
            <th>${escHtml(dict.colType)}</th>
            <th>${escHtml(dict.colFlow)}</th>
            <th class="num-col">${escHtml(dict.colFace)}</th>
            <th class="num-col">${escHtml(dict.colHaircut)}</th>
            <th class="num-col">${escHtml(dict.colExtinguished)}</th>
            <th class="num-col">${escHtml(dict.colResidual)}</th>
            <th>${escHtml(dict.colStatus)}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>${ledgerRows}</tbody>
      </table>
    `;

    document
      .querySelectorAll("button[data-remove-idx]")
      .forEach(function (btn) {
        btn.addEventListener("click", function () {
          const idx = parseInt(btn.getAttribute("data-remove-idx"), 10);
          if (!Number.isNaN(idx)) {
            instruments.splice(idx, 1);
            currentPreset = "custom";
            renderSimulator();
          }
        });
      });

    // Per-Agent Conservation Table
    let agentRows = report.agents
      .map(function (a) {
        return `
          <tr>
            <td><strong>${escHtml(a.agent)}</strong></td>
            <td class="num-col">${escHtml(formatMoney(a.grossPay))}</td>
            <td class="num-col">${escHtml(formatMoney(a.extPay))}</td>
            <td class="num-col">${escHtml(formatMoney(a.grossRec))}</td>
            <td class="num-col">${escHtml(formatMoney(a.surRec))}</td>
            <td class="num-col"><span class="status-tag status-cleared">${escHtml(formatMoney(a.pvOut))} ≡ ${escHtml(formatMoney(a.pvIn))} ✓</span></td>
          </tr>
        `;
      })
      .join("");

    document.getElementById("agents-table-container").innerHTML = `
      <table class="editorial-table">
        <caption>${escHtml(dict.agentsCaption)}</caption>
        <thead>
          <tr>
            <th>${escHtml(dict.colAgent)}</th>
            <th class="num-col">${escHtml(dict.colGrossPay)}</th>
            <th class="num-col">${escHtml(dict.colExtPay)}</th>
            <th class="num-col">${escHtml(dict.colGrossRec)}</th>
            <th class="num-col">${escHtml(dict.colSurRec)}</th>
            <th class="num-col">${escHtml(dict.colPvCheck)}</th>
          </tr>
        </thead>
        <tbody>${agentRows}</tbody>
      </table>
    `;
  }

  // ========================================================================
  // Render Full Monograph Language
  // ========================================================================
  function applyLanguage(lang, updateUrl) {
    currentLang = ["en", "pt", "es"].includes(lang) ? lang : "en";
    const data = window.MONOG_I18N[currentLang];

    document.documentElement.setAttribute("lang", data.htmlLang);
    document.title = data.docTitle;

    document.getElementById("masthead-brand").textContent = data.brand;
    document.getElementById("art-kicker").textContent = data.kicker;
    document.getElementById("art-title").textContent = data.title;
    document.getElementById("art-standfirst").textContent = data.standfirst;
    document.getElementById("byline-author-prefix").textContent = data.bylineAuthorPrefix;
    document.getElementById("byline-date").textContent = data.bylineDate;
    document.getElementById("byline-read").textContent = data.bylineRead;

    document.getElementById("abstract-title").textContent = data.abstractTitle;
    document.getElementById("abstract-body").textContent = data.abstractBody;
    document.getElementById("toc-title").textContent = data.tocTitle;

    document.getElementById("toc-list").innerHTML = data.toc
      .map(function (item) {
        return `<li><a href="#${item.id}">${escHtml(item.label)}</a></li>`;
      })
      .join("");

    document.getElementById("essay-head-sections").innerHTML = data.sectionsHtml;
    document.getElementById("essay-tail-sections").innerHTML = data.tailHtml;

    document.getElementById("colophon-left").textContent = data.colophonLeft;
    document.getElementById("colophon-repo").textContent = data.colophonRepo;
    document.getElementById("colophon-top").textContent = data.colophonTop;

    // Update theme button label
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const themeBtn = document.getElementById("toggle-theme");
    if (themeBtn) {
      themeBtn.textContent = isDark ? data.themeLightLabel : data.themeDarkLabel;
    }

    // Highlight active language button
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      const code = btn.getAttribute("data-lang");
      btn.classList.toggle("active", code === currentLang);
      btn.setAttribute("aria-pressed", code === currentLang ? "true" : "false");
    });

    if (currentPreset !== "custom" && PRESET_BUILDERS[currentPreset]) {
      instruments = PRESET_BUILDERS[currentPreset](currentLang);
    }
    renderSimulator();

    if (updateUrl && window.history && window.history.replaceState) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("lang", currentLang);
      window.history.replaceState({}, "", nextUrl.toString());
    }
  }

  // ========================================================================
  // Event Listeners & Initialization
  // ========================================================================
  document.addEventListener("DOMContentLoaded", function () {
    const root = document.documentElement;
    const progressBar = document.getElementById("reading-progress");
    const themeBtn = document.getElementById("toggle-theme");
    const incBtn = document.getElementById("font-increase");
    const decBtn = document.getElementById("font-decrease");

    // Scroll progress
    function updateProgress() {
      if (!progressBar) return;
      const scrollTop = window.scrollY || root.scrollTop;
      const docHeight = root.scrollHeight - root.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + "%";
    }
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    // Saved theme
    if (localStorage.getItem("mce-theme") === "dark") {
      root.setAttribute("data-theme", "dark");
    }

    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const isDark = root.getAttribute("data-theme") === "dark";
        const data = window.MONOG_I18N[currentLang];
        if (isDark) {
          root.removeAttribute("data-theme");
          localStorage.setItem("mce-theme", "light");
          themeBtn.textContent = data.themeDarkLabel;
        } else {
          root.setAttribute("data-theme", "dark");
          localStorage.setItem("mce-theme", "dark");
          themeBtn.textContent = data.themeLightLabel;
        }
        renderSimulator();
      });
    }

    // Font size controls
    let fontSize = parseFloat(localStorage.getItem("mce-font-size") || "1.16");
    if (Number.isNaN(fontSize) || fontSize < 1.0 || fontSize > 1.42) fontSize = 1.16;
    root.style.setProperty("--body-size", fontSize.toFixed(3) + "rem");

    if (incBtn) {
      incBtn.addEventListener("click", function () {
        fontSize = Math.min(1.4, fontSize + 0.06);
        root.style.setProperty("--body-size", fontSize.toFixed(3) + "rem");
        localStorage.setItem("mce-font-size", fontSize.toFixed(3));
      });
    }
    if (decBtn) {
      decBtn.addEventListener("click", function () {
        fontSize = Math.max(1.0, fontSize - 0.06);
        root.style.setProperty("--body-size", fontSize.toFixed(3) + "rem");
        localStorage.setItem("mce-font-size", fontSize.toFixed(3));
      });
    }

    // Language Switcher Buttons
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLanguage(btn.getAttribute("data-lang"), true);
      });
    });

    // Add Custom Instrument Form
    const form = document.getElementById("sim-add-form");
    if (form) {
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        const type = document.getElementById("inp-type").value;
        const debtor = document.getElementById("inp-debtor").value.trim();
        const creditor = document.getElementById("inp-creditor").value.trim();
        const faceVal = parseFloat(document.getElementById("inp-face").value);
        const haircutPct = parseFloat(document.getElementById("inp-haircut").value || "0");
        const maxHaircutPct = parseFloat(document.getElementById("inp-max-haircut").value || "0");

        if (!debtor || !creditor || debtor === creditor) return;
        if (Number.isNaN(faceVal) || faceVal <= 0) return;

        const hBps = Math.max(0, Math.min(9900, Math.round(haircutPct * 100)));
        const maxHBps = Math.max(0, Math.min(9900, Math.round(maxHaircutPct * 100)));
        customCounter += 1;

        instruments.push({
          id: "TTL-" + customCounter,
          type: type,
          debtor: debtor,
          creditor: creditor,
          faceCents: Math.round(faceVal * 100),
          haircutBps: hBps,
          maxHaircutBps: maxHBps
        });
        currentPreset = "custom";
        renderSimulator();
      });
    }

    // Render initial state (English by default!)
    applyLanguage(currentLang, false);
    updateProgress();
  });
})();
