// Impressão digital das texturas e dos mapas, para provar que uma otimização não mudou o desenho. Rode antes e depois e compare:
//   node ferramentas/testes/abertura.js 1 faz=ferramentas/testes/digital.js
(async () => {
  const f = a => { let h = 2166136261; const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619); return (h >>> 0).toString(16); }, R = [];
  R.push('texturas ' + [NOISE, GRAD, SCALES, SCALEN, SCALER].map(t => f(t.image.data)).join(' '));
  const M = [...new Map([...MAPS, ...PHASES.map(phaseMap), { ...MAPS[0], id: "serra", vila: 20 }].map(m => [m.id + (m.vila || ""), m])).values()];
  for (const m of M) { const t = performance.now(), w = buildWorld(m), ms = performance.now() - t, G = []; w.root.traverse(o => { if (o.geometry) for (const k of ['position', 'normal', 'color']) if (o.geometry.attributes[k]) G.push(f(o.geometry.attributes[k].array)); if (o.isInstancedMesh) G.push(o.count, f(o.instanceMatrix.array)); }); R.push(`${m.id} ${G.length} ${f(new TextEncoder().encode(G.join()))} ${f(new Float64Array(w.perches.flatMap(p => [p.x, p.y, p.z])))}`); (window.tempos ??= []).push(ms); w.dispose(); await new Promise(r => setTimeout(r, 0)); }
  R.push('media por mapa ms ' + (tempos.reduce((a, b) => a + b) / tempos.length).toFixed(0)); return R.join('\n');
})()
