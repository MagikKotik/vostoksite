// Widget de l'arbre passif (données officielles GGG 1.0). Dépend de window.TREE (tree-data.js) et window.BUILD (build.js).
// Optionnel : window.NOMS_FR = { "English name": {fr:"...", effet_fr:"..."} } pour traduire les infobulles.
(function () {
  const BASE = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, '')) || 'arbre/';
  const IMG = {};
  ['skills', 'skills-disabled', 'frame', 'group-background'].forEach(n => {
    const i = new Image(); i.src = BASE + 'assets/' + n + '.webp'; IMG[n] = i;
  });
  // Tailles en unités de l'arbre
  const SZ = { n: [52, 74], a: [44, 66], N: [80, 112], K: [118, 160], J: [70, 104], S: [0, 0], A: [70, 110] };

  function TreeWidget(root, opts) {
    opts = opts || {};
    const T = window.TREE, B = window.BUILD, FR = window.NOMS_FR || {};
    const wrap = document.createElement('div'); wrap.className = 'tw';
    const bar = document.createElement('div'); bar.className = 'tw-bar';
    const cv = document.createElement('canvas');
    const tip = document.createElement('div'); tip.className = 'tw-tip';
    const leg = document.createElement('div'); leg.className = 'tw-leg';
    wrap.append(bar, cv, tip, leg); root.append(wrap);
    const ctx = cv.getContext('2d');

    // Ordre et phase de chaque nœud du build
    const order = {}, phaseOf = {};
    let k = 0;
    B.phases.forEach((p, pi) => p.noeuds.forEach(id => { order[id] = ++k; phaseOf[id] = pi; }));
    const ascOrder = {};
    B.ascendance.noeuds.forEach((id, i) => ascOrder[id] = i + 1);
    const ascVar = new Set(B.ascendance.variante ? B.ascendance.variante.noeuds : []);

    let upTo = opts.phase != null ? opts.phase : B.phases.length - 1; // phases visibles 0..upTo
    let showVar = false;
    const ends = []; B.phases.reduce((s, p, i) => (ends[i] = s + p.noeuds.length), 0);
    let step = ends[upTo];
    const isAlloc = id => (id === B.depart) || (order[id] != null && order[id] <= step) ||
      id === B.ascendance.depart || ascOrder[id] != null || (showVar && ascVar.has(id));
    const colorOf = id => {
      if (phaseOf[id] != null) return B.phases[phaseOf[id]].couleur;
      if (ascVar.has(id)) return '#e07a5f';
      return '#d8c48a';
    };

    // Vue
    let sc = 0.1, ox = 0, oy = 0, W = 0, H = 0, dpr = 1, hover = null;
    function fit(ids) {
      const pts = ids.map(id => T.nodes[id]).filter(Boolean);
      if (!pts.length) return;
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
      const x0 = Math.min(...xs) - 400, x1 = Math.max(...xs) + 400, y0 = Math.min(...ys) - 400, y1 = Math.max(...ys) + 400;
      sc = Math.min(W / (x1 - x0), H / (y1 - y0));
      ox = W / 2 - sc * (x0 + x1) / 2; oy = H / 2 - sc * (y0 + y1) / 2;
      draw();
    }
    const fitBuild = () => fit([B.depart].concat(...B.phases.slice(0, upTo + 1).map(p => p.noeuds)));
    const fitAsc = () => fit([B.ascendance.depart].concat(B.ascendance.noeuds, [...ascVar]));

    function resize() {
      dpr = window.devicePixelRatio || 1;
      W = wrap.clientWidth; H = opts.height || Math.round(W * 0.78);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
      draw();
    }

    function spr(img, f, x, y, s) { if (f && img.complete) ctx.drawImage(img, f[0], f[1], f[2], f[3], x - s / 2, y - s / 2, s, s); }

    function draw() {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#07080b'; ctx.fillRect(0, 0, W, H);
      ctx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
      const vx0 = -ox / sc - 300, vy0 = -oy / sc - 300, vx1 = (W - ox) / sc + 300, vy1 = (H - oy) / sc + 300;
      const vis = p => p.x > vx0 && p.x < vx1 && p.y > vy0 && p.y < vy1;
      // Liens
      ctx.lineCap = 'round';
      for (const pass of [0, 1]) {
        for (const e of T.edges) {
          const a = T.nodes[e[0]], b = T.nodes[e[1]];
          if (!vis(a) && !vis(b)) continue;
          const on = isAlloc(e[0]) && isAlloc(e[1]);
          if ((pass === 1) !== on) continue;
          ctx.strokeStyle = on ? colorOf(phaseOf[e[1]] != null || ascOrder[e[1]] || ascVar.has(e[1]) ? e[1] : e[0]) : '#2b2a2c';
          ctx.lineWidth = on ? 16 : 9;
          ctx.beginPath();
          if (e.length === 4) {
            const cx = e[2], cy = e[3], r = Math.hypot(a.x - cx, a.y - cy);
            let a1 = Math.atan2(a.y - cy, a.x - cx), a2 = Math.atan2(b.y - cy, b.x - cx);
            let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
            ctx.arc(cx, cy, r, a1, a1 + d, d < 0);
          } else { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
          ctx.stroke();
        }
      }
      // Nœuds
      const S = T.sprites;
      for (const id in T.nodes) {
        const p = T.nodes[id]; if (!vis(p)) continue;
        const on = isAlloc(id);
        if (p.t === 'S') {
          ctx.globalAlpha = 0.9;
          spr(IMG['group-background'], S.start[on ? 'startNode:MainCircleActive' : 'startNode:MainCircle'], p.x, p.y, 1000);
          ctx.globalAlpha = 1; continue;
        }
        const [is, fs] = SZ[p.t] || SZ.n;
        const pre = p.t === 'K' ? 'keystone' : (p.t === 'N' ? 'notable' : 'normal');
        if (p.t !== 'J') spr(on ? IMG.skills : IMG['skills-disabled'], (on ? S.skills : S.skillsOff)[pre + (on ? 'Active:' : 'Inactive:') + p.i], p.x, p.y, is);
        let fr;
        if (p.asc) fr = p.t === 'A' ? 'frame:AscendancyStartNode' : (p.t === 'N' ? 'frame:AscendancyFrameNotable' : 'frame:AscendancyFrameNormal') + (on ? 'Allocated' : 'Unallocated');
        else if (p.t === 'K') fr = 'frame:KeystoneFrame' + (on ? 'Allocated' : 'Unallocated');
        else if (p.t === 'N') fr = 'frame:NotableFrame' + (on ? 'Allocated' : 'Unallocated');
        else if (p.t === 'J') fr = 'frame:JewelFrame' + (on ? 'Allocated' : 'Unallocated');
        else fr = on ? 'frame:PSSkillFrameActive' : 'frame:PSSkillFrame';
        spr(IMG.frame, S.frame[fr], p.x, p.y, fs);
        if (on && (order[id] || ascOrder[id])) {
          ctx.strokeStyle = colorOf(id); ctx.lineWidth = 10;
          ctx.beginPath(); ctx.arc(p.x, p.y, fs / 2 + 6, 0, 7); ctx.stroke();
        }
        if (id === hover) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(p.x, p.y, fs / 2 + 14, 0, 7); ctx.stroke(); }
      }
      // Numéros d'ordre (en pixels écran, lisibles quand on zoome)
      if (sc > 0.075) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = '600 11px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (const id in T.nodes) {
          const n = order[id] && order[id] <= step ? order[id] : (ascOrder[id] || null);
          if (!n) continue;
          const p = T.nodes[id]; if (!vis(p)) continue;
          const x = ox + p.x * sc + 11, y = oy + p.y * sc - 11;
          ctx.fillStyle = '#000c'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
          ctx.fillStyle = colorOf(id); ctx.fillText(n, x, y + 0.5);
        }
      }
    }

    // Interaction
    let drag = null;
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ox, oy }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointerup', () => drag = null);
    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      if (drag) { ox = drag.ox + e.clientX - drag.x; oy = drag.oy + e.clientY - drag.y; tip.style.display = 'none'; draw(); return; }
      const tx = (mx - ox) / sc, ty = (my - oy) / sc;
      let best = null, bd = Infinity;
      for (const id in T.nodes) {
        const p = T.nodes[id]; if (p.t === 'S') continue;
        const d = Math.hypot(p.x - tx, p.y - ty);
        if (d < bd) { bd = d; best = id; }
      }
      const hit = best && bd < Math.max(70, 14 / sc) ? best : null;
      if (hit !== hover) { hover = hit; draw(); }
      if (!hit) { tip.style.display = 'none'; return; }
      const p = T.nodes[hit], tr = FR[p.n] || {};
      const ord = order[hit] ? `<div class="tw-ord" style="color:${colorOf(hit)}">Point n° ${order[hit]} · ${B.phases[phaseOf[hit]].nom}</div>`
        : ascOrder[hit] ? `<div class="tw-ord" style="color:${colorOf(hit)}">Ascendance · étape ${ascOrder[hit]}</div>`
        : ascVar.has(hit) ? `<div class="tw-ord" style="color:#e07a5f">${B.ascendance.variante.nom}</div>` : '';
      const stats = tr.effet_fr ? `<div class="tw-fr">${tr.effet_fr}</div>` : '';
      tip.innerHTML = `<b>${tr.fr || p.n}</b>${tr.fr ? `<i>${p.n}</i>` : ''}${ord}${stats}` +
        `<ul>${p.s.map(s => `<li>${s}</li>`).join('')}</ul><small>id ${hit}</small>`;
      tip.style.display = 'block';
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      tip.style.left = Math.min(mx + 18, W - tw - 6) + 'px';
      tip.style.top = (my + 18 + th > H ? my - th - 12 : my + 18) + 'px';
    });
    cv.addEventListener('pointerleave', () => { tip.style.display = 'none'; if (hover) { hover = null; draw(); } });
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      const f = Math.exp(-e.deltaY * 0.0015), ns = Math.min(0.6, Math.max(0.012, sc * f));
      ox = mx - (mx - ox) * ns / sc; oy = my - (my - oy) * ns / sc; sc = ns; draw();
    }, { passive: false });

    // Barre de boutons
    function btn(label, fn, cls) {
      const b = document.createElement('button'); b.textContent = label; b.onclick = fn; if (cls) b.className = cls; bar.append(b); return b;
    }
    const pbtns = B.phases.map((p, i) => btn(p.nom.split(' · ')[0], () => setPhase(i)));
    function setPhase(i) {
      upTo = i; step = ends[i]; pbtns.forEach((b, j) => b.classList.toggle('on', j === i)); fitBuild(); syncStep();
      const pts = B.phases.slice(0, i + 1).reduce((s, p) => s + p.noeuds.length, 0);
      leg.innerHTML = B.phases.slice(0, i + 1).map(p => `<span><i style="background:${p.couleur}"></i>${p.nom} : ${p.noeuds.length} points</span>`).join('') +
        `<span class="tot">Total : ${pts} points</span>`;
    }
    btn('Ascendance', fitAsc, 'sep');
    if (B.ascendance.variante) {
      const vb = btn('Variante', () => { showVar = !showVar; vb.classList.toggle('on', showVar); draw(); });
      vb.title = B.ascendance.variante.nom;
    }
    btn('Recentrer', fitBuild);
    btn('Arbre entier', () => fit(Object.keys(T.nodes).filter(id => !T.nodes[id].asc)));

    // Pas à pas (comme sur OnlyFarm) : un point à la fois, dans l'ordre où tu les prends
    const st = document.createElement('div'); st.className = 'tw-step';
    st.innerHTML = '<button data-a="0" title="Début">⏮</button><button data-a="-1" title="Point précédent">◀</button>' +
      '<button data-a="play" title="Lecture automatique">▶ Auto</button><button data-a="1" title="Point suivant">▶</button>' +
      '<button data-a="9999" title="Fin">⏭</button><input type="range" min="0"><span class="tw-sl"></span>';
    wrap.insertBefore(st, leg);
    const rng = st.querySelector('input'), lab = st.querySelector('.tw-sl'), total = ends[ends.length - 1];
    const byOrder = {}; for (const id in order) byOrder[order[id]] = id;
    rng.max = total;
    let timer = null;
    function syncStep() {
      rng.value = step;
      const id = byOrder[step], p = id && T.nodes[id], tr = p ? (FR[p.n] || {}) : {};
      lab.innerHTML = `Étape <b>${step}</b> / ${total}` + (p ? ` · <span style="color:${colorOf(id)}">${tr.fr || p.n}</span>` : '');
      draw();
    }
    function goStep(v, center) {
      step = Math.max(0, Math.min(total, v));
      if (center && byOrder[step]) { const p = T.nodes[byOrder[step]]; ox = W / 2 - p.x * sc; oy = H / 2 - p.y * sc; }
      syncStep();
    }
    st.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a; if (a == null) return;
      if (a === 'play') {
        if (timer) { clearInterval(timer); timer = null; e.target.textContent = '▶ Auto'; return; }
        if (step >= total) step = 0;
        e.target.textContent = '❚❚ Pause';
        timer = setInterval(() => { if (step >= total) { clearInterval(timer); timer = null; e.target.textContent = '▶ Auto'; return; } goStep(step + 1, true); }, 700);
        return;
      }
      const v = +a; goStep(v === 0 || v === 9999 ? v : step + v, v === 1 || v === -1);
    });
    rng.addEventListener('input', () => goStep(+rng.value, false));

    Object.values(IMG).forEach(i => i.addEventListener('load', draw));
    new ResizeObserver(() => { const keep = W; resize(); if (!keep) setPhase(upTo); }).observe(wrap);
    return { setPhase, fitAsc, redraw: draw };
  }
  window.TreeWidget = TreeWidget;
})();
