// Batalha de vilas: regras puras. Sem 3D, sem página, sem Math.random e sem Math.sin; passo de tempo fixo.
// A mesma vila, a mesma equipe, a mesma semente e as mesmas ordens dão sempre o mesmo resultado (VB.replay): um servidor poderá repetir e conferir.
// Teste de equilíbrio: node ferramentas/testes/batalha.js
if (typeof module !== 'undefined') Object.assign(globalThis, { VR: require('./vila-regras.js') });
const VB = (() => {
  const DT = 1 / 20, TEMPO = 180, sobe = (n, lv, k) => { for (let i = 1; i < lv; i++) n *= k; return n; }, up = (n, lv) => sobe(n, lv, 1.1);
  // quanto as construções crescem por nível (os dragões crescem 10% e ganham mais níveis por ninho); guarda: força do dragão que defende
  const F = { hp: 1.14, dmg: 1.15, base: 1.45, tiro: 1.7, guarda: .25 };
  // vida no nível 1; dano por tiro; a cada quantos segundos. muro, espinho e enfeite não contam na destruição
  const B = {
    ninho: { hp: 6400 }, tesouro: { hp: 2300 }, mina: { hp: 2100 }, incub: { hp: 2100 }, totem: { hp: 1900 }, acamp: { hp: 1700 }, guarda: { hp: 900 },
    torre: { hp: 1800, dmg: 40, cad: 1 }, balista: { hp: 1500, dmg: 185, cad: 3.2, ar: true }, espinho: { hp: 1, dmg: 260 }, muro: { hp: 1300 }, enfeite: { hp: 1 },
  }, conta = t => t !== 'muro' && t !== 'espinho' && t !== 'enfeite';
  // Dragões no ataque. area: raio que pega em volta do alvo; gelo e preso: segundos que a defesa fica parada; atraso: tiros mais lentos
  const D = {
    fire: { hp: 2800, dmg: 126, cad: 1, alc: 3.4, vel: 6.4, area: 1.9 }, poison: { hp: 2900, dmg: 104, cad: 1.2, alc: 4, vel: 5.8, area: 1.4, escudo: 2.6 }, ice: { hp: 2900, dmg: 92, cad: 1.1, alc: 3.8, vel: 5.6, gelo: 1.3 },
    thunder: { hp: 2150, dmg: 80, cad: 1.2, alc: 4.6, vel: 6.6, salta: 2 }, twin: { hp: 3500, dmg: 76, cad: .8, alc: 3.8, vel: 5.2, dois: true }, night: { hp: 2450, dmg: 280, cad: 2, alc: 5, vel: 8, some: 7 },
    wind: { hp: 2350, dmg: 100, cad: 1, alc: 4.4, vel: 7.4, atraso: 3, area: 1.2 }, tide: { hp: 2700, dmg: 108, cad: 1.4, alc: 4.6, vel: 5.8, linha: 4.5 }, steel: { hp: 4200, dmg: 146, cad: 1.2, alc: 1.6, vel: 4.8, duro: 1.7 },
    crystal: { hp: 2800, dmg: 104, cad: 1.3, alc: 4, vel: 5.4, preso: 3.4 }, aurora: { hp: 2500, dmg: 96, cad: 1.1, alc: 4.4, vel: 6, cura: .011 },
    root: { hp: 3100, dmg: 102, cad: 1.3, alc: 3.8, vel: 5.2, preso: 3 }, sand: { hp: 2600, dmg: 100, cad: 1.1, alc: 4.2, vel: 6.4, atraso: 3, area: 1.3 },
    echo: { hp: 2500, dmg: 100, cad: 1.2, alc: 4.6, vel: 6.4, area: 1.6 }, magma: { hp: 3300, dmg: 106, cad: 1.4, alc: 3.8, vel: 5, area: 1.5, escudo: 2 }, mirror: { hp: 2550, dmg: 92, cad: 1.05, alc: 4.6, vel: 6.4, area: 1.7 }, sun: { hp: 2800, dmg: 158, cad: 1.35, alc: 4.8, vel: 5.8 },
  };
  const PE = { goblin: { hp: 420, dmg: 34, cad: 1, vel: 2.8 }, gking: { hp: 2600, dmg: 120, cad: 1.3, vel: 2.1 } };
  const PODER = { fire: 'Meteoro', poison: 'Nuvem ácida', ice: 'Nevasca', thunder: 'Tempestade', twin: 'Fúria dupla', night: 'Mergulho sombrio', wind: 'Furacão', tide: 'Onda gigante', steel: 'Investida de ferro', crystal: 'Prisão de cristal', aurora: 'Luz da aurora', root: 'Floresta viva', sand: 'Tempestade de areia', echo: 'Grito da montanha', magma: 'Erupção', mirror: 'Sala de espelhos', sun: 'Amanhecer' }, CARGA = { primeira: 10, depois: 30 };
  const sorte = r => { r.n = r.n + 0x6D2B79F5 | 0; let t = Math.imul(r.n ^ r.n >>> 15, 1 | r.n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const dist = (a, b) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.z - b.z) * (a.z - b.z));

  // o = { b: construções da vila (como em v.b), dr: dragões da vila (os de guarda defendem), time: [{ sp, lv }], pe: { goblin, gking }, peLv, semente }
  function nova(o) {
    const s = { sorte: { n: o.semente | 0 }, robo: { n: (o.semente | 0) + 77 }, tick: 0, resta: TEMPO, fim: false, forca: o.forca || 1, ev: [], ordens: [], fila: [], comecou: false }; let R = 0;
    s.b = o.b.filter(b => b.lv > 0).map(b => { const g = b.d && (o.dr || []).find(d => d.id === b.d), lv = b.t === 'muro' ? VR.nivelMuro(o, b) : b.t === 'espinho' ? VR.ninho(o).lv : b.lv; let hp = sobe(B[b.t].hp * F.base, lv, F.hp); if (g) hp += up(D[g.sp].hp * (g.sp === 'steel' ? 1.5 : .8), g.lv); R = Math.max(R, Math.sqrt(b.x * b.x + b.z * b.z)); return { id: b.id, t: b.t, lv, x: b.x, z: b.z, r: VR.B[b.t].r, d: g ? { sp: g.sp, lv: g.lv } : null, hp, max: hp, up: true, cd: .5, gelo: 0, atraso: 0, alvo: null, novo: true, ...(g ? { px: b.x, pz: b.z } : {}) }; }); // px, pz: onde está o dragão de guarda, que sai voando do rochedo
    s.borda = R + 5.5;
    s.time = o.time.map((q, i) => { const hp = up(D[q.sp].hp, q.lv) * s.forca; return { i, sp: q.sp, lv: q.lv, hp, max: hp, x: 0, z: 0, on: false, up: true, vai: null, alvo: null, cd: 0, pw: CARGA.primeira, furia: 0, lento: 0, some: D[q.sp].some || 0, espera: 0, forte: 0, preso: 0 }; });
    s.pe = []; s.reforco = { goblin: (o.pe && o.pe.goblin) || 0, gking: (o.pe && o.pe.gking) || 0 }; s.peLv = o.peLv || 1; s.total = s.b.filter(b => conta(b.t)).reduce((a, b) => a + b.max, 0); return s;
  }
  const acha = (s, id) => s.b.find(b => b.id === id && b.up), vivas = s => s.b.filter(b => b.up && conta(b.t)), perto = (L, p, max = 1e9) => { let o = null, m = max; for (const q of L) { const d = dist(q, p) - (q.r || 0); if (d < m) { m = d; o = q; } } return o; };
  function fere(s, b, n, sp) { // dano em construção
    if (!b.up) return; n *= s.forca; if (b.t === 'ninho' && s.b.some(q => q.t === 'totem' && q.up)) n *= sp === 'poison' ? .75 : .3; else if (b.t === 'totem' && sp === 'poison') n *= D.poison.escudo; if (sp === 'steel' && (b.t === 'muro' || b.t === 'torre' || b.t === 'balista')) n *= D.steel.duro;
    if (b.t !== 'ninho' && s.b.some(q => q.up && q !== b && q.d && q.d.sp === 'aurora' && dist(q, b) < 5.5)) n *= .7; // Aurora de guarda protege os vizinhos
    b.hp -= n; if (b.hp <= 0) { b.hp = 0; b.up = false; s.ev.push({ k: 'cai', id: b.id }); }
  }
  function bate(s, a, n) { if (!a.up) return; if (a.forte > 0) n *= .8; a.hp -= n; a.some = 0; if (a.hp <= 0) { a.hp = 0; a.up = false; s.ev.push({ k: 'fora', a: a.i, pe: !!a.pe }); } } // dano em quem ataca

  // Ordens do jogador: { k: 'vai', a, x, z, b? } manda um dragão; { k: 'poder', a }; { k: 'aliados', x, z }
  function ordem(s, o) {
    if (s.fim) return false; const a = o.a != null ? s.time[o.a] : null; let ok = false;
    if (o.k === 'vai' && a && a.up) {
      if (!a.on) { const l = Math.sqrt(o.x * o.x + o.z * o.z) || 1; a.on = true; a.x = o.x / l * s.borda; a.z = o.z / l * s.borda; if (!o.x && !o.z) { a.x = -s.borda; } s.ev.push({ k: 'entra', a: a.i }); }
      a.alvo = null; a.espera = 0; if (o.b != null && acha(s, o.b)) { a.alvo = o.b; a.vai = null; } else a.vai = { x: o.x, z: o.z }; ok = true;
    } else if (o.k === 'poder' && a && a.up && a.on && a.pw <= 0) ok = poder(s, a);
    else if (o.k === 'aliados' && s.reforco.goblin + s.reforco.gking > 0) {
      const l = Math.sqrt(o.x * o.x + o.z * o.z), X = l ? o.x / l : -1, Z = l ? o.z / l : 0; let n = 0;
      for (const t of ['gking', 'goblin']) for (let i = 0; i < s.reforco[t]; i++) { const hp = up(PE[t].hp, s.peLv), q = (n % 5 - 2) * .9, b = s.borda - 1 + (n / 5 | 0) * 1.1; s.pe.push({ pe: true, i: s.pe.length, t, hp, max: hp, x: X * b - Z * q, z: Z * b + X * q, up: true, cd: 0, lento: 0, preso: 0, alvo: null }); n++; }
      s.reforco = { goblin: 0, gking: 0 }; s.ev.push({ k: 'aliados' }); ok = true;
    }
    if (ok) { s.comecou = true; s.ordens.push({ t: s.tick, ...o }); } return ok;
  }
  // Passos entre a ordem e cada efeito do poder. A fila guarda só dados: assim a batalha pode ser gravada no meio e continuada depois (servidor)
  const HORA = { fire: [14], poison: [6, 24, 42, 60, 78, 96], ice: [6], thunder: [4, 10, 16, 22, 28, 34, 40, 46, 52], night: [14], wind: [6, 20, 34, 48, 62], tide: [12], steel: [8], crystal: [10] };
  function poder(s, a) {
    const t = acha(s, a.alvo) || perto(vivas(s), a); if (!t || dist(t, a) > 9 + t.r) return false; const sp = a.sp; a.pw = CARGA.depois; s.ev.push({ k: 'poder', a: a.i, sp, x: t.x, z: t.z, id: t.id });
    if (HORA[sp]) for (const d of HORA[sp]) s.fila.push({ em: s.tick + d, a: a.i, t: t.id }); else if (sp === 'twin') a.furia = 8; else for (const q of s.time) if (q.on && q.up) { q.hp = Math.min(q.max, q.hp + q.max * .35); q.forte = 8; s.ev.push({ k: 'cura', a: q.i }); }
    return true;
  }
  function efeito(s, e) {
    const a = s.time[e.a], t = s.b.find(b => b.id === e.t), m = up(1, a.lv), sp = a.sp, area = (r, f) => { for (const b of s.b) if (b.up && dist(b, t) < r + b.r) f(b); };
    if (sp === 'fire') area(3.2, b => fere(s, b, 1250 * m, sp)); else if (sp === 'poison') area(3.6, b => fere(s, b, 200 * m, sp));
    else if (sp === 'ice') { for (const b of s.b) if (b.up && dist(b, a) < 9) { b.gelo = Math.max(b.gelo, 6.5); if (conta(b.t)) fere(s, b, 240 * m, sp); } }
    else if (sp === 'thunder') { const Q = vivas(s).filter(b => dist(b, a) < 9.5); if (!Q.length) return; const b = Q[Math.floor(sorte(s.sorte) * Q.length)]; s.ev.push({ k: 'raio', x: b.x, z: b.z }); fere(s, b, 370 * m, sp); }
    else if (sp === 'night') { s.ev.push({ k: 'golpe', x: t.x, z: t.z }); fere(s, t, 2500 * m, sp); }
    else if (sp === 'wind') { for (const b of s.b) if (b.up && dist(b, t) < 5) { b.atraso = 6; fere(s, b, 190 * m, sp); } }
    else if (sp === 'tide') area(5, b => { b.atraso = 4; fere(s, b, 700 * m, sp); }); else if (sp === 'steel') area(2.6, b => fere(s, b, 1500 * m, sp));
    else if (sp === 'crystal') area(4.5, b => { b.gelo = Math.max(b.gelo, 8); fere(s, b, 560 * m, sp); });
  }
  function anda(a, p, v, para) { const d = dist(a, p); if (d <= para) return true; const q = Math.min(v * DT, d - para + .001); a.x += (p.x - a.x) / d * q; a.z += (p.z - a.z) / d * q; return false; }

  function dragao(s, a) {
    if (!a.on || !a.up) return; const K = D[a.sp]; a.lento -= DT; a.pw -= DT; a.furia -= DT; a.forte -= DT; if (a.some > 0) a.some -= DT; a.luta = false; if (a.preso > 0) { a.preso -= DT; return; } a.cd -= DT * (a.furia > 0 ? 2.6 : 1); const v = K.vel * (a.lento > 0 ? .55 : 1);
    if (K.cura) for (const q of s.time) if (q.up && q.on && q !== a && dist(q, a) < 6) { q.hp = Math.min(q.max, q.hp + q.max * K.cura * DT); q.forte = Math.max(q.forte, .2); }
    let t = a.alvo != null ? acha(s, a.alvo) : null; if (a.alvo != null && !t) { a.alvo = null; a.espera = 1; } // o alvo caiu: espera um instante por uma ordem nova
    if (a.vai) { if (!anda(a, a.vai, v, .4)) return; a.vai = null; a.espera = 1; }
    if (!t) { if (a.espera > 0) { a.espera -= DT; return; } t = perto(vivas(s), a); if (!t) return; a.alvo = t.id; }
    if (!anda(a, t, v, K.alc + t.r)) return; a.luta = true; if (a.cd > 0) return; a.cd = K.cad; const n = up(K.dmg, a.lv) * (a.forte > 0 ? 1.15 : 1); s.ev.push({ k: 'atk', a: a.i, id: t.id });
    const L = s.b.filter(b => b.up && b !== t && b.t !== 'enfeite' && b.t !== 'espinho'); fere(s, t, n, a.sp);
    if (K.area) for (const b of L) if (dist(b, t) < K.area + b.r) { fere(s, b, n * .45, a.sp); if (K.atraso) b.atraso = K.atraso; } if (K.atraso) t.atraso = K.atraso; if (K.gelo) t.gelo = Math.max(t.gelo, K.gelo);
    if (K.preso && !(t.livre > s.tick)) { t.gelo = Math.max(t.gelo, K.preso); t.livre = s.tick + 140; } // o cristal não prende a mesma defesa sem parar
    if (K.salta) for (const b of L.filter(b => conta(b.t) && dist(b, t) < 6.5).sort((x, y) => dist(x, t) - dist(y, t) || x.id - y.id).slice(0, K.salta)) { fere(s, b, n * .5, a.sp); s.ev.push({ k: 'salto', de: t.id, id: b.id }); }
    if (K.dois) { const b = perto(L.filter(q => conta(q.t) && dist(q, a) < K.alc + 3.5), a); if (b) { fere(s, b, n * .85, a.sp); s.ev.push({ k: 'atk2', a: a.i, id: b.id }); } }
    if (K.linha) { const d = dist(a, t) || 1, X = (t.x - a.x) / d, Z = (t.z - a.z) / d; for (const b of L) { const e = (b.x - a.x) * X + (b.z - a.z) * Z, w = Math.abs((b.x - a.x) * Z - (b.z - a.z) * X); if (e > 0 && e < d + K.linha && w < 1 + b.r) fere(s, b, n * .6, a.sp); } }
  }
  function soldado(s, a) {
    if (!a.up) return; const K = PE[a.t]; a.cd -= DT; a.lento -= DT; if (a.preso > 0) { a.preso -= DT; return; } for (const b of s.b) if (b.up && b.t === 'espinho' && dist(a, b) < 1) { b.up = false; s.ev.push({ k: 'cai', id: b.id }); for (const q of s.pe) if (dist(q, b) < 1.6) bate(s, q, up(B.espinho.dmg, b.lv)); }
    let t = acha(s, a.alvo); if (!t || !conta(t.t)) { t = perto(vivas(s), a); if (!t) return; a.alvo = t.id; }
    const w = perto(s.b.filter(b => b.up && b.t === 'muro'), a, .4); if (w && dist(w, t) < dist(a, t) + .2) t = w; // muralha no caminho: derruba primeiro
    if (!anda(a, t, K.vel * (a.lento > 0 ? .55 : 1), t.r + .45)) return; if (a.cd > 0) return; a.cd = K.cad; s.ev.push({ k: 'corta', a: a.i, id: t.id }); fere(s, t, up(K.dmg, s.peLv), 'pe');
  }
  // O dragão de guarda voa até quem entrou no território dele, luta de perto e volta ao rochedo quando não há mais ninguém
  function vigia(s, b, K) {
    const p = { x: b.px, z: b.pz }, alc = VR.B.guarda.alcance, L = s.time.filter(a => a.on && a.up && a.some <= 0 && dist(a, b) < alc); for (const a of s.pe) if (a.up && dist(a, b) < alc) L.push(a);
    const t = perto(L, p); if (t && !b.alvo) s.ev.push({ k: 'alerta', id: b.id }); b.alvo = t ? { pe: !!t.pe, i: t.i } : null; const chegou = anda(p, t || b, K.vel * .9, t ? K.alc : .05); b.px = p.x; b.pz = p.z; return t && chegou ? { t, L: L.filter(q => q !== t && dist(q, p) < K.alc + 2.5) } : null;
  }
  function defesa(s, b) {
    if (!b.up) return; const Q = B[b.t], g = b.d ? D[b.d.sp] : null; if (b.gelo > 0) { b.gelo -= DT; return; } if (!Q.dmg && !g || b.t === 'espinho') return; b.atraso -= DT; b.cd -= DT * (b.atraso > 0 ? .5 : 1);
    if (g) { const q = vigia(s, b, g); if (q && b.cd <= 0) morde(s, b, g, q.t, q.L); return; }
    const alc = VR.B[b.t].alcance, L = s.time.filter(a => a.on && a.up && a.some <= 0 && dist(a, b) < alc); if (!Q.ar) for (const a of s.pe) if (a.up && dist(a, b) < alc) L.push(a);
    const t = perto(L, b); b.alvo = t ? { pe: !!t.pe, i: t.i } : null; if (!t || b.cd > 0) return;
    b.cd = Q.cad; s.ev.push({ k: 'tiro', id: b.id, a: t.i, pe: !!t.pe }); bate(s, t, sobe(Q.dmg * F.tiro, b.lv, F.dmg));
  }
  function morde(s, b, g, t, L) { // golpe do dragão de guarda em t; L: outros por perto
    const sp = b.d.sp; b.cd = g.cad; let n = up(g.dmg, b.d.lv) * F.guarda; if (sp === 'thunder' && !t.pe) n *= 1.45; if (sp === 'night' && b.novo) n *= 2; b.novo = false; s.ev.push({ k: 'guarda', id: b.id, a: t.i, pe: !!t.pe }); bate(s, t, n);
    if (sp === 'ice') t.lento = 1.6; if (sp === 'tide' && t.pe) t.lento = 3; if (sp === 'crystal' && !(t.solto > s.tick)) { t.preso = 1.4; t.solto = s.tick + 160; } if (sp === 'wind') { const p = { x: b.px, z: b.pz }, d = dist(t, p) || 1, f = t.pe ? 1.6 : .9; t.x += (t.x - p.x) / d * f; t.z += (t.z - p.z) / d * f; }
    const mais = { twin: 1, thunder: 1, fire: 3, poison: 3, tide: 3 }[sp] || 0; for (const q of L.slice(0, mais)) { bate(s, q, n * .6); s.ev.push({ k: 'guarda', id: b.id, a: q.i, pe: !!q.pe, n: 1 }); }
  }
  function passo(s) {
    if (s.fim) return; s.tick++; if (s.comecou) s.resta -= DT;
    for (let i = 0; i < s.fila.length;) if (s.fila[i].em <= s.tick) efeito(s, s.fila.splice(i, 1)[0]); else i++;
    for (const a of s.time) dragao(s, a); for (const a of s.pe) soldado(s, a); for (const b of s.b) defesa(s, b);
    const r = placar(s), tem = s.time.some(a => a.up) || s.pe.some(a => a.up) || s.reforco.goblin + s.reforco.gking > 0; if (s.resta <= 0 || !tem || r.pct >= 100) { s.fim = true; s.ev.push({ k: 'fim' }); }
  }
  const desiste = s => { if (s.fim) return; s.ordens.push({ t: s.tick, k: 'desiste' }); s.fim = true; s.ev.push({ k: 'fim' }); };
  // Estrelas: 50% destruído, ninho derrubado, tudo destruído. saque: de 0 a 1, quanto do ouro da vila já foi tomado
  function placar(s) { let hp = 0, ninho = false, sq = 0, st = 0; const W = RITMO.ataque.valor; for (const b of s.b) { if (conta(b.t) && b.up) hp += b.hp; if (b.t === 'ninho' && !b.up) ninho = true; if (W[b.t]) { st += W[b.t]; sq += W[b.t] * (1 - (b.up ? b.hp : 0) / b.max); } } const pct = Math.min(100, Math.floor((1 - hp / s.total) * 100 + 1e-6)); return { pct, ninho, saque: Math.floor(sq / st * 100 + 1e-6) / 100, estrelas: (pct >= 50 ? 1 : 0) + (ninho ? 1 : 0) + (pct >= 100 ? 1 : 0) }; }

  // Robô que ataca (na etapa 4, ataca a vila do jogador). jeito 0: novato, só manda atacar; 1: escolhe o lado fraco, derruba as defesas e usa os poderes
  function robo(s, jeito = 1) {
    if (s.fim || s.tick % 10) return; const L = vivas(s); if (!L.length) return; const def = b => (B[b.t].dmg && b.t !== 'espinho') || b.d;
    if (!s.lado) { let m = 1e9; for (const [x, z] of [[1, 0], [0, 1], [-1, 0], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) { const w = jeito ? s.b.reduce((a, b) => a + (def(b) && b.x * x + b.z * z > 2 ? b.max : 0), 0) + sorte(s.robo) * 900 : sorte(s.robo); if (w < m) { m = w; s.lado = { x: x * s.borda, z: z * s.borda }; } } }
    const E = s.lado; for (const a of s.time) {
      if (!a.up) continue; if (!a.on) { if (s.tick >= (jeito ? 10 : 20) + a.i * (jeito ? 10 : 40)) { const t = perto(L, E); ordem(s, { k: 'vai', a: a.i, x: E.x + (a.i - 1) * 2, z: E.z, b: t.id }); } continue; }
      if (jeito) { const t = acha(s, a.alvo); if (!t) { const q = perto(L.filter(b => def(b) || b.t === 'totem'), a, 7) || perto(L, a); if (q) ordem(s, { k: 'vai', a: a.i, x: q.x, z: q.z, b: q.id }); } }
      if (a.pw <= 0 && a.luta && sorte(s.robo) < (jeito ? .5 : .08)) ordem(s, { k: 'poder', a: a.i });
    }
    if (s.tick === 60 && s.reforco.goblin + s.reforco.gking) ordem(s, { k: 'aliados', x: E.x, z: E.z });
  }
  const repete = (o, ordens) => { const s = nova(o); let i = 0; while (!s.fim) { while (i < ordens.length && ordens[i].t <= s.tick) { const { t, ...q } = ordens[i++]; q.k === 'desiste' ? desiste(s) : ordem(s, q); } passo(s); s.ev.length = 0; } return s; };

  // ---------- vilas de robôs (dados de teste): disposição sorteada com semente fixa, então é sempre a mesma ----------
  const cache = {}, RIVALCRESCE = 1; // o miolo da vila de robô cresce menos do que o terreno, para as defesas continuarem se ajudando
  function vilaRobo(semente, n, cena, id = semente + '-' + n) {
    if (cache[id]) return cache[id]; const r = { n: semente * 7919 }, R = () => sorte(r), v = { v: 1, robo: true, cena, b: [{ id: 1, t: 'ninho', lv: n, x: 0, z: 0 }], dr: [] }, sp = Object.keys(D); let i = 2;
    const lim = t => RITMO.limite[t][n - 1], m = Math.floor((14.2 + (n - 1) * RIVALCRESCE - 1.7) / 1.5) - (n < 4 ? 1 : 0), c1 = Math.round(m * .45);
    if (n > 1) for (let x = -m; x <= m; x++) for (let z = -m; z <= m; z++) { const a = Math.abs(x), c = Math.abs(z), na = a === m && c <= c1 || c === m && a <= c1 || a + c === m + c1 && a >= c1 && c >= c1; if (na && !(x < 0 && Math.abs(z * 1.5 + x * .66) < 2.4) && VR.conta(v, 'muro') < lim('muro')) { const b = { id: i, t: 'muro', lv: 1, x: x * 1.5, z: z * 1.5 }; if (VR.cabe(v, b)) { v.b.push(b); i++; } } }
    const poe = (t, r0, r1, x = {}) => { for (let k = 0; k < 220; k++) { const X = VR.prende(t, (R() * 2 - 1) * r1), Z = VR.prende(t, (R() * 2 - 1) * r1), d = Math.sqrt(X * X + Z * Z); if (d < r0 || d > r1 || X < -3 && Math.abs(Z + X * .44) < 1.8) continue; const b = { id: i, t, lv: Math.max(1, n - (R() < .4 ? 1 : 0)), x: X, z: Z, ...x }; if (VR.cabe(v, b) && v.b.every(o => o.t === 'muro' || dist(o, b) > VR.B[o.t].r + VR.B[t].r + .5)) { v.b.push(b); i++; return b; } } };
    const q = m * 1.5, k = n < 3 ? 1 : .85; if (lim('totem')) poe('totem', 3, 5.5); const ng = n < 2 ? 0 : Math.round(lim('guarda') * k), nt = n < 2 ? 2 : Math.round(lim('torre') * k);
    for (let j = 0; j < ng; j++) { const b = poe('guarda', 4, q * .8); if (b) { const d = { id: 900 + j, sp: sp[Math.floor(R() * Math.min(11, 3 + n))], lv: Math.max(1, RITMO.dragNivel[n - 1] - 1 - j % 3) }; v.dr.push(d); b.d = d.id; } }
    for (let j = 0; j < Math.round(lim('balista') * k); j++) poe('balista', 3.6, q * .7); for (let j = 0; j < nt; j++) poe('torre', 4.4, q * .86); for (const t of ['tesouro', 'mina', 'incub', 'acamp']) for (let j = 0; j < lim(t); j++) poe(t, 4.2, q - 1.6); for (let j = 0; j < lim('espinho') / 2; j++) poe('espinho', 5, q * .9);
    const de = { serra: ['arvore', 'flores'], pico: ['gelo', 'fogueira'], pantano: ['cogumelo', 'poco'], cratera: ['braseiro', 'bigorna'], fortaleza: ['rainha', 'armas'], cume: ['runa', 'drakkar'], gruta: ['geodo', 'lanterna'], covil: ['costela', 'braseiro'] }[cena].concat('bandeira', 'barris', 'fogueira', 'banquete'); for (let j = 0; j < 3 + n; j++) poe('enfeite', 5, q - 1, { k: de[j % de.length] });
    return cache[id] = v;
  }
  const RIVAIS = [['toca', 'Toca do Miúdo', 1, 'serra'], ['brisa', 'Pouso da Brisa', 2, 'serra'], ['lobo', 'Ninho do Lobo', 3, 'pico'], ['neblina', 'Vale da Neblina', 4, 'pantano'], ['brasa', 'Casa da Dona Brasa', 5, 'cratera'], ['norte', 'Forte do Norte', 6, 'pico'], ['ferro', 'Portão de Ferro', 7, 'fortaleza'], ['corvo', 'Pico do Corvo', 8, 'cume'], ['cristal', 'Salão de Cristal', 9, 'gruta'], ['lua', 'Lua Sombria', 10, 'covil']].map(([id, nome, n, cena], i) => ({ id, nome, n, cena, semente: i + 3 }));
  const rival = id => { const r = RIVAIS.find(q => q.id === id); return vilaRobo(r.semente, r.n, r.cena, r.id); };

  // ---------- do lado do jogador ----------
  const livres = v => v.dr.filter(d => !VR.guarda(v, d.id)), aliados = (v, rei) => { const a = v.b.find(b => b.t === 'acamp' && b.lv); return a ? { goblin: 3 + Math.ceil(a.lv / 2), gking: rei ? 1 : 0, lv: a.lv } : { goblin: 0, gking: 0, lv: 1 }; };
  // Prêmio: horas de Tesouro do ninho de quem ataca. p = placar: parte vem do saque, mesmo sem estrela, e parte das estrelas; rival bem mais fraco paga menos. dia: número do dia de hoje
  const premio = (v, n, p, dia) => { const A = RITMO.ataque, k = VR.ninho(v).lv, hoje = v.atq && v.atq.dia === dia ? v.atq.n : 0, cheio = hoje < A.cheios; return { ouro: Math.round(A.rende * RITMO.hora[k - 1] * (A.saque * p.saque + (1 - A.saque) * p.estrelas / 3) * (n < k - 1 ? .5 : 1) * (cheio ? 1 : A.depois) / 5) * 5, cheio }; };
  function ganha(v, r, pl, dia) { const p = premio(v, r.n, pl, dia), est = pl.estrelas; if (!v.atq || v.atq.dia !== dia) v.atq = { dia, n: 0 }; if (!p.ouro) return p; v.atq.n++; v.ouro += p.ouro; if (!est) return p; v.est = v.est || {}; p.recorde = est > (v.est[r.id] || 0); if (p.recorde) v.est[r.id] = est; return p; }
  // Defesa: um rival de treino ataca a vila do jogador. grau 0 mais fraco, 1 parecido, 2 mais forte. Não mexe no ouro nem nas construções
  const GRAU = [['Ataque leve', -3, 0, .5, .35, .85], ['Ataque parecido', -1, 1, 1, .42, 1], ['Ataque pesado', 1, 1, 1.5, .55, 1.05]];
  function invasor(v, grau, semente) { const n = VR.ninho(v).lv, r = { n: semente | 0 }, L = Object.keys(D).slice(0, Math.min(11, 3 + n)), lv = Math.max(1, RITMO.dragNivel[n - 1] + GRAU[grau][1] - (n < 2 ? 1 : 0)), time = []; while (time.length < (n < 2 && grau < 2 ? 2 : 3)) time.push({ sp: L.splice(Math.floor(sorte(r) * L.length), 1)[0], lv }); return { time, pe: { goblin: n < 2 ? 0 : 1 + grau + Math.ceil(n / 2), gking: grau > 1 && n > 2 ? 1 : 0 }, peLv: Math.max(1, n + grau - 1), semente: semente | 0, forca: Math.round((GRAU[grau][4] + (GRAU[grau][5] - GRAU[grau][4]) * (n - 1) / 9) * 100) / 100, jeito: GRAU[grau][2] }; }
  // Pontos do ranking de treino: melhor resultado contra cada rival e melhor defesa. Só soma, nunca diminui
  const pontosDef = (v, grau, est) => Math.round((3 - est) * VR.ninho(v).lv * 10 * GRAU[grau][3]), pontos = v => RIVAIS.reduce((a, r) => a + ((v.est || {})[r.id] || 0) * r.n * 10, 0) + (v.def || 0);
  function defende(v, grau, est) { const p = pontosDef(v, grau, est), novo = p > (v.def || 0); if (novo || v.def == null) v.def = Math.max(p, v.def || 0); return { pontos: p, recorde: novo }; }
  const ranking = v => [...RIVAIS.map(r => ({ nome: r.nome, n: r.n, pts: r.n * r.n * 12 + r.n * 55 - 7 })), { nome: 'Sua vila', n: VR.ninho(v).lv, pts: pontos(v), eu: true }].sort((a, b) => b.pts - a.pts || (a.eu ? 1 : -1));
  const vida = (t, lv) => Math.round(sobe(B[t].hp * F.base, lv, F.hp)); // vida de uma construção sem dragão
  return { vida, GRAU, invasor, defende, pontos, ranking, DT, TEMPO, F, B, D, PE, PODER, CARGA, conta, nova, ordem, passo, desiste, placar, robo, repete, up, dist, acha, vilaRobo, RIVAIS, rival, livres, aliados, premio, ganha };
})();
if (typeof module !== 'undefined') module.exports = VB;
