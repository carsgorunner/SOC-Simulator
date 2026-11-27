window.SOC = window.SOC || {};
SOC.phases = SOC.phases || {};

(function () {
  const h = SOC.util.h;
  let flash = null; // { qid, ok, text } feedback for the latest wrong or practice click
  let multiDraft = null;

  function visibleQuestions() {
    const rt = SOC.state.engagement.reportType;
    return SOC.planningQuestions.filter((q) => {
      if (q.id === "reportType" && SOC.current.reports.length === 1) return false; // fixed by the scenario
      if (q.soc2Only) return rt === "SOC2";
      if (q.soc1Only) return rt === "SOC1";
      return true;
    });
  }

  function optionsFor(q) {
    if (q.id === "period") return SOC.periodOptions[SOC.state.engagement.type] || [];
    return q.options;
  }

  function apply(q, value) {
    const e = SOC.state.engagement;
    if (q.id === "reportType") e.reportType = value;
    if (q.id === "type") e.type = value;
    if (q.id === "period") e.period = value;
    if (q.id === "subservice") e.subservice = value;
    if (q.id === "categories") e.categories = value;
  }

  function choose(q, opt) {
    const p = SOC.state.planning;
    p.attempts[q.id] = (p.attempts[q.id] || 0) + 1;
    const graded = !q.free && q.id !== "type";

    if (opt.practice && !(flash && flash.qid === q.id && flash.optId === opt.id)) {
      flash = { qid: q.id, optId: opt.id, ok: null, text: opt.fb };
      SOC.render();
      return;
    }
    if (q.free || opt.correct || opt.practice) {
      if (graded && p.firstTry[q.id] === undefined) p.firstTry[q.id] = p.attempts[q.id] === 1;
      p.answers[q.id] = { value: opt.id, fb: opt.fb };
      apply(q, opt.id);
      flash = null;
    } else {
      if (graded && p.firstTry[q.id] === undefined) p.firstTry[q.id] = false;
      flash = { qid: q.id, optId: opt.id, ok: false, text: opt.fb };
    }
    SOC.save();
    SOC.render();
  }

  function confirmMulti(q) {
    const p = SOC.state.planning;
    const order = SOC.frameworks.soc2.categories.map((c) => c.id);
    const picked = order.filter((id) => multiDraft.has(id)); // keep framework order (Security first)
    const ok = JSON.stringify(picked) === JSON.stringify(order.filter((id) => q.correct.includes(id)));
    p.attempts[q.id] = (p.attempts[q.id] || 0) + 1;
    if (p.firstTry[q.id] === undefined) p.firstTry[q.id] = ok;
    if (ok) {
      p.answers[q.id] = { value: picked, fb: q.fbCorrect };
      apply(q, picked);
      flash = null;
      multiDraft = null;
    } else {
      flash = { qid: q.id, ok: false, text: q.fbWrong };
    }
    SOC.save();
    SOC.render();
  }

  function renderAnswered(q) {
    const a = SOC.state.planning.answers[q.id];
    const label = q.multi ? a.value.join(", ") : (optionsFor(q).find((o) => o.id === a.value) || {}).label;
    return h("div", { class: "q done" },
      h("div", { class: "q-prompt" }, q.prompt),
      h("div", { class: "q-answer" }, "✓ ", label),
      h("div", { class: "q-fb" }, a.fb));
  }

  function renderActive(q) {
    const body = [];
    if (q.multi) {
      if (!multiDraft) multiDraft = new Set();
      const cats = SOC.frameworks.soc2.categories;
      body.push(h("div", { class: "checks" }, cats.map((c) =>
        h("label", { class: "check" },
          h("input", { type: "checkbox", checked: multiDraft.has(c.id), onchange: (ev) => { ev.target.checked ? multiDraft.add(c.id) : multiDraft.delete(c.id); } }),
          h("span", null, h("b", null, c.id), " · ", c.desc)))));
      body.push(SOC.ui.btn("Confirm scope", () => confirmMulti(q)));
    } else {
      body.push(h("div", { class: "options" }, optionsFor(q).map((o) =>
        h("button", { class: "option" + (flash && flash.qid === q.id && flash.optId === o.id ? " picked" : ""), type: "button", onclick: () => choose(q, o) }, o.label))));
    }
    if (flash && flash.qid === q.id) body.push(SOC.ui.feedback(flash.ok, flash.text));
    return h("div", { class: "q active" }, h("div", { class: "q-prompt" }, q.prompt), ...body);
  }

  SOC.phases.planning = {
    render() {
      const ui = SOC.ui, memo = SOC.clientMemo;
      const qs = visibleQuestions();
      const answers = SOC.state.planning.answers;
      const active = qs.find((q) => !answers[q.id]);

      return h("div", null,
        ui.header("Step 1 · Planning", "Plan and scope the engagement", "Every SOC engagement starts with understanding what the client's users need. Read the request, then make the scoping decisions."),
        ui.card(
          h("div", { class: "memo" },
            h("div", { class: "memo-head" },
              h("div", null, h("b", null, "From: "), memo.from),
              h("div", null, h("b", null, "To: "), memo.to),
              h("div", null, h("b", null, "Re: "), memo.subject)),
            memo.body.map((p) => h("p", null, p)))),
        ui.card(
          h("h2", null, "Scoping decisions"),
          qs.filter((q) => answers[q.id]).map(renderAnswered),
          active ? renderActive(active) : null),
        active
          ? null
          : h("div", null,
              ui.mentor(h("p", null, `Good. We're running a ${SOC.reportName()} ${SOC.isType1() ? "as of" : "for"} ${SOC.periodLabel()}, with ${SOC.scenario.subservice.name} ${SOC.isInclusive() ? "included (inclusive method)" : "carved out"}. Next, the walkthroughs: you'll meet each process owner, learn how the system works and find the key controls.`)),
              ui.nextBar("Start walkthroughs →", () => SOC.complete("planning"))));
    },
  };
})();
