window.SOC = window.SOC || {};
SOC.phases = SOC.phases || {};

(function () {
  const h = SOC.util.h;
  let selected = null;

  function rec(pid) {
    const s = SOC.state.interviews;
    if (!s[pid]) s[pid] = { asked: [], ended: false };
    return s[pid];
  }
  function minutesUsed(pid) {
    const r = rec(pid);
    return r.asked.reduce((a, qid) => a + SOC.interviews[pid].questions.find((q) => q.id === qid).cost, 0);
  }

  function ask(pid, q) {
    const r = rec(pid);
    r.asked.push(q.id);
    if (q.reveals) {
      for (const c of q.reveals.controls || []) if (!SOC.state.identified[c]) SOC.state.identified[c] = "interview";
      if (q.reveals.lead) SOC.state.leads[q.reveals.lead] = true;
    }
    SOC.save();
    SOC.render();
  }

  function endMeeting(pid) {
    rec(pid).ended = true;
    selected = SOC.scenario.people.find((p) => !rec(p.id).ended)?.id || null;
    SOC.save();
    SOC.render();
  }

  function finish() {
    for (const c of SOC.controls) if (!SOC.state.identified[c.id]) SOC.state.identified[c.id] = "manager";
    SOC.complete("interviews");
  }

  function meeting(person) {
    const ui = SOC.ui;
    const data = SOC.interviews[person.id];
    const r = rec(person.id);
    const left = SOC.interviewBudget - minutesUsed(person.id);
    const log = r.asked.map((qid) => {
      const q = data.questions.find((x) => x.id === qid);
      const tags = [];
      for (const c of (q.reveals && q.reveals.controls) || []) tags.push(ui.pill(`Control found: ${c}`, "good"));
      if (q.reveals && q.reveals.lead) tags.push(ui.pill("Lead noted", "warn"));
      return h("div", { class: "exchange" },
        h("div", { class: "bubble me" }, q.q),
        h("div", { class: "bubble them" }, ui.avatar(person, "xs"), h("div", null, q.a, tags.length ? h("div", { class: "tags" }, tags) : null)),
        q.tip ? h("div", { class: "coach" }, h("b", null, "Coaching: "), q.tip) : null);
    });

    const remaining = data.questions.filter((q) => !r.asked.includes(q.id));
    return ui.card(
      h("div", { class: "meeting-head" },
        ui.avatar(person),
        h("div", { class: "grow" }, h("h2", null, person.name), h("div", { class: "muted" }, `${person.title} · ${person.dept}`), h("div", { class: "small" }, person.bio)),
        h("div", { class: "clock" + (left <= 10 ? " low" : "") }, h("div", { class: "clock-num" }, `${Math.max(0, left)}`), h("div", { class: "clock-lbl" }, "min left"))),
      h("p", { class: "scene" }, data.intro),
      log,
      r.ended
        ? ui.feedback(null, "Meeting ended.")
        : h("div", null,
            h("div", { class: "ask-title" }, "Ask a question:"),
            h("div", { class: "options" }, remaining.map((q) =>
              h("button", { class: "option ask", type: "button", disabled: q.cost > left, onclick: () => ask(person.id, q) },
                h("span", null, q.q), h("span", { class: "cost" }, `${q.cost} min`)))),
            h("div", { class: "row-end" }, ui.btn("End meeting", () => endMeeting(person.id), { kind: "secondary" }))));
  }

  SOC.phases.interviews = {
    render() {
      const ui = SOC.ui;
      const people = SOC.scenario.people;
      if (!selected || !people.find((p) => p.id === selected)) selected = people.find((p) => !rec(p.id).ended)?.id || people[0].id;
      const allEnded = people.every((p) => rec(p.id).ended);
      const missing = SOC.controls.filter((c) => SOC.state.identified[c.id] !== "interview");

      return h("div", null,
        ui.header("Step 2 · Walkthroughs", "Meet the process owners",
          `Each meeting is capped at ${SOC.interviewBudget} minutes. Find out how each process works, what controls exist, and what has gone wrong. Leads you uncover will help during testing.`),
        ui.mentor(h("p", null, "Open-ended, \"walk me through it\" questions work best. Also ask what's ", h("em", null, "changed"), " or ", h("em", null, "broken"), " during the period. That's where exceptions hide. Inquiry alone never proves a control works, but it tells you where to look.")),
        h("div", { class: "tabs", role: "tablist" }, people.map((p) =>
          h("button", { class: "tab" + (p.id === selected ? " active" : "") + (rec(p.id).ended ? " ended" : ""), type: "button", role: "tab", onclick: () => { selected = p.id; SOC.render(); } },
            ui.avatar(p, "xs"), h("span", null, p.name.split(" ")[0]), rec(p.id).ended ? h("span", { class: "tick" }, "✓") : null))),
        meeting(people.find((p) => p.id === selected)),
        allEnded
          ? h("div", null,
              ui.mentor(
                h("p", null, `You found ${SOC.controls.length - missing.length} of ${SOC.controls.length} key controls and ${Object.keys(SOC.state.leads).length} of ${Object.keys(SOC.leads).length} leads.`),
                missing.length
                  ? h("p", null, "I've added the ones you missed from last year's workpapers: ", missing.map((c) => `${c.id} (${c.name})`).join(", "), ". Next time, ask each owner about every process they own.")
                  : h("p", null, "Excellent. A complete inventory of controls.")),
              ui.nextBar("Map controls to objectives / criteria →", finish))
          : ui.nextBar("Finish walkthroughs", finish, true, `End all ${people.length} meetings to continue.`));
    },
  };
})();
