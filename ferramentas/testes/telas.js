// Procura texto quebrado e erros em todas as telas, salvamento e sons. No console, com o jogo aberto (o progresso não é gravado; recarregue depois):
//   await import('/ferramentas/testes/telas.js'); telas()  ou  partidas(0, 25); depois como()
Storage.prototype.setItem = () => {};
const bad = [], D = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());
const chk = n => { const h = document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, ''), m = h.match(/.{0,30}(\$\{|undefined|NaN|\[object).{0,20}/); if (m) bad.push(n + ': ' + m[0]); };
const go2 = (n, f) => { try { f(); chk(n); } catch (e) { bad.push(n + ' ERRO ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } D(); };
const all = b => { Camp.data = newCamp(); PHASES.forEach((f, i) => Camp.data.ph[i] = { e: 10, s: 3, m: [true, true], d: 1 }); TYPES.forEach(t => { Camp.data.sp[t] = true; Camp.data.bond[t] = b; }); Camp.data.esc = 900; };
const fila = []; let feito = 0; const anda = () => { const j = fila.shift(); if (!j) return; go2(...j); feito++; setTimeout(anda, 30); };
window.pula = n => fila.splice(0, n).length; // para dividir o teste em partes
window.como = () => `${feito} feitos, faltam ${fila.length}\n${bad.slice(0, 12).join('\n') || 'sem erros'}`; // roda em segundo plano: chame como() para ver
window.telas = () => {
  for (const won of [0, 1, 3, 6, 10, 15, 25, 26, 30, 40, 45, 49, 50, 54, 60, 74, 75, 80, 85, 99, 100]) { const pre = () => { Camp.data = newCamp(); for (let i = 0; i < won; i++) Camp.data.ph[i] = { e: 5, s: 2, m: [true, false], d: 1 }; REGIONS.forEach((r, k) => { if (r.gift && nestDone(k)) Camp.data.sp[r.gift] = true; }); }; for (const v of ['home', 'camp', 'sanct', 'free']) fila.push([v + won, () => { pre(); go(v); }]); fila.push(['equipe' + won, () => crew()]); if (won > 2) fila.push(['dia' + won, () => { pre(); dayDialog(); }]); }
  for (const b of [0, 4, 9, 10]) for (const t of TYPES) fila.push(['laco ' + t + b, () => { all(b); go('sanct'); openTab('lacos'); document.querySelector(`[data-bond="${t}"]`).click(); for (const k of [0, 1, 2]) { const q = document.querySelector(`[data-ch="${k}"]:not([disabled])`); if (q) { q.click(); chk('cap ' + t); } } }]);
  fila.push(['rainha', () => openTab('rainha')]); TYPES.forEach(t => fila.push(['galeria ' + t, () => gallery(t, 4)]));
  for (const r of REGIONS) if (r.gift) fila.push(['ovo ' + r.gift, () => { all(5); delete Camp.data.sp[r.gift]; Camp.data.eggs = [r.gift]; go('sanct'); openTab('ninho'); }]);
  for (const k in STORY) fila.push(['historia ' + k, () => story(k)]); fila.push(['opcoes', () => options()], ['festa', thanks], ['festa3', () => thanks(2)], ['festa4', () => thanks(3)], ['home', () => go('home')]); anda();
};
window.partidas = (a = 0, b = PHASES.length) => { for (let i = a; i < b; i++) for (const win of [true, false]) fila.push(['fase' + (i + 1) + win, () => { all(5); const f = PHASES[i]; campaign(i); chk('mapa'); UI.play(phaseMap(f), null, f); D(); S.paused = true; for (let w = 1; w <= f.n; w++) { S.wave = w - 1; UI.select(null); chk('pista' + i + '.' + w); } S.gold = 9e5; const P = world.perches; for (const t of Camp.team()) { const p = P.find(p => !p.dragon); if (!p) break; buy(p, t); UI.select(p); chk(t); } UI.select(P.find(p => !p.dragon) || P[0]); chk('comprar'); S.wave = f.n; S.lost = win ? 1 : 10; S.over = true; UI.end(win); chk('fim'); }]); anda(); };
