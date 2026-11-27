/* Small shared helpers: seeded random numbers, dates and DOM building. */
window.SOC = window.SOC || {};

SOC.util = (function () {
  // Mulberry32: deterministic PRNG so evidence samples are the same every time.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

  // Dates are ISO strings (YYYY-MM-DD) handled in UTC so time zones never shift them.
  function toDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }
  function toIso(dt) {
    return dt.toISOString().slice(0, 10);
  }
  function addDays(iso, n) {
    const dt = toDate(iso);
    dt.setUTCDate(dt.getUTCDate() + n);
    return toIso(dt);
  }
  function isWeekend(iso) {
    const d = toDate(iso).getUTCDay();
    return d === 0 || d === 6;
  }
  function addBizDays(iso, n) {
    // Works in both directions: negative n counts business days backward.
    const step = n < 0 ? -1 : 1;
    let cur = iso;
    let left = Math.abs(n);
    while (left > 0) {
      cur = addDays(cur, step);
      if (!isWeekend(cur)) left--;
    }
    return cur;
  }
  function bizDaysBetween(a, b) {
    let n = 0;
    let cur = a;
    while (cur < b) {
      cur = addDays(cur, 1);
      if (!isWeekend(cur)) n++;
    }
    return n;
  }
  function daysBetween(a, b) {
    return Math.round((toDate(b) - toDate(a)) / 86400000);
  }
  function nextWeekday(iso) {
    let cur = iso;
    while (isWeekend(cur)) cur = addDays(cur, 1);
    return cur;
  }
  // n weekday dates spread evenly across [start, end], with a little jitter.
  function spreadDates(r, start, end, n) {
    const span = daysBetween(start, end);
    const out = [];
    for (let i = 0; i < n; i++) {
      const base = Math.floor((span * (i + 0.5)) / n);
      const jitter = int(r, -Math.floor(span / n / 3), Math.floor(span / n / 3));
      let d = addDays(start, Math.max(0, Math.min(span, base + jitter)));
      d = nextWeekday(d);
      if (d > end) d = end;
      out.push(d);
    }
    return out.sort();
  }

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmt(iso) {
    if (!iso) return "—";
    const dt = toDate(iso);
    return `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
  }
  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // Tiny hyperscript helper: h("div", {class: "x", onclick: fn}, child, ...)
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
        else if (k === "class") el.className = v;
        else if (k === "html") el.innerHTML = v;
        else if (v === true) el.setAttribute(k, "");
        else el.setAttribute(k, v);
      }
    }
    for (const c of children.flat(Infinity)) {
      if (c === null || c === undefined || c === false) continue;
      el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    }
    return el;
  }

  return { rng, hash, pick, int, addDays, addBizDays, bizDaysBetween, daysBetween, spreadDates, nextWeekday, fmt, money, h };
})();
