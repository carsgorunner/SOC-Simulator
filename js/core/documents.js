/* Evidence documents: the "underlying" tickets, logs, reports, certificates and system screenshots
 * behind each evidence table row, plus the client's policies. Shown in a modal viewer.
 *
 * Each scenario pack provides:
 *   docs:     { "<controlId>": { type, source, policy } }
 *             type: ticket | log | report | certificate | record | config
 *   policies: { "<policyKey>": { id, title, owner, effective, version, sections: [[heading, text], ...] } }
 * Documents are built from the evidence row itself, so they always agree with the table.
 */
window.SOC = window.SOC || {};

SOC.docs = (function () {
  const h = SOC.util.h;
  const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

  // "Mar 4, 2026" -> "2026-03-04" (or null when the cell isn't a date).
  function parseDate(s) {
    const m = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(String(s).trim());
    if (!m || !(m[1] in MON)) return null;
    return `${m[3]}-${String(MON[m[1]] + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  }
  // Deterministic clock time for a document event, so reopening shows the same thing.
  function timeFor(seed) {
    const n = SOC.util.hash(seed);
    return `${String(8 + (n % 9)).padStart(2, "0")}:${String((n >> 4) % 60).padStart(2, "0")}:${String((n >> 10) % 60).padStart(2, "0")}`;
  }

  function meta(control) {
    return (SOC.current.docs && SOC.current.docs[control.id]) || { type: "record", source: "Client system" };
  }

  // Split an evidence row into dated events and plain fields.
  function split(columns, cells) {
    const events = [], fields = [];
    columns.forEach((col, i) => {
      const iso = parseDate(cells[i]);
      if (iso) events.push({ col, iso, text: cells[i] });
      else fields.push([col, cells[i]]);
    });
    events.sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));
    return { events, fields };
  }

  const missing = (cells) => cells.some((c) => /^MISSING/.test(String(c)));
  const fieldGrid = (pairs) => h("dl", { class: "doc-fields" }, pairs.map(([k, v]) => [h("dt", null, k), h("dd", null, String(v))]));

  /* ---------- Renderers ---------- */

  function ticket(c, m, ev, row) {
    const { events, fields } = split(ev.columns, row.cells);
    return h("div", { class: "doc doc-ticket" },
      h("div", { class: "app-bar" }, h("span", { class: "app-name" }, m.source), h("span", { class: "app-crumb" }, `Tickets / ${row.cells[0]}`)),
      h("div", { class: "doc-body" },
        h("div", { class: "ticket-head" }, h("h3", null, `${row.cells[0]} · ${c.name}`), h("span", { class: "status" }, "Closed")),
        fieldGrid(fields.slice(1)),
        h("div", { class: "doc-sub" }, "Activity (oldest first)"),
        events.length
          ? h("ol", { class: "timeline" }, events.map((e) => h("li", null, h("span", { class: "tl-when" }, `${e.text} ${timeFor(row.cells[0] + e.col)}`), h("span", null, e.col))))
          : h("p", { class: "muted" }, "No dated activity recorded.")),
      footer(`System-generated export from ${m.source}.`));
  }

  function log(c, m, ev, row) {
    const { events, fields } = split(ev.columns, row.cells);
    const ref = row.cells[0];
    const lines = events.map((e) => `${e.iso} ${timeFor(ref + e.col)} [${m.source}] event="${e.col}" ref="${ref}"`);
    const kv = fields.map(([k, v]) => `${k.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}="${v}"`).join(" ");
    const last = events.length ? events[events.length - 1].iso : "";
    lines.push(`${last} ${timeFor(ref + "summary")} [${m.source}] summary ${kv}`);
    return h("div", { class: "doc doc-log" },
      h("div", { class: "app-bar dark" }, h("span", { class: "app-name" }, m.source), h("span", { class: "app-crumb" }, `log export · filter: ${ref}`)),
      h("pre", { class: "log-lines" }, lines.join("\n")),
      footer(`Exported from ${m.source} by the control owner while the auditor watched.`));
  }

  function report(c, m, ev, row) {
    const { events, fields } = split(ev.columns, row.cells);
    const reviewer = fields.find(([k]) => /review|signed|approved by|reviewer/i.test(k));
    const lastDate = events.length ? events[events.length - 1].text : "";
    return h("div", { class: "doc doc-report" },
      h("div", { class: "report-letterhead" }, h("b", null, SOC.scenario.serviceOrg.name), h("span", null, m.source)),
      h("h3", null, `${c.name}: ${row.cells[0]}`),
      h("table", { class: "doc-table" }, h("tbody", null,
        ev.columns.map((col, i) => h("tr", null, h("th", null, col), h("td", null, row.cells[i]))))),
      h("div", { class: "signoff" },
        h("div", null, h("div", { class: "sig" }, reviewer && !/—|none|not reviewed/i.test(reviewer[1]) ? String(reviewer[1]).replace(/\s*\(.*\)$/, "").replace(/,.*$/, "") : ""), h("div", { class: "sig-line" }, reviewer ? reviewer[0] : "Reviewed by")),
        h("div", null, h("div", { class: "sig-date" }, reviewer && /—|none|not reviewed/i.test(reviewer[1]) ? "" : lastDate), h("div", { class: "sig-line" }, "Date"))),
      footer(`Copy retained in ${m.source}.`));
  }

  function certificate(c, m, ev, row) {
    if (missing(row.cells)) return notProvided(c, m, row);
    const { events, fields } = split(ev.columns, row.cells);
    return h("div", { class: "doc doc-cert" },
      h("div", { class: "cert-border" },
        h("div", { class: "cert-title" }, "Certificate of Destruction"),
        h("p", null, `This certifies that the media listed below, received from ${SOC.scenario.serviceOrg.name}, was destroyed by cross-cut shredding in line with NIST SP 800-88 media sanitization guidance.`),
        fieldGrid(fields.concat(events.map((e) => [e.col, e.text]))),
        h("div", { class: "cert-seal" }, "DESTROYED"),
        h("div", { class: "sig-line" }, "Authorized signature, destruction vendor")),
      footer(`Scanned copy filed in ${m.source}.`));
  }

  function notProvided(c, m, row) {
    return h("div", { class: "doc doc-missing" },
      h("div", { class: "app-bar" }, h("span", { class: "app-name" }, m.source), h("span", { class: "app-crumb" }, `Search: "${row.cells[0]}"`)),
      h("div", { class: "doc-body center" },
        h("div", { class: "missing-icon", "aria-hidden": "true" }, "∅"),
        h("h3", null, "No matching document"),
        h("p", null, `The client searched ${m.source} for ${row.cells[0]} and couldn't find it. Nothing was provided for this sample item.`),
        h("p", { class: "muted" }, "Missing evidence means you can't confirm the control worked for this item. Treat it as a deviation unless other evidence shows otherwise.")),
      footer("Requested by auditor. Not provided."));
  }

  function record(c, m, ev, row) {
    return h("div", { class: "doc doc-record" },
      h("div", { class: "app-bar" }, h("span", { class: "app-name" }, m.source), h("span", { class: "app-crumb" }, `Records / ${row.cells[0]}`)),
      h("div", { class: "doc-body" }, h("h3", null, row.cells[0]), fieldGrid(ev.columns.slice(1).map((col, i) => [col, row.cells[i + 1]]))),
      footer(`System-generated export from ${m.source}.`));
  }

  // A "screenshot" of system settings or test results: the whole table in one capture.
  function config(c, m, ev, highlight) {
    const owner = SOC.scenario.people.find((p) => p.id === c.owner);
    const asOf = SOC.util.fmt(SOC.isType1() ? SOC.scenario.period.type1.asOf : SOC.util.addDays(SOC.scenario.period.type2.end, -12));
    return h("div", { class: "doc doc-config" },
      h("div", { class: "app-bar" }, h("span", { class: "app-name" }, m.source), h("span", { class: "app-crumb" }, c.name)),
      h("div", { class: "doc-body" },
        h("ul", { class: "settings" }, ev.rows.map((r, i) => {
          const ok = r.cells[r.cells.length - 1] === r.cells[r.cells.length - 2] || r.cells.length < 3;
          return h("li", { class: i === highlight ? "hl" : "" },
            h("span", { class: "set-name" }, r.cells[0]),
            h("span", { class: "set-val" + (ok ? " on" : " off") }, r.cells.length >= 3 ? r.cells[r.cells.length - 1] : r.cells.slice(1).join(" · ")));
        }))),
      footer(`Screen captured during a live session with ${owner ? owner.name : "the control owner"} on ${asOf}. The auditor watched the screen directly, so this is not a screenshot sent afterward.`));
  }

  function footer(text) {
    return h("div", { class: "doc-foot" }, text);
  }

  /* ---------- Public API ---------- */

  function rowDoc(control, rowIndex) {
    const m = meta(control);
    const ev = SOC.evidenceFor(control);
    const row = ev.rows[rowIndex];
    const r = { ticket, log, report, certificate, record }[m.type];
    const body = m.type === "config" ? config(control, m, ev, rowIndex) : (r || record)(control, m, ev, row);
    return { title: `${control.id} evidence: ${row.cells[0]}`, body };
  }

  function policyDoc(key) {
    const p = SOC.current.policies && SOC.current.policies[key];
    if (!p) return null;
    return {
      title: `${p.id} ${p.title}`,
      body: h("div", { class: "doc doc-policy" },
        h("div", { class: "policy-head" },
          h("div", null, h("div", { class: "policy-org" }, SOC.scenario.serviceOrg.name), h("h3", null, p.title)),
          h("dl", { class: "policy-meta" }, [["Document", p.id], ["Version", p.version || "3.1"], ["Effective", p.effective], ["Owner", p.owner]].map(([k, v]) => [h("dt", null, k), h("dd", null, v)]))),
        h("ol", { class: "policy-sections" }, p.sections.map(([head, text]) => h("li", null, h("b", null, head), h("p", null, text))))),
    };
  }

  function policyFor(control) {
    const key = meta(control).policy;
    const p = key && SOC.current.policies && SOC.current.policies[key];
    return p ? { key, label: `${p.id} ${p.title}` } : null;
  }

  /* ---------- Modal viewer ---------- */

  let lastFocus = null;
  function open(doc) {
    if (!doc) return;
    close();
    lastFocus = document.activeElement;
    const closeBtn = h("button", { class: "btn secondary", type: "button", onclick: close }, "Close");
    const overlay = h("div", { class: "doc-overlay", id: "doc-overlay", onclick: (e) => { if (e.target.id === "doc-overlay") close(); } },
      h("div", { class: "doc-modal", role: "dialog", "aria-modal": "true", "aria-label": doc.title },
        h("div", { class: "doc-modal-head" }, h("span", { class: "doc-modal-title" }, doc.title), closeBtn),
        h("div", { class: "doc-modal-body" }, doc.body)));
    document.body.appendChild(overlay);
    document.addEventListener("keydown", onKey);
    closeBtn.focus();
  }
  function close() {
    const o = document.getElementById("doc-overlay");
    if (o) o.remove();
    document.removeEventListener("keydown", onKey);
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); lastFocus = null; }
  }
  function onKey(e) { if (e.key === "Escape") close(); }

  return { rowDoc, policyDoc, policyFor, open, close, meta };
})();
