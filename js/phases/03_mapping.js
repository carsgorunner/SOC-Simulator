window.SOC = window.SOC || {};
SOC.phases = SOC.phases || {};

(function () {
  const h = SOC.util.h;

  function check() {
    const s = SOC.state;
    if (!s.mappingFirst) s.mappingFirst = Object.assign({}, s.mapping);
    s.mappingChecked = true;
    SOC.save();
    SOC.render();
  }

  function explain(c) {
    const right = SOC.correctMapping(c);
    if (right[0] === "NA") {
      if (SOC.isSOC1()) return `Not in scope. ${c.name} isn't relevant to user entities' financial reporting, so it stays out of a SOC 1 even though it's a good control.`;
      return `Not in scope. It maps to ${c.soc2.join(" / ")}, and that category isn't part of this SOC 2.`;
    }
    if (SOC.isSOC1()) { const o = SOC.objectiveById(right[0]); return `${o.id}: ${o.text}`; }
    return right.map((id) => `${id}: ${SOC.criterionById(id).text}`).join(" Also accepted: ");
  }

  SOC.phases.mapping = {
    render() {
      const ui = SOC.ui, s = SOC.state;
      const soc1 = SOC.isSOC1();
      const opts = SOC.mappingOptions();
      const allChosen = SOC.controls.every((c) => s.mapping[c.id]);
      const allRight = SOC.controls.every((c) => SOC.correctMapping(c).includes(s.mapping[c.id]));

      const reference = soc1
        ? ui.card(h("h2", null, `${SOC.scenario.serviceOrg.short}'s control objectives`), h("p", { class: "muted" }, "Written by management. You judged them reasonable during planning."),
            h("dl", { class: "ref" }, SOC.frameworks.soc1.objectives.map((o) => [h("dt", null, `${o.id}: ${o.name}`), h("dd", null, o.text)])))
        : ui.card(h("h2", null, "Trust Services Criteria (excerpt)"), h("p", { class: "muted" }, `In scope: ${s.engagement.categories.join(", ")}. Criteria from other categories are listed too. A control that only supports an out-of-scope category is "not in scope".`),
            h("dl", { class: "ref" }, SOC.frameworks.soc2.criteria.map((c) => [h("dt", { class: s.engagement.categories.includes(c.cat) ? "" : "muted" }, `${c.id} · ${c.cat}`), h("dd", null, c.text)])));

      const rows = SOC.controls.map((c) => {
        const val = s.mapping[c.id] || "";
        const ok = SOC.correctMapping(c).includes(val);
        const sel = h("select", { "aria-label": `Mapping for ${c.id}`, onchange: (ev) => { s.mapping[c.id] = ev.target.value; SOC.save(); SOC.render(); } },
          h("option", { value: "", selected: !val }, "Choose…"),
          opts.map((o) => h("option", { value: o.id, selected: val === o.id }, o.label)),
          h("option", { value: "NA", selected: val === "NA" }, "Not in scope for this engagement"));
        return h("tr", { class: s.mappingChecked ? (ok ? "row-ok" : "row-bad") : "" },
          h("td", null, h("b", null, c.id)),
          h("td", null, h("div", { class: "cell-title" }, c.name), h("div", { class: "small" }, c.desc)),
          h("td", null, sel, s.mappingChecked ? h("div", { class: "small " + (ok ? "ok-text" : "bad-text") }, ok ? "✓ " : "✗ ", explain(c)) : null));
      });

      return h("div", null,
        ui.header("Step 3 · Objectives & criteria", soc1 ? "Map controls to control objectives" : "Map controls to Trust Services Criteria",
          soc1
            ? "In a SOC 1, each control has to support one of management's control objectives. Controls that don't affect user entities' financial reporting are left out."
            : "In a SOC 2, each control has to address a criterion in an in-scope category. Controls that only support out-of-scope categories are left out."),
        reference,
        ui.card(ui.table(["ID", "Control", soc1 ? "Control objective" : "Criterion"], rows, { cls: "mapping" }),
          h("div", { class: "row-end" }, ui.btn(s.mappingChecked ? "Re-check" : "Check my mapping", check, { disabled: !allChosen }))),
        s.mappingChecked && !allRight ? ui.feedback(false, "Some mappings are off. Read the explanations, fix them, and re-check. Only your first check counts toward your score.") : null,
        s.mappingChecked && allRight
          ? h("div", null,
              ui.mentor(h("p", null, `Nice. ${SOC.inScopeControls().length} controls are in scope for testing. In the report, each one will appear under its objective/criterion in Section 4.`)),
              ui.nextBar("Start testing →", () => SOC.complete("mapping")))
          : null);
    },
  };
})();
