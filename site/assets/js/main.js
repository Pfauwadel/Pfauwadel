/* ==========================================================================
   PAVONOX — Interactions du site
   ========================================================================== */
(function () {
  "use strict";

  const doc = document.documentElement;
  doc.classList.remove("no-js");
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { feather, defs, halo } = window.Plumes;

  /* ---------- 1. La roue de plumes (héros) ---------- */

  const plumes = Array.from(document.querySelectorAll(".plume"));
  const apps = plumes.map((p) => ({
    id: p.id,
    titre: p.querySelector(".plume__titre").textContent.trim(),
    cat: p.querySelector(".plume__cat").textContent.trim(),
  }));

  function construireRoue(svg, prefix, liste, o) {
    svg.classList.add("roue");
    svg.appendChild(defs(prefix));
    const n = liste.length;
    liste.forEach((item, i) => {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const a = -o.ouverture + 2 * o.ouverture * t;
      const k = Math.abs(a) / o.ouverture;
      const L = o.longueur - o.retrait * Math.pow(k, 1.6) + ((i * 37) % 11) - 5;
      const opts = {
        seed: o.graine + i * 13,
        bend: Math.sign(a) * L * 0.05 * k + (i % 2 ? 6 : -6),
        width: o.largeur,
        stroke: o.trait,
        density: o.densite,
        href: item ? "#" + item.id : null,
      };
      const g = feather(prefix, L, opts);
      if (item) {
        g.setAttribute("aria-label", `${item.titre} — ${item.cat}`);
        g.dataset.titre = item.titre;
        g.dataset.cat = item.cat;
      }
      const souffle = Plumes.el("g", { class: "f-souffle" });
      souffle.style.setProperty("--i", i);
      souffle.appendChild(g);
      const pivot = Plumes.el("g", { class: "f" });
      pivot.style.setProperty("--a", a.toFixed(2) + "deg");
      pivot.style.setProperty("--i", o.decalage + Math.abs(i - (n - 1) / 2));
      pivot.appendChild(souffle);
      svg.appendChild(pivot);
    });
  }

  const roueFond = document.getElementById("roue-fond");
  const roueAvant = document.getElementById("roue-avant");

  if (roueFond && roueAvant) {
    construireRoue(roueFond, "rf", new Array(18).fill(null), {
      ouverture: 88, longueur: 520, retrait: 40, largeur: 0.17,
      trait: 0.6, densite: 0.8, graine: 301, decalage: 2,
    });
    construireRoue(roueAvant, "ra", apps, {
      ouverture: 78, longueur: 590, retrait: 50, largeur: 0.155,
      trait: 0.7, densite: 1, graine: 11, decalage: 0,
    });

    const indice = document.getElementById("heros-indice");
    if (window.matchMedia("(hover: none)").matches) {
      indice.textContent = "Chaque plume porte une application. Touchez-en une.";
    }
    const indiceDefaut = indice.innerHTML;
    const montrer = (lien) => {
      roueAvant.classList.add("a-survol");
      indice.innerHTML = `<strong>${lien.dataset.titre}</strong> · <em>${lien.dataset.cat}</em>`;
    };
    const cacher = () => {
      roueAvant.classList.remove("a-survol");
      indice.innerHTML = indiceDefaut;
    };
    roueAvant.querySelectorAll("a").forEach((lien) => {
      lien.addEventListener("pointerenter", () => montrer(lien));
      lien.addEventListener("pointerleave", cacher);
      lien.addEventListener("focus", () => montrer(lien));
      lien.addEventListener("blur", cacher);
      lien.addEventListener("click", () => cibler(lien.getAttribute("href").slice(1)));
    });

    const ouvrir = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      roueFond.classList.add("est-ouverte");
      roueAvant.classList.add("est-ouverte");
      document.body.classList.add("est-pret");
    }));
    if (document.fonts && document.fonts.ready) {
      Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(ouvrir);
    } else ouvrir();
  } else {
    document.body.classList.add("est-pret");
  }

  function cibler(id) {
    const carte = document.getElementById(id);
    if (!carte) return;
    if (carte.hidden) filtrer("tout");
    carte.classList.remove("est-ciblee");
    void carte.offsetWidth;
    carte.classList.add("est-ciblee");
    setTimeout(() => carte.classList.remove("est-ciblee"), 1700);
  }

  /* Poussière d'or */
  const poussiere = document.querySelector(".heros__poussiere");
  if (poussiere && !calme) {
    const alea = Plumes.rng(2026);
    for (let i = 0; i < 46; i++) {
      const p = document.createElement("i");
      p.style.left = (alea() * 100).toFixed(2) + "%";
      p.style.top = (alea() * 85).toFixed(2) + "%";
      p.style.animationDelay = (alea() * -6).toFixed(2) + "s";
      p.style.animationDuration = (4 + alea() * 6).toFixed(2) + "s";
      p.style.setProperty("--o", (0.2 + alea() * 0.6).toFixed(2));
      if (alea() > 0.8) { p.style.width = p.style.height = "3px"; }
      poussiere.appendChild(p);
    }
  }

  /* ---------- 2. Halos de barbes autour des ocelles ---------- */

  document.querySelectorAll(".plume__halo").forEach((h, i) => h.appendChild(halo(97 + i * 31)));

  /* Plume solitaire de la section Approche */
  const solo = document.getElementById("plume-solitaire");
  if (solo) {
    solo.appendChild(defs("ps"));
    const g = feather("ps", 740, { seed: 42, bend: 34, width: 0.15, stroke: 0.8 });
    g.setAttribute("transform", "translate(0 10)");
    solo.appendChild(g);
  }

  /* ---------- 3. En-tête ---------- */

  const entete = document.getElementById("entete");
  const majEntete = () => entete.classList.toggle("est-defile", window.scrollY > 40);
  majEntete();

  /* ---------- 4. Apparitions ---------- */

  const revelables = document.querySelectorAll(".revele");
  if ("IntersectionObserver" in window && !calme) {
    const io = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("est-visible"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revelables.forEach((el) => io.observe(el));
  } else {
    revelables.forEach((el) => el.classList.add("est-visible"));
  }

  /* ---------- 5. Filtres ---------- */

  const boutons = document.querySelectorAll(".filtre");
  function filtrer(cat) {
    boutons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtre === cat)));
    plumes.forEach((p) => {
      const ok = cat === "tout" || p.dataset.cat === cat;
      p.hidden = !ok;
      if (ok) p.classList.add("est-visible");
    });
    mesurer();
  }
  boutons.forEach((b) => b.addEventListener("click", () => filtrer(b.dataset.filtre)));

  /* ---------- 6. Parallaxe (défilement + souris) ---------- */

  let couches = [];
  let vh = window.innerHeight;
  const souris = { x: 0, y: 0, cx: 0, cy: 0 };
  const texteHeros = document.querySelector(".heros__texte");

  function colonnes() {
    const w = window.innerWidth;
    return w > 980 ? 3 : w > 620 ? 2 : 1;
  }

  function mesurer() {
    vh = window.innerHeight;
    const cols = colonnes();
    // Dans le plumage, la colonne centrale glisse à une vitesse différente.
    const vitesses = cols === 3 ? [0, 0.05, 0] : cols === 2 ? [0, 0.04] : [0];
    plumes.filter((p) => !p.hidden).forEach((p, i) => {
      p.dataset.parallaxScroll = vitesses[i % cols];
    });
    plumes.filter((p) => p.hidden).forEach((p) => delete p.dataset.parallaxScroll);

    couches = Array.from(document.querySelectorAll("[data-parallax-scroll]")).map((el) => {
      el.style.translate = "";
      const r = el.getBoundingClientRect();
      const centre = r.top + window.scrollY + r.height / 2;
      return {
        el,
        centre,
        repos0: centre < vh ? centre - vh / 2 : 0,
        vitesse: parseFloat(el.dataset.parallaxScroll) || 0,
        souris: parseFloat(el.dataset.parallaxSouris) || 0,
      };
    });
    dessiner();
  }

  function dessiner() {
    const y = window.scrollY;
    souris.cx += (souris.x - souris.cx) * 0.06;
    souris.cy += (souris.y - souris.cy) * 0.06;
    for (const c of couches) {
      const ecart = c.centre - y - vh / 2;
      if (Math.abs(ecart) > vh * 1.6) continue; // hors champ
      // Repos : en haut de page pour le héros, au centre de l'écran ailleurs.
      const ty = -(ecart - c.repos0) * c.vitesse;
      const mx = souris.cx * c.souris;
      const my = souris.cy * c.souris * 0.5;
      c.el.style.translate = `${mx.toFixed(2)}px ${(ty + my).toFixed(2)}px`;
    }
    if (texteHeros) {
      const k = Math.min(1, y / (vh * 0.75));
      texteHeros.style.opacity = String(1 - k);
    }
  }

  let enAttente = false;
  function planifier() {
    if (enAttente) return;
    enAttente = true;
    requestAnimationFrame(() => {
      enAttente = false;
      dessiner();
      if (Math.abs(souris.x - souris.cx) > 0.002 || Math.abs(souris.y - souris.cy) > 0.002) planifier();
    });
  }

  window.addEventListener("scroll", () => { majEntete(); if (!calme) planifier(); }, { passive: true });

  if (!calme) {
    const pointeurFin = window.matchMedia("(pointer: fine)").matches;
    if (pointeurFin) {
      window.addEventListener("pointermove", (e) => {
        if (window.scrollY > vh) return;
        souris.x = e.clientX / window.innerWidth - 0.5;
        souris.y = e.clientY / window.innerHeight - 0.5;
        planifier();
      }, { passive: true });
    }
    let minuterie;
    window.addEventListener("resize", () => {
      clearTimeout(minuterie);
      minuterie = setTimeout(mesurer, 150);
    });
    window.addEventListener("load", mesurer);
    mesurer();
  } else if (roueFond) {
    roueFond.classList.add("est-ouverte");
    roueAvant.classList.add("est-ouverte");
  }

  /* Arrivée directe sur une ancre d'application */
  if (location.hash.startsWith("#app-")) setTimeout(() => cibler(location.hash.slice(1)), 600);

  const annee = document.getElementById("annee");
  if (annee) annee.textContent = new Date().getFullYear();
})();
