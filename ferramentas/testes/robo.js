// Robô que joga uma fase sozinho para medir o equilíbrio. No console, com o jogo aberto:
//   await import('/ferramentas/testes/robo.js'); robo(14, 1)      fase 15 no Guerreiro
// Opções: so: 'fire' (um elemento só), equipe: [...], antigos: true (só os seis primeiros), semHeroi, semRainha, porFase (escamas ganhas por fase)
// Não grava o progresso, mas troca Camp.data na memória: recarregue a página depois.
window.robo = (id, diff = 1, o = {}) => {
  Storage.prototype.setItem = () => {}; window.requestAnimationFrame = () => 0; FX.breath = FX.burst = FX.emit = () => {}; S.diff = diff; const f = PHASES[id];
  Camp.data = newCamp(); for (let i = 0; i < id; i++) Camp.data.ph[i] = { s: 2, m: [], d: 1 }; REGIONS.forEach((r, k) => { if (r.gift && nestDone(k)) Camp.data.sp[r.gift] = true; });
  let own = TYPES.filter(Camp.has); if (o.antigos) own = own.filter(t => TYPES.indexOf(t) < 6); if (o.so) own = [o.so].flat(); if (o.so) own.forEach(t => Camp.data.sp[t] = true);
  const V = {}; for (const t of TYPES) V[t] = 0;
  const val = w => { const v = {}; for (const e of TYPES) v[e] = 0; for (const [t, n] of phaseWave(f, w)) { const E = t === 'rune' ? { ...ENEMIES[t], imm: S.phase ? DRAGONS[runeOf()].elems : [] } : ENEMIES[t], h = E.hp * n; for (const e of TYPES) v[e] += Math.max(...DRAGONS[e].elems.map(x => E.boss ? h * (E.imm.includes(x) ? .5 : 1) : E.imm.includes(x) || E.fly && (x === 'poison' || x === 'crystal') ? 0 : (E.res || []).includes(x) ? h * .5 : (E.weak || []).includes(x) ? h * 1.3 : h)); } return v; };
  const K = { poison: 1.6, night: 1.3, ice: 1.5, crystal: 1.4, wind: 1.35, tide: 1.35, steel: 1.15 }, pow = (t, up) => { const s = stats(t, up); return (s.dmg * (K[t] || 1) + s.burn * 1.4) / s.rate * Math.pow(s.targets, t === 'night' ? .4 : .6) * Math.pow(s.range / 6, 1.6); };
  for (let w = 1; w <= f.n; w++) { const q = val(w); for (const t of TYPES) V[t] += q[t]; } let T = o.equipe || own.slice().sort((a, b) => (b === 'aurora' ? 1e9 : V[b] * pow(b, [1, 1, 1]) / DRAGONS[b].cost) - (a === 'aurora' ? 1e9 : V[a] * pow(a, [1, 1, 1]) / DRAGONS[a].cost)).slice(0, 6); Camp.data.team = T.slice();
  // escamas que o jogador já teria gasto, sempre na melhoria mais barata
  let e = id * (o.porFase ?? 32); for (let k = 0; k < 200; k++) { const L = PERKS.filter(p => Camp.cost(p) !== null).map(p => [Camp.cost(p), () => Camp.data.up[p.id] = (Camp.data.up[p.id] || 0) + 1]); if (lacosOpen()) for (const t of T) if (bondCost(t) !== null) L.push([bondCost(t) * 1.01, () => Camp.data.bond[t] = bondOf(t) + 1, bondCost(t)]); if (rainhaOpen()) NESTS.forEach((q, k) => { if (nestDone(k) && nestCost(q) !== null) L.push([nestCost(q) * 1.02, () => Camp.data.nests[q.id] = (Camp.data.nests[q.id] || 0) + 1, nestCost(q)]); }); L.sort((a, b) => a[0] - b[0]); if (!L.length || (L[0][2] ?? L[0][0]) > e) break; e -= L[0][2] ?? L[0][0]; L[0][1](); }
  const H = ['ice', 'thunder', 'tide', 'steel', 'poison', 'night'].filter(t => own.includes(t) && heroOk(t)); if (o.semHeroi) Camp.data.hero = 'none'; else if (H.length) { const t = o.heroi || (f.boss && H.includes('steel') ? 'steel' : H.includes('thunder') ? 'thunder' : H[0]); if (lacosOpen()) Camp.data.bond[t] = Math.max(2, bondOf(t)); Camp.data.hero = t; }
  UI.play(phaseMap(f), null, f); document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.paused = false; const P = world.perches.slice().sort((a, b) => b.cover - a.cover), log = [];
  const near = p => world.perches.filter(q => q !== p && q.dragon && q.dragon.type !== 'aurora' && Math.hypot(q.x - p.x, q.z - p.z) < DRAGONS.aurora.range + .6).map(q => q.dragon), C = p => p.cover / 20;
  const spend = () => { for (let g = 0; g < 40; g++) {
    const free = P.find(q => !q.dragon), v = {}, inv = {}; for (const t of TYPES) { v[t] = 0; inv[t] = 1; } for (let w = S.wave + 1; w <= Math.min(f.n, S.wave + 3); w++) { const q = val(w); for (const t of TYPES) v[t] += q[t]; } for (const d of S.dragons) inv[d.type] += d.spent; const tot = Object.values(inv).reduce((a, b) => a + b); for (const t of TYPES) v[t] *= 1.15 - inv[t] / tot;
    const pw = (t, up, p) => v[t] * pow(t, up) * C(p), all = d => pw(d.type, d.up, d.perch); let b = null; const add = (x, c, go) => { if (!b || x > b.x) b = { x, c, go }; };
    if (free) for (const t of T) { const c = dragonCost(t); if (t === 'aurora') { if (S.dragons.some(d => d.type === t)) continue; const p = P.filter(q => !q.dragon).sort((a, z) => near(z).length - near(a).length)[0]; add(near(p).reduce((a, d) => a + all(d) * .26, 0) / c, c, () => buy(p, t)); } else add(pw(t, [0, 0, 0], free) / c, c, () => buy(free, t)); }
    for (const d of S.dragons) for (let k = 0; k < 3; k++) { const c = upCost(d, k); if (c === null) continue; const u = d.up.slice(); u[k]++; add((d.type === 'aurora' ? near(d.perch).reduce((a, n) => a + all(n) * (k ? .02 : .07), 0) : pw(d.type, u, d.perch) - pw(d.type, d.up, d.perch)) / c, c, () => upgrade(d, k)); }
    if (!b) return; if (S.gold < b.c) { if (S.dragons.length) return; const t = T.filter(t => t !== 'aurora' && dragonCost(t) <= S.gold).sort((a, z) => v[z] - v[a])[0]; if (!t) return; buy(free, t); continue; } b.go();
  } };
  while (!S.over && S.wave < f.n) {
    spend(); if (canRescue()) { rescue(S.ground.slice().sort((a, b) => a.d - b.d)[0]); for (let n = 0; n < 400 && S.dragons.some(d => d.fly); n++) step(.05); } startWave(); let n = 0;
    while (S.running && n++ < 9000) { step(.05); if (n % 30 === 0 && S.foes.length > 4) S.dragons.forEach(d => powerReady(d) && usePower(d)); if (n % 20 === 0 && S.foes.filter(e => e.out).length > 2) callHero(); if (n % 40 === 0) spend(); endScene(); if (!o.semRainha && S.foes.some(e => e.def.boss && e.d > world.len * .35)) callQueen(); }
    if (n >= 9000) return 'TRAVOU na onda ' + S.wave; log.push(S.lost);
  }
  document.getElementById('end').close(); return `${id + 1} ${['Aprendiz', 'Guerreiro', 'Lenda'][diff]}: ${S.lost < 10 && S.wave >= f.n ? 'VENCE' : 'PERDE onda ' + S.wave + '/' + f.n}, perdidos ${S.lost} [${log}] ${S.dragons.map(d => d.type.slice(0, 2) + d.stage)} herói ${Camp.data.hero}`;
};
