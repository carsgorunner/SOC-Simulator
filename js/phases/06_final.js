window.SOC = window.SOC || {};
SOC.phases = SOC.phases || {};

(function () {
  const h = SOC.util.h;

  // A simplified, paraphrased report for teaching. Real reports follow the AICPA's illustrative wording.
  function reportDoc() {
    const sc = SOC.scenario, org = sc.serviceOrg;
    const soc1 = SOC.isSOC1(), t1 = SOC.isType1();
    const period = SOC.periodLabel();
    const opinion = SOC.correctOpinion();
    const failed = SOC.failedObjectives();
    const subject = soc1
      ? "controls relevant to user entities' internal control over financial reporting"
      : `controls relevant to ${SOC.state.engagement.categories.join(" and ").toLowerCase()}`;
    const what = soc1 ? "control objectives" : "applicable trust services criteria";
    const when = t1 ? `as of ${period}` : `throughout the period ${period}`;
    const included = SOC.descriptionItems.filter((d) => (soc1 ? d.soc1 : d.soc2));
    const exceptions = SOC.inScopeControls().filter((c) => SOC.exceptionCount(c) > 0);

    const sub = sc.subservice;
    const inclusive = SOC.isInclusive();
    const failedText = failed.map((id) => (soc1 ? `${id} (${SOC.objectiveById(id).name})` : id)).join(", ");

    return h("article", { class: "report-doc" },
      h("div", { class: "cover" },
        h("div", { class: "cover-kicker" }, `${SOC.reportName()} Report`),
        h("h1", null, org.name),
        h("p", null, `Report on ${org.short}'s description of its ${org.product} system and on the suitability of the design${t1 ? "" : " and operating effectiveness"} of its ${subject} ${when}`),
        h("p", { class: "muted" }, `Prepared by ${sc.auditFirm} · Training simulation, fictional entities`)),

      h("h2", null, "Section 1: Independent Service Auditor's Report"),
      h("p", null, h("b", null, "Scope. "), `We examined ${org.short}'s description of its ${org.product} system ${when} and the suitability of the design${t1 ? "" : " and operating effectiveness"} of the controls stated in the description to achieve the related ${what}.`),
      h("p", null, h("b", null, "Subservice organization. "), inclusive
        ? `${org.short} uses ${sub.name} for ${sub.usedFor}. The description includes the relevant controls of ${sub.name} (the inclusive method), and our examination covered them. ${sub.name}${sub.name.endsWith("s") ? "'" : "'s"} management has provided its own assertion, included in Section 2.`
        : `${org.short} uses ${sub.name} for ${sub.usedFor}. The description excludes the controls of ${sub.name} (the carve-out method). It does include the complementary subservice organization controls that ${org.short} assumes in its design. We did not evaluate the controls at ${sub.name}.`),
      h("p", null, h("b", null, "Complementary user entity controls. "), `Some ${what} can only be achieved if user entities perform the complementary controls described in Section 3. We did not evaluate those controls.`),
      h("p", null, h("b", null, "Responsibilities. "), `${org.short}'s management is responsible for the description, its assertion (Section 2), and for designing${t1 ? "" : ", implementing and operating"} controls. Our responsibility is to express an opinion based on our examination, which we performed under attestation standards established by the AICPA. We are required to be independent and to meet our ethical responsibilities.`),
      h("p", null, h("b", null, "Inherent limitations. "), "Controls may not prevent, or detect and correct, every error or omission. Projecting our evaluation to future periods carries the risk that controls become inadequate or fail."),
      t1 ? null : h("p", null, h("b", null, "Tests of controls. "), "The specific controls we tested, and the nature, timing and results of those tests, are listed in Section 4."),
      opinion === "qualified"
        ? h("p", null, h("b", null, "Basis for qualified opinion. "), `${SOC.text.qualifiedBasis} As a result, controls were not operating effectively to achieve ${failedText} during the period.`)
        : null,
      h("p", null, h("b", null, opinion === "qualified" ? "Qualified opinion. " : "Opinion. "),
        `In our opinion, ${opinion === "qualified" ? "except for the matter described in the preceding paragraph, " : ""}in all material respects: (a) the description fairly presents the ${org.product} system ${t1 ? "as designed and implemented" : ""} ${when}; (b) the controls were suitably designed to provide reasonable assurance that the ${what} would be achieved if the controls operated effectively and user entities${inclusive ? "" : " and the subservice organization"} applied the complementary controls${t1 ? "." : "; and (c) the controls operated effectively to provide reasonable assurance that the " + what + " were achieved " + when + "."}`),
      h("p", null, h("b", null, "Restricted use. "), soc1
        ? `This report is intended only for ${org.short}, its user entities during the period, and their auditors.`
        : `This report is intended only for ${org.short} and for user entities, prospective customers and others who understand the system and the trust services criteria.`),

      h("h2", null, "Section 2: Management's Assertion"),
      h("p", null, `We have prepared the accompanying description of ${org.short}'s ${org.product} system ${when}. We confirm, to the best of our knowledge and belief, that the description fairly presents the system; that the controls were suitably designed to achieve the ${what}, assuming user entities${inclusive ? "" : ` and ${sub.name}`} apply the complementary controls${t1 ? "" : "; and that the controls operated effectively"}${opinion === "qualified" ? `, except for the deviations affecting ${failedText} described in Section 4` : ""}. ${inclusive ? `The description includes the relevant controls of ${sub.name}.` : `The controls of ${sub.name} are excluded from the description.`}`),
      inclusive
        ? h("p", null, h("em", null, `Assertion of ${sub.name} management: `), `We confirm that the portions of the description that relate to the services we provide to ${org.short} fairly present those services, and that our controls described there were suitably designed${t1 ? "" : " and operated effectively"} ${when}.`)
        : null,

      h("h2", null, "Section 3: Description of the System"),
      h("ul", null, included.map((d) => h("li", null, d.text))),
      h("h3", null, "Complementary user entity controls"),
      h("ul", null, SOC.cuecCandidates.filter((u) => u.correct).map((u) => h("li", null, u.text))),
      SOC.csocCandidates.length ? h("h3", null, "Complementary subservice organization controls") : null,
      SOC.csocCandidates.length ? h("ul", null, SOC.csocCandidates.filter((u) => u.correct).map((u) => h("li", null, u.text))) : null,

      h("h2", null, `Section 4: ${soc1 ? "Control Objectives" : "Trust Services Criteria"}, Controls, Tests and Results`),
      SOC.section4Groups().map((g) => h("div", { class: "s4-group" },
        h("div", { class: "s4-head" }, soc1 ? `${g.key}: ${SOC.objectiveById(g.key).text}` : `${g.key}: ${SOC.criterionById(g.key).text}`),
        SOC.ui.table(["Control", "Test performed", "Result"], g.controls.map((c) =>
          h("tr", null, h("td", null, h("b", null, c.id), " ", c.desc), h("td", null, t1 ? "Inquiry and inspection of one instance (design and implementation)." : c.testText), h("td", null, SOC.resultText(c))))))),

      h("h2", null, "Section 5: Other Information Provided by Management"),
      exceptions.length
        ? h("div", null, h("p", { class: "muted" }, "Not covered by the service auditor's opinion."),
            exceptions.map((c) => h("p", null, h("b", null, `${c.id} ${c.name}: `), c.mgmtResponse)))
        : h("p", null, "None. No exceptions were noted."));
  }

  SOC.phases.final = {
    render() {
      const ui = SOC.ui;
      const score = SOC.computeScore();
      const grade = score.pct >= 90 ? "Ready to lead fieldwork" : score.pct >= 75 ? "Solid first engagement" : score.pct >= 60 ? "Getting there" : "Worth another run";
      if (!SOC.state.completed.final) { SOC.state.completed.final = true; SOC.save(); }

      return h("div", null,
        ui.header("Engagement complete", `${SOC.reportName()} issued`, "Here's how you did, followed by the issued report."),
        ui.card(
          h("div", { class: "score-top" }, h("div", { class: "score-big" }, `${score.pct}%`), h("div", null, h("div", { class: "score-grade" }, grade), h("div", { class: "muted" }, "Average across the five phases"))),
          h("div", { class: "score-bars" }, score.parts.map((p) => {
            const pct = Math.round((p.earned / p.possible) * 100);
            return h("div", { class: "score-row" },
              h("span", { class: "score-lbl" }, p.label),
              h("span", { class: "bar" }, h("span", { class: "bar-fill", style: `width:${pct}%` })),
              h("span", { class: "score-num" }, `${p.earned}/${p.possible}`));
          }))),
        ui.mentor(
          h("p", null, "Good work. A few things to take with you:"),
          h("ul", { class: "tight" },
            h("li", null, "Exceptions and a modified opinion aren't the same thing. The question is whether the objective or criterion was still achieved."),
            h("li", null, SOC.text.lesson),
            h("li", null, SOC.isType1()
              ? "Try a Type 2 next. Testing across the whole period tells a different story."
              : SOC.current.reports.length > 1
                ? `Try the ${SOC.isSOC1() ? "SOC 2" : "SOC 1"} engagement next: same company, different lens.`
                : "Try another client next. Pick one from the Briefing page."))),
        h("div", { class: "row-end no-print" },
          ui.btn("Print / save as PDF", () => window.print(), { kind: "secondary" }),
          ui.btn("Start a new engagement", () => { if (confirm("Start over? This clears all progress.")) { SOC.resetGame(); SOC.render(); } })),
        reportDoc());
    },
  };
})();
