// No console, com o jogo aberto: await import('/ferramentas/testes/tudo-morre.js'); await tudoMorre()
// Cria cada invasor, entrega ovos, congela, queima e mata de todos os jeitos; abre as cenas da história; confere a qualidade automática e se sobra memória.
await import('/ferramentas/testes/regioes.js');
window.tudoMorre = async () => {
  const ruim = [], dorme = t => new Promise(r => setTimeout(r, t)); addEventListener('error', e => ruim.push(e.message)); const ce = console.error; console.error = (...a) => { ruim.push(a.join(' ').slice(0, 300)); ce(...a); };
  regiao(4, 3, 0, { up: 2 }); S.running = true; const hows = ['fire', 'ice', 'poison', 'thunder', 'night', 'fall'], T = Object.keys(ENEMIES); let n = 0;
  for (const t of T) for (const how of n % 3 ? [hows[n % 6]] : [hows[n % 6], hows[(n + 3) % 6]]) { n++; try { const e = spawn(t); if (S.cine) endScene(); e.out = true; e.d = 8; giveEggs(e.model, t, 1); for (const m of [MAT.frozen, MAT.burn, MAT.shock, MAT.poison, MAT.base]) e.model.setMat(m); e.model.walk(1, .5, .5, 1, 1); draw(); e.how = how; S.foes.splice(S.foes.indexOf(e), 1); lay(e); for (let k = 0; k < 14; k++) { tickDead(.12); FX.update(.12); } draw(); for (let k = 0; k < 30; k++) tickDead(.12); } catch (x) { ruim.push(t + ' ' + how + ': ' + x.message); } }
  S.foes = []; clearDead(); if (S.dead.length) ruim.push('sobrou corpo');
  // memória: abrir a mesma fase várias vezes não pode acumular peças
  regiao(4, 3, 2, { up: 6 }); draw(); await dorme(300); const g0 = renderer.info.memory.geometries, t0 = renderer.info.memory.textures; for (let k = 0; k < 4; k++) { regiao(4, 3, 2, { up: 6 }); draw(); } await dorme(300); const g1 = renderer.info.memory.geometries, t1 = renderer.info.memory.textures; if (g1 - g0 > 40 || t1 - t0 > 60) ruim.push(`memória cresceu: peças ${g0} para ${g1}, texturas ${t0} para ${t1}`);
  // qualidade automática
  const q = (ms, vezes) => { for (let i = 0; i < 90 * vezes; i++) Gfx.tick(typeof ms === 'function' ? ms(i) : ms); }, zera = () => { Gfx.auto = true; Gfx.level = 2; Gfx.corte = 0; Gfx.preso = false; Gfx.t = Gfx.n = Gfx.r = 0; Gfx.calma = 0; Gfx.apply(); }, diz = () => [Gfx.level, Gfx.corte, Gfx.preso].join();
  if (TOQUE) { zera(); q(16.7, 5); if (diz() !== '2,0,false') ruim.push('liso e desceu: ' + diz()); zera(); q(33.3, 12); if (diz() !== '2,1,true') ruim.push('pouca energia: ' + diz()); zera(); q(i => i % 2 ? 17 : 42, 1); if (diz() !== '2,1,false') ruim.push('lento 1: ' + diz()); q(i => i % 2 ? 17 : 42, 1); if (diz() !== '1,1,false') ruim.push('lento 2: ' + diz()); q(i => i % 2 ? 17 : 42, 9); if (Gfx.level !== 0) ruim.push('lento fim: ' + diz()); zera(); }
  return [...new Set(ruim)].slice(0, 12).join('\n') || `tudo morre ok (${n} mortes, peças ${g0} para ${g1}, texturas ${t0} para ${t1})`;
};
