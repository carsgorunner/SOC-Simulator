window.SOC = window.SOC || {};
SOC.phases = SOC.phases || {};

(function () {
  const h = SOC.util.h;

  function checklist(items, store, wantFn, submitted) {
    return h("div", { class: "checks" }, items.map((it) => {
      const on = !!store[it.id];
      const want = wantFn(it);
      const ok = on === want;
      return h("label", { class: "check" + (submitted ? (ok ? " ok" : " bad") : "") },
        h("input", { type: "checkbox", checked: on, disabled: submitted, onchange: (e) => { store[it.id] = e.target.checked; SOC.save(); } }),
        h("span", null, it.text,
          submitted ? h("div", { class: "small " + (ok ? "ok-text" : "bad-text") }, (ok ? "✓ " : "✗ ") + (want ? "Belongs. " : "Leave out. ") + it.why) : null));
    }));
  }

  // Section 4 preview, grouped by objective / criterion.
  SOC.section4Groups = function () {
    const groups = {};
    for (const c of SOC.inScopeControls()) {
      for (const m of SOC.correctMapping(c).slice(0, 1)) (groups[m] = groups[m] || []).push(c);
    }
    return Object.keys(groups).sort().map((k) => ({ key: k, controls: groups[k] }));
  };
  SOC.resultText = function (c) {
    const n = SOC.exceptionCount(c);
    if (!n) return "No exceptions noted.";
    const ev = SOC.evidenceFor(c);
    return `Exceptions noted. ${n} of ${ev.rows.length} sampled items: ${ev.rows.filter((r) => r.exception).map((r) => r.why.split(".")[0].toLowerCase()).filter((v, i, a) => a.indexOf(v) === i).join("; ")}.`;
  };

  SOC.phases.report = {
    render() {
      const ui = SOC.ui, s = SOC.state, r = s.report;
      const soc1 = SOC.isSOC1();
      const sub = r.submitted;
      const stmts = SOC.assertionStatements(SOC.isType1(), SOC.periodLabel());
      const correct = SOC.correctOpinion();

      const sec3 = ui.card(
        h("div", { class: "kicker" }, "Section 3"),
        h("h2", null, "System description: what goes in?"),
        h("p", { class: "muted" }, `Management writes the description using the ${soc1 ? "SOC 1 description requirements in AT-C 320" : "SOC 2 description criteria (DC 200)"}. Your job is to check that it's complete and fairly presented. Tick the items the description should include.`),
        checklist(SOC.descriptionItems, r.description, (d) => (soc1 ? d.soc1 : d.soc2), sub));

      const org = SOC.scenario.serviceOrg.short, subName = SOC.scenario.subservice.name;
      const comp = ui.card(
        h("div", { class: "kicker" }, "Section 3 (continued)"),
        h("h2", null, "Complementary controls"),
        h("h3", null, "Complementary user entity controls (CUECs)"),
        h("p", { class: "muted" }, `Controls ${org} assumes its clients carry out.`),
        checklist(SOC.cuecCandidates, r.cuecs, (u) => u.correct, sub),
        SOC.csocCandidates.length
          ? [h("h3", null, "Complementary subservice organization controls (CSOCs)"),
             h("p", { class: "muted" }, `Controls ${org} assumes ${subName} carries out (carve-out method).`),
             checklist(SOC.csocCandidates, r.csocs, (u) => u.correct, sub)]
          : h("p", { class: "muted" }, `No CSOCs to list: ${subName} is included with the inclusive method, so its controls are described and tested in this report instead.`));

      const sec4 = ui.card(
        h("div", { class: "kicker" }, "Section 4"),
        h("h2", null, soc1 ? "Control objectives, controls, tests and results" : "Trust Services Criteria, controls, tests and results"),
        h("p", { class: "muted" }, "Filled in automatically from your testing workpapers."),
        SOC.section4Groups().map((g) => h("div", { class: "s4-group" },
          h("div", { class: "s4-head" }, soc1 ? `${g.key}: ${SOC.objectiveById(g.key).text}` : `${g.key}: ${SOC.criterionById(g.key).text}`),
          ui.table(["Control", "Test performed", "Result"], g.controls.map((c) =>
            h("tr", { class: SOC.exceptionCount(c) ? "row-warn" : "" },
              h("td", null, h("b", null, c.id), " ", c.desc),
              h("td", null, SOC.isType1() ? "Inquired of the control owner and inspected one instance to confirm the control was designed and put in place." : c.testText),
              h("td", null, SOC.resultText(c))))))));

      const sec2 = ui.card(
        h("div", { class: "kicker" }, "Section 2"),
        h("h2", null, "Review management's assertion"),
        h("p", { class: "muted" }, "Management signs an assertion about its description and controls. Your opinion covers the same ground, so it has to be accurate. Flag every statement that's wrong."),
        h("div", { class: "checks" }, stmts.map((st) => {
          const on = !!r.assertionFlags[st.id];
          const ok = on === st.problem;
          return h("label", { class: "check" + (sub ? (ok ? " ok" : " bad") : "") },
            h("input", { type: "checkbox", checked: on, disabled: sub, onchange: (e) => { r.assertionFlags[st.id] = e.target.checked; SOC.save(); } }),
            h("span", null, `"${st.text}"`, h("span", { class: "muted" }, " (flag as wrong)"),
              sub ? h("div", { class: "small " + (ok ? "ok-text" : "bad-text") }, (ok ? "✓ " : "✗ ") + st.why) : null));
        })));

      const sec1 = ui.card(
        h("div", { class: "kicker" }, "Section 1"),
        h("h2", null, "Form your opinion"),
        h("p", { class: "muted" }, "Look back at your conclusions in testing. Was every in-scope objective / criterion achieved?"),
        h("div", { class: "options" }, SOC.frameworks.opinions.map((o) =>
          h("button", { type: "button", disabled: sub, class: "option opinion" + (r.opinion === o.id ? " picked" : "") + (sub && o.id === correct ? " right" : ""), onclick: () => { r.opinion = o.id; SOC.save(); SOC.render(); } },
            h("b", null, o.label), h("span", { class: "small" }, o.desc)))),
        sub ? ui.feedback(r.opinion === correct, opinionFeedback(r.opinion, correct)) : null);

      const allPicked = !!r.opinion;
      return h("div", null,
        ui.header("Step 5 · Reporting", `Build the ${SOC.reportName()} report`,
          "A SOC report has five sections: (1) the independent service auditor's report (your opinion), (2) management's assertion, (3) the system description, (4) the controls, tests and results, and (5) other information, such as management's responses."),
        sec3, comp, sec4, sec2, sec1,
        sub
          ? h("div", null,
              ui.mentor(h("p", null, "Review done. I've fixed anything you missed. Here's the final report, ready to issue.")),
              ui.nextBar("Issue the report →", () => SOC.complete("report")))
          : ui.nextBar("Submit for manager review", () => { r.submitted = true; SOC.save(); SOC.render(); }, !allPicked, allPicked ? "You can't edit after you submit." : "Choose an opinion to submit."));
    },
  };

  function opinionFeedback(chosen, correct) {
    const list = SOC.failedObjectives().map(SOC.mappingLabel);
    const failed = list.join(" and ");
    const was = list.length > 1 ? "were" : "was";
    if (correct === "qualified") {
      if (chosen === "qualified") return `Right. ${failed} ${was} not achieved ${SOC.text.qualifiedWhy}, but everything else holds. That's a qualified opinion: "except for" that matter.`;
      if (chosen === "unmodified") return `Not this time. ${failed} ${was} not achieved. Exceptions alone don't change the opinion, but a failed objective or criterion does. This calls for a qualified opinion.`;
      if (chosen === "adverse") return `Too severe. Only ${failed} failed. The problem is significant but not pervasive across the system, so a qualified opinion fits better than an adverse one.`;
      return "A disclaimer is for when you can't get enough evidence. You got the evidence, and it showed a deviation. That calls for a qualified opinion.";
    }
    if (chosen === "unmodified") return SOC.isType1()
      ? `Right. As of the report date, every control was suitably designed and in place. (${SOC.text.type1Note})`
      : "Right. Some exceptions were noted, but every objective / criterion was achieved, so the opinion is unmodified. The exceptions still appear in Section 4.";
    return "Every in-scope objective / criterion was achieved, so the opinion should be unmodified. Exceptions are reported in Section 4, but they don't change the opinion by themselves.";
  }
})();
