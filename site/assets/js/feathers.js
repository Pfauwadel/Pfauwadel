/* ==========================================================================
   PAVONOX — Générateur de plumes de paon (SVG)
   Une plume = un rachis (tige), des barbes fines, une ocelle (l'« œil »).
   Les plumes sont dessinées pointe vers le haut, base en (0, 0).
   ========================================================================== */
(function (global) {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  /* Générateur pseudo-aléatoire déterministe : la même plume à chaque visite. */
  function rng(seed) {
    let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  const r1 = (n) => Math.round(n * 10) / 10;

  /**
   * Calcule la géométrie d'une plume.
   * @param {number} L      longueur totale
   * @param {object} o      { seed, bend, width, density }
   */
  function geometry(L, o = {}) {
    const rand = rng(o.seed || 7);
    const W = (o.width || 0.15) * L;         // demi-largeur de la palette
    const bend = o.bend || 0;                // courbure du rachis
    const density = o.density || 1;
    const tEye = 0.855;

    const at = (t) => ({ x: bend * t * t, y: -L * t });

    // Enveloppe : barbes éparses et souples en bas, palette dense vers l'ocelle.
    const env = (t) => {
      if (t < 0.6) return W * (0.35 + 0.45 * Math.pow(t / 0.6, 1.4));
      if (t < tEye) return W * (0.8 + 0.2 * ((t - 0.6) / (tEye - 0.6)));
      const k = (t - tEye) / (1 - tEye);
      return W * Math.sqrt(Math.max(0, 1 - k * k * 0.92));
    };

    let d = "";
    let t = 0.07;
    while (t < 0.995) {
      const p = at(t);
      for (const s of [-1, 1]) {
        const w = env(t) * (0.86 + rand() * 0.26);
        const deg = (t < 0.6 ? 52 : 40 - (t - 0.6) * 30) + (rand() - 0.5) * 8;
        const th = (deg * Math.PI) / 180;
        const len = w / Math.sin(th);
        const ex = p.x + s * Math.sin(th) * len;
        const ey = p.y - Math.cos(th) * len;
        const cx = p.x + s * Math.sin(th) * len * 0.45;
        const cy = p.y - Math.cos(th) * len * 0.62 - len * 0.1;
        d += `M${r1(p.x)} ${r1(p.y)}Q${r1(cx)} ${r1(cy)} ${r1(ex)} ${r1(ey)}`;
      }
      t += (t < 0.6 ? 0.03 : 0.0105) / density;
    }

    const e = at(tEye);
    const tip = at(1);
    const mid = at(0.5);
    return {
      barbs: d,
      rachis: `M0 0Q${r1(mid.x * 0.5)} ${r1(mid.y)} ${r1(tip.x)} ${r1(tip.y)}`,
      eye: { cx: e.x, cy: e.y + W * 0.06, rx: W * 0.5, ry: W * 0.66 },
      W,
      L,
    };
  }

  function el(name, attrs) {
    const n = document.createElementNS(SVG_NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  /* Définitions de dégradés partagées, à placer une fois par <svg>. */
  function defs(prefix) {
    const d = el("defs", {});
    d.innerHTML = `
      <linearGradient id="${prefix}-barbe" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#8A5A2F" stop-opacity=".25"/>
        <stop offset=".45" stop-color="#23A47E" stop-opacity=".55"/>
        <stop offset=".8" stop-color="#1E9BC4" stop-opacity=".75"/>
        <stop offset="1" stop-color="#C9A45C" stop-opacity=".8"/>
      </linearGradient>
      <linearGradient id="${prefix}-rachis" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#C9A45C" stop-opacity=".15"/>
        <stop offset="1" stop-color="#C9A45C" stop-opacity=".9"/>
      </linearGradient>
      <radialGradient id="${prefix}-ocelle" cx="50%" cy="56%" r="50%">
        <stop offset="0" stop-color="#070B26"/>
        <stop offset=".26" stop-color="#141D55"/>
        <stop offset=".46" stop-color="#17809F"/>
        <stop offset=".62" stop-color="#1C8C6A"/>
        <stop offset=".8" stop-color="#A8884A" stop-opacity=".9"/>
        <stop offset=".93" stop-color="#8A5A2F" stop-opacity=".55"/>
        <stop offset="1" stop-color="#8A5A2F" stop-opacity="0"/>
      </radialGradient>`;
    return d;
  }

  /**
   * Crée le <g> d'une plume complète.
   * @param {string} prefix  préfixe des dégradés (voir defs)
   */
  function feather(prefix, L, o = {}) {
    const g = geometry(L, o);
    const grp = el(o.href ? "a" : "g", o.href ? { href: o.href } : {});
    grp.appendChild(el("path", {
      d: g.barbs, fill: "none", stroke: `url(#${prefix}-barbe)`,
      "stroke-width": o.stroke || 0.7, "stroke-linecap": "round", class: "f-barbes",
    }));
    grp.appendChild(el("path", {
      d: g.rachis, fill: "none", stroke: `url(#${prefix}-rachis)`,
      "stroke-width": (o.stroke || 0.7) * 1.6, class: "f-rachis",
    }));
    const { cx, cy, rx, ry } = g.eye;
    const eye = el("g", { class: "f-ocelle" });
    eye.appendChild(el("ellipse", { cx, cy, rx: rx * 1.18, ry: ry * 1.14, fill: "none", stroke: "#C9A45C", "stroke-width": 0.6, opacity: 0.55 }));
    eye.appendChild(el("ellipse", { cx, cy, rx, ry, fill: `url(#${prefix}-ocelle)` }));
    eye.appendChild(el("ellipse", { cx, cy: cy + ry * 0.12, rx: rx * 0.3, ry: ry * 0.34, fill: "#070B26" }));
    grp.appendChild(eye);
    if (o.href) {
      // Zone de survol généreuse : les barbes seules sont trop fines pour la souris.
      grp.appendChild(el("ellipse", { cx, cy: cy + ry * 0.4, rx: g.W * 0.95, ry: g.W * 1.6, class: "f-hit" }));
    }
    grp.dataset.eyeX = cx;
    grp.dataset.eyeY = cy;
    return grp;
  }

  /**
   * Halo de barbes rayonnant autour d'une ocelle de carte.
   * Dessiné dans un viewBox 0..100 étiré : traits en non-scaling-stroke.
   */
  function halo(seed) {
    const rand = rng(seed);
    const svg = el("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false" });
    let d = "";
    const n = 120;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.03;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Départ sur l'ellipse de l'ocelle (≈ 34 % du halo), arrivée vers l'extérieur.
      const r0 = 34 + rand() * 2;
      const r1v = 40 + rand() * 9 + (sa > 0.3 ? 4 : 0);
      const sx = 50 + ca * r0, sy = 50 + sa * r0;
      const ex = 50 + ca * r1v, ey = 50 + sa * r1v;
      const curl = (rand() - 0.5) * 4;
      const mx = (sx + ex) / 2 - sa * curl, my = (sy + ey) / 2 + ca * curl;
      d += `M${r1(sx)} ${r1(sy)}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}`;
    }
    svg.appendChild(el("path", { d, fill: "none", "vector-effect": "non-scaling-stroke" }));
    return svg;
  }

  global.Plumes = { geometry, feather, defs, halo, el, rng };
})(window);
