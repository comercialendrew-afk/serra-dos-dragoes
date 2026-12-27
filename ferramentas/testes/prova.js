// Prova de equilíbrio em segundo plano. No console: await import('/ferramentas/testes/prova.js'); prova([25, 26]); depois PR.join('\n')
// Cada fase: 3 vezes com a força recomendada (R), 1 sem melhorias (0) e, nas fases de chefe, com um elemento só. V = venceu com tantos ovos perdidos; P = perdeu naquela onda.
await import('/ferramentas/testes/robo.js');
window.prova = async (ids, vezes = 3, so = ['fire', 'ice', 'thunder', 'night', 'sand']) => {
  window.PR = []; const vez = () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }), um = (i, o) => { let v; try { v = robo(i, 1, o); } catch (e) { return 'ERRO ' + e.message; } return (/VENCE/.test(v) ? 'V' + S.lost : /TRAVOU/.test(v) ? 'TRAVOU' : 'P' + S.wave); };
  for (const i of ids) { const L = []; for (let k = 0; k < vezes; k++) { await vez(); L.push(um(i, { porFase: 26 })); } await vez(); L.push('0:' + um(i, { porFase: 0 })); if (PHASES[i].boss) for (const t of so) { await vez(); L.push(t + ':' + um(i, { porFase: 26, so: t })); } PR.push(`${i + 1} R:${L.join(' ')}`); } PR.push('fim');
};
