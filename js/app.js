/* App shell: phase navigation, sidebar workpapers and rendering. */
window.SOC = window.SOC || {};

(function () {
  const h = SOC.util.h;

  SOC.phaseList = [
    { id: "intro", label: "Briefing" },
    { id: "planning", label: "Plan & scope", step: 1 },
    { id: "interviews", label: "Walkthroughs", step: 2 },
    { id: "mapping", label: "Objectives & criteria", step: 3 },
    { id: "testing", label: "Test controls", step: 4 },
    { id: "report", label: "Build the report", step: 5 },
    { id: "final", label: "Issued report", step: 6 },
  ];

  function isUnlocked(id) {
    const idx = SOC.phaseList.findIndex((p) => p.id === id);
    if (idx <= 0) return true;
    return !!SOC.state.completed[SOC.phaseList[idx - 1].id];
  }

  SOC.go = function (id) {
    if (!isUnlocked(id)) return;
    SOC.state.phase = id;
    SOC.save();
    SOC.render();
    document.getElementById("main").scrollTo(0, 0);
    window.scrollTo(0, 0);
  };

  SOC.complete = function (id) {
    SOC.state.completed[id] = true;
    const idx = SOC.phaseList.findIndex((p) => p.id === id);
    const next = SOC.phaseList[idx + 1];
    SOC.save();
    if (next) SOC.go(next.id);
    else SOC.render();
  };

  function sidebar() {
    const s = SOC.state;
    const e = s.engagement;
    const people = Object.fromEntries(SOC.scenario.people.map((p) => [p.id, p]));

    const nav = h("nav", { class: "phases", "aria-label": "Engagement phases" },
      SOC.phaseList.map((p) => {
        const unlocked = isUnlocked(p.id);
        const cls = ["phase-link", s.phase === p.id ? "active" : "", s.completed[p.id] ? "done" : "", unlocked ? "" : "locked"].join(" ");
        return h("button", { class: cls, disabled: !unlocked, onclick: () => SOC.go(p.id), type: "button" },
          h("span", { class: "phase-num" }, s.completed[p.id] ? "✓" : p.step || "•"),
          h("span", null, p.label));
      }));

    const eng = e.reportType
      ? h("div", { class: "side-block" },
          h("div", { class: "side-title" }, "Engagement"),
          h("div", { class: "side-big" }, e.type ? SOC.reportName() : e.reportType),
          e.period ? h("div", { class: "side-small" }, SOC.periodLabel()) : null,
          e.categories.length && e.reportType === "SOC2" ? h("div", { class: "side-small" }, e.categories.join(" · ")) : null)
      : null;

    const idList = Object.keys(s.identified).sort();
    const controls = idList.length
      ? h("div", { class: "side-block" },
          h("div", { class: "side-title" }, `Controls identified (${idList.length}/${SOC.controls.length})`),
          h("ul", { class: "side-list" }, idList.map((id) => {
            const c = SOC.controlById(id);
            return h("li", { title: c.desc }, h("b", null, id), " ", c.name, s.identified[id] === "manager" ? h("span", { class: "muted" }, " (added by manager)") : null);
          })))
      : null;

    const leadIds = Object.keys(s.leads);
    const leads = leadIds.length
      ? h("div", { class: "side-block" },
          h("div", { class: "side-title" }, "Leads to follow up"),
          h("ul", { class: "side-list leads" }, leadIds.map((id) => h("li", null, SOC.leads[id].text))))
      : null;

    return [
      h("div", { class: "brand" }, h("div", { class: "brand-mark" }, "SOC"), h("div", null, h("div", { class: "brand-name" }, "Audit Simulator"), h("div", { class: "brand-sub" }, SOC.scenario.auditFirm))),
      nav, eng, controls, leads,
      h("div", { class: "side-foot" },
        h("button", { class: "link-btn", type: "button", onclick: () => {
          if (confirm("Start over? This clears all progress in this browser.")) { SOC.resetGame(); SOC.render(); }
        } }, "Restart engagement")),
    ];
  }

  SOC.render = function () {
    const side = document.getElementById("sidebar");
    const main = document.getElementById("main");
    side.replaceChildren(...sidebar().filter(Boolean));
    const phase = SOC.phases[SOC.state.phase] || SOC.phases.intro;
    main.replaceChildren(h("div", { class: "page" }, phase.render()));
  };

  SOC.render();
})();
