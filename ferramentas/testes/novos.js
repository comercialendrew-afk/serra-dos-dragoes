// Põe os dragões novos e um herói em campo para conferir ataques. No console, com o jogo aberto: await import('/ferramentas/testes/novos.js'); cena('wind')
// Mexe no progresso só na memória da página: guarde o localStorage antes e devolva depois.
window.cheio = (laco = 5) => { Camp.data = newCamp(); PHASES.forEach((f, i) => Camp.data.ph[i] = { e: 10, s: 3, m: [true, true], d: 1 }); TYPES.forEach(q => { Camp.data.sp[q] = true; Camp.data.bond[q] = laco; }); Camp.data.esc = 500; for (const k of Tut.ids) Camp.data.seen[k] = true; };
window.cena = (tipo, o = {}) => { // o.n: quantos invasores; o.t: tipo deles; o.f: forma; o.hero
  cheio(); Camp.data.hero = o.hero || 'ice'; const f = PHASES[o.fase ?? 9]; UI.play(phaseMap(f), null, f); document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.paused = false; S.gold = 99999; const P = world.perches.slice().sort((a, b) => b.cover - a.cover);
  const L = [tipo].flat().map((t, i) => { const d = buy(P[i], t); for (let k = 0; k < (o.f ?? 3) * 3; k++) upgrade(d, k % 3); d.show = 1; return d; }); startWave(); S.queue && (S.queue.length = 0); return L.length;
};
window.anda = (s, dt = .033) => { for (let t = 0; t < s; t += dt) step(dt); };
// Avança o tempo na mão até pred(dragão) valer e desenha a cena parada. Não grava nada no navegador.
window.mudo = () => { Storage.prototype.setItem = () => {}; window.requestAnimationFrame = () => 0; };
window.foto = (o = {}) => { UI.frame(.1); const F = o.em || S.foes[0] || S.dragons[0].perch; cam.free = true; cam.x = F.x; cam.z = F.z; cam.dist = o.dist || 17; cam.pitch = o.pitch || .75; cam.yaw = o.yaw || 0; placeCamera(S.time); for (const e of S.foes) e.bar.quaternion.copy(e.model.root.quaternion).invert().multiply(camera.quaternion); U.time.value = S.time; sky.position.copy(camera.position); draw(); };
window.ate = (pred, max = 900) => { let n = 0; while (n++ < max && !pred(S.dragons[0])) { step(.033); FX.update(.033); endScene(); } return n; };
window.olha = (tipo, pred, o = {}) => { mudo(); cena(tipo, o); S.queue = [['soldier', 0], ['ogre', .5], ['goblin', 1], ['harpy', 1.4], ['soldier', 2]].map(([t, at]) => ({ t, at })); const n = ate(pred, o.max); foto({ em: S.dragons[0].perch, ...o }); return n + ' ' + S.foes.map(f => f.type + Math.round(f.hp) + (f.trapT > 0 ? ' preso' : '') + (f.wetT > 0 ? ' molhado' : '') + (f.land > 0 ? ' caído' : '')).join(); };
