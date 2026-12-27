// Mostra uma fase já em andamento, para ver cenário, regra e chefe. No console, com o jogo aberto (não grava o progresso):
//   await import('/ferramentas/testes/regioes.js'); regiao(25, 2, 12)   fase 26, onda 2, 12 segundos depois
Storage.prototype.setItem = () => {};
window.regiao = (i, w = 2, s = 12, o = {}) => {
  Camp.data = newCamp(); for (let k = 0; k < i; k++) Camp.data.ph[k] = { e: 9, s: 2, m: [true, false], d: 1 }; TYPES.forEach(t => Camp.data.sp[t] = true); Camp.data.team = o.equipe ? o.equipe : i >= 75 ? ['fire', 'steel', 'thunder', 'mirror', 'sun', 'ice', 'aurora'] : i >= 50 ? ['fire', 'tide', 'thunder', 'echo', 'magma', 'ice', 'aurora'] : ['fire', 'ice', 'thunder', 'night', 'root', 'sand', 'aurora'];
  document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.diff = 1; const f = PHASES[i]; UI.play(phaseMap(f), null, f); S.gold = 1e5; S.wave = w - 1; const P = world.perches.slice().sort((a, b) => b.cover - a.cover);
  Camp.data.team.forEach((t, k) => { if (P[k]) { buy(P[k], t); for (let q = 0; q < (o.up ?? 6); q++) upgrade(P[k].dragon, q % 3); } }); UI.select(null); S.paused = false; for (let k = 0; k < 30; k++) step(.05); if (s) { startWave(); for (let k = 0; k < s * 20 && S.running; k++) { step(.05); if (S.cine) endScene(); } } S.paused = !!o.para; UI.dock();
  return `${f.name}: regra ${Regra.id}, invasores ${S.foes.length}, ovos no ninho ${S.nest}, perdidos ${S.lost}`;
};
