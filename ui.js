// Interface: menu, barra do topo, painel de dragões, avisos e progresso salvo.
const $ = id => document.getElementById(id);
const KEY = 'serra-dos-dragoes-1';
let store = { stars: {}, best: {}, run: null, diff: 1, gfx: 'auto' };
try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const pct = v => (v > 1 ? '+' : '−') + Math.round(Math.abs(v - 1) * 100) + '%';
const starRow = n => `<span class="stars" role="img" aria-label="${n} de 3 estrelas">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}"><path d="M12 2l3 7 7 .6-5.4 4.7 1.7 7.2L12 17.6 5.7 21.5l1.7-7.2L2 9.6 9 9z"/></svg>`).join('')}</span>`;
const modText = m => Object.entries(m.dragon).map(([k, v]) => `<span class="mod">${icon(k)}${pct(v)}</span>`).join('');
const hex = c => '#' + c.toString(16).padStart(6, '0');
const fmt = v => v < 10 ? v.toFixed(1).replace('.', ',') : String(Math.round(v));

// Ícones dos botões
const IC = Object.fromEntries(Object.entries({
  play: '<path d="M7 4.5v15l13-7.500z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M14.500 5l-7 7 7 7"/>', restart: '<path d="M19 12a7 7 0 1 1-2.200-5.100M19 3.500V8h-4.500"/>',
  cam: '<path d="M3 7h11v10H3zM14 11l7-4v10l-7-4"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', unfull: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', guide: '<path d="M12 6.500C10 5 7 4.800 4 5.500v13c3-.7 6-.5 8 1 2-1.500 5-1.700 8-1v-13c-3-.7-6-.5-8 1zM12 6.500v13"/>', gfx: '<path d="M3 18l6-9 4 5.500 2.500-3L21 18z" fill="currentColor"/><circle cx="17" cy="6.500" r="2"/>', exit: '<path d="M13 4H6v16h7M10.500 12H21M17.500 8.500L21 12l-3.500 3.500"/>',
  move: '<path d="M12 14C9 7 5 5 2 5c1.500 5 4.500 8 8 9M12 14c3-7 7-9 10-9-1.500 5-4.500 8-8 9M12 11v9"/>', aim: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>', coin: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M9.500 10h3.700a1.700 1.700 0 0 1 0 4H9.500"/>', horn: '<path d="M4 10c6 0 11-2 15-6v16c-4-4-9-6-15-6zM7 14l1.500 5h3L10 14.500" fill="currentColor"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>', pres: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-5 0-5-4-2.500-4S12 7 12 7zM12 7c5 0 5-4 2.500-4S12 7 12 7z"/>', nest: '<path d="M3 13c1 5 4 7 9 7s8-2 9-7z" fill="currentColor"/><path d="M8.500 12.500c-1-4 .5-8 3.500-8s4.500 4 3.500 8"/>', dragon: '<path d="M3 18c4 1 6-1 7-4 1-4 3-7 7-8l-1-3 5 4-.500 5-4-.5c-1 5-5 9-10 9" fill="currentColor"/>', free: '<path d="M4 19V5h12l-2.500 4L16 13H4"/>', trash: '<path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13"/>', scroll: '<path d="M7 4h11v13a3 3 0 0 1-3 3H6a2 2 0 0 0 2-2V6a2 2 0 1 0-4 0v2h4M11 9h4M11 13h4"/>',
}).map(([k, v]) => [k, `<svg class="bi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${v.replace(/(\.\d)00/g, '$1')}</svg>`]));

const UI = {
  hoverRange: 0, floats: [], menuMap: MAPS[0], shown: '',
  float(x, y, z, text, color) {
    const el = document.createElement('b'); el.textContent = text; el.style.color = color; $('floats').append(el); this.floats.push({ el, x, y, z, t: 0, w: el.offsetWidth / 2 + 6, T: text.length > 14 ? 2.2 : 1.1 }); // fala comprida fica mais tempo
    if (this.floats.length > 24) this.floats.shift().el.remove();
  },
  frame(dt) {
    for (let i = this.floats.length; i--;) {
      const f = this.floats[i]; f.t += dt; if (f.t > f.T) { f.el.remove(); this.floats.splice(i, 1); continue; }
      const p = project(f.x, f.y + f.t * .99 / f.T, f.z); f.el.style.transform = `translate(${Math.max(f.w, Math.min(canvas.clientWidth - f.w, p.x))}px,${p.y}px) translate(-50%,-50%)`; f.el.style.opacity = Math.min(1, (f.T - f.t) * 3);
    }
    if (S.screen !== 'game') return;
    if ((this.pt = (this.pt || 0) + dt) > .15) { this.pt = 0; this.powers(); }
    this.lay(); this.rescues(); const fallen = S.ground.length, carried = 10 - S.nest - S.lost - fallen, k = [S.gold, S.nest, carried, fallen, S.wave, S.running, S.over, S.endless].join();
    if (k === this.shown) return; this.shown = k;
    $('gold').textContent = S.gold; $('eggs').textContent = S.nest; $('stolen').textContent = [carried && `${carried} em fuga`, fallen && `${fallen} no chão`].filter(Boolean).join(', '); $('wave').textContent = S.endless ? S.wave : `${S.wave}/${waveTotal()}`;
    $('go').hidden = S.running || S.over; $('go').innerHTML = `${IC.horn}<span>Chamar onda ${S.wave + 1}</span>`; this.afford();
  },
  lay() { const idle = !S.sel && !S.moving, k = idle + '|' + S.running; if (k === this.lk) return; this.lk = k; ROOT.classList.toggle('idle', idle); ROOT.classList.toggle('run', S.running); },
  uncover() { // na tela cheia o painel flutua: sobe a câmera se ele cobrir a pedra escolhida
    if (S.screen !== 'game') return; this.lay(); if (sideOn.matches) return; /* deitado, o painel fica ao lado e não cobre nada */ const h = $('dock').offsetHeight; ROOT.style.setProperty('--dk', h + 'px'); const p = S.sel; if (!p) return;
    for (let i = 0; i < 14; i++) { lookGame(); camera.updateMatrixWorld(); if (project(p.x, p.y, p.z).y < canvas.clientHeight - h - 24) return; cam.x += Math.sin(cam.yaw) * .8; cam.z += Math.cos(cam.yaw) * .8; }
  },
  // Botão sobre cada ovo caído, entre as ondas
  rescues() {
    const el = $('resc'), L = canRescue() && !S.cine && !S.moving ? S.ground : []; if (el.children.length !== L.length) el.innerHTML = L.map((_, i) => `<button data-e="${i}">${IC.nest}Resgatar</button>`).join('');
    L.forEach((o, i) => { const p = project(o.x, 1.1, o.z), w = canvas.clientWidth, h = canvas.clientHeight; el.children[i].style.transform = `translate(${Math.max(62, Math.min(w - 62, p.x))}px,${Math.max(104, Math.min(h - 6, p.y))}px) translate(-50%,-100%)`; });
  },
  // Botões de poder: um por dragão Ancião ou Lendário, com a recarga no próprio botão
  powers() {
    royalButton(); heroButton();
    const L = S.dragons.filter(d => d.stage >= POWER_STAGE), k = L.map(d => world.perches.indexOf(d.perch) + d.type).join(); const el = $('powers');
    if (k !== this.pk) { this.pk = k; el.innerHTML = L.map(d => `<button class="pw ${d.type}" data-p="${world.perches.indexOf(d.perch)}" title="${POWERS[d.type].text}">${icon(d.type)}<span><b>${POWERS[d.type].name}</b><small></small></span></button>`).join(''); }
    L.forEach((d, i) => { const b = el.children[i], r = powerReady(d) || (S.paused && S.running && d.pcd <= 0), t = !S.running && d.pcd <= 0 ? 'Use durante a onda' : d.pcd > 0 ? Math.ceil(d.pcd) + ' s' : 'Pronto'; b.disabled = !r; b.lastElementChild.lastElementChild.textContent = t; b.style.setProperty('--k', d.pcd > 0 ? 100 - d.pcd / POWER_CD[d.stage] * 100 + '%' : '100%'); });
  },
  afford() { for (const b of $('dock').querySelectorAll('[data-cost]')) b.disabled = S.gold < +b.dataset.cost; const a = $('dock').querySelector('.anu'); if (a) { const L = [...$('dock').querySelectorAll('[data-cost]')].map(b => +b.dataset.cost), c = L.filter(c => c > S.gold); a.hidden = !c.length || !Anuncio.serve(Math.min(...c)); } },
  toast(html, ms = 2600) { $('toast').innerHTML = html; $('toast').classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => $('toast').classList.remove('on'), ms); },
  startMove(d) { if (S.running || d.fly) return; S.moving = d; this.dock(); },
  moveTo(p) { // segundo toque: rochedo livre voa até lá; outro dragão cancela e seleciona
    const d = S.moving; if (!p) return; S.moving = null; S.hover = null;
    if (p.dragon) return this.select(p); moveDragon(d, p); this.select(p);
  },
  select(p) { S.moving = null; S.sel = p; this.hoverRange = p && !p.dragon ? DRAGONS[S.map.fav].range : 0; this.dock(); },
  dock() {
    const p = S.sel, el = $('dock');
    if (S.moving) {
      el.innerHTML = `<header><h2>${icon(S.moving.type)} Para onde ele voa?</h2><button class="x" data-stay>${IC.x}Cancelar</button></header><p>Toque numa pedra livre, com contorno brilhante e o símbolo do dragão. É de graça, mas só vale entre as ondas.</p>`;
    } else if (!p) {
      const w = S.running ? S.wave : S.wave + 1, T = S.track, ms = S.phase && S.daily ? `<p class="mini"><b>Desafio do dia</b><br>${MODS[S.daily.mod](S.daily)}</p>` : S.phase ? `<ul class="ms mini" aria-label="Missões">${S.phase.mis.map(m => { const bad = (m[0] === 'touch' || m[0] === 'maxd' || m[0] === 'no') && !misOk(m, T), ok = !['touch', 'maxd', 'no', 'gold'].includes(m[0]) && misOk(m, T); return `<li class="${bad ? 'bad' : ''}">${TICK(ok)}${misText(m)}${bad ? '<small>perdida</small>' : ''}</li>`; }).join('')}</ul>` : '';
      el.innerHTML = S.running ? `<div class="wv"><div><h2>Onda ${w}</h2><p>${S.spotted.length ? 'Avistados até agora' : 'Os vigias observam a estrada'}</p><ul class="foes">${S.spotted.map(t => `<li>${ENEMIES[t].name}${t === 'hunter' ? '<small>imunidade muda</small>' : t === 'rune' ? '<small>imune ao seu dragão mais forte</small>' : ENEMIES[t].imm.map(i => `<small>imune ${icon(i)}</small>`).join('')}${ENEMIES[t].fly ? '<small>voa</small>' : ''}</li>`).join('')}</ul></div>${ms}</div>`
        : `<div class="wv"><div><h2>O que os vigias contam</h2>${hintFor(w).map(h => `<p class="hint">${h}</p>`).join('')}<p class="how">${S.ground.length ? `${S.ground.length > 1 ? `Há ${S.ground.length} ovos caídos` : 'Há um ovo caído'} na estrada. ${S.rescued ? 'O resgate desta vez já foi usado: defenda ' + (S.ground.length > 1 ? 'os que ficaram.' : 'o que ficou.') : 'Um dragão pode buscar <b>um</b> antes da próxima onda.'}` : S.dragons.length ? 'Toque num dragão para evoluir ou mover.' : 'Toque numa pedra com o símbolo do dragão para colocar um dragão ali.'}</p></div>${ms}</div>`;
    } else if (!p.dragon) {
      el.innerHTML = `<header><h2>Chamar dragão</h2><p>${S.dragons.length && Camp.team().some(comboWith) ? '<b class="cb">combina</b> = causa dano extra junto com um dragão que você já tem.' : 'Cada dragão em campo encarece o próximo.'}</p><button class="x ib" data-x aria-label="Fechar">${IC.x}</button></header><div class="row six">${Camp.slots().map(t => {
        if (!Camp.has(t)) return `<div class="card lk"><span class="t">${LOCK}<b>${ELEM[t].name}</b></span><span class="d">Ovo com o chefe: ${REGIONS.find(r => r.gift === t).name}</span></div>`;
        if (dayStop(t)) return `<div class="card lk"><span class="t">${icon(t)}<b>${ELEM[t].name}</b></span><span class="d">${dayMod('few') ? 'Limite de 5 dragões' : 'Descansa hoje'}</span></div>`;
        const D = DRAGONS[t], m = Math.round(mapBonus(t) * 100) / 100, cost = dragonCost(t);
        return `<button class="card ${t}" data-buy="${t}" data-cost="${cost}"><span class="t">${icon(t)}<b>${ELEM[t].name}</b></span><span class="c">${cost} <small>ouro</small> ${m !== 1 ? `<i class="${m > 1 ? 'up' : 'dn'}">${pct(m)}</i>` : ''}${comboWith(t) ? ' <b class="cb">combina</b>' : ''}</span><span class="d long">${D.text}</span><span class="d tag">${D.tag}</span></button>`;
      }).join('')}</div>`;
    } else {
      const d = p.dragon, s = d.st, D = DRAGONS[d.type], lv = d.up[0] + d.up[1] + d.up[2], next = s.stage < 4 ? 3 - lv % 3 : 0, pw = POWERS[d.type];
      el.innerHTML = `<header><h2>${icon(d.type)} ${D.name} <small>${STAGES[s.stage]}, tamanho ${Math.round(sizeOf(d.up) / .7 * 100)}%</small></h2><p class="nx">${next ? `Mais ${next} ${next > 1 ? 'melhorias' : 'melhoria'} e vira ${STAGES[s.stage + 1]}` : 'Forma final'}${s.stage >= POWER_STAGE ? '' : `. Poder no Ancião: ${pw.name.toLowerCase()}`}${d.boost ? `. Aurora: +${Math.round(d.boost * 100)}% de força` : ''}${Regra.nota(d)}</p><button data-move ${d.fly || S.running ? 'disabled' : ''}>${IC.move}${d.fly ? 'Voando' : S.running ? 'Mover só entre ondas' : 'Mover'}</button><button data-mode>${IC.aim}Alvo: ${MODES[d.mode]}</button><button data-sell>${IC.coin}Vender por ${sellValue(d)}</button><button class="x ib" data-x aria-label="Fechar">${IC.x}</button></header><div class="row">${D.tracks.map((n, k) => {
        const c = upCost(d, k), u = d.up.slice(); if (c !== null) u[k]++; const b = stats(d.type, u); b.dmg *= 1 + (d.boost || 0);
        const v = [q => d.type === 'aurora' ? Math.round((DRAGONS.aurora.boost + (q === b ? u : d.up)[0] * .05 + q.stage * .02) * 100) + '%' : fmt(q.dmg), q => q.range.toFixed(1).replace('.', ','), q => q.targets][k], unit = [d.type === 'poison' ? 'dano/s' : d.type === 'aurora' ? 'força aos vizinhos' : 'dano', 'alcance', 'alvos'][k];
        return `<button class="card ${d.type}" ${c === null ? 'disabled' : `data-up="${k}" data-cost="${c}"`}><span class="t"><b>${n}</b></span><span class="c">${c === null ? 'Máximo' : c + ' <small>ouro</small>'}</span><span class="pips">${[0, 1, 2, 3].map(i => `<i class="${i < d.up[k] ? 'on' : ''}"></i>`).join('')}</span><span class="d">${v(s)}${c === null ? '' : ` → <b>${v(b)}</b>`} ${unit}</span></button>`;
      }).join('')}</div>`;
    }
    if (p && Anuncio.ligado && Anuncio.vale()) el.insertAdjacentHTML('beforeend', `<div class="anu" hidden><button data-ad>${IC.play}Falta ouro? Ver anúncio: +${RITMO.anuncio.ouro} de ouro</button></div>`);
    this.afford(); this.uncover();
  },
  waveStart() {
    const w = S.wave, evo = w > 1 && waveTier(w) > waveTier(w - 1), B = waveNow(w).map(q => ENEMIES[q[0]]).find(q => q.boss), boss = !!B;
    this.toast(boss ? '<b>Última onda</b>O chão treme. Alguém enorme está subindo pela toca.' : evo ? `<b>As tropas evoluíram</b>Nível ${TIERS[waveTier(w)]}: mais vida, armadura e equipamento.` : `<b>Onda ${w}</b>`, evo || boss ? 4200 : 1600);
    if (!S.sel || S.sel.dragon) this.dock();
  },
  waveEnd() { this.toast(`<b>Onda ${S.wave} vencida</b>+${S.won} de ouro`); this.save(); if (!S.sel || S.sel.dragon) this.dock(); },
  save() { store.run = snapshot(); if (!S.phase) store.best[S.map.id] = Math.max(store.best[S.map.id] || 0, S.wave); persist(); },
  lostEgg() { this.toast('<b>Levaram um ovo da serra</b>Ele não volta mais.', 2000); },
  end(win) {
    if (S.phase) return phaseEnd(win); $('end').classList.remove('wide');
    const id = S.map.id, n = win ? S.lost === 0 ? 3 : S.lost <= 4 ? 2 : 1 : 0; store.run = null; store.best[id] = Math.max(store.best[id] || 0, S.wave); if (win) store.stars[id] = Math.max(store.stars[id] || 0, n); persist();
    if (win) for (const d of S.dragons.slice(0, 3)) roar(d); else Snd.play('egg', null, { rate: .65 });
    $('endbox').innerHTML = `<h2>${win ? 'A serra resistiu' : 'O ninho ficou vazio'}</h2>${win ? starRow(n) : ''}<p>${win ? S.lost ? `Você salvou ${10 - S.lost} dos 10 ovos.` : 'Nenhum ovo se perdeu.' : `Os invasores levaram os 10 ovos na onda ${S.wave}. Confira as imunidades da próxima onda antes de escolher os dragões.`}</p>${win ? Vitoria.botao(S.map.name, `o mapa ${S.map.name}`, n) : ''}<div class="acts">${win ? '<button class="main" data-act="endless">Continuar sem fim</button>' : '<button class="main" data-act="again">Tentar de novo</button>'}<button data-act="menu">Escolher mapa</button></div>`;
    $('end').showModal();
  },
  play(map, save, phase) {
    clearMates();
    document.body.className = 'game'; delete document.body.dataset.v; startMap(map, save, phase); resize(); resetCamera(); this.shown = ''; this.pk = null; S.show = null; $('mapname').innerHTML = `${map.name} <small>${phase ? `Fase ${phase.i + 1}, ` : ''}${DIFFS[S.diff].name}</small>`; S.speed = 1; this.ctl(); this.select(null);
    this.toast(`<b>${map.name}</b>${phase && phase.daily ? 'Desafio do dia. ' + MODS[phase.daily.mod](phase.daily) : phase ? 'Missões: ' + phase.mis.map(misText).join('; ').toLowerCase() + '.' : map.text}`, 5200);
  },
  menu() { document.body.className = 'menu'; showMenu(this.menuMap); this.cards(); resize(); },
  cards() {
    const m = this.menuMap;
    $('maps').innerHTML = MAPS.map(x => `<button data-map="${x.id}" aria-pressed="${x === m}" style="--a:${hex(x.col.low)};--b:${hex(x.col.high)};--p:${hex(x.col.path)}"><svg viewBox="-28 -16 52 32" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><polyline points="${x.pts.map(p => p.join()).join(' ')}"/><circle cx="${x.pts.at(-1)[0]}" cy="${x.pts.at(-1)[1]}" r="2.6"/></svg><span><b>${x.name}</b><small>${x.level}</small>${store.stars[x.id] ? starRow(store.stars[x.id]) : ''}</span></button>`).join('');
    $('mapinfo').innerHTML = `<p>${m.text} ${modText(m)}</p>${crewRow()}`;
    $('diffs').innerHTML = DIFFS.map((d, i) => `<button data-diff="${i}" aria-pressed="${i === store.diff}">${d.name}</button>`).join(''); $('difftext').textContent = DIFFS[store.diff].text;
  },
  ctl() { $('full').innerHTML = store.full ? IC.unfull : IC.full; $('full').setAttribute('aria-pressed', !!store.full); $('speed').textContent = S.speed + '×'; const pv = Anuncio.preso(); if (pv) Anuncio.pode(); $('speed').classList.toggle('preso', !!pv); $('speed').setAttribute('aria-label', `Velocidade ${S.speed} vezes${pv ? '. Mais rápido com um anúncio' : ''}`); $('pause').innerHTML = S.paused ? IC.play : IC.pause; $('pause').setAttribute('aria-label', S.paused ? 'Retomar' : 'Pausar'); $('pause').classList.toggle('on', S.paused); $('camb').hidden = !canFollow(); $('camb').innerHTML = IC.cam; $('camb').setAttribute('aria-pressed', followOn()); $('paused').hidden = !S.paused || !!document.querySelector('dialog[open]'); },
};
$('powers').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { const d = world.perches[b.dataset.p].dragon; if (d) usePower(d); } };
// Galeria: ver as cinco formas de cada dragão
function gallery(t, s) {
  S.show = { t, s }; UI.menu(); const D = DRAGONS[t], ok = Camp.has(t);
  $('gal').innerHTML = `<header><h2>${icon(t)} ${D.name}</h2>${ok ? '' : `<span class="lkd">${LOCK} Choque o ovo do chefe: ${REGIONS.find(r => r.gift === t).name}</span>`}<button class="x" data-gx>${IC.back}Voltar</button></header><p>${D.text} <b>${POWERS[t].name}:</b> ${POWERS[t].text} <b>Companhia:</b> ${mateBond(t)}.</p><div class="gt" role="group" aria-label="Dragão">${TYPES.map(k => `<button data-gt="${k}" aria-pressed="${k === t}">${icon(k)} ${ELEM[k].name}</button>`).join('')}</div><div class="gs" role="group" aria-label="Forma">${STAGES.map((n, i) => `<button data-gs="${i}" aria-pressed="${i === s}">${n}</button>`).join('')}</div>`;
}
$('gal').onclick = e => { const q = e.target.closest('button')?.dataset; if (!q) return; if ('gx' in q) return go('home'); const o = S.show; gallery(q.gt || o.t, q.gs ? +q.gs : o.s); if (hero) roarHero(o); $('gal').querySelector(q.gt ? `[data-gt="${q.gt}"]` : `[data-gs="${q.gs}"]`).focus(); };
const roarHero = () => { const o = S.show; ROAR[o.t].forEach((n, i) => Snd.play(n, null, { rate: 1.3 - o.s * .09, vol: .5 + o.s * .1, delay: i * .22 })); };
const pause = v => { if (S.screen === 'game' && !S.over) { S.paused = v; UI.ctl(); } };

$('maps').onclick = e => { const b = e.target.closest('[data-map]'); if (!b) return; UI.menuMap = MAPS.find(m => m.id === b.dataset.map); UI.menu(); $('maps').querySelector('[aria-pressed=true]').focus(); };
$('play').onclick = () => { S.diff = store.diff; UI.play(UI.menuMap); };
$('diffs').onclick = e => { const b = e.target.closest('[data-diff]'); if (!b) return; store.diff = +b.dataset.diff; persist(); UI.cards(); $('diffs').querySelector('[aria-pressed=true]').focus(); };
$('mapinfo').onclick = e => { if (e.target.closest('[data-c="crew"]')) crew(() => UI.cards()); };
$('pback').onclick = () => go('home');
// Tela cheia: painéis flutuantes em qualquer aparelho e, onde o navegador deixa, sem as barras dele
const ROOT = document.documentElement, sideOn = matchMedia('(max-height:480px) and (min-width:641px)'); // celular deitado: painéis na coluna da direita
sideOn.addEventListener('change', () => { UI.lk = null; UI.ctl(); if (S.screen === 'game') UI.dock(); resize(); });
function setFull(on, native = true) {
  store.full = on; persist(); UI.ctl(); UI.lay();
  if (native) try { if (on && !document.fullscreenElement) ROOT.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen()?.catch(() => {}); } catch (e) {}
  requestAnimationFrame(() => { resize(); if (S.screen === 'game') { resetCamera(); UI.dock(); } });
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && store.full) setFull(false, false); });
ROOT.classList.add('full'); store.full = false; $('full').hidden = !ROOT.requestFullscreen && !ROOT.webkitRequestFullscreen; /* os painéis flutuam sempre; o botão só esconde as barras do navegador */ $('full').onclick = () => setFull(!store.full);
$('go').onclick = startWave;
function setFollow(on) { store.follow = on; persist(); if (S.screen === 'game') { if (on) { cam.free = false; goal.wait = 0; } else resetCamera(); } UI.ctl(); } // câmera que segue a tropa: escolha do jogador
$('camb').onclick = () => { const on = !followOn(); setFollow(on); UI.toast(on ? '<b>Câmera segue a batalha</b>' : '<b>Câmera parada</b>', 1500); };
$('resc').onclick = e => { const b = e.target.closest('[data-e]'); if (b && rescue(S.ground[b.dataset.e])) { UI.save(); if (!S.sel || S.sel.dragon) UI.dock(); } };
$('speed').onclick = () => { if (!Anuncio.veloz()) return; S.speed = S.speed % 3 + 1; UI.ctl(); };
$('pause').onclick = () => pause(!S.paused);
let wasPaused = false;
function openDlg(id) { const cur = document.querySelector('dialog[open]'); if (!cur) wasPaused = S.paused; pause(true); $(id).showModal(); if (cur) cur.close(); UI.ctl(); }
for (const id of ['guide', 'sound', 'opt', 'lei']) { $(id).addEventListener('close', () => { if (!document.querySelector('dialog[open]')) { pause(wasPaused); UI.ctl(); } }); const c = $(id).querySelector('[data-close]'); if (c) { c.innerHTML = IC.x; c.onclick = () => $(id).close(); } }
// Menu de pausa (no jogo) e opções (fora dele)
const item = (k, ic, t, s, cls = '') => `<button class="it ${cls}" data-o="${k}">${IC[ic]}<span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></button>`;
function options(ask) {
  const inG = S.screen === 'game', place = S.phase ? S.phase.name : S.map.name;
  $('optbox').innerHTML = ask === 'restart' ? `<h2>Reiniciar a partida?</h2><p>${place} volta para a primeira onda. Os dragões e o ouro desta partida se perdem.</p><p>Sua campanha, as escamas e o Santuário continuam como estão.</p><div class="acts end"><button data-o="back">Continuar jogando</button><button class="main danger" data-o="restart!">${IC.restart}Reiniciar partida</button></div>`
    : ask === 'wipe' ? `<h2>Começar tudo do zero?</h2><p>Isto apaga a campanha, ${Camp.saved()} ovos salvos, os dragões chocados, as escamas, o Santuário, a vila e as estrelas do modo livre. Vale também para a cópia salva na sua conta. Não dá para desfazer.</p><p>Se quiser guardar uma cópia, copie antes o código de progresso no Guia. Som e gráfico não mudam.</p><div class="acts end"><button data-o="back">Manter meu progresso</button><button class="main danger" data-o="wipe!">${IC.trash}Apagar e recomeçar</button></div>`
    : `<header><h2>${inG ? 'Pausa' : 'Opções'}</h2>${inG ? `<p>${place}, onda ${Math.max(1, S.wave)} de ${waveTotal()}</p>${S.phase && !S.daily ? `<ul class="ms mini" aria-label="Missões">${S.phase.mis.map(m => `<li>${TICK(!['touch', 'maxd', 'no', 'gold'].includes(m[0]) && misOk(m, S.track))}${misText(m)}</li>`).join('')}</ul>` : ''}` : ''}</header><div class="its">${inG ? item('close', 'play', 'Continuar', '', 'main') + item('restart', 'restart', 'Reiniciar partida', 'Volta à primeira onda') : ''}${item('sound', 'sound', 'Som', Snd.off.geral ? 'Desligado' : 'Volume de cada coisa')}${item('guide', 'guide', 'Guia', 'Dragões, invasores e controles')}${inG || !Rede.pronto ? '' : item('conta', 'nest', 'Sua conta', Conta.estado)}${item('lei', 'scroll', 'Termos e privacidade', 'O que o jogo guarda e as regras')}${item('full', store.full ? 'unfull' : 'full', 'Tela cheia', store.full ? 'Ligada. Toque para voltar ao normal' : 'Esconde as barras do navegador')}${item('gfx', 'gfx', 'Gráfico', `Qualidade: ${Gfx.names[Gfx.level]}. Toque para trocar`)}${canFollow() ? item('cam', 'aim', 'Câmera', !followOn() ? 'Parada. Toque para acompanhar a batalha' : 'Acompanha a batalha. Toque para deixar parada') : ''}${TOQUE && navigator.vibrate ? item('vibra', 'aim', 'Vibração', store.vibra === false ? 'Desligada' : 'Ligada') : ''}${inG ? '' : item('publico', 'guide', 'Contagem anônima', Publico.ligado ? 'Ligada. Ajuda a divulgar o jogo, sem dizer quem é você' : 'Desligada')}${/game|vila/.test(S.screen) ? item('limpo', 'cam', 'Câmera sem botões', 'Para gravar vídeos. Toque duas vezes para voltar') : ''}${inG ? item('exit', 'exit', 'Sair da partida', S.running ? 'A onda atual recomeça quando você voltar' : 'Você pode continuar depois') : item('close', 'back', 'Voltar') + (Camp.data.seen.end ? item('thanks', 'nest', 'Agradecimentos', 'Rever a festa do final') : '') + item('wipe', 'trash', 'Recomeçar o jogo do zero', 'Apaga todo o progresso', 'red')}</div>`;
}
$('optbox').onclick = e => {
  const o = e.target.closest('[data-o]')?.dataset.o; if (!o) return; const focus = () => $('optbox').querySelector('button').focus();
  if (o === 'close') $('opt').close(); else if (o === 'conta') { $('opt').close(); Conta.abre(); } else if (o === 'sound' || o === 'guide' || o === 'lei') openDlg(o); else if (o === 'back') { options(); focus(); } else if (o === 'restart' || o === 'wipe') { options(o); focus(); }
  else if (o === 'full') { setFull(!store.full); options(); $('optbox').querySelector('[data-o="full"]').focus(); }
  else if (o === 'limpo') { wasPaused = false; $('opt').close(); Filma.limpa(true); }
  else if (o === 'thanks') { $('opt').close(); thanks(); }
  else if (o === 'gfx') { Gfx.auto = false; Gfx.level = (Gfx.level + 3) % 4; store.gfx = Gfx.level; persist(); Gfx.apply(); options(); $('optbox').querySelector('[data-o="gfx"]').focus(); }
  else if (o === 'vibra') { store.vibra = store.vibra === false; persist(); vibra(30); options(); $('optbox').querySelector('[data-o="vibra"]').focus(); }
  else if (o === 'publico') { Publico.troca(); options(); $('optbox').querySelector('[data-o="publico"]').focus(); }
  else if (o === 'cam') { setFollow(!followOn()); options(); $('optbox').querySelector('[data-o="cam"]').focus(); }
  else if (o === 'restart!') { const f = S.phase, m = f ? phaseMap(f) : S.map; store.run = null; persist(); wasPaused = false; $('opt').close(); UI.play(m, null, f); }
  else if (o === 'wipe!') { store.run = null; store.stars = {}; store.best = {}; delete store.vila; store.zero = Date.now(); Camp.data = newCamp(); S.pick = null; saveCamp(); $('opt').close(); go('home'); }
  else if (o === 'exit') { if (S.dragons.length && !S.over) { store.run = S.running ? S.before : snapshot(); persist(); } wasPaused = false; $('opt').close(); if (S.phase) { S.pick = S.phase.i; go('camp'); } else go('free'); }
};
const openOptions = () => { options(); openDlg('opt'); };
$('menu').onclick = openOptions; $('paused').onclick = () => pause(false);
$('end').addEventListener('cancel', e => e.preventDefault());
$('endbox').onclick = e => {
  const a = e.target.closest('[data-act]')?.dataset.act; if (!a) return; $('end').close(); if (endAct(a)) return;
  if (a === 'endless') { S.endless = true; S.over = false; UI.save(); UI.select(null); } else if (a === 'again') UI.play(S.map); else UI.menu();
};
$('dock').onclick = e => {
  const b = e.target.closest('button'), p = S.sel; if (!b || !p) return; const q = b.dataset;
  if ('stay' in q) return UI.select(p);
  if ('move' in q) return UI.startMove(p.dragon);
  if ('x' in q) return UI.select(null);
  if ('ad' in q) return Anuncio.ouro();
  if ('sell' in q) { sell(p.dragon); return UI.select(null); }
  if (q.buy) buy(p, q.buy); else if (q.up) upgrade(p.dragon, +q.up); else if ('mode' in q) p.dragon.mode = (p.dragon.mode + 1) % 3;
  UI.dock(); const f = q.up ? `[data-up="${q.up}"]` : 'mode' in q ? '[data-mode]' : null; if (f) $('dock').querySelector(f)?.focus();
};
$('dock').onpointerover = e => { const b = e.target.closest('[data-buy]'); if (b) UI.hoverRange = DRAGONS[b.dataset.buy].range; };
addEventListener('keydown', e => {
  if (S.screen === 'vila' && e.key === 'Escape' && !document.querySelector('dialog[open]')) { e.preventDefault(); return Vila.volta(); }
  if (S.screen !== 'game' || document.querySelector('dialog[open]')) return; if (S.cine) { e.preventDefault(); return endScene(); } const p = S.sel, n = ['1', '2', '3', '4', '5', '6', '7'].indexOf(e.key);
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); S.running ? pause(!S.paused) : startWave(); }
  else if (e.key === 'Escape') { if (S.moving) UI.select(p); else if (p) UI.select(null); else { e.preventDefault(); openOptions(); } }
  else if (e.key === 'f') setFull(!store.full);
  else if (e.key === 'q' || e.key === 'e') cam.yaw += e.key === 'q' ? -.12 : .12;
  else if (e.key.startsWith('Arrow') && document.activeElement === canvas) { e.preventDefault(); const L = world.perches, i = L.indexOf(p), f = /Right|Down/.test(e.key); if (S.moving) { const F = L.filter(q => !q.dragon), j = F.indexOf(S.hover); S.hover = F[(j + (f ? 1 : F.length - 1) + (j < 0 && !f ? 1 : 0)) % F.length]; return; } UI.select(L[p ? (i + (f ? 1 : L.length - 1)) % L.length : 0]); }
  else if (e.key === 'r') { const d = p && p.dragon && powerReady(p.dragon) ? p.dragon : S.dragons.find(powerReady); if (d) usePower(d); }
  else if (e.key === 'h') callHero();
  else if (e.key === 'm' && p && p.dragon) UI.startMove(p.dragon);
  else if (e.key === 'Enter' && S.moving && S.hover) UI.moveTo(S.hover);
  else if (p && n >= 0 && !S.moving) { p.dragon ? n < 3 && upgrade(p.dragon, n) : Camp.has(Camp.slots()[n]) && buy(p, Camp.slots()[n]); UI.dock(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && S.running) pause(true); });

$('gd').innerHTML = TYPES.map(t => `<li>${icon(t)}<div><b>${DRAGONS[t].name}.</b> ${DRAGONS[t].text} Poder do Ancião, <b>${POWERS[t].name.toLowerCase()}</b>: ${POWERS[t].text}</div></li>`).join('');
$('gf').innerHTML = Object.values(ENEMIES).map(e => `<li><b>${e.name}</b><span>${e.text}</span><em>${e === ENEMIES.hunter ? 'Alterna ' + ELEMS.map(icon).join('') : e === ENEMIES.rune ? 'Imune ao seu dragão mais forte' : e.imm.length ? 'Imune a ' + e.imm.map(icon).join('') : 'Sem imunidade'}</em></li>`).join('');
$('gx').innerHTML = Object.values(COMBOS).map(c => `<li>${c.of.map(icon).join('')}<div><b>${c.name}.</b> ${c.text}</div></li>`).join('');
$('gm').innerHTML = MAPS.map(m => `<li><b>${m.name}</b><span>${m.text}</span><em>${modText(m)}</em></li>`).join('');

// Painel de som: cada grupo tem liga/desliga e volume, lembrados neste aparelho
Object.assign(Snd.mix, store.mix || { geral: store.vol ?? .8 }); Object.assign(Snd.off, store.off || { geral: !!store.mute });
const saveMix = () => { store.mix = { ...Snd.mix }; store.off = { ...Snd.off }; delete store.vol; delete store.mute; persist(); Snd.apply(); UI.ctl(); };
const DEFAULT_MIX = { geral: .8, musica: .6, dragoes: 1, invasores: 1, efeitos: 1, ambiente: 1, avisos: 1 };
function mixer() {
  $('mix').innerHTML = Object.entries(Snd.GROUPS).map(([g, n]) => { const v = Math.round(Snd.mix[g] * 100), on = !Snd.off[g]; return `<li class="${on ? '' : 'muted'}"><label for="v-${g}">${n}</label><input id="v-${g}" data-g="${g}" type="range" min="0" max="${g === 'geral' ? 100 : 150}" step="5" value="${v}"><output for="v-${g}">${v}%</output><button data-t="${g}" aria-pressed="${on}" aria-label="${n}: ${on ? 'ligado' : 'desligado'}">${on ? 'Ligado' : 'Desligado'}</button></li>`; }).join('');
}
$('mix').oninput = e => { const g = e.target.dataset.g; if (!g) return; Snd.mix[g] = e.target.value / 100; e.target.nextElementSibling.textContent = e.target.value + '%'; if (Snd.off[g]) { Snd.off[g] = false; const b = $('mix').querySelector(`[data-t="${g}"]`); b.textContent = 'Ligado'; b.setAttribute('aria-pressed', true); b.setAttribute('aria-label', `${Snd.GROUPS[g]}: ligado`); b.parentElement.className = ''; } saveMix(); };
$('mix').onchange = e => { if (e.target.dataset.g) Snd.sample(e.target.dataset.g); };
$('mix').onclick = e => { const g = e.target.dataset.t; if (!g) return; Snd.off[g] = !Snd.off[g]; saveMix(); mixer(); $('mix').querySelector(`[data-t="${g}"]`).focus(); };
$('mixreset').onclick = () => { Object.assign(Snd.mix, DEFAULT_MIX); for (const g in Snd.off) Snd.off[g] = false; saveMix(); mixer(); };
mixer(); if (store.gfx !== 'auto') { Gfx.auto = false; Gfx.level = +store.gfx || 0; }
else if (store.nivel && store.nivel.v === 2) { /* v 2: medida feita depois de o jogo ficar mais leve; as antigas não valem */ const { n, t, c } = store.nivel, d = Date.now() - t; Gfx.level = Math.min(Gfx.level, Math.max(0, (n | 0) + (d > 6048e5 ? 1 : 0))); Gfx.corte = c && d < 6048e5 ? 1 : 0; } // o que este aparelho aguentou da última vez; depois de uma semana, tenta um nível acima
