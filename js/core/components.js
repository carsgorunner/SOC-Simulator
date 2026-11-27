/* Reusable UI pieces. */
window.SOC = window.SOC || {};

SOC.ui = (function () {
  const h = SOC.util.h;

  function avatar(person, cls) {
    return h("div", { class: "avatar " + (cls || ""), "aria-hidden": "true" }, person.initials);
  }

  function header(kicker, title, lede) {
    return h("header", { class: "page-head" },
      h("div", { class: "kicker" }, kicker),
      h("h1", null, title),
      lede ? h("p", { class: "lede" }, lede) : null);
  }

  // A note from the audit manager, used for guidance and teaching.
  function mentor(...content) {
    const m = SOC.scenario.manager;
    return h("aside", { class: "mentor" },
      avatar(m, "mentor-av"),
      h("div", null, h("div", { class: "mentor-name" }, `${m.name}, your manager`), h("div", { class: "mentor-body" }, ...content)));
  }

  function feedback(ok, text) {
    return h("div", { class: "feedback " + (ok === true ? "ok" : ok === false ? "bad" : "info"), role: "status" }, text);
  }

  function btn(label, onclick, opts) {
    opts = opts || {};
    return h("button", { class: "btn " + (opts.kind || "primary"), onclick, disabled: opts.disabled, type: "button" }, label);
  }

  function card(...children) {
    return h("section", { class: "card" }, ...children);
  }

  function table(columns, rows, opts) {
    opts = opts || {};
    return h("div", { class: "table-wrap" },
      h("table", { class: "data " + (opts.cls || "") },
        h("thead", null, h("tr", null, columns.map((c) => h("th", null, c)))),
        h("tbody", null, rows)));
  }

  function pill(text, kind) {
    return h("span", { class: "pill " + (kind || "") }, text);
  }

  function nextBar(label, onclick, disabled, hint) {
    return h("div", { class: "next-bar" },
      hint ? h("span", { class: "hint" }, hint) : null,
      btn(label, onclick, { disabled }));
  }

  return { avatar, header, mentor, feedback, btn, card, table, pill, nextBar };
})();
