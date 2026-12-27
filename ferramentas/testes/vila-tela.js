// Vila no navegador, sem gravar progresso. cheia(n): vila completa do ninho n; rodada(): abre todas as telas e procura texto quebrado
Storage.prototype.setItem = () => {}; window.erros = window.erros || []; addEventListener('error', e => erros.push(e.message));
window.cheia = (n = 10, cena = 'serra') => {
  if (S.screen !== 'vila') Vila.abre(); const v = Vila.v; v.tudo = true; v.cena = cena; v.ouro = 5e5; v.esc = 5e4; VR.ninho(v).lv = n; const C = { fases: 25, tem: () => true, regiao: () => true }, L = []; let id = 5000;
  for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const a = Math.abs(x), c = Math.abs(z); if (((a === 6 && c < 5) || (c === 6 && a < 5) || (a === 5 && c === 5)) && !(x === -6 && (z === 2 || z === 3))) L.push(['muro', x * 1.5, z * 1.5]); }
  v.b = v.b.filter(b => b.t !== 'muro'); for (const [t, x, z] of L) { const q = { id: id++, t, lv: 1, x, z }; if (VR.cabe(v, q) && VR.conta(v, 'muro') < VR.limite(v, 'muro')) v.b.push(q); }
  const R = rng(5), k = Object.keys(VR.DECO); for (const t of ['totem', 'incub', 'acamp', 'guarda', 'torre', 'balista', 'tesouro', 'mina', 'espinho', 'enfeite']) for (let i = 0; i < 900 && VR.conta(v, t) < VR.limite(v, t); i++) { const q = { id: id++, t, lv: n, x: VR.prende(t, R() * 24 - 12), z: VR.prende(t, R() * 24 - 12) }; if (t === 'enfeite') q.k = k[VR.conta(v, t) % k.length]; if (VR.cabe(v, q)) v.b.push(q); }
  v.dr = TYPES.map((sp, i) => ({ id: 50 + i, sp, lv: Math.max(1, Math.min(15, n + 3 - i % 4)) })); v.b.filter(b => b.t === 'guarda').forEach((b, i) => { b.d = 50 + i; }); for (const b of v.b) if (!VR.B[b.t].pronto && b.t !== 'ninho') b.lv = n; Vila.faz('fecha'); v.cena = 'x'; Vila.faz('cena', { k: cena }); Vila.faz('fecha'); return v.b.length;
};
window.rodada = () => {
  const bad = [], chk = n => { const m = document.getElementById('vila').innerHTML.replace(/src="[^"]*"/g, '').match(/.{0,30}(\$\{|undefined|NaN|\[object).{0,20}/); if (m) bad.push(n + ': ' + m[0]); if (window.cortes) { const c = cortes(); if (c !== 'ok') bad.push(n + ' > ' + c); } };
  if (S.screen !== 'vila') Vila.abre(); const F = (k, q) => { Vila.faz(k, q); chk(k + (q ? JSON.stringify(q) : '')); }; chk('inicio'); for (const k of ['loja', 'drags', 'mais', 'ninho', 'fecha']) F(k);
  for (const t of Object.keys(VR.B)) { const b = Vila.v.b.find(b => b.t === t); if (!b) continue; const p = project(b.x, t === 'muro' ? .7 : VM.alto[t] * .35, b.z), r = canvas.getBoundingClientRect(); Vila.tap({ clientX: p.x + r.left, clientY: p.y + r.top }); chk('tocar ' + t); Vila.faz('fecha'); }
  for (const t of ['torre', 'muro']) { Vila.faz('novo', { t }); chk('colocar ' + t); Vila.faz('chega'); } return bad.concat(erros).join('\n') || 'ok';
};
