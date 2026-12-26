// Telas da campanha: início, mapa da serra, Santuário, chocar ovos, história e resultado da fase.
if (store.camp) Object.assign(Camp.data, store.camp); store.camp = Camp.data;
const LAST = PHASES.length - 1, reopen = () => { if (Camp.data.seen.end && !Camp.won(LAST)) delete Camp.data.seen.end; }; reopen(); // quem terminou a campanha antiga, de 13 fases, continua dela
const saveCamp = () => { store.camp = Camp.data; persist(); };
const SCALE = '<svg class="ic sc" viewBox="0 0 24 24" role="img" aria-label="escamas"><path d="M12 2c5 3 8 7 8 11a8 8 0 0 1-16 0c0-4 3-8 8-11z" fill="#4ff0d4"/><path d="M12 6c3 2.200 4.600 4.700 4.600 7.300A4.600 4.600 0 0 1 12 18z" fill="#0f7d6c"/></svg>'.replace(/(\.\d)00/g, '$1');
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z" fill="currentColor"/></svg>';
const TICK = ok => `<svg class="tick ${ok ? 'on' : ''}" viewBox="0 0 24 24" role="img" aria-label="${ok ? 'cumprida' : 'a cumprir'}"><circle cx="12" cy="12" r="10"/>${ok ? '<path d="M7 12.5l3.500 3.500L17 8.500"/>' : ''}</svg>`.replace(/(\.\d)00/g, '$1');

function go(view) { // home, camp, sanct, free
  clearTale();
  S.view = view; S.show = null; S.kidsOn = view === 'sanct'; const cur = PHASES[Camp.next()];
  if (view === 'home') { if (Camp.data.seen.end) S.show = { t: 'queen', s: 4 }; UI.menuMap = mapById(REGIONS[cur.r].map); } else if (view === 'sanct') UI.menuMap = MAPS[0]; else if (view === 'free' && !MAPS.includes(UI.menuMap)) UI.menuMap = MAPS[0];
  if (view !== 'camp') UI.menu(); else { S.screen = 'menu'; document.body.className = 'menu'; }
  document.body.dataset.v = view; ({ home, camp: () => campaign(S.pick ?? Camp.next()), sanct, free: () => {} })[view](); resize();
}
function home() {
  const n = Camp.next(), f = PHASES[n], any = Camp.won(0), r = store.run, rn = r && (r.f != null ? PHASES[r.f].name : (MAPS.find(m => m.id === r.map) || {}).name);
  const card = (h, ic, t, s, dot) => `<button data-h="${h}">${IC[ic]}<span><b>${t}</b><small>${s}</small></span>${dot ? '<i class="dot" title="Há um ovo para chocar"></i>' : ''}</button>`;
  $('homebar').innerHTML = `<div class="hl"><button class="main big" data-h="camp">${IC.play}<span><b>${any ? 'Continuar campanha' : 'Começar campanha'}</b><small>${Camp.data.seen.end ? 'Concluída. Faltam estrelas?' : `Fase ${n + 1}: ${f.name}`}</small></span></button>${rn ? card('resume', 'restart', 'Voltar à partida', `${rn}, onda ${r.wave + 1}`) : ''}</div><div class="hr">${card('sanct', 'nest', 'Santuário', `${Camp.saved()} ovos salvos`, Camp.data.eggs.length)}${card('gal', 'dragon', 'Dragões', `${TYPES.filter(Camp.has).length} de ${TYPES.length} espécies`)}${card('free', 'free', 'Modo livre', '4 mapas, 12 ondas')}${card('opt', 'menu', 'Opções', 'Som, guia e mais')}</div>`;
}
$('homebar').onclick = e => {
  const h = e.target.closest('[data-h]')?.dataset.h; if (!h) return;
  if (h === 'camp') { if (!Camp.data.seen.intro) return story('intro', () => go('camp')); S.pick = null; go('camp'); }
  else if (h === 'resume') resumeRun(); else if (h === 'gal') { document.body.dataset.v = 'gal'; gallery('fire', 0); } else if (h === 'opt') openOptions(); else go(h);
};
function resumeRun() { const r = store.run; if (!r) return; const f = r.f != null ? PHASES[r.f] : null, m = f ? phaseMap(f) : MAPS.find(x => x.id === r.map); if (m) UI.play(m, r, f); }

// ---------- mapa ilustrado ----------
const MAPW = 2500, NODE = PHASES.map((f, i) => { const k = i - PHASES.findIndex(q => q.r === f.r); if (f.r > 5) return f.r === 6 ? [1862 + k * 92, [352, 396, 330][k]] : [2160 + k * 92, [384, 318, 380, 300][k]]; return [f.r * 300 + [62, 156, 248][k], f.r === 4 ? [318, 300, 330][k] : f.r === 5 ? [300, 226, 152][k] : [330, 268, 318][k] - f.r * 12 + (f.r % 2 ? 22 * (k - 1) : 0)]; });
const MAPART = (() => {
  const R = rng(42), P2 = pts => 'M' + pts.map(p => p.map(v => v.toFixed(0)).join()).join('L'), ridge = (y, h, st, sd) => { const q = rng(sd), a = [[0, 460]]; for (let x = 0; x <= MAPW + st; x += st) a.push([x, y - q() * h - (x / st % 2) * h * .5]); a.push([MAPW + st, 460]); return P2(a) + 'Z'; };
  const stops = c => c.map((k, i) => `<stop offset="${(i * 300 + 90) / MAPW * 100}%" stop-color="${k}"/><stop offset="${(i * 300 + (i > 6 ? 390 : 225)) / MAPW * 100}%" stop-color="${k}"/>`).join(''), out = [];
  const tree = (x, y, s, c, d) => out.push([y, `<path d="M${x} ${y - 44 * s}l${15 * s} ${22 * s}h${-7 * s}l${11 * s} ${18 * s}h${-38 * s}l${11 * s} ${-18 * s}h${-7 * s}z" fill="${c}"/><path d="M${x} ${y - 44 * s}l${-15 * s} ${22 * s}h${7 * s}l${-11 * s} ${18 * s}h${19 * s}z" fill="${d}"/><rect x="${x - 2 * s}" y="${y - 4 * s}" width="${4 * s}" height="${7 * s}" fill="#4a3022"/>`]);
  const near = (x, y) => NODE.some(n => Math.abs(n[0] - x) < 46 && y > n[1] - 40 && y < n[1] + 74);
  for (let i = 0; i < 330; i++) { const x = R() * MAPW, y = 236 + R() * 214, s = .55 + R() * .5, r = Math.min(7, x / 300 | 0); if (r > 5 && y < 288) continue; if (near(x, y)) continue;
    if (r === 0) tree(x, y, s, '#4f8a3a', '#3a6d2e'); else if (r === 1) tree(x, y, s, '#f4fafd', '#b9d3e2');
    else if (r === 2 && i % 2) out.push([y, `<path d="M${x - 3 * s} ${y}q${3 * s} ${-12 * s} ${1 * s} ${-20 * s}h${5 * s}q${-1 * s} ${10 * s} ${2 * s} ${20 * s}z" fill="#eadfc2"/><path d="M${x - 15 * s} ${y - 18 * s}q${15 * s} ${-26 * s} ${31 * s} 0q${-15 * s} ${6 * s} ${-31 * s} 0z" fill="#c4543f"/><circle cx="${x - 4 * s}" cy="${y - 25 * s}" r="${2.4 * s}" fill="#ffe9cc"/><circle cx="${x + 6 * s}" cy="${y - 23 * s}" r="${1.8 * s}" fill="#ffe9cc"/>`]);
    else if (r === 3 && i % 2) out.push([y, `<path d="M${x} ${y - 34 * s}l${9 * s} ${34 * s}h${-19 * s}z" fill="#2b1c22"/><path d="M${x} ${y - 34 * s}l${-4 * s} ${34 * s}h${-6 * s}z" fill="#4c2c30"/><circle cx="${x + 3 * s}" cy="${y - 3 * s}" r="${2.6 * s}" fill="#ff8a2a"/>`]);
    else if (r === 4 && i % 2) out.push([y, `<path d="M${x} ${y - 24 * s}l${7 * s} ${24 * s}h${-14 * s}z" fill="#33323f"/>`]);
    else if (r === 6 && i % 3) { const c = i % 2 ? ['#3f7fe0', '#c8f4ff'] : ['#8a3ae0', '#f0c0ff'], z = s * 1.25; out.push([y, `<path d="M${x} ${y - 36 * z}l${7 * z} ${12 * z}l${-3 * z} ${24 * z}h${-10 * z}l${-2 * z} ${-22 * z}z" fill="${c[0]}"/><path d="M${x} ${y - 36 * z}l${-1 * z} ${36 * z}h${-5 * z}l${-2 * z} ${-22 * z}z" fill="${c[1]}"/>`]); }
    else if (r === 7 && i % 2) out.push([y, [0, 1, 2].map(j => `<path d="M${x + j * 11 * s} ${y}q${-3 * s} ${-26 * s} ${12 * s} ${(-34 + j * 5) * s}" fill="none" stroke="#d8ccb4" stroke-width="${3.4 * s}" stroke-linecap="round"/>`).join('')]);
    else if (r === 5 && i % 2) out.push([y, `<path d="M${x} ${y - 34 * s}l${7 * s} ${12 * s}l${-3 * s} ${22 * s}h${-10 * s}l${-2 * s} ${-20 * s}z" fill="#8a5ae0"/><path d="M${x} ${y - 34 * s}l${-1 * s} ${34 * s}h${-5 * s}l${-2 * s} ${-20 * s}z" fill="#d0b0ff"/>`]); }
  out.sort((a, b) => a[0] - b[0]);
  const road = (() => { let d = `M-20 390`; const q = [[-20, 390], ...NODE]; for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], e = q[Math.min(q.length - 1, i + 2)]; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; } return d; })();
  const tw = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#5b5a6a"/><rect x="${x}" y="${y}" width="${w * .4}" height="${h}" fill="#74728a"/><path d="M${x - 6} ${y}L${x + w / 2} ${y - w * 1.15}L${x + w + 6} ${y}z" fill="#8a2438"/><rect x="${x + w * .4}" y="${y + 18}" width="${w * .22}" height="16" rx="4" fill="#ffb04a"/>`;
  return `<svg viewBox="0 0 ${MAPW} 460" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gs">${stops(['#7cc4dc', '#a9cfe6', '#9dbf9a', '#d9683e', '#5a4a80', '#2c2458', '#0e1838', '#2a0c18'])}</linearGradient><linearGradient id="gf">${stops(['#7fae9a', '#c6dcec', '#7f9d78', '#8c3a30', '#5d4a74', '#4a3f7c', '#1c3462', '#4a1a26'])}</linearGradient><linearGradient id="gm">${stops(['#5f9450', '#dcebf4', '#5f7f4c', '#64303a', '#4c4658', '#4c4470', '#264a78', '#5a2430'])}</linearGradient><linearGradient id="gg">${stops(['#7cab46', '#eef6fa', '#6c8a48', '#7a4348', '#625c6c', '#7d7258', '#355f80', '#6a4a4c'])}</linearGradient><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <rect width="${MAPW}" height="460" fill="url(#gs)"/><rect y="90" width="1800" height="150" fill="url(#gd)"/><circle cx="235" cy="66" r="30" fill="#fff3c4"/><path d="${ridge(210, 90, 74, 3)}" fill="url(#gf)"/>
    <path d="M330 236L452 62L520 150L566 108L650 236z" fill="#8fb0cc"/><path d="M452 62L520 150L500 170L474 140L452 166L424 138L400 136z" fill="#fff"/><path d="M566 108L604 160L582 154L564 172L540 134z" fill="#fff"/>
    <path d="M940 240L1026 96h64L1172 240z" fill="#4a2228"/><path d="M1026 96h64l-14 22-10-8-8 34-12-26-12 6z" fill="#ff8a2a"/><path d="M1058 96q-30-34 4-58q-8 24 22 26q22 6 4 32z" fill="#6a4a50" opacity=".7"/>
    <path d="M1490 250L1600 96L1640 130L1716 20L1800 110V250z" fill="#5c5288"/><path d="M1716 20L1800 110V150L1752 104L1728 130L1700 92L1672 104z" fill="#e4dcf8"/><path d="M1500 62q14-34 50-22q22-30 58-10q34-22 60 6q36-6 40 22q-40 18-104 12t-104-8z" fill="#1d1840" opacity=".85"/><path d="M1560 66l-16 34h14l-14 38 36-48h-15l13-24zM1652 62l-11 24h10l-10 27 25-34h-11l9-17z" fill="#ffe98a"/>
    <path d="${ridge(250, 40, 96, 8)}" fill="url(#gm)"/><path d="M0 262Q190 214 380 250T760 240T1130 252T1500 226T1800 96C1830 92 1826 250 1850 278Q1960 300 2080 276T2300 282T${MAPW} 262V460H0z" fill="url(#gg)"/>
    <path d="M1812 0H${MAPW}V74L2478 118L2450 70L2420 142L2392 66L2352 104L2326 58L2290 150L2262 74L2226 112L2196 62L2160 128L2132 76L2096 168L2066 80L2030 116L2004 70L1966 154L1938 84L1906 122L1884 78L1858 176L1836 130L1822 60z" fill="#120c1c"/><path d="M2120 0H${MAPW}V60L2420 40L2300 70L2180 44z" fill="#0a0610"/><circle cx="2318" cy="196" r="9" fill="#ff3a30"/><circle cx="2362" cy="196" r="9" fill="#ff3a30"/><path d="M2302 182l28 10M2378 182l-28 10" stroke="#120c1c" stroke-width="9"/><path d="M1816 100l10 40-8 30 14 44-6 40 22 50" fill="none" stroke="#7ad8ff" stroke-width="4" opacity=".8"/>
    <path d="M196 460Q250 392 190 348T262 236" fill="none" stroke="#58b4cc" stroke-width="17"/><ellipse cx="700" cy="412" rx="74" ry="19" fill="#5f8f4e"/><ellipse cx="800" cy="372" rx="44" ry="11" fill="#5f8f4e"/><path d="M1010 460Q1064 410 1030 372T1096 262" fill="none" stroke="#ff7a22" stroke-width="13"/><path d="M1010 460Q1064 410 1030 372T1096 262" fill="none" stroke="#ffd05a" stroke-width="4"/>
    ${tw(1272, 118, 40, 142)}${tw(1396, 118, 40, 142)}<rect x="1300" y="168" width="106" height="92" fill="#4e4c5c"/>${tw(1332, 70, 42, 190)}<path d="M1334 262v-34a19 19 0 0 1 38 0v34z" fill="#1c1824"/>
    <path d="${road}" fill="none" stroke="#0003" stroke-width="25"/><path d="${road}" fill="none" stroke="#d9b277" stroke-width="18" stroke-linecap="round"/><path d="${road}" fill="none" stroke="#b98d55" stroke-width="2.500" stroke-dasharray="3 13"/>${out.map(o => o[1]).join('')}</svg>`.replace('2.500', '2.5');
})();
const regionEnd = i => i === LAST || PHASES[i + 1].r !== PHASES[i].r;
function campaign(i) {
  const f = PHASES[i], P = Camp.data.ph[i], D = Camp.data; S.pick = i;
  $('camp').innerHTML = `<header><h2>A serra</h2><span class="s">${Camp.saved()} <small>de ${PHASES.length * 10} ovos salvos</small></span><span class="s">${SCALE}${D.esc} <small>escamas</small></span><nav><button data-c="sanct">${IC.nest}Santuário${D.eggs.length ? '<i class="dot"></i>' : ''}</button><button data-c="home">${IC.back}Voltar</button></nav></header>
  <div id="cmap" tabindex="0" role="group" aria-label="Mapa da campanha"><div class="art">${MAPART}${PHASES.map((q, k) => { const o = Camp.open(k), w = D.ph[k]; return `<button class="nd ${w ? 'won' : o ? 'now' : 'lock'} ${q.boss ? 'boss' : ''}" style="left:${NODE[k][0] / MAPW * 100}%;top:${NODE[k][1] / 4.6}%" data-n="${k}" ${o ? '' : 'aria-disabled="true"'} aria-pressed="${k === i}" aria-label="Fase ${k + 1}, ${q.name}${o ? '' : ', bloqueada'}"><b>${o ? k + 1 : LOCK}</b>${w ? starRow(w.s) : ''}</button>`; }).join('')}</div></div>
  <section class="cd"><div><h3>${i + 1}. ${f.name}</h3><p>${f.text}</p>${f.boss ? `<p class="bs"><b>Chefe: ${ENEMIES[f.boss].name}.</b> ${ENEMIES[f.boss].hint}</p>${P && regionEnd(i) ? `<button class="tl" data-c="tale">${IC.play}Ver a queda do chefe</button>` : ''}` : ''}</div>
  <ul class="ms">${f.mis.map((m, k) => `<li>${TICK(P && P.m[k])}${misText(m)}<small>+8 ${SCALE}</small></li>`).join('')}<li>${P ? starRow(P.s) : starRow(0)}${P ? `Melhor: ${P.e} de 10 ovos` : `${f.n} ondas`}<small>+5 ${SCALE} por estrela</small></li>${f.boss && REGIONS[f.r].gift && !Camp.has(REGIONS[f.r].gift) && !P ? `<li>${icon(REGIONS[f.r].gift)}Prêmio: um ovo de espécie nova</li>` : ''}</ul>
  <div class="go"><div class="sg" role="group" aria-label="Dificuldade">${DIFFS.map((d, k) => `<button data-cd="${k}" aria-pressed="${k === store.diff}">${d.name}</button>`).join('')}</div><button class="main" data-c="play" ${Camp.open(i) ? '' : 'disabled'}>${Camp.open(i) ? IC.play + (P ? 'Jogar de novo' : 'Jogar esta fase') : LOCK + 'Vença a fase anterior'}</button></div></section>`;
  const sc = $('cmap'); sc.scrollLeft = NODE[i][0] / MAPW * sc.scrollWidth - sc.clientWidth / 2;
}
$('camp').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
  if (q.n) { campaign(+q.n); $('camp').querySelector(`[data-n="${q.n}"]`).focus({ preventScroll: true }); } else if (q.cd) { store.diff = +q.cd; persist(); campaign(S.pick); } else if (q.c === 'play') playPhase(S.pick); else if (q.c === 'tale') { const i = S.pick; story(i === LAST ? 'end' : 'r' + (PHASES[i].r + 1), () => { S.pick = i; go('camp'); }, true); } else if (q.c) go(q.c);
};
function playPhase(i) { const f = PHASES[i], key = 'r' + f.r; S.diff = store.diff; const start = () => { clearTale(); UI.play(phaseMap(f), null, f); }; f.r && !Camp.data.seen[key] && regionEnd(i - 1) ? story(key, start) : start(); }

// ---------- história ----------
function story(key, then, again) {
  const L = STORY[key]; let i = 0; Camp.data.seen[key] = true; saveCamp(); const stage = () => { if (TALES[key] && i === 0) return tale(key); if (i && (key !== 'end' || i !== 2)) return; /* no final, a página do Caçador ainda é no covil */ clearTale(); S.view = 'home'; S.kidsOn = false; S.show = { t: 'queen', s: 4 }; UI.menuMap = key === 'end' ? MAPS[0] : CUME; UI.menu(); };
  const draw = () => { stage(); document.body.dataset.v = 'story'; resize(); $('story').innerHTML = `<div><h2>${L[i][0]}</h2><p>${L[i][1]}</p></div><div class="acts"><button data-s="skip" ${L.length < 2 ? 'hidden' : ''}>Pular</button><button class="main" data-s="next">${i < L.length - 1 ? 'Continuar' : again ? 'Voltar' : key === 'end' ? 'Continuar' : 'Vamos'}</button></div>`; $('story').querySelector('.main').focus(); };
  $('story').onclick = e => { const s = e.target.dataset.s; if (!s) return; if (s === 'skip' || ++i >= L.length) return then(); draw(); }; draw();
}

// ---------- Santuário ----------
function sanct() {
  const D = Camp.data, g = D.eggs[0], n = Camp.saved();
  $('sanct').innerHTML = `<header><h2>Santuário</h2><span class="s">${n} <small>${n === 1 ? 'ovo salvo' : 'ovos salvos'}</small></span><span class="s">${SCALE}${D.esc} <small>escamas</small></span><button data-c="back">${IC.back}Voltar</button></header>
  ${g ? `<div class="hatch ${g}"><p><b>Um ovo diferente está pronto.</b> Ele veio ${{ thunder: 'do trono do Rei Goblin e solta faíscas', twin: 'da toca do Gigante e tem duas cores', night: 'da cripta do Lich e brilha no escuro' }[g]}.</p><button class="main" data-c="hatch">Chocar o ovo</button></div>` : `<p>${n ? 'Cada ovo salvo na campanha vira um filhote seu. As escamas que eles soltam fortalecem todos os dragões, em qualquer modo.' : 'Aqui vão morar os filhotes dos ovos que você salvar na campanha.'}</p>`}
  <ul class="pk">${PERKS.map(p => { const l = D.up[p.id] || 0, c = Camp.cost(p); return `<li><button data-pk="${p.id}" ${c === null || D.esc < c ? 'disabled' : ''}><b>${p.name}</b><span class="pips">${Array.from({ length: p.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span><small>${p.text(l)}</small><em>${c === null ? 'Completo' : `${SCALE}${c}`}</em></button></li>`; }).join('')}</ul>`;
}
$('sanct').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
  if (q.c === 'back') return go(S.from || 'home');
  if (q.pk) { const p = PERKS.find(x => x.id === q.pk), c = Camp.cost(p); if (c === null || Camp.data.esc < c) return; Camp.data.esc -= c; Camp.data.up[p.id] = (Camp.data.up[p.id] || 0) + 1; saveCamp(); Snd.play('up'); sanct(); $('sanct').querySelector(`[data-pk="${p.id}"]`).focus(); for (const k of S.kids) FX.burst(k.m.root.position, 0xffffff, 0x4ff0d4, 8, 2, 1, .3); }
  if (q.c === 'hatch' && !S.egg) hatch(Camp.data.eggs[0]);
};
function hatch(t) {
  const n = world.nest, m = mesh(EGG, new THREE.MeshStandardMaterial({ color: ELEM[t].color, emissive: ELEM[t].color, emissiveIntensity: .5, roughness: .25 })); m.position.set(n.x, 1.15, n.z); scene.add(m); for (const e of world.eggs) e.visible = false; $('sanct').querySelector('[data-c="hatch"]').disabled = true; for (let i = 0; i < 5; i++) Snd.play('trec', null, { delay: i * .42 });
  S.egg = { m, t: 0, type: t, done() { Camp.data.eggs.shift(); Camp.data.sp[t] = true; saveCamp(); Snd.play('shatter'); document.body.dataset.v = 'gal'; S.kidsOn = false; gallery(t, 0); FX.burst(hero.root.position, 0xffffff, ELEM[t].color, 90, 6, 1.4, .8); shockwave(hero.root.position.x, .4, hero.root.position.z, 5, ELEM[t].color); roarHero(); $('gal').insertAdjacentHTML('afterbegin', `<p class="born"><b>Nasceu: ${DRAGONS[t].name}!</b> Agora você pode chamá-lo em qualquer fase.</p>`); } };
}

// ---------- fim de fase ----------
function phaseEnd(win) {
  const f = S.phase; store.run = null; let h; $('end').classList.toggle('wide', win);
  if (win) {
    const eggs = 10 - S.lost, stars = S.lost === 0 ? 3 : S.lost <= 3 ? 2 : 1, mis = f.mis.map(m => misOk(m, S.track)), r = Camp.finish(f, eggs, stars, mis), last = f.i === LAST; saveCamp(); { const b = S.dragons.slice().sort((a, b) => b.spent - a.spent)[0]; if (b && f.boss) S.star = { i: f.i, t: b.type, s: b.stage }; } for (const d of S.dragons.slice(0, 3)) roar(d);
    h = `<h2>${last ? 'O Devorador caiu' : 'Fase vencida'}</h2>${starRow(stars)}<p>${eggs === 10 ? 'Todos os 10 ovos estão a salvo.' : `Você salvou ${eggs} dos 10 ovos.`}${f.queen === 'warden' ? ' A Rainha está livre!' : ''}</p><ul class="ms">${f.mis.map((m, k) => `<li>${TICK(mis[k])}${misText(m)}</li>`).join('')}</ul><p class="gain">+${r.esc} ${SCALE} escamas</p>${r.gift ? `<p class="gift ${r.gift}">${icon(r.gift)} Você encontrou um ovo de espécie nova. Leve ao Santuário para chocar.</p>` : ''}<div class="acts">${last && !Camp.data.seen.end ? '<button class="main" data-act="ending">Ver o final</button>' : r.gift ? '<button class="main" data-act="sanct">Ir ao Santuário</button>' : last ? '' : `<button class="main" data-act="next">${IC.play}Próxima fase</button>`}<button data-act="again">${IC.restart}Jogar de novo</button><button data-act="camp">${IC.map}Mapa</button></div>`;
  } else { persist(); Snd.play('egg', null, { rate: .65 }); h = `<h2>O ninho ficou vazio</h2><p>Os invasores levaram os 10 ovos na onda ${S.wave} de ${f.n}.${f.boss ? ' ' + ENEMIES[f.boss].hint : ' Olhe as imunidades da próxima onda antes de escolher os dragões.'}</p>${Camp.data.esc >= 8 ? `<p>Você tem ${Camp.data.esc} ${SCALE} escamas para gastar no Santuário.</p>` : ''}<div class="acts"><button class="main" data-act="again">Tentar de novo</button><button data-act="sanct">${IC.nest}Santuário</button><button data-act="camp">${IC.map}Mapa</button></div>`; }
  $('endbox').innerHTML = h; $('end').showModal();
}
function endAct(a) { // devolve true se a campanha cuidou do botão
  const f = S.phase; if (a === 'menu') { go('free'); return true; } if (!f) return false;
  if (a === 'next') { S.pick = f.i + 1; if (regionEnd(f.i) || Tut.wants('sanct')) go('camp'); /* depois da fase 1 o tutorial passa pelo Santuário */ else playPhase(S.pick); } else if (a === 'again') UI.play(phaseMap(f), null, f); else if (a === 'sanct') { S.from = 'camp'; S.pick = null; go('sanct'); } else if (a === 'ending') story('end', thanks); else if (a === 'camp') { S.pick = null; go('camp'); } return true;
}

// ---------- código de progresso ----------
const pack = () => btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, camp: Camp.data, stars: store.stars, best: store.best }))));
$('pcopy').onclick = async () => { $('pcode').value = pack(); $('pcode').select(); let ok = false; try { await navigator.clipboard.writeText($('pcode').value); ok = true; } catch (e) {} $('pmsg').textContent = ok ? 'Código copiado. Guarde-o num lugar seguro.' : 'Selecione o código acima e copie.'; };
$('pload').onclick = () => {
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob($('pcode').value.trim())))), c = o.camp; if (o.v !== 1 || !c || typeof c.ph !== 'object' || !Array.isArray(c.eggs)) throw 0; const num = (v, m) => Math.max(0, Math.min(m, Math.floor(+v) || 0)), N = { ph: {}, esc: num(c.esc, 9999), up: {}, sp: {}, eggs: c.eggs.filter(t => TYPES.includes(t)), seen: {} };
    PHASES.forEach((f, i) => { const p = c.ph[i]; if (p) N.ph[i] = { e: num(p.e, 10), s: num(p.s, 3), m: [!!(p.m || [])[0], !!(p.m || [])[1]] }; }); for (const p of PERKS) N.up[p.id] = num((c.up || {})[p.id], p.max); for (const t of TYPES) if ((c.sp || {})[t]) N.sp[t] = true; for (const k of [...Object.keys(STORY), ...Tut.ids]) if ((c.seen || {})[k]) N.seen[k] = true;
    Camp.data = N; reopen(); for (const m of MAPS) { store.stars[m.id] = num((o.stars || {})[m.id], 3); } saveCamp(); $('pmsg').textContent = 'Progresso carregado.'; if (S.screen === 'menu') go('home');
  } catch (e) { $('pmsg').textContent = 'Este código não é válido. Confira se copiou tudo.'; }
};

$('tutagain').onclick = () => { Tut.again(); $('guide').close(); UI.toast('O tutorial vai recomeçar na fase 1 da campanha.'); if (S.screen === 'menu') go('home'); };
