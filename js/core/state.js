/* Game state, saved to localStorage, plus the rules that decide what's in scope and what's correct. */
window.SOC = window.SOC || {};

(function () {
  const KEY = "soc-simulator-save-v1";

  function fresh() {
    return {
      version: 1,
      scenarioId: "cobalt",
      phase: "intro",
      completed: {},
      planning: { answers: {}, firstTry: {}, attempts: {} },
      engagement: { reportType: null, type: null, period: null, subservice: null, categories: [] },
      interviews: {}, // personId -> { asked: [qid] }
      identified: {}, // controlId -> "interview" | "manager"
      leads: {},
      mapping: {}, // controlId -> objective / criterion id / "NA"
      mappingChecked: false,
      testing: {}, // controlId -> { procedures, sample, flags, conclusion, impact, done, feedback }
      report: { opinion: null, assertionFlags: {}, description: {}, cuecs: {}, csocs: {}, submitted: false },
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.version === 1) return Object.assign(fresh(), s);
      }
    } catch (e) { /* no storage (e.g. private mode). Start fresh. */ }
    return fresh();
  }

  SOC.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(SOC.state)); } catch (e) { /* ignore */ }
  };

  // Start a scenario from scratch. Packs that offer only one report type set it up front.
  SOC.startScenario = function (id) {
    SOC.state = fresh();
    SOC.state.scenarioId = SOC.packs[id] ? id : SOC.packOrder[0];
    const pack = SOC.loadScenario(SOC.state.scenarioId);
    if (pack.reports.length === 1) SOC.state.engagement.reportType = pack.reports[0];
    SOC.save();
  };
  SOC.resetGame = function () { SOC.startScenario(SOC.state.scenarioId); };
  SOC.hasProgress = () => SOC.state.phase !== "intro" || Object.keys(SOC.state.completed).length > 0;

  SOC.state = load();
  if (!SOC.packs[SOC.state.scenarioId]) SOC.state.scenarioId = SOC.packOrder[0];
  SOC.loadScenario(SOC.state.scenarioId);

  SOC.isType1 = () => SOC.state.engagement.type === "Type1";
  SOC.isSOC1 = () => SOC.state.engagement.reportType === "SOC1";
  SOC.reportName = () => `${SOC.state.engagement.reportType === "SOC1" ? "SOC 1" : "SOC 2"} ${SOC.isType1() ? "Type 1" : "Type 2"}`;
  SOC.periodLabel = () => (SOC.isType1() ? SOC.scenario.period.type1.label : SOC.scenario.period.type2.label);
  SOC.periodRange = () => {
    const p = SOC.scenario.period;
    return SOC.isType1() ? { start: SOC.util.addDays(p.type1.asOf, -30), end: p.type1.asOf } : { start: p.type2.start, end: p.type2.end };
  };

  SOC.isInclusive = () => SOC.scenario.subservice.method === "inclusive";

  SOC.criterionById = (id) => SOC.frameworks.soc2.criteria.find((c) => c.id === id);
  SOC.objectiveById = (id) => SOC.frameworks.soc1.objectives.find((o) => o.id === id);

  // Acceptable answers when mapping a control in the current engagement. "NA" = not in scope.
  SOC.correctMapping = function (control) {
    if (SOC.isSOC1()) return [control.soc1 || "NA"];
    const cats = SOC.state.engagement.categories;
    const ok = control.soc2.filter((id) => cats.includes(SOC.criterionById(id).cat));
    return ok.length ? ok : ["NA"];
  };
  SOC.inScope = (control) => SOC.correctMapping(control)[0] !== "NA";
  SOC.inScopeControls = () => SOC.controls.filter(SOC.inScope);

  // Options shown in the mapping dropdown.
  SOC.mappingOptions = function () {
    if (SOC.isSOC1()) return SOC.frameworks.soc1.objectives.map((o) => ({ id: o.id, label: `${o.id}: ${o.name}` }));
    return SOC.frameworks.soc2.criteria.map((c) => ({ id: c.id, label: `${c.id} (${c.cat})` }));
  };
  SOC.mappingLabel = function (id) {
    if (id === "NA") return "Not in scope";
    if (SOC.isSOC1()) { const o = SOC.objectiveById(id); return o ? `${o.id}: ${o.name}` : id; }
    return id;
  };

  const evCache = {};
  SOC.evidenceFor = function (control) {
    const seed = control.id + (SOC.isType1() ? "-t1" : "-t2"); // control IDs are unique across scenarios
    const key = SOC.current.id + ":" + seed;
    if (!evCache[key]) {
      const range = SOC.periodRange();
      evCache[key] = control.evidence({
        n: SOC.sampleSizeFor(control, SOC.isType1()),
        r: SOC.util.rng(SOC.util.hash(seed)),
        type1: SOC.isType1(),
        start: range.start,
        end: range.end,
        U: SOC.util,
      });
    }
    return evCache[key];
  };
  SOC.exceptionCount = (control) => SOC.evidenceFor(control).rows.filter((r) => r.exception).length;

  // Objectives / criteria that were NOT achieved, based on the true test results.
  SOC.failedObjectives = function () {
    const out = [];
    for (const c of SOC.inScopeControls()) {
      if (SOC.exceptionCount(c) > 0 && c.impact === "not_achieved") out.push(...SOC.correctMapping(c));
    }
    return [...new Set(out)];
  };
  SOC.correctOpinion = () => (SOC.failedObjectives().length ? "qualified" : "unmodified");

  /* ---------- Scoring ---------- */
  SOC.computeScore = function () {
    const s = SOC.state;
    const parts = [];

    // Planning: first-try correctness on graded questions.
    const graded = Object.keys(s.planning.firstTry);
    const pOk = graded.filter((k) => s.planning.firstTry[k]).length;
    parts.push({ id: "planning", label: "Planning & scoping", earned: pOk, possible: graded.length || 1 });

    // Interviews: controls found by you (not added by your manager), and leads uncovered.
    const total = SOC.controls.length;
    const found = Object.values(s.identified).filter((v) => v === "interview").length;
    const leadsFound = Object.keys(s.leads).length;
    parts.push({ id: "interviews", label: "Walkthroughs", earned: found + leadsFound, possible: total + Object.keys(SOC.leads).length });

    // Mapping accuracy.
    let mOk = 0;
    const firstMap = s.mappingFirst || s.mapping; // first submission counts
    for (const c of SOC.controls) if (SOC.correctMapping(c).includes(firstMap[c.id])) mOk++;
    parts.push({ id: "mapping", label: "Objectives / criteria mapping", earned: mOk, possible: SOC.controls.length });

    // Testing: per in-scope control, 4 points (procedures, sample, exception flags, conclusion).
    let tEarned = 0, tPossible = 0;
    for (const c of SOC.inScopeControls()) {
      const t = s.testing[c.id];
      tPossible += 4;
      if (t && t.done) tEarned += t.points || 0;
    }
    parts.push({ id: "testing", label: "Control testing", earned: tEarned, possible: tPossible || 1 });

    // Report.
    const r = s.report;
    let rEarned = 0, rPossible = 0;
    rPossible++; if (r.opinion === SOC.correctOpinion()) rEarned++;
    const stmts = SOC.assertionStatements(SOC.isType1(), SOC.periodLabel());
    for (const st of stmts) { rPossible++; if (!!r.assertionFlags[st.id] === st.problem) rEarned++; }
    for (const d of SOC.descriptionItems) {
      rPossible++;
      const want = SOC.isSOC1() ? d.soc1 : d.soc2;
      if (!!r.description[d.id] === want) rEarned++;
    }
    for (const u of SOC.cuecCandidates) { rPossible++; if (!!r.cuecs[u.id] === u.correct) rEarned++; }
    for (const u of SOC.csocCandidates) { rPossible++; if (!!r.csocs[u.id] === u.correct) rEarned++; }
    parts.push({ id: "report", label: "Report", earned: rEarned, possible: rPossible });

    const pct = Math.round((parts.reduce((a, p) => a + p.earned / p.possible, 0) / parts.length) * 100);
    return { parts, pct };
  };
})();
