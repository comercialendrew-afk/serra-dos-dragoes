// Prova de equilíbrio em segundo plano. No console: await import('/ferramentas/testes/prova.js'); prova([25, 26]); depois PR.join('\n')
// Cada fase: 3 vezes com a força recomendada (R), 1 sem melhorias (0) e, nas fases de chefe, com um elemento só. V = venceu com tantos ovos perdidos; P = perdeu naquela onda.
await import('/ferramentas/testes/robo.js');
window.prova = async (ids, vezes = 3, so = ['fire', 'ice', 'thunder', 'night', 'sand']) => {
  window.PR = []; const vez = () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }), um = (i, o) => { let v; try { v = robo(i, 1, o); } catch (e) { return 'ERRO ' + e.message; } return (/VENCE/.test(v) ? 'V' + S.lost : /TRAVOU/.test(v) ? 'TRAVOU' : 'P' + S.wave); };
  for (const i of ids) { const L = []; for (let k = 0; k < vezes; k++) { await vez(); L.push(um(i, { porFase: 26 })); } await vez(); L.push('0:' + um(i, { porFase: 0 })); if (PHASES[i].boss) for (const t of so) { await vez(); L.push(t + ':' + um(i, { porFase: 26, so: t })); } PR.push(`${i + 1} R:${L.join(' ')}`); } PR.push('fim');
};
// Limite de cada fase, por aproximação: venceu, fica mais dura; perdeu, mais leve. limiar([50, 51]); depois LM.join('\n'). O número final já multiplica o HARD.mate atual.
window.limiar = async (ids, n = 9, ini = 1.8) => {
  window.LM = []; const vez = () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
  for (const i of ids) { let d = ini, p = 1.45, ant = null, L = [], s = ''; for (let k = 0; k < n; k++) { await vez(); let v; try { v = robo(i, 1, { porFase: 26, duro: d }); } catch (e) { LM.push(i + ' ERRO ' + e.message); break; } const g = /VENCE/.test(v); s += g ? 'V' : 'p'; if (ant !== null && ant !== g) p = Math.max(1.06, Math.sqrt(p)); ant = g; d = g ? d * p : d / p; if (k > 3) L.push(d); } LM.push(`${i}: ${Math.exp(L.reduce((a, b) => a + Math.log(b), 0) / L.length).toFixed(2)} ${s}`); } LM.push('fim');
};
