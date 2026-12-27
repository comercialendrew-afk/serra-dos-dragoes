// Mede se a câmera que segue a tropa balança. Numa tela de celular, no console: carregar este arquivo e chamar medeCam(onda, fase); depois medeCam.como()
// Com window.camVelha (outra versão de followFight), compara as duas na mesma batalha. Roda aos pedaços, sem travar a página.
Storage.prototype.setItem = () => {};
window.medeCam = (onda = 3, fase = 2) => {
  Camp.data = newCamp(); for (let i = 0; i < fase; i++) Camp.data.ph[i] = { e: 9, s: 2, m: [true, true], d: 1 }; const f = PHASES[fase]; UI.play(phaseMap(f), null, f); document.querySelectorAll('dialog[open]').forEach(d => d.close()); store.follow = true; resetCamera(); S.gold = 9e4;
  world.perches.slice(0, 3).forEach((p, i) => buy(p, TYPES[i])); S.sel = null; S.wave = onda - 1; startWave(); S.paused = true; // parado para o jogo; só o teste anda
  const V = { nova: followFight, ...(window.camVelha ? { velha: camVelha } : {}) }, M = {}; for (const k in V) M[k] = { c: { ...cam }, u: {}, andou: 0, maior: 0, trocas: 0 }; let t = 0, ms = 0; const dt = 1 / 30, z0 = { x: cam.x, z: cam.z };
  const anda = () => { const ini = performance.now(); while (performance.now() - ini < 60 && S.running && !S.over && t < 90) { step(dt); S.cine = null; t += dt; for (const k in V) { const m = M[k], a = { ...m.c }; Object.assign(cam, m.c); V[k](dt); m.c = { ...cam }; for (const e of ['x', 'z']) { const v = (cam[e] - a[e]) / dt; m.andou += Math.abs(v) * dt; m.maior = Math.max(m.maior, Math.abs(v)); if (Math.abs(v) > .25) { if (m.u[e] && Math.sign(v) !== m.u[e]) m.trocas++; m.u[e] = Math.sign(v); } } } } ms += performance.now() - ini; if (S.running && !S.over && t < 90) setTimeout(anda, 5); else medeCam.fim = true; };
  medeCam.fim = false; medeCam.como = () => (medeCam.fim ? 'fim ' : 'andando ') + t.toFixed(0) + ' s: ' + Object.entries(M).map(([k, m]) => `${k} andou ${m.andou.toFixed(0)}, pico ${m.maior.toFixed(1)}/s, trocou de lado ${m.trocas}x`).join(' | '); anda();
};
