window.SOC = window.SOC || {};
SOC.phases = SOC.phases || {};

SOC.phases.intro = {
  render() {
    const h = SOC.util.h, ui = SOC.ui, sc = SOC.scenario, fw = SOC.frameworks;
    const org = sc.serviceOrg;

    const steps = [
      ["Plan & scope", "Pick the report (SOC 1 or SOC 2), Type 1 or Type 2, the period, how to handle subservice organizations, and which criteria are in scope."],
      ["Walkthroughs", "Interview process owners to learn how the system works and find the key controls. Their time is limited, so ask good questions."],
      ["Objectives & criteria", "Map each control to a SOC 1 control objective or a SOC 2 Trust Services criterion, or mark it out of scope."],
      ["Test controls", "Choose test procedures and sample sizes, inspect evidence, flag exceptions and decide what they mean."],
      ["Build the report", "Form an opinion, review management's assertion, build the system description and list the complementary controls."],
    ];

    return h("div", null,
      ui.header("Day 1 · Engagement briefing", "Welcome to the SOC audit team",
        `You're a new ${sc.player.title} at ${sc.auditFirm}. Your first engagement is a SOC examination of ${org.name}. You'll run it from start to finish: scoping, interviews, testing and the final report.`),

      ui.mentor(
        h("p", null, "Glad to have you. A SOC report is an independent auditor's opinion about a service organization's controls. Their customers (the ", h("em", null, "user entities"), ") rely on it so they don't each have to audit the vendor themselves."),
        h("p", null, "I'll be checking your work as you go. Mistakes are fine here. That's the point of a first engagement.")),

      ui.card(
        h("h2", null, "The client"),
        h("p", null, h("b", null, org.name), ": ", org.summary),
        h("div", { class: "grid-2" },
          h("div", null, h("h3", null, "In-scope systems"),
            h("ul", { class: "tight" }, sc.systems.map((s) => h("li", null, h("b", null, s.name), ` (${s.kind}): ${s.desc}`)))),
          h("div", null, h("h3", null, "People you'll meet"),
            h("ul", { class: "people-list" }, sc.people.map((p) => h("li", null, ui.avatar(p, "sm"), h("div", null, h("b", null, p.name), h("div", { class: "muted" }, p.title)))))))),

      ui.card(
        h("h2", null, "SOC 1 vs SOC 2 at a glance"),
        h("div", { class: "table-wrap" },
          h("table", { class: "data compare" },
            h("thead", null, h("tr", null, h("th", null, ""), h("th", null, "SOC 1"), h("th", null, "SOC 2"))),
            h("tbody", null,
              h("tr", null, h("th", null, "Standard"), h("td", null, fw.soc1.standard), h("td", null, fw.soc2.standard)),
              h("tr", null, h("th", null, "Focus"), h("td", null, fw.soc1.focus), h("td", null, fw.soc2.focus)),
              h("tr", null, h("th", null, "Measured against"), h("td", null, "Control objectives written by the service organization"), h("td", null, "AICPA Trust Services Criteria")),
              h("tr", null, h("th", null, "Readers"), h("td", null, fw.soc1.readers), h("td", null, fw.soc2.readers))))),
        h("div", { class: "grid-2" },
          h("div", { class: "mini" }, h("b", null, "Type 1. "), fw.reportTypes.Type1.text),
          h("div", { class: "mini" }, h("b", null, "Type 2. "), fw.reportTypes.Type2.text))),

      ui.card(
        h("h2", null, "How the engagement works"),
        h("ol", { class: "steps" }, steps.map(([t, d]) => h("li", null, h("b", null, t), h("span", null, d))))),

      ui.nextBar("Read the client's request →", () => SOC.complete("intro")));
  },
};
