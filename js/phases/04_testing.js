window.SOC = window.SOC || {};
SOC.phases = SOC.phases || {};

(function () {
  const h = SOC.util.h;
  let selected = null;

  function rec(id) {
    const t = SOC.state.testing;
    if (!t[id]) t[id] = { step: "plan", procedures: [], sample: null, flags: {}, points: 0 };
    return t[id];
  }

  function sampleOptions(c) {
    const opts = [1, 2, 5, 10, 25, 40];
    if (!opts.includes(c.population) && c.population < 40) opts.push(c.population);
    return [...new Set(opts)].sort((a, b) => a - b).filter((n) => n <= c.population);
  }

  function submitPlan(c) {
    const t = rec(c.id);
    const p = t.procedures;
    const strong = p.includes("inspection") || p.includes("reperformance");
    const procOk = strong;
    const right = SOC.sampleSizeFor(c, SOC.isType1());
    const sampleOk = Number(t.sample) === right;
    t.points = (procOk ? 1 : 0) + (sampleOk ? 1 : 0);
    const freq = SOC.frameworks.sampling.find((f) => f.freq === c.freq);
    t.planFb = {
      procOk, sampleOk,
      proc: procOk
        ? `Good. ${p.includes("inquiry") ? "Inquiry plus " : ""}${p.filter((x) => x !== "inquiry").join(" and ")} gives you real evidence.`
        : "Inquiry alone (or no procedure) isn't enough evidence. Add inspection or reperformance. You need to see proof.",
      sample: SOC.isType1()
        ? (sampleOk ? "Right. A Type 1 only looks at design and implementation, so one walkthrough (a test of one) is enough." : `In a Type 1 we test one instance to confirm the control is designed and in place. I've set the sample to 1.`)
        : (sampleOk
            ? `Right. ${freq.label} control, population ${c.population}: test ${right}.`
            : `For a ${freq.label.toLowerCase()} control (population ${c.population}), our methodology says ${freq.sample}. I've set the sample to ${right}.`),
    };
    t.sample = right;
    t.step = "review";
    SOC.save();
    SOC.render();
  }

  function submitReview(c) {
    const t = rec(c.id);
    const ev = SOC.evidenceFor(c);
    const wrong = ev.rows.filter((r, i) => !!t.flags[i] !== r.exception).length;
    t.reviewOk = wrong === 0;
    if (t.reviewOk) t.points += 1;
    t.step = "conclude";
    if (SOC.exceptionCount(c) === 0) { t.points += 1; t.step = "done"; t.done = true; }
    SOC.save();
    SOC.render();
  }

  function conclude(c, impact) {
    const t = rec(c.id);
    t.impact = impact;
    t.impactOk = impact === c.impact;
    if (t.impactOk) t.points += 1;
    t.step = "done";
    t.done = true;
    SOC.save();
    SOC.render();
  }

  function planStep(c, t) {
    const ui = SOC.ui;
    if (t.step !== "plan") {
      const f = t.planFb;
      return h("div", { class: "step done" },
        h("h3", null, "A. Test plan"),
        h("p", null, h("b", null, "Procedures: "), t.procedures.map((p) => SOC.frameworks.procedures.find((x) => x.id === p).label).join(", ") || "none", " · ", h("b", null, "Sample: "), String(t.sample)),
        ui.feedback(f.procOk, f.proc), ui.feedback(f.sampleOk, f.sample));
    }
    return h("div", { class: "step" },
      h("h3", null, "A. Plan the test"),
      h("div", { class: "grid-2" },
        h("div", null,
          h("div", { class: "label" }, "Test procedures"),
          SOC.frameworks.procedures.map((p) => h("label", { class: "check" },
            h("input", { type: "checkbox", checked: t.procedures.includes(p.id), onchange: (ev) => {
              if (ev.target.checked) t.procedures.push(p.id); else t.procedures = t.procedures.filter((x) => x !== p.id);
              SOC.save();
            } }),
            h("span", null, h("b", null, p.label), " · ", p.desc)))),
        h("div", null,
          h("div", { class: "label" }, "Sample size"),
          h("p", { class: "small" }, `Frequency: ${SOC.frameworks.sampling.find((f) => f.freq === c.freq).label} · Nature: ${c.nature} · Population in period: ${SOC.isType1() ? "n/a (Type 1)" : c.population}`),
          h("select", { "aria-label": "Sample size", onchange: (ev) => { t.sample = ev.target.value ? Number(ev.target.value) : null; SOC.save(); SOC.render(); } },
            h("option", { value: "" }, "Choose…"),
            sampleOptions(c).map((n) => h("option", { value: n, selected: t.sample === n }, n === c.population && c.population > 1 ? `${n} (entire population)` : String(n)))),
          h("details", { class: "small guide" }, h("summary", null, "Sampling guide"),
            ui.table(["Frequency", "Typical minimum sample"], SOC.frameworks.sampling.map((f) => h("tr", null, h("td", null, f.label), h("td", null, f.sample))))))),
      h("div", { class: "row-end" }, ui.btn("Submit test plan", () => submitPlan(c), { disabled: !t.sample })));
  }

  function reviewStep(c, t) {
    const ui = SOC.ui;
    if (t.step === "plan") return null;
    const ev = SOC.evidenceFor(c);
    const reviewing = t.step === "review";
    const lead = c.lead && SOC.state.leads[c.lead] ? SOC.leads[c.lead] : null;
    const leadEmerg = c.id === "C-05" && SOC.state.leads["L-EMERG"] ? SOC.leads["L-EMERG"] : null;

    const rows = ev.rows.map((r, i) => {
      const flagged = !!t.flags[i];
      const cls = reviewing ? (flagged ? "row-flag" : "") : (r.exception ? "row-bad" : flagged ? "row-warn" : "");
      return h("tr", { class: cls },
        h("td", { class: "flag-cell" },
          h("input", { type: "checkbox", "aria-label": `Flag row ${i + 1} as an exception`, checked: flagged, disabled: !reviewing, onchange: (e) => { t.flags[i] = e.target.checked; SOC.save(); SOC.render(); } })),
        r.cells.map((cell) => h("td", null, cell)),
        reviewing ? null : h("td", { class: "small" }, (r.exception ? "✗ " : flagged ? "○ " : "") + (r.exception || flagged ? r.why : "")));
    });

    return h("div", { class: "step" + (reviewing ? "" : " done") },
      h("h3", null, reviewing ? "B. Inspect the evidence and flag exceptions" : "B. Evidence review"),
      h("p", { class: "small" }, h("b", null, "Control: "), c.desc),
      lead && reviewing ? h("div", { class: "lead-hint" }, h("b", null, "From your walkthrough: "), lead.text) : null,
      leadEmerg && reviewing ? h("div", { class: "lead-hint" }, h("b", null, "From your walkthrough: "), leadEmerg.text) : null,
      ui.table(["Exception?", ...ev.columns, ...(reviewing ? [] : ["Result"])], rows, { cls: "evidence" }),
      reviewing
        ? h("div", { class: "row-end" }, h("span", { class: "hint" }, `${Object.values(t.flags).filter(Boolean).length} flagged`), ui.btn("Submit review", () => submitReview(c)))
        : ui.feedback(t.reviewOk, t.reviewOk
            ? `You flagged correctly. ${SOC.exceptionCount(c)} exception(s) out of ${ev.rows.length}.`
            : `Not quite. There ${SOC.exceptionCount(c) === 1 ? "is" : "are"} ${SOC.exceptionCount(c)} real exception(s) out of ${ev.rows.length} (in red). Rows marked ○ were flagged but aren't exceptions. Read the Result column to see why.`));
  }

  function concludeStep(c, t) {
    const ui = SOC.ui;
    if (t.step === "plan" || t.step === "review") return null;
    const n = SOC.exceptionCount(c);
    const ev = SOC.evidenceFor(c);
    if (n === 0) {
      return h("div", { class: "step done" }, h("h3", null, "C. Conclusion"), ui.feedback(true, "No exceptions noted. This is what Section 4 of the report will say for this control."));
    }
    const target = SOC.correctMapping(c).map(SOC.mappingLabel).join(" / ");
    if (t.step === "conclude") {
      return h("div", { class: "step" },
        h("h3", null, "C. Evaluate the exceptions"),
        h("p", null, `Deviation rate: ${n} of ${ev.rows.length} (${Math.round((n / ev.rows.length) * 100)}%). Think about the cause, whether anything made up for it (compensating evidence or other controls), and whether ${target} was still achieved.`),
        h("div", { class: "options" },
          h("button", { class: "option", type: "button", onclick: () => conclude(c, "achieved") }, "Exceptions noted, but the objective / criterion was still achieved"),
          h("button", { class: "option", type: "button", onclick: () => conclude(c, "not_achieved") }, "Exceptions noted, and the objective / criterion was NOT achieved")));
    }
    return h("div", { class: "step done" },
      h("h3", null, "C. Conclusion"),
      ui.feedback(t.impactOk, (t.impactOk ? "Agreed. " : "I see it differently. ") + c.impactWhy),
      h("div", { class: "mgmt" }, h("b", null, "Management's response (goes in Section 5): "), c.mgmtResponse));
  }

  SOC.phases.testing = {
    render() {
      const ui = SOC.ui;
      const list = SOC.inScopeControls();
      if (!selected || !list.find((c) => c.id === selected)) selected = (list.find((c) => !rec(c.id).done) || list[0]).id;
      const c = SOC.controlById(selected);
      const t = rec(c.id);
      const doneCount = list.filter((x) => rec(x.id).done).length;
      const owner = SOC.scenario.people.find((p) => p.id === c.owner);
      const idx = list.findIndex((x) => x.id === c.id);
      const nextUndone = list.find((x) => !rec(x.id).done && x.id !== c.id);

      return h("div", null,
        ui.header("Step 4 · Testing", "Test the controls",
          SOC.isType1()
            ? "Type 1: confirm each control is suitably designed and has been put in place as of the report date. One instance per control."
            : "Type 2: test whether each control operated effectively across the whole period. Plan the test, inspect the sample, flag exceptions, then judge their impact."),
        doneCount === 0 ? ui.mentor(h("p", null, "Read every row carefully. Compare dates against the control's own rules. Not every odd-looking row is an exception: if the control did its job, it's not a deviation.")) : null,
        h("div", { class: "test-layout" },
          h("nav", { class: "control-list", "aria-label": "Controls to test" }, list.map((x) =>
            h("button", { type: "button", class: "ctl" + (x.id === c.id ? " active" : "") + (rec(x.id).done ? " done" : ""), onclick: () => { selected = x.id; SOC.render(); } },
              h("span", { class: "ctl-id" }, rec(x.id).done ? "✓ " + x.id : x.id), h("span", { class: "ctl-name" }, x.name)))),
          h("div", { class: "workspace" },
            ui.card(
              h("div", { class: "ws-head" },
                h("div", null, h("div", { class: "kicker" }, `${c.id} · ${idx + 1} of ${list.length} · mapped to ${SOC.correctMapping(c).map(SOC.mappingLabel).join(" / ")}`), h("h2", null, c.name)),
                h("div", { class: "owner" }, ui.avatar(owner, "xs"), h("span", { class: "small" }, owner.name))),
              planStep(c, t), reviewStep(c, t), concludeStep(c, t),
              t.done && nextUndone ? h("div", { class: "row-end" }, ui.btn(`Next: ${nextUndone.id} →`, () => { selected = nextUndone.id; SOC.render(); })) : null))),
        doneCount === list.length
          ? h("div", null,
              ui.mentor(h("p", null, "Testing complete. Time to put the report together. Remember, the opinion follows from whether each objective or criterion was achieved, not just from whether there were exceptions.")),
              ui.nextBar("Build the report →", () => SOC.complete("testing")))
          : ui.nextBar("Build the report", () => {}, true, `${doneCount} of ${list.length} controls tested.`));
    },
  };
})();
