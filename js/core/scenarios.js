/* Scenario packs. Each pack (js/scenarios/<id>/*.js) fills in SOC.pack("<id>") with its company,
 * controls, interviews, planning questions and report content. loadScenario() makes one pack
 * the active one by pointing the shared globals (SOC.scenario, SOC.controls, ...) at it.
 */
window.SOC = window.SOC || {};

SOC.firm = "Ashgrove & Vale LLP";
// The audit team is the same in every scenario.
SOC.team = {
  player: { title: "Audit Associate" },
  manager: { id: "jordan", name: "Jordan Ellis", title: "Senior Manager, Ashgrove & Vale LLP", initials: "JE" },
};
SOC.packs = {};
SOC.packOrder = [];
SOC.pack = function (id) {
  if (!SOC.packs[id]) { SOC.packs[id] = { id }; SOC.packOrder.push(id); }
  return SOC.packs[id];
};

SOC.loadScenario = function (id) {
  const p = SOC.packs[id] || SOC.packs[SOC.packOrder[0]];
  SOC.current = p;
  SOC.scenario = Object.assign({ auditFirm: SOC.firm }, SOC.team, p.scenario);
  SOC.controls = p.controls;
  SOC.interviews = p.interviews;
  SOC.leads = p.leads;
  SOC.interviewBudget = p.interviewBudget || 30;
  SOC.clientMemo = p.memo;
  SOC.planningQuestions = p.planningQuestions;
  SOC.periodOptions = p.periodOptions;
  SOC.descriptionItems = p.descriptionItems;
  SOC.cuecCandidates = p.cuecCandidates;
  SOC.csocCandidates = p.csocCandidates || [];
  SOC.assertionStatements = p.assertionStatements;
  SOC.frameworks.soc1.objectives = p.objectives || [];
  SOC.text = p.text || {};
  return p;
};

SOC.controlById = (id) => SOC.controls.find((c) => c.id === id);

// How many items the methodology says to test.
SOC.sampleSizeFor = function (control, isType1) {
  if (isType1) return 1;
  switch (control.freq) {
    case "annual": return 1;
    case "quarterly": return 2;
    case "monthly": return 2;
    case "weekly": return 5;
    case "daily": return 25;
    case "automated": return 1;
    case "adhoc": return Math.min(25, control.population);
    default: return 25;
  }
};

/* Helpers for writing evidence generators. */
SOC.ev = (function () {
  const FIRST = ["Avery", "Blake", "Casey", "Devon", "Emery", "Finley", "Harper", "Indira", "Jules", "Kai", "Logan", "Mira", "Noor", "Owen", "Parker", "Quinn", "Rowan", "Sage", "Tariq", "Uma", "Vera", "Wes", "Yara", "Zane", "Ines", "Mateo", "Lena", "Omar", "Rhea", "Theo"];
  const LAST = ["Abara", "Brandt", "Castillo", "Dunn", "Eriksen", "Farouk", "Gallo", "Hale", "Iwata", "Jensen", "Kowal", "Lindqvist", "Moreau", "Nakamura", "Okafor", "Petrov", "Quill", "Rossi", "Sato", "Tran", "Ueda", "Varga", "Weiss", "Xu", "Young", "Zeller"];

  function person(r) { return `${SOC.util.pick(r, FIRST)} ${SOC.util.pick(r, LAST)}`; }

  // Sample dates spread across the period. For Type 1, dates cluster just before the as-of date.
  function dates(ctx, n) {
    const { U, r } = ctx;
    if (ctx.type1) return U.spreadDates(r, U.addDays(ctx.end, -25), U.addDays(ctx.end, -5), n);
    return U.spreadDates(r, ctx.start, U.addDays(ctx.end, -3), n);
  }

  // Like dates(), but swaps in fixed dates (where exceptions live) for Type 2 testing.
  function datesWith(ctx, n, fixed, avoid) {
    const { U } = ctx;
    if (ctx.type1) return dates(ctx, n);
    let ds = dates(ctx, n - fixed.length);
    if (avoid) ds = ds.filter((d) => d < avoid[0] || d > avoid[1]);
    let filler = U.addDays(ctx.end, -40);
    while (ds.length + fixed.length < n) { filler = U.nextWeekday(U.addDays(filler, 1)); if (!ds.includes(filler)) ds.push(filler); }
    return ds.concat(fixed).sort();
  }

  // Evidence that's the same list of clean rows every time (configs, test scripts).
  function fixedRows(columns, list, why) {
    return { columns, rows: list.map((cells) => ({ cells, exception: false, why: why || "Observed matches expected." })) };
  }

  return { person, dates, datesWith, fixedRows };
})();
