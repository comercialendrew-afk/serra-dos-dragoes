// O Santuário em três etapas (Ninho, Laços e Santuário da Rainha), a equipe de seis e o desafio do dia.

// ---------- laços ----------
const BOND_MAX = 10, BOND_COST = [5, 8, 11, 14, 18, 22, 27, 32, 38, 45], LACOS_AT = 5, RAINHA_AT = 14; // fases (contando de 0) que abrem cada etapa
const lacosOpen = () => Camp.won(LACOS_AT), rainhaOpen = () => Camp.won(RAINHA_AT);
const bondCost = t => { const n = bondOf(t); return n >= BOND_MAX ? null : BOND_COST[n]; };
const chapOpen = (t, k) => bondOf(t) >= [0, 4, 8][k];
function bondNews(t, n) { // o que o nível n traz, além da força
  if (n === HERO_BOND && HEROES[t]) return `${MATES[t].name} pode lutar na estrada. ${HEROES[t].does}.`;
  return { 4: 'Segundo capítulo da história.', 5: MATES[t].gift, 7: 'O poder recarrega 20% mais rápido.', 8: 'Último capítulo da história.', 10: 'Chifres e coleira de ouro para o dragão.' }[n] || `+${n * 2}% de dano para este dragão.`;
}
// ---------- ninhos da Rainha ----------
const NESTS = [
  { id: 'serra', v: .1, text: n => `+${n * 10}% de ouro ao vencer cada onda` },
  { id: 'pico', v: .02, text: n => `Invasores andam ${n * 2}% mais devagar` },
  { id: 'pantano', v: .08, text: n => `Queimadura e veneno ferem ${n * 8}% mais` },
  { id: 'cratera', v: .05, text: n => `+${n * 5}% de dano em chefes` },
  { id: 'fortaleza', v: .12, text: n => `Dragões presos se soltam ${n * 12}% antes` },
  { id: 'cume', v: .03, text: n => `Dragões custam ${n * 3}% menos` },
  { id: 'gruta', v: .08, text: n => `Poderes especiais ${n * 8}% mais fortes` },
  { id: 'covil', v: .1, text: n => `Heróis ${n * 10}% mais fortes e descansam menos` },
], NEST_COST = [40, 70, 110];
const nestDone = k => Camp.won(PHASES.findLastIndex(f => f.r === k)), nestCost = q => { const n = Camp.data.nests[q.id] || 0; return n >= 3 ? null : NEST_COST[n]; };
const canSpend = () => TYPES.some(t => Camp.has(t) && bondCost(t) !== null && bondCost(t) <= Camp.data.esc);

// ---------- telas ----------
function sanct() {
  const D = Camp.data, g = D.eggs[0], n = Camp.saved(), tab = S.tab || 'ninho', tb = (k, t, open, need) => `<button data-tab="${k}" aria-pressed="${tab === k}" ${open ? '' : 'disabled'}>${open ? '' : LOCK}<span>${t}${open ? '' : `<small>Vença a fase ${need}</small>`}</span></button>`;
  $('sanct').dataset.tab = tab;
  $('sanct').innerHTML = `<header><h2>Santuário</h2><div class="tabs" role="group" aria-label="Partes do Santuário">${tb('ninho', 'Ninho', true)}${tb('lacos', 'Laços', lacosOpen(), LACOS_AT + 1)}${tb('rainha', 'Ninhos da Rainha', rainhaOpen(), RAINHA_AT + 1)}</div><span class="s">${SCALE}${D.esc} <small>escamas</small></span><button data-c="back">${IC.back}Voltar</button></header>
  ${g ? `<div class="hatch ${g}"><p><b>Um ovo diferente está pronto.</b> Ele veio ${EGG_FROM[g]}.</p><button class="main" data-c="hatch">Chocar o ovo</button></div>` : ''}${{ ninho: sanctNest, lacos: sanctBonds, rainha: sanctQueen }[tab](g, n)}`;
}
const EGG_FROM = { thunder: 'do trono do Rei Goblin e solta faíscas', twin: 'da toca do Gigante e tem duas cores', night: 'da cripta do Lich e brilha no escuro', wind: 'do alto da Forja, onde o Senhor Salamandra o deixou por ser leve demais, e balança sozinho', tide: 'do poço da Torre do Carcereiro e está sempre molhado', steel: 'do Cume, deixado pelo dragão que você libertou, e pesa como uma bigorna', crystal: 'do peito do Colosso e reflete o seu rosto', aurora: 'do último ninho do Covil e acende em rosa quando alguém chega perto' };
const perkCard = (attr, name, l, max, text, c, extra = '') => `<li><button ${attr} ${c === null || Camp.data.esc < c || extra ? 'disabled' : ''}><b>${name}</b><span class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span><small>${extra || text}</small><em>${c === null ? 'Completo' : `${SCALE}${c}`}</em></button></li>`;
const sanctNest = (g, n) => `${g ? '' : `<p>${n ? `${n} ${n === 1 ? 'ovo salvo virou um filhote seu' : 'ovos salvos viraram filhotes seus'}. As escamas que eles soltam fortalecem todos os dragões, em qualquer modo.` : 'Aqui vão morar os filhotes dos ovos que você salvar na campanha.'}</p>`}<ul class="pk">${PERKS.map(p => { const l = Camp.data.up[p.id] || 0; return perkCard(`data-pk="${p.id}"`, p.name, l, p.max, p.text(l), Camp.cost(p)); }).join('')}</ul>`;
const sanctQueen = () => `<p>A Rainha quer de pé os oito ninhos que o Caçador esvaziou. Cada um guarda uma bênção que vale em todas as fases.</p><ul class="pk">${NESTS.map((q, k) => { const l = Camp.data.nests[q.id] || 0; return perkCard(`data-nest="${q.id}"`, REGIONS[k].name, l, 3, l ? q.text(l) : `Agora vazio. Com um nível: ${q.text(1).replace(/^./, c => /[A-Z]/.test(c) ? c.toLowerCase() : c)}`, nestCost(q), nestDone(k) ? '' : 'Vença o último chefe da região'); }).join('')}</ul>`;
function sanctBonds() {
  const t = S.bond ??= Camp.team()[0], n = bondOf(t), c = bondCost(t), M = MATES[t], k = S.chap ?? -1;
  return `<div class="bd"><div class="bl" role="group" aria-label="Duplas">${TYPES.map(q => Camp.has(q) ? `<button class="bc ${q}" data-bond="${q}" aria-pressed="${q === t}">${icon(q)}<span><b>${MATES[q].name}</b><small>${ELEM[q].name}, laço ${bondOf(q)}</small></span></button>` : `<span class="bc lk">${LOCK}<span><b>${ELEM[q].name}</b><small>Ovo com o chefe</small></span></span>`).join('')}</div>
  <div class="bx"><h3>${mateBond(t)}</h3><p class="bn">Companhia do ${DRAGONS[t].name}${HEROES[t] && n >= HERO_BOND ? '. Já pode lutar ao seu lado' : ''}</p><span class="pips" role="img" aria-label="Laço ${n} de ${BOND_MAX}">${Array.from({ length: BOND_MAX }, (_, i) => `<i class="${i < n ? 'on' : ''} ${[4, 6, 9].includes(i) || i === HERO_BOND - 1 && HEROES[t] ? 'key' : ''}"></i>`).join('')}</span>
  ${k >= 0 && chapOpen(t, k) ? `<p class="ch">${M.ch[k]}</p>` : `<p>${n ? `Agora: +${n * 2}% de dano.` : 'O laço ainda está começando.'} ${c === null ? 'Laço completo. Não existe dupla mais unida nesta serra.' : `<b>Laço ${n + 1}:</b> ${bondNews(t, n + 1)}`}</p>`}
  <div class="acts">${c === null ? '' : `<button class="main" data-bup ${Camp.data.esc < c ? 'disabled' : ''}>Fortalecer <span>${c}</span>${SCALE}</button>`}${[0, 1, 2].map(i => `<button data-ch="${i}" aria-pressed="${k === i}" ${chapOpen(t, i) ? '' : 'disabled'}>${chapOpen(t, i) ? '' : LOCK}${['Capítulo 1', 'Capítulo 2', 'Capítulo 3'][i]}${chapOpen(t, i) ? '' : `<small>laço ${[0, 4, 8][i]}</small>`}</button>`).join('')}</div></div></div>`;
}
function openTab(k) { S.tab = k; S.chap = -1; const L = k === 'lacos'; if (L) S.bond = Camp.has(S.bond) ? S.bond : Camp.team()[0]; S.kidsOn = !L; S.show = L ? { t: S.bond, s: 3 } : k === 'rainha' ? { t: 'queen', s: 4 } : null; if (k === 'rainha') S.kidsOn = false; UI.menu(); sanct(); resize(); }
$('sanct').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const q = b.dataset, D = Camp.data, again = s => { saveCamp(); sanct(); $('sanct').querySelector(s)?.focus(); };
  if (S.egg && q.c !== 'back') return; if (q.c === 'back') return go(S.from || 'home');
  if (q.tab) { openTab(q.tab); $('sanct').querySelector(`[data-tab="${q.tab}"]`).focus(); }
  else if (q.pk) { const p = PERKS.find(x => x.id === q.pk), c = Camp.cost(p); if (c === null || D.esc < c) return; D.esc -= c; D.up[p.id] = (D.up[p.id] || 0) + 1; Snd.play('up'); for (const k of S.kids) FX.burst(k.m.root.position, 0xffffff, 0x4ff0d4, 8, 2, 1, .3); again(`[data-pk="${p.id}"]`); }
  else if (q.nest) { const p = NESTS.find(x => x.id === q.nest), c = nestCost(p); if (c === null || D.esc < c) return; D.esc -= c; D.nests[p.id] = (D.nests[p.id] || 0) + 1; Snd.play('save'); FX.burst(V(world.nest.x, 1, world.nest.z), 0xffffff, 0xffe08a, 50, 4, 1.3, .5); if (hero) roarHero(); again(`[data-nest="${p.id}"]`); }
  else if (q.bond) { S.bond = q.bond; S.chap = -1; S.show = { t: q.bond, s: 3 }; UI.menu(); mateVoice(q.bond); again(`[data-bond="${q.bond}"]`); }
  else if ('bup' in q) { const t = S.bond, c = bondCost(t); if (c === null || D.esc < c) return; D.esc -= c; D.bond[t] = bondOf(t) + 1; const n = bondOf(t); S.chap = -1; if (n === HERO_BOND && HEROES[t] && !D.hero) D.hero = t; if (n === BOND_MAX) UI.menu(); Snd.play('up'); mateVoice(t); if (hero) { FX.burst(V(hero.root.position.x, hero.root.position.y + 1.4, hero.root.position.z), 0xffffff, ELEM[t].color, 40, 4, 1.2, .5); roarHero(); } for (const m of S.mates) FX.burst(V(m.M.root.position.x, 1.4, m.M.root.position.z), 0xffffff, 0xffb0c8, 16, 2, 1, .3); again('[data-bup]'); }
  else if (q.ch) { S.chap = S.chap === +q.ch ? -1 : +q.ch; again(`[data-ch="${q.ch}"]`); }
  else if (q.c === 'hatch' && !S.egg) { if (S.tab !== 'ninho') openTab('ninho'); hatch(D.eggs[0]); }
};

// ---------- equipe e herói ----------
const HEROL = Object.keys(HEROES), crewOn = () => TYPES.filter(Camp.has).length > 6 || HEROL.some(heroOk);
const crewRow = () => crewOn() ? `<button class="crew" data-c="crew"><span>${Camp.team().map(icon).join('')}</span><b>${HEROL.some(heroOk) ? heroOk(Camp.data.hero) ? 'com ' + MATES[Camp.data.hero].name : 'sem herói' : 'Equipe'}</b><em>Trocar</em></button>` : '';
function crew(done) {
  const D = Camp.data, own = TYPES.filter(Camp.has), draw = msg => {
    const T = Camp.team(); $('crewbox').innerHTML = `<div class="acts" style="justify-content:space-between"><h2>Sua equipe</h2><button class="main" data-ok>Pronto</button></div>${own.length > 6 ? `<p aria-live="polite">${msg || `Leve até 6 dragões. Escolhidos: ${T.length}.`}</p><div class="tg">${own.map(t => `<button class="card ${t}" data-tm="${t}" aria-pressed="${T.includes(t)}"><span class="t">${icon(t)}<b>${ELEM[t].name}</b></span><span class="d">${DRAGONS[t].tag}</span></button>`).join('')}</div>` : ''}
    <h3>Herói na estrada</h3><p>${HEROL.some(heroOk) ? 'Um companheiro luta com você. Chame durante a onda: ele cansa, descansa e volta.' : 'Leve o laço de um companheiro ao nível 2 para ele lutar com você.'}</p><div class="tg">${HEROL.map(t => heroOk(t) ? `<button class="card ${t}" data-hr="${t}" aria-pressed="${D.hero === t}"><span class="t">${icon(t)}<b>${MATES[t].name}</b></span><span class="d">${HEROES[t].does}</span></button>` : `<div class="card lk"><span class="t">${LOCK}<b>${Camp.has(t) ? MATES[t].name : ELEM[t].name}</b></span><span class="d">${Camp.has(t) ? `Laço ${HERO_BOND} no Santuário` : 'Encontre o dragão antes'}</span></div>`).join('')}</div>`;
  };
  $('crewbox').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const q = b.dataset; if ('ok' in q) return $('crew').close(); let msg = '';
    if (q.tm) { const T = Camp.team(); if (T.includes(q.tm)) { if (T.length < 2) msg = 'Leve pelo menos um dragão.'; else T.splice(T.indexOf(q.tm), 1); } else if (T.length > 5) msg = 'A equipe já tem 6. Toque em um para tirar e abrir lugar.'; else T.push(q.tm); D.team = T; }
    if (q.hr) D.hero = D.hero === q.hr ? null : q.hr; saveCamp(); draw(msg); $('crewbox').querySelector(q.tm ? `[data-tm="${q.tm}"]` : `[data-hr="${q.hr}"]`)?.focus();
  };
  $('crew').onclose = done; draw(); $('crew').showModal();
}

// ---------- desafio do dia ----------
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const MODS = {
  fast: () => 'Todos os invasores correm mais.', armor: () => 'Todos usam armadura reforçada. Garras, veneno e golpes fortes ajudam.', poor: () => 'Você começa com um quarto a menos de ouro.', few: () => 'No máximo 5 dragões em campo.', sky: () => 'O céu está cheio: harpias em todas as ondas.', ban: q => `Hoje o ${DRAGONS[q.ban].name} descansa.`,
};
const dayMod = m => !!S.daily && S.daily.mod === m, dayStop = t => dayMod('ban') && S.daily.ban === t || dayMod('few') && S.dragons.length >= 5;
const dayOpen = () => Camp.won(2), DAY_PAY = [30, 45, 60];
function today() { // sorteado pela data, uma vez por dia
  const D = Camp.data.day, k = dayKey(); if (D.q && D.q.k === k) return D.q; let h = 7; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; const R = rng(h % 1e6), W = PHASES.map((f, i) => i).filter(i => i > 0 && Camp.won(i)).slice(-9), own = TYPES.filter(Camp.has), L = Object.keys(MODS).filter(m => m !== 'ban' || own.length > 4); R();
  D.q = { k, i: W[R() * W.length | 0], mod: L[R() * L.length | 0], ban: own[R() * own.length | 0] }; saveCamp(); return D.q;
}
const dayDone = () => Camp.data.day.k === dayKey(), dayPhase = q => ({ ...PHASES[q.i], daily: q });
const streak = () => { const y = new Date(); y.setDate(y.getDate() - 1); return [dayKey(), dayKey(y)].includes(Camp.data.day.k) ? Camp.data.day.n || 0 : 0; };
function dayDialog() {
  const q = today(), f = PHASES[q.i], n = streak();
  $('daybox').innerHTML = `<h2>Desafio do dia</h2><p><b>Fase ${q.i + 1}, ${f.name}.</b> ${MODS[q.mod](q)}</p><p class="gain">${dayDone() ? 'Vencido hoje. Amanhã tem outro.' : `+${DAY_PAY[store.diff] + Math.min(n, 5) * 5} ${SCALE} escamas`}</p><p>${n ? `${n} ${n > 1 ? 'dias seguidos' : 'dia seguido'}. ` : ''}Cada dia seguido aumenta o prêmio, até o quinto.</p><div class="sg" role="group" aria-label="Dificuldade">${DIFFS.map((d, k) => `<button data-dd="${k}" aria-pressed="${k === store.diff}">${d.name}</button>`).join('')}</div>${crewRow()}<div class="acts"><button data-dx>Voltar</button><button class="main" data-dgo>${IC.play}${dayDone() ? 'Jogar de novo' : 'Aceitar'}</button></div>`;
  $('daybox').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.dd) { store.diff = +b.dataset.dd; persist(); dayDialog(); } else if (b.dataset.c === 'crew') crew(dayDialog); else { $('day').close(); if ('dgo' in b.dataset) { const f = dayPhase(q); S.diff = store.diff; clearTale(); UI.play(phaseMap(f), null, f); } } };
  if (!$('day').open) $('day').showModal();
}
function dayEnd(win) {
  const f = S.phase, q = f.daily, D = Camp.data.day; store.run = null; $('end').classList.remove('wide'); let pay = 0;
  if (win && !(D.k >= q.k)) { const y = new Date(q.k + 'T12:00'); y.setDate(y.getDate() - 1); D.n = D.k === dayKey(y) ? (D.n || 0) + 1 : 1; D.k = q.k; pay = DAY_PAY[S.diff] + Math.min(D.n - 1, 5) * 5; Camp.data.esc += pay; } saveCamp();
  if (win) for (const d of S.dragons.slice(0, 3)) roar(d); else Snd.play('egg', null, { rate: .65 });
  $('endbox').innerHTML = `<h2>${win ? 'Desafio vencido' : 'O ninho ficou vazio'}</h2>${win ? starRow(S.lost === 0 ? 3 : S.lost <= 3 ? 2 : 1) : ''}<p>${win ? pay ? `${D.n} ${D.n > 1 ? 'dias seguidos' : 'dia'}. Volte amanhã para o próximo.` : 'O prêmio deste desafio você já ganhou.' : 'O desafio continua aberto até o fim do dia.'}</p>${pay ? `<p class="gain">+${pay} ${SCALE} escamas</p>` : ''}<div class="acts">${win ? '' : `<button class="main" data-act="again">${IC.restart}Tentar de novo</button>`}<button ${win ? 'class="main"' : ''} data-act="camp">${IC.map}Mapa</button><button data-act="sanct">${IC.nest}Santuário</button></div>`; $('end').showModal();
}

// Quem já tinha vencido chefes que agora guardam ovos recebe os ovos ao abrir o jogo
function oldEggs() { const D = Camp.data; REGIONS.forEach((r, k) => { if (r.gift && nestDone(k) && !D.sp[r.gift] && !D.eggs.includes(r.gift)) D.eggs.push(r.gift); }); }
oldEggs();
