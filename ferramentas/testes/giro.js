// Mede se os amigos (e os dragões que resgatam ovos) ficam girando. No console: await import('/ferramentas/testes/giro.js'); giro('night'); giroOvo()
// "voltas": quanto giraram no total; "trocas": quantas vezes o alvo do olhar pulou mais de 90 graus. O normal é menos de 1 troca por segundo.
Storage.prototype.setItem = () => {}; window.requestAnimationFrame = () => 0;
const arma = (t, id) => { Camp.data = newCamp(); PHASES.forEach((f, i) => Camp.data.ph[i] = { e: 5, s: 2, m: [], d: 1 }); TYPES.forEach(q => Camp.data.sp[q] = true); Camp.data.hero = t; const f = PHASES[id]; clearTale(); UI.play(phaseMap(f), null, f); document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.paused = false; };
window.giro = (t, id = 13, w = 5) => {
  arma(t, id); S.wave = w - 1; startWave(); const dt = 1 / 60; let ang = 0, turns = 0, sec = 0, last = null, dir = 0, pior = 0, janela = [];
  for (let c = 0; c < 4; c++) { // quatro chamadas; ladrões com ovo e ovos no chão entram a partir da segunda
    for (let n = 0; n < 60 * 14; n++) { step(dt); endScene(); } S.h.cd = 0; if (c) { S.foes.filter(e => e.out && !e.air && !e.carry).slice(0, 3).forEach(e => { e.carry = 1; e.dir = -1; giveEggs(e.model, e.type, 1); S.nest = Math.max(1, S.nest - 1); }); if (fallRule()) { addGround(world.len * .5, 0, 1, true); addGround(world.len * .62, .4, 1, true); } }
    for (const e of S.foes) e.hp = e.max = 1e7; if (!callHero()) continue; last = null;
    for (let n = 0; n < 60 * 20 && S.h && S.h.m; n++) { step(dt); if (!S.h.m) break; const y = S.h.m.root.rotation.y; sec += dt; if (last !== null) { const a = wrap(y - last); ang += Math.abs(a); if (Math.abs(a) > .02 && Math.sign(a) !== dir) { if (dir) { turns++; janela.push(sec); } dir = Math.sign(a); } janela = janela.filter(q => q > sec - 1); pior = Math.max(pior, janela.length); } last = y; }
    S.over = false; S.lost = 0; S.nest = Math.max(S.nest, 5);
  }
  return `${t}: ${sec.toFixed(0)} s, ${(ang / 6.283).toFixed(1)} voltas, ${turns} trocas de lado, pior segundo ${pior}`;
};
window.giroOvo = (id = 13) => { arma('night', id); const out = []; for (const p of world.perches) { for (const d of [...S.dragons]) { scene.remove(d.model.root); d.perch.dragon = null; } S.dragons.length = 0; S.gold = 9999; S.rescued = false; S.running = false; buy(p, 'fire'); const d = S.dragons[0]; for (let n = 0; n < 60; n++) step(1 / 60); addGround(world.len * .5, 0, 1, false); const o = S.ground[S.ground.length - 1]; o.t = 9; if (!rescue(o)) { out.push('x'); continue; } let last = d.model.root.rotation.y, a = 0, t = 0, roll = 0, z0 = 0, dir = 0; while (d.fly && t < 20) { step(1 / 60); t += 1 / 60; const r = d.model.root.rotation; a += Math.abs(wrap(r.y - last)); last = r.y; if (Math.abs(r.z - z0) > .4) roll++; z0 = r.z; } out.push(`${t.toFixed(1)}s ${(a / 6.283).toFixed(2)}v tranco${roll}`); } return out.join(' | '); };
