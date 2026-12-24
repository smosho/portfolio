// Only for iceye.html: the bar at the top and the viscosity chart.

// ---------- where am I ----------
(() => {
  const links = [...document.querySelectorAll(".where li a")];
  const chapters = links.map(a => document.querySelector(a.getAttribute("href")));
  const progress = document.querySelector(".progress");
  const main = document.querySelector("main");
  function whereAmI() {
    const line = innerHeight * 0.35;
    const m = main.getBoundingClientRect();
    const inside = m.top <= line && m.bottom > line;
    let now = -1;
    chapters.forEach((c, i) => { if (inside && c.getBoundingClientRect().top <= line) now = i; });
    links.forEach((a, i) => i === now ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, (line - m.top) / m.height))})`;
  }
  addEventListener("scroll", whereAmI, { passive: true });
  addEventListener("resize", whereAmI);
  addEventListener("load", whereAmI);
  whereAmI();
})();

// ---------- viscosity chart ----------
(() => {
  // points: [shear rate (1/s), viscosity (Pa·s)], par: eta0, eta_inf, lambda, n, a. Same data and fits as the thesis figure.
  const DATA = [
  {"name": "M1", "r2": 0.9968, "err": 1.65, "par": [6179256.614952, 0.0, 202.532446, 0.253914, 3.744189], "points": [[0.000385, 5590000.0], [0.000613, 6110000.0], [0.000981, 6390000.0], [0.00156, 6490000.0], [0.00249, 6300000.0], [0.00397, 5660000.0], [0.0063, 4740000.0], [0.01, 3620000.0], [0.0158, 2650000.0], [0.0251, 1900000.0], [0.0398, 1340000.0], [0.0631, 928000.0], [0.1, 622000.0], [0.159, 402000.0], [0.251, 257000.0], [0.398, 170000.0], [0.631, 118000.0], [1.0, 81900.0], [1.58, 58900.0], [2.51, 43400.0], [3.98, 31800.0], [6.31, 23300.0], [10.0, 17000.0], [15.8, 12400.0], [25.1, 8730.0], [39.8, 6120.0], [63.1, 4590.0], [100.0, 3590.0], [158.0, 2930.0], [251.0, 2440.0], [398.0, 1990.0], [631.0, 1430.0], [1000.0, 868.0]]},
  {"name": "M2", "r2": 0.9912, "err": 1.25, "par": [81701104.281341, 1e-06, 168.689831, 0.061664, 10.0], "points": [[7.46e-05, 72000000.0], [0.000133, 73700000.0], [0.000223, 77800000.0], [0.00037, 80700000.0], [0.000631, 81700000.0], [0.001, 85600000.0], [0.00159, 88000000.0], [0.00251, 88700000.0], [0.00398, 86700000.0], [0.00631, 75200000.0], [0.01, 48800000.0], [0.0158, 31900000.0], [0.0251, 21200000.0], [0.0398, 13900000.0], [0.0631, 9280000.0], [0.1, 6240000.0], [0.158, 4250000.0], [0.251, 2910000.0], [0.398, 2010000.0], [0.631, 1390000.0], [1.0, 974000.0], [1.58, 684000.0], [2.51, 475000.0], [3.98, 327000.0], [6.31, 220000.0], [10.0, 145000.0]]},
  {"name": "M3", "r2": 0.9959, "err": 1.58, "par": [22489130.910644, 0.0, 59.187582, 0.314602, 3.02217], "points": [[0.000607, 20600000.0], [0.000975, 21800000.0], [0.00158, 22400000.0], [0.00251, 23300000.0], [0.00398, 23600000.0], [0.00631, 23100000.0], [0.01, 21700000.0], [0.0158, 19200000.0], [0.0251, 15900000.0], [0.0398, 12500000.0], [0.0631, 9370000.0], [0.1, 6830000.0], [0.158, 4920000.0], [0.251, 3510000.0], [0.398, 2490000.0], [0.631, 1740000.0], [1.0, 1220000.0], [1.59, 829000.0], [2.51, 537000.0], [3.98, 332000.0], [6.31, 194000.0]]},
  {"name": "M4", "r2": 0.9998, "err": 2.82, "par": [4689337.400357, 0.0, 8.823326, 0.126984, 1.818973], "points": [[0.00396, 4770000.0], [0.00629, 4670000.0], [0.01, 4620000.0], [0.0158, 4590000.0], [0.0251, 4530000.0], [0.0398, 4390000.0], [0.0631, 4090000.0], [0.1, 3560000.0], [0.158, 2830000.0], [0.251, 2090000.0], [0.398, 1490000.0], [0.631, 1050000.0], [1.0, 718000.0], [1.59, 487000.0], [2.51, 312000.0], [3.98, 199000.0], [6.31, 115000.0], [10.0, 71700.0], [15.9, 38700.0], [25.1, 22400.0], [39.8, 12600.0]]}
];
  const OFF = 0.5;   // mark points where the line is more than 50% off
  const X = [-5.2, 3.3], Y = [2.5, 8.3];

  const fit = ([e0, ei, l, n, a], x) => ei + (e0 - ei) * (1 + (l * x) ** a) ** ((n - 1) / a);
  DATA.forEach(s => s.points = s.points.map(([x, y]) => ({ x, y, line: fit(s.par, x), ratio: fit(s.par, x) / y })));
  const missed = s => s.points.filter(p => Math.abs(p.ratio - 1) > OFF);

  const chart = document.querySelector("#fit-chart"), plot = chart.querySelector(".plot");
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    parent.appendChild(e);
    return e;
  };
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const power = n => "10" + (n < 0 ? "⁻" : "") + [...String(Math.abs(n))].map(d => SUP[d]).join("");
  const number = v => {
    if (v >= 0.01 && v < 10000) return String(+v.toPrecision(3));
    const e = Math.floor(Math.log10(v));
    return (v / 10 ** e).toFixed(2) + " × " + power(e);
  };

  let on = "M4", sx, sy, svg, cursor;
  const tip = document.createElement("div");
  tip.className = "tip"; tip.hidden = true;
  const current = () => DATA.find(s => s.name === on);

  function draw() {
    const w = Math.max(280, plot.clientWidth), small = w < 500;
    const h = small ? Math.round(w * 1.02) : Math.round(w * 0.64);
    const m = { l: small ? 40 : 52, r: 8, t: 26, b: 46 };
    sx = v => m.l + (Math.log10(v) - X[0]) / (X[1] - X[0]) * (w - m.l - m.r);
    sy = v => h - m.b - (Math.log10(v) - Y[0]) / (Y[1] - Y[0]) * (h - m.t - m.b);
    plot.textContent = "";
    svg = el("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": "Viscosity against shear rate for four materials, both axes logarithmic. Dots are measurements, lines are the Carreau–Yasuda fits." }, plot);
    for (let e = 3; e <= 8; e++) {
      el("line", { class: "grid", x1: m.l, x2: w - m.r, y1: sy(10 ** e), y2: sy(10 ** e) }, svg);
      el("text", { x: m.l - 7, y: sy(10 ** e) + 4, "text-anchor": "end" }, svg, power(e));
    }
    for (let e = -5; e <= 3; e += small ? 2 : 1) {
      el("line", { class: "axis", x1: sx(10 ** e), x2: sx(10 ** e), y1: h - m.b, y2: h - m.b + 5 }, svg);
      el("text", { x: sx(10 ** e), y: h - m.b + 20, "text-anchor": "middle" }, svg, power(e));
    }
    el("line", { class: "axis", x1: m.l, x2: w - m.r, y1: h - m.b, y2: h - m.b }, svg);
    el("text", { x: m.l - 7 - (small ? 26 : 32), y: 12 }, svg, "viscosity η (Pa·s)");
    el("text", { x: (m.l + w - m.r) / 2, y: h - 6, "text-anchor": "middle" }, svg, "shear rate (1/s)");

    // the picked material is drawn last, on top
    for (const s of [...DATA].sort((a, b) => (a.name === on) - (b.name === on))) {
      const g = el("g", { class: "series" + (s.name === on ? " on" : "") }, svg);
      const x0 = Math.log10(s.points[0].x), x1 = Math.log10(s.points.at(-1).x);
      let d = "";
      for (let i = 0; i <= 120; i++) { const x = 10 ** (x0 + (x1 - x0) * i / 120); d += (i ? "L" : "M") + sx(x).toFixed(1) + " " + sy(fit(s.par, x)).toFixed(1); }
      el("path", { class: "hit", d }, g);
      if (s.name === on) missed(s).forEach(p => el("line", { class: "gap", x1: sx(p.x), x2: sx(p.x), y1: sy(p.y), y2: sy(p.line) }, g));
      el("path", { class: "fit", d }, g);
      s.points.forEach(p => el("circle", { cx: sx(p.x), cy: sy(p.y), r: s.name === on ? (small ? 3.6 : 4.5) : (small ? 2 : 2.8) }, g));
      const first = s.points[0];
      if (s.name === "M4") el("text", { class: "name", x: sx(first.x), y: sy(fit(s.par, first.x)) + 24 }, g, s.name);
      else el("text", { class: "name", x: sx(first.x) - 9, y: sy(fit(s.par, first.x)) + 5, "text-anchor": "end" }, g, s.name);
      g.addEventListener("click", () => { if (s.name !== on) pick(s.name); });

      const miss = missed(s);
      if (s.name === on && miss.length) {
        miss.forEach(p => el("circle", { class: "miss", cx: sx(p.x), cy: sy(p.y), r: small ? 6.5 : 8.5, style: "fill:none;stroke:var(--miss);stroke-width:1.8" }, g));
        const p = miss.at(-1), top = sy(3e7);
        el("line", { class: "gap", style: "stroke-dasharray:none", x1: sx(p.x), x2: sx(p.x), y1: top + 24, y2: sy(p.line) - 6 }, g);
        const times = Math.max(...miss.map(p => p.ratio)).toFixed(1);
        el("text", { class: "callout", x: w - m.r, y: top, "text-anchor": "end" }, g, small ? "here the line is" : "at high shear rate the line");
        el("text", { class: "callout", x: w - m.r, y: top + 17, "text-anchor": "end" }, g, (small ? "" : "is ") + `up to ${times}× too high`);
      }
    }
    cursor = el("circle", { class: "cursor", r: 11, visibility: "hidden" }, svg);
    svg.addEventListener("pointermove", hover);
    svg.addEventListener("pointerdown", hover);
    svg.addEventListener("pointerleave", hide);
    plot.appendChild(tip);
  }

  // nearest point of the picked material
  function hover(ev) {
    const box = svg.getBoundingClientRect(), k = svg.viewBox.baseVal.width / box.width;
    const mx = (ev.clientX - box.left) * k, my = (ev.clientY - box.top) * k;
    let best, dist = 45;
    current().points.forEach(p => { const d = Math.hypot(sx(p.x) - mx, sy(p.y) - my); if (d < dist) { dist = d; best = p; } });
    if (!best) return hide();
    cursor.setAttribute("cx", sx(best.x)); cursor.setAttribute("cy", sy(best.y)); cursor.setAttribute("visibility", "visible");
    tip.textContent = "";
    [["measured", number(best.y) + " Pa·s"], ["line", number(best.line) + " Pa·s"], ["shear rate", number(best.x) + " 1/s"]].forEach(([label, value]) => {
      const row = document.createElement("div"), b = document.createElement("b");
      b.textContent = value; row.append(b, " " + label); tip.appendChild(row);
    });
    tip.hidden = false;
    const px = sx(best.x) / k, py = sy(best.y) / k;
    tip.style.left = Math.max(0, Math.min(box.width - tip.offsetWidth, px + 16)) + "px";
    tip.style.top = (py - tip.offsetHeight - 16 < 0 ? py + 18 : py - tip.offsetHeight - 16) + "px";
  }
  function hide() { tip.hidden = true; cursor.setAttribute("visibility", "hidden"); }

  function pick(name) {
    on = name;
    const s = current(), r2 = DATA.map(d => d.r2), err = DATA.map(d => d.err);
    chart.querySelector(`input[value="${name}"]`).checked = true;
    const say = (id, t) => chart.querySelector(id).textContent = t;
    say("#r2", s.r2.toFixed(4));
    say("#err", s.err.toFixed(2));
    say("#r2-note", s.r2 === Math.max(...r2) ? "best of the four" : s.r2 === Math.min(...r2) ? "lowest of the four" : "");
    say("#err-note", s.err === Math.max(...err) ? "largest of the four" : s.err === Math.min(...err) ? "smallest of the four" : "");
    tip.hidden = true;
    draw();
    // the same points as a table
    const t = chart.querySelector(".points");
    t.textContent = "";
    t.createCaption().textContent = name + ": every point in the chart (Pa·s)";
    const head = t.createTHead().insertRow();
    ["shear rate (1/s)", "measured", "line"].forEach(x => { const th = document.createElement("th"); th.scope = "col"; th.textContent = x; head.appendChild(th); });
    const body = t.createTBody();
    s.points.forEach(p => {
      const row = body.insertRow();
      if (Math.abs(p.ratio - 1) > OFF) row.className = "off";
      [p.x, p.y, p.line].forEach(v => row.insertCell().textContent = number(v));
    });
  }

  chart.querySelectorAll("input").forEach(i => i.addEventListener("change", () => pick(i.value)));
  let width = 0;
  new ResizeObserver(() => { if (plot.clientWidth !== width) { width = plot.clientWidth; draw(); } }).observe(plot);
  pick("M4");
})();

// ---------- X-ray diffraction ----------
(() => {
  // intensity at every step of 0.0334° 2θ, starting at 5.0366°
  const I = [42,49,37,35,58,53,35,38,41,53,45,52,40,27,51,35,40,48,48,48,61,47,53,38,36,45,40,53,46,49,44,47,54,45,47,55,42,47,59,51,50,49,53,61,41,49,41,60,52,33,55,46,45,53,46,41,45,56,50,55,60,36,53,49,54,54,60,51,49,51,50,51,55,66,45,46,70,46,63,47,52,43,47,53,43,42,48,51,46,42,60,56,52,57,40,53,65,53,50,53,40,59,45,49,41,54,72,52,47,53,57,56,49,41,44,53,58,43,43,52,49,56,44,54,62,46,60,43,40,58,52,40,57,42,52,58,60,47,44,53,56,55,59,53,47,53,43,51,55,70,52,47,44,58,57,58,64,71,55,50,46,49,49,65,57,54,62,65,37,61,54,66,61,48,49,58,47,46,46,48,61,58,49,40,46,61,61,74,60,57,58,65,67,50,64,58,55,58,59,62,54,56,48,72,66,59,53,47,64,57,59,71,73,51,58,55,61,49,56,56,48,50,64,53,80,51,60,57,60,59,62,52,63,66,63,71,58,46,79,67,67,85,69,76,65,64,65,67,61,62,70,56,68,71,56,58,55,59,58,62,66,67,58,65,75,56,70,66,51,60,66,60,65,80,66,68,55,59,61,44,82,75,68,62,67,66,65,66,69,63,54,69,65,72,66,74,45,73,56,58,60,62,55,67,73,63,55,66,81,73,65,60,59,76,74,73,66,81,58,86,61,71,55,58,56,63,62,70,68,72,66,72,78,57,60,52,60,72,66,66,63,68,59,68,62,55,70,61,68,55,62,75,69,61,70,84,72,86,68,70,72,57,70,78,57,80,67,77,65,64,72,68,58,71,70,81,72,68,73,74,75,67,84,61,67,76,82,84,71,82,71,76,68,71,47,78,85,71,74,76,75,66,72,72,76,84,78,73,63,89,73,83,75,69,93,69,84,83,74,79,75,75,64,79,88,77,74,78,80,82,77,70,78,73,86,68,78,80,78,91,62,80,79,92,76,79,83,94,101,95,84,82,79,103,88,85,100,74,72,80,94,84,91,61,84,70,89,76,87,88,90,106,93,94,99,75,89,103,89,95,119,91,99,83,99,106,91,100,93,99,105,101,99,98,95,94,102,90,109,106,100,79,102,108,107,76,105,95,91,92,78,96,97,91,89,103,89,104,108,98,87,87,103,83,95,98,96,116,97,104,111,87,85,91,102,100,103,108,117,101,99,110,107,108,99,101,111,101,95,100,110,108,106,104,84,109,129,110,107,112,89,92,106,104,97,99,110,99,94,125,103,100,104,98,117,122,111,112,109,111,117,102,110,134,111,145,117,117,122,119,114,109,127,136,128,148,145,138,143,137,111,156,139,142,123,125,140,106,146,126,145,130,97,106,108,109,117,117,119,125,118,127,109,128,134,111,95,116,109,108,121,115,116,121,130,126,139,120,124,112,142,127,137,126,121,132,150,137,125,125,152,150,151,114,170,158,144,152,173,163,157,193,211,166,210,198,185,168,185,164,196,147,175,181,174,156,168,125,148,151,150,134,144,147,150,163,130,161,148,168,140,148,152,137,230,202,149,140,148,186,175,168,164,148,145,171,137,134,138,140,147,144,154,145,133,153,145,147,150,146,137,155,164,152,156,148,159,163,156,179,203,233,303,421,267,197,181,176,153,175,164,162,144,150,170,174,148,157,146,159,173,168,148,162,181,155,166,141,153,171,199,193,150,189,153,175,178,172,155,158,145,158,168,162,164,156,164,134,162,155,143,145,159,161,136,151,152,156,157,163,176,180,171,171,156,189,147,146,165,179,207,203,262,230,186,149,176,147,170,148,147,151,179,170,141,149,151,164,153,186,156,188,167,183,195,163,197,181,230,187,251,207,227,220,202,237,236,237,205,205,225,201,180,173,178,151,172,161,163,166,158,149,168,178,193,153,141,118,157,145,172,148,156,145,151,163,163,147,150,164,155,165,153,140,146,173,149,141,138,141,158,150,147,147,143,138,151,165,147,169,158,143,170,159,140,167,148,145,132,156,143,153,158,187,162,148,142,157,177,169,161,119,142,140,141,132,128,123,127,154,134,154,139,181,149,136,143,140,151,157,168,167,168,154,147,144,151,122,136,152,145,147,134,134,138,153,140,159,107,148,148,145,151,134,148,132,152,134,123,146,153,118,137,138,151,129,120,148,146,143,145,145,140,140,143,150,139,147,132,121,147,141,144,143,143,146,146,140,136,140,133,159,149,142,146,139,147,132,154,167,165,126,144,155,146,163,137,144,155,155,125,139,125,145,145,146,130,158,147,167,137,139,164,127,161,172,158,141,150,172,161,170,168,183,136,150,143,153,132,156,123,149,146,137,157,131,142,157,137,140,145,164,133,148,140,163,142,136,124,149,159,122,149,158,130,172,127,144,130,147,162,128,128,169,142,136,140,157,134,153,137,167,162,150,113,149,143,172,137,140,158,153,126,134,157,155,151,145,128,148,149,132,140,129,156,140,110,134,129,135,115,148,125,128,151,149,144,123,127,136,141,152,151,143,131,153,135,119,153,141,133,133,145,148,159,121,150,148,159,130,141,123,154,153,151,174,141,170,138,140,132,156,142,147,157,165,137,159,146,159,149,164,134,147,180,174,154,135,145,167,165,182,150,141,151,121,143,135,131,146,130,123,130,124,91,135,138,126,128,128,117,108,121,145,119,106,108,128,110,114,125,117,121,104,100,131,110,95,105,108,124,138,148,167,151,143,128,112,107,97,99,114,113,107,105,109,114,122,91,107,89,101,101,107,92,115,108,102,92,98,85,103,110,82,99,111,89,104,102,103,107,99,104,110,98,73,90,98,103,97,90,98,103,120,119,109,82,102,97,102,106,111,139,120,112,103,87,103,99,88,101,85,99,93,83,87,91,85,84,87,90,97,98,91,77,103,78,100,105,98,106,92,121,120,116,126,123,102,85,84,101,91,106,96,90,115,109,87,97,84,116,94,97,100,99,110,106,95,104,99,99,109,116,111,90,94,89,109,100,97,90,110,106,112,128,110,111,114,124,115,137,113,129,110,120,87,91,102,116,101,92,97,86,70,86,90,104,77,93,94,89,75,81,82,80,80,74,83,64,75,91,84,91,71,101,77,76,81,70,64,65,76,64,96,61,74,77,62,69,81,76,76,75,70,82,73,89,75,86,72,66,67,73,74,65,88,62,74,79,86,77,75,79,78,76,56,68,57,68,91,74,72,80,71,80,80,70,67,61,74,71,74,53,68,59,66,70,81,67,81,71,75,66,63,66,61,73,82,80,71,74,86,66,72,66,82,81,63,80,67,61,61,74,78,58,65,83,84,68,63,66,64,58,76,67,66,68,62,70,54,82,77,70,59,69,63,55,67,69,73,80,81,70,55,78,74,75,76,74,56,79,73,81,80,85,74,75,69,75,76,87,73,71,74,87,71,79,83,85,86,82,80,77,91,83,70,63,74,65,60,89,76,89,79,95,73,76,81,71,80,88,75,70,67,61,84,77,65,63,69,70,73,80,77,62,68,85,68,63,67,81,76,94,73,76,66,81,72,65,73,64,58,50,76,57,74,69,65,64,60,70,59,63,84,83,73,60,67,66,75,64,65,51,63,77,59,57,59,63,55,83,76,69,75,61,52,57,65,59,61,53,69,67,68,82,69,65,81,54,63,55,61,54,78,75,75,57,57,67,80,68,74,61,61,95];
  const START = 5.0366, STEP = 0.0334;
  // peaks marked in the thesis: [2θ, name, height of the label]
  const PEAKS = [[27.2142, "vaterite", 300], [29.5188, "calcite", 455], [31.8234, "halite", 385], [32.7586, "vaterite", 325], [45.5508, "halite", 255], [50.1266, "vaterite", 215]];
  const plot = document.querySelector("#xrd .plot"), NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    parent.appendChild(e);
  };
  function draw() {
    const w = Math.max(280, plot.clientWidth), h = Math.round(w * (w < 500 ? 0.85 : 0.52));
    const m = { l: 36, r: 8, t: 26, b: 46 };
    const sx = t => m.l + (t - 5) / 55 * (w - m.l - m.r), sy = i => h - m.b - i / 480 * (h - m.t - m.b);
    plot.textContent = "";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "X-ray diffraction pattern: a noisy, humped background with marked peaks of calcite at 29.5 degrees, vaterite at 27.2, 32.8 and 50.1 degrees, and halite at 31.8 and 45.6 degrees");
    plot.appendChild(svg);
    for (let i = 0; i <= 400; i += 100) {
      el("line", { class: i ? "grid" : "axis", x1: m.l, x2: w - m.r, y1: sy(i), y2: sy(i) }, svg);
      el("text", { x: m.l - 7, y: sy(i) + 4, "text-anchor": "end" }, svg, i);
    }
    for (let t = 10; t <= 60; t += 10) {
      el("line", { class: "axis", x1: sx(t), x2: sx(t), y1: sy(0), y2: sy(0) + 5 }, svg);
      el("text", { x: sx(t), y: sy(0) + 20, "text-anchor": "middle" }, svg, t);
    }
    el("text", { x: 4, y: 12 }, svg, "intensity");
    el("text", { x: (m.l + w - m.r) / 2, y: h - 6, "text-anchor": "middle" }, svg, "diffraction angle 2θ (°)");
    el("path", { class: "trace", d: I.map((v, i) => (i ? "L" : "M") + sx(START + i * STEP).toFixed(1) + " " + sy(v).toFixed(1)).join("") }, svg);
    PEAKS.forEach(([t, name, top]) => {
      const left = t < 29;   // the first label sits to the left of its line, the others to the right
      const value = I[Math.round((t - START) / STEP)];
      el("line", { class: "peak", x1: sx(t), x2: sx(t), y1: sy(top), y2: sy(value) - 4 }, svg);
      el("text", { class: "peak-name", x: sx(t) + (left ? -5 : 5), y: sy(top) + 10, "text-anchor": left ? "end" : "start" }, svg, name);
    });
  }
  let width = 0;
  new ResizeObserver(() => { if (plot.clientWidth !== width) { width = plot.clientWidth; draw(); } }).observe(plot);
  draw();
})();
