// Ataque a outra vila: escolher o rival, espiar, montar a equipe, comandar os dragões, resultado e replay.
// As regras ficam em vila-batalha.js; aqui só se desenha o que elas dizem e se transforma o toque em ordens.
IC.ataca = IC.nest.replace(/>.*<\/svg>/s, '><path d="M4.500 20L14 9.500M11.500 4.500c4.500-1 8 2.500 7.500 7.500-2-1.800-4-2-5.500-1.500 0-2-.5-4-2-6zM4.500 4.500l4 4.500M15.500 16l4 4.500"/></svg>');
const Ataque = (() => {
  const T = id => document.getElementById(id), n0 = n => Math.floor(n).toLocaleString('pt-BR'), CENAN = k => REGIONS[VR.CENA.indexOf(k)].name, hoje = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };
  let r = null, fase = '', s = null, op = null, ar = [], pe = [], mao = 0, acum = 0, uiT = 0, sair = 0, dica = '', ganho = null, rever = null, ri = 0, rapido = 1, marca = null, anel = null;
  const eu = () => Vila.eu, btn = (k, ic, t, sub = '', c = '', at = '') => `<button class="${c}" data-v="${k}" ${at}>${ic}<span>${t}${sub ? `<small>${sub}</small>` : ''}</span></button>`;
  function aviso(t) { const e = T('vaviso'); e.textContent = t; e.className = 'on'; clearTimeout(aviso.t); aviso.t = setTimeout(() => { e.className = ''; }, 2600); }

  // ---------- escolher o rival ----------
  const forca = n => { const k = VR.ninho(eu()).lv; return n < k - 1 ? ['Mais fraco, paga metade', ''] : n <= k ? ['No seu nível', 'bom'] : n === k + 1 ? ['Mais difícil', 'alto'] : ['Muito difícil', 'alto']; };
  function lista() { // painel dentro da vila
    const v = eu(), k = VR.ninho(v).lv, h = v.atq && v.atq.dia === hoje() ? v.atq.n : 0, A = RITMO.ataque, est = v.est || {}, L = [...VB.RIVAIS].sort((a, b) => Math.abs(a.n - k) - Math.abs(b.n - k) || a.n - b.n);
    return `<p class="pq">Vilas de treino, comandadas por robôs. ${h < A.cheios ? `Hoje ainda valem ${A.cheios - h} ${A.cheios - h > 1 ? 'vitórias' : 'vitória'} com prêmio cheio.` : `Você já venceu ${h} vezes hoje. Pode continuar à vontade: o prêmio agora é de ${A.depois * 100}%.`}</p><div class="lj rv">${L.map(q => { const [f, c] = forca(q.n), p = VB.premio(v, q.n, 3, hoje()); return `<button class="ct" data-v="espia" data-r="${q.id}"><i class="nn">${q.n}</i><span><b>${q.nome}</b><small>${CENAN(q.cena)}. <u class="${c}">${f}</u></small></span><em>${OUROI}${n0(p.ouro)}</em><i>${starRow(est[q.id] || 0)}</i></button>`; }).join('')}</div>`;
  }
  const OUROI = '<svg class="ic" viewBox="0 0 24 24" role="img" aria-label="ouro"><circle cx="12" cy="12" r="10" fill="#ffd15a"/><circle cx="12" cy="12" r="6" fill="none" stroke="#a8721c" stroke-width="2"/></svg>';

  // ---------- espiar e montar a equipe ----------
  function espia(id) { r = VB.RIVAIS.find(q => q.id === id); fase = 'olha'; s = null; ganho = rever = null; limpaCena(); Vila.visita(VB.rival(id)); const v = eu(), L = VB.livres(v); v.time = (v.time || []).filter(i => L.some(d => d.id === i)); for (const d of [...L].sort((a, b) => b.lv - a.lv)) if (v.time.length < 3 && !v.time.includes(d.id)) v.time.push(d.id); Vila.ui(); }
  function telaOlha() {
    const v = eu(), L = VB.livres(v), al = VB.aliados(v, Vila.rei()), p = VB.premio(v, r.n, 3, hoje()); T('vpan').hidden = false;
    T('vpan').innerHTML = `<header><h2>${r.nome}</h2><button class="ib" data-v="casa" aria-label="Voltar para a sua vila">${IC.x}</button></header><p class="nl">Ninho nível ${r.n}. ${forca(r.n)[0]}</p>
      <h3>Sua equipe <small>${v.time.length} de 3</small></h3>${L.length ? `<div class="es tm">${L.map(d => `<button data-v="leva" data-d="${d.id}" aria-pressed="${v.time.includes(d.id)}">${icon(d.sp)}${ELEM[d.sp].name} ${d.lv}</button>`).join('')}</div>` : '<p class="mot">Todos os seus dragões estão de guarda. Volte à vila e libere um deles.</p>'}<div class="fi">${btn('luta', IC.ataca, 'Atacar', '', 'main', v.time.length ? '' : 'disabled')}</div><ul class="fx lado">${v.time.map(i => L.find(d => d.id === i)).filter(Boolean).map(d => `<li><span>${icon(d.sp)}</span><b>${VR.LADO[d.sp][0]}</b></li>`).join('')}</ul>
      ${v.dr.length > L.length ? '<p class="pq">Quem está de guarda não sai para atacar.</p>' : ''}<p class="pq">${al.goblin ? `Aliados: ${al.goblin} goblins${al.gking ? ' e o Rei Goblin' : ''}.` : 'Construa o Acampamento para levar aliados.'}</p><p class="pq">Arraste a cena para espiar as defesas. 40% destruído vale uma estrela, o ninho outra, e tudo destruído a terceira. Com três, você ganha ${n0(p.ouro)} de ouro.</p>`;
    T('vtop').innerHTML = `<button class="ib" data-v="casa" aria-label="Voltar para a sua vila">${IC.back}</button><span class="s">${IC.nest}<b>${r.n}</b></span>`; T('vbar').innerHTML = ''; T('vila').classList.add('aberta');
  }

  // ---------- batalha ----------
  function luta(ordens) {
    const v = eu(), w = VB.rival(r.id); if (!ordens) { const al = VB.aliados(v, Vila.rei()); op = { b: w.b, dr: w.dr, time: v.time.map(i => v.dr.find(d => d.id === i)).filter(Boolean).map(d => ({ sp: d.sp, lv: d.lv })), pe: { goblin: al.goblin, gking: al.gking }, peLv: al.lv, semente: Math.random() * 1e9 | 0 }; }
    limpaCena(); Vila.visita(w, true); s = VB.nova(op); fase = 'luta'; rever = ordens || null; ri = 0; mao = 0; acum = 0; sair = 0; ganho = null; rapido = 1; dica = ''; T('vpan').hidden = true; T('vpan').innerHTML = ''; T('vila').classList.remove('aberta');
    ar = s.time.map(a => { const f = VR.forma(a.lv), m = dragonModel(a.sp, f); m.root.scale.setScalar(.72 + f * .055); m.root.visible = false; scene.add(m.root); return { a, m, y: 2.6, br: 0, para: null, para2: null, bico: 0, caiu: 0 }; });
    if (!marca) { const an = (r0, r1, c) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, depthWrite: false })); m.renderOrder = 6; return m; }; marca = an(.82, 1, 0xff5a3a); anel = an(.78, 1, 0x5fffe0); } marca.visible = anel.visible = false; scene.add(marca, anel);
    Snd.play('horn'); Vila.ui();
  }
  function limpaCena() { for (const d of ar) if (d.m) dropModel(d.m.root); for (const p of pe) scene.remove(p.m.root); ar = []; pe = []; if (marca) scene.remove(marca, anel); clearFx(); clearSpikes(); T('vtag').innerHTML = ''; T('vtag').dataset.k = ''; T('floats').innerHTML = ''; }
  const nomeD = a => ELEM[a.sp].name, resta = () => s.reforco.goblin + s.reforco.gking;
  function telaLuta() {
    T('vtop').innerHTML = `<button class="ib" data-v="recua" aria-label="Sair do ataque">${IC.back}</button><span class="s nr"><b>${r.nome}</b></span><span class="s rel"><b id="atp"></b></span><span class="s pl"><i id="ats"></i><b id="atx"></b></span>`;
    T('vbar').innerHTML = `<p class="dica" id="atd"></p>` + (rever ? btn('vel', IC.play, `Velocidade ${rapido}×`) + btn('fimr', IC.x, 'Fechar o replay') : `<div class="gr">${s.time.map(a => `<div class="gu" data-i="${a.i}"><button class="gs" data-v="mao" data-i="${a.i}">${icon(a.sp)}<b>${nomeD(a)}</b><i class="vd"><u></u></i></button><button class="gp" data-v="poder" data-i="${a.i}"><span>${VB.PODER[a.sp]}</span></button></div>`).join('')}${resta() || s.pe.length ? `<div class="gu" data-i="3"><button class="gs al" data-v="mao" data-i="3">${IC.nest.replace(/>.*<\/svg>/s, '><circle cx="9" cy="8" r="3.500"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6M15.500 5.200a3.200 3.200 0 010 5.800M17.500 14.500c2.200.8 3.500 2.600 3.500 5.500"/></svg>')}<b>Aliados</b><i class="qt"></i></button></div>` : ''}</div>`); tick();
  }
  function texto() { // sempre diz o que fazer agora
    if (rever) return 'Replay do seu ataque'; if (mao === 3) return resta() ? 'Toque num lado da vila para mandar os aliados' : 'Os aliados lutam sozinhos'; const a = s.time[mao]; if (!a.up) return s.time.some(q => q.up) ? `${nomeD(a)} caiu. Escolha outro dragão` : 'Seus dragões caíram'; if (!a.on) return `Toque num alvo para mandar ${nomeD(a)}`;
    if (a.pw <= 0 && a.luta) return `Solte o poder: ${VB.PODER[a.sp]}`; return `${nomeD(a)}: toque num alvo, ou no chão para recuar`;
  }
  function tick() {
    const set = (e, x) => { if (e && e.textContent !== x) e.textContent = x; }, p = VB.placar(s), seg = Math.max(0, Math.ceil(s.resta)); set(T('atp'), `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`); set(T('atx'), p.pct + '%'); const st = T('ats'); if (st && st.dataset.n !== '' + p.estrelas) { st.dataset.n = p.estrelas; st.innerHTML = starRow(p.estrelas); } set(T('atd'), texto());
    for (const e of T('vbar').querySelectorAll('.gu')) { const i = +e.dataset.i, a = s.time[i]; e.classList.toggle('on', i === mao); if (i === 3) { set(e.querySelector('.qt'), resta() ? resta() + ' prontos' : s.pe.filter(q => q.up).length + ' lutando'); continue; } e.classList.toggle('cai', !a.up); e.querySelector('u').style.width = Math.max(0, a.hp / a.max * 100) + '%'; const b = e.querySelector('.gp'), ok = a.up && a.on && a.pw <= 0; b.disabled = !ok; set(b.firstChild, !a.up ? 'Caiu' : !a.on || a.pw <= 0 ? VB.PODER[a.sp] : `${VB.PODER[a.sp]} ${Math.ceil(a.pw)}`); }
  }
  function barras() { // vida das construções já feridas
    const f = T('vtag'), L = s.b.filter(b => b.up && b.hp < b.max - 1 && (b.t !== 'muro' || b.hp < b.max * .7)), k = L.map(b => b.id).join(); if (f.dataset.k !== k) { f.dataset.k = k; f.innerHTML = L.map(b => `<s data-b="${b.id}"><u></u></s>`).join(''); }
    for (const e of f.children) { const b = L.find(q => q.id === +e.dataset.b), p = project(b.x, b.t === 'muro' ? 1.9 : VM.alto[b.t] + .3, b.z); e.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`; e.firstChild.style.width = b.hp / b.max * 100 + '%'; }
  }

  // ---------- desenho dos golpes ----------
  const alvoDe = id => { const b = s.b.find(q => q.id === id); return V(b.x, b.t === 'muro' ? .8 : Math.min(2.2, VM.alto[b.t] * .5), b.z); }, quem = e => (e.pe ? pe : ar)[e.a], corpo = o => o.m.root.position.clone().add(V(0, o.pe ? .7 : .5, 0)), boca = (m, k = 0) => (m.mouths[k] || m.mouth).getWorldPosition(V(0, 0, 0));
  const SOM = { thunder: 'zap', night: 'plasma', twin: 'fire', wind: 'flap', tide: 'splat', steel: 'clang', crystal: 'freeze', aurora: 'heal' };
  function golpe(sp, m, para, vol) { // um golpe de dragão, no ataque ou na defesa; os sopros continuam em sopra()
    const de = boca(m), c = ELEM[sp].color; Snd.play(SOM[sp] || sp, para, { vol });
    if (sp === 'thunder') { lightning(de, para, .12); FX.burst(para, 0xffffff, 0xffe14a, 10, 2.6, 1.3, .35); } else if (sp === 'night') throwOrb(de, para, .18, 0x8a5aff, .24, p => { FX.burst(p, 0xffffff, 0xa078ff, 16, 3, 1.3, .5); shockwave(p.x, .4, p.z, 1.5, 0xa078ff); });
    else if (sp === 'wind') { const yaw = Math.atan2(para.x - de.x, para.z - de.z), L = Math.hypot(para.x - de.x, para.z - de.z) + 1.5; for (let i = 0; i < 3; i++) gust(de, yaw + (i - 1) * .12, L, 1.5, i * .09, (i - 1) * .2); } else if (sp === 'crystal') for (let i = 0; i < 6; i++) sprout(para.x + FX.r(1.1), para.z + FX.r(1.1), .8 + Math.random() * .7, i * .04);
    else if (sp === 'aurora') { lightning(de, para, .1, .3); FX.burst(para, 0xffffff, 0xff7ac0, 14, 2.4, 1.3, .4); FX.burst(para, 0xffffff, 0x7affd0, 8, 2, 1.2, .3); } else if (sp === 'steel') { FX.burst(para, 0xffffff, 0xffb84a, 18, 4, 1.4, .26); S.shake = Math.max(S.shake, .1); }
  }
  function sopra(sp, m, para, dt, k = 0) { const t = { fire: 'fire', ice: 'ice', poison: 'poison', tide: 'tide', twin: k ? 'ice' : 'fire' }[sp]; if (!t || !para) return; const de = boca(m, k), d = para.clone().sub(de), L = d.length() || 1; if (t === 'poison') gush(de, para, dt, 2); else FX.breath(t, de, d.multiplyScalar(1 / L), L, .1, Math.ceil(dt * 260)); }
  function cai(id) {
    const b = s.b.find(q => q.id === id), p = V(b.x, .9, b.z); Vila.cai(id); if (b.t === 'muro' || b.t === 'espinho') { Snd.play('crumble', p, { vol: .4, rate: 1.3 }); FX.burst(p, 0xd8c0a0, 0x6a5038, 10, 2.4, 0, .4); return; }
    Snd.play('boom', p, { vol: .7, rate: .9 }); Snd.play('crumble', p, { vol: 1 }); S.shake = b.t === 'ninho' ? .5 : .22; FX.burst(p, 0xfff0c0, 0xff7a2a, 26, 4, 1.2, .7); FX.burst(p, 0xc8b49a, 0x4a4038, 30, 3.4, 0, .9); shockwave(b.x, .3, b.z, VR.B[b.t].r * 2.2, 0xffc890); if (b.t === 'ninho') { world.eggs.forEach(e => { e.visible = false; }); aviso('O ninho caiu!'); } else if (b.t === 'totem') aviso('A Runa do escudo caiu. O ninho está exposto!');
  }
  function eventos() {
    for (const e of s.ev.splice(0)) {
      if (e.k === 'atk' || e.k === 'atk2') { const o = ar[e.a], p = alvoDe(e.id); if (e.k === 'atk2') { o.para2 = p; continue; } o.para = p; o.para2 = null; o.br = .6; if (o.a.sp === 'steel') { o.bico = 1; o.m.side = Math.random() < .5 ? 1 : -1; } golpe(o.a.sp, o.m, p, .7); }
      else if (e.k === 'salto') { const a = alvoDe(e.de), b = alvoDe(e.id); lightning(a, b, .07); FX.burst(b, 0xffffff, 0xffe14a, 6, 2, 1.2, .3); }
      else if (e.k === 'tiro') { const b = s.b.find(q => q.id === e.id), o = quem(e); if (!o) continue; const g = b.t === 'balista', de = V(b.x, g ? 1.5 : 3.1, b.z); throwOrb(de, corpo(o), g ? .26 : .2, g ? 0xffe6b0 : 0xffb060, g ? .15 : .08, p => FX.burst(p, 0xffffff, 0xffa050, g ? 9 : 4, 1.8, .7, .22)); Snd.play(g ? 'club' : 'axe', b, { vol: g ? .6 : .28 }); if (g) Vila.vira(b.id, Math.atan2(o.m.root.position.x - b.x, o.m.root.position.z - b.z)); }
      else if (e.k === 'guarda') { const b = s.b.find(q => q.id === e.id), g = Vila.peca(e.id), o = quem(e); if (!g || !g.dm || !o) continue; g.para = corpo(o); g.br = .6; if (!e.n) { golpe(b.d.sp, g.dm, g.para, .5); g.dm.root.rotation.y = Math.atan2(g.para.x - b.x, g.para.z - b.z); } }
      else if (e.k === 'corta') { const o = pe[e.a]; if (o) { o.bico = 1; Snd.play('axe', o.a, { vol: .22, rate: 1.2 }); FX.burst(alvoDe(e.id), 0xe8d0a0, 0x8a6a48, 3, 1.6, 0, .22); } }
      else if (e.k === 'cai') cai(e.id); else if (e.k === 'fora') { const o = quem(e); if (!o) continue; const p = corpo(o); FX.burst(p, 0xffffff, 0xb0a090, e.pe ? 10 : 26, 2.6, .2, .6); if (e.pe) { Snd.play('dieSmall', p, { vol: .7 }); } else { Snd.play(ROAR[o.a.sp][0], p, { rate: .8 }); UI.float(p.x, 4.6, p.z, nomeD(o.a) + ' caiu', '#ffd0b0'); } o.caiu = .001; }
      else if (e.k === 'entra') { const o = ar[e.a]; o.m.root.visible = true; o.m.root.position.set(o.a.x, 5, o.a.z); Snd.play(ROAR[o.a.sp][0], o.a, { vol: .8 }); }
      else if (e.k === 'aliados') { Snd.play('horn'); pe = s.pe.map(a => { const m = enemyModel(a.t, a.i % 3); if (a.t === 'gking') m.root.scale.setScalar(.7); m.root.position.set(a.x, .04, a.z); scene.add(m.root); return { a, m, pe: true, p: a.i, bico: 0, caiu: 0 }; }); }
      else if (e.k === 'raio') { lightning(V(e.x + FX.r(1.4), 14, e.z + FX.r(1.4)), V(e.x, 1.4, e.z), .2, .3); FX.burst(V(e.x, 1.4, e.z), 0xffffff, 0xffe14a, 14, 3, 1.4, .4); Snd.play('zap', e); S.shake = .15; } else if (e.k === 'golpe') estouro(e, 0xa078ff);
      else if (e.k === 'cura') { const p = ar[e.a].m.root.position; for (let i = 0; i < 24; i++) FX.emit({ x: p.x + FX.r(1), y: p.y - .6, z: p.z + FX.r(1) }, { x: 0, y: 1.8 + Math.random(), z: 0 }, 1, .22, .05, 0xffffff, i % 2 ? 0xff7ac0 : 0x7affd0, 1.2); } else if (e.k === 'poder') magia(e); else if (e.k === 'fim') acaba();
    }
  }
  const estouro = (p, c) => { FX.burst(V(p.x, 1, p.z), 0xffffff, c, 46, 6, 1.4, .8); shockwave(p.x, .4, p.z, 4.5, c); Snd.play('boom', p); S.shake = .4; }, depois = (t, f) => S.later.push({ t, f });
  function magia(e) {
    const o = ar[e.a], p = o.m.root.position, c = ELEM[e.sp].color, q = V(e.x, 1, e.z); UI.float(p.x, p.y + 2.2, p.z, VB.PODER[e.sp], ELEM[e.sp].css); Snd.play(ROAR[e.sp][0], p, { vol: 1.2 }); shockwave(p.x, .6, p.z, 4, c); S.shake = .25;
    if (e.sp === 'fire') throwOrb(V(q.x - 6, 15, q.z - 4), q, .68, 0xff6a1a, .6, p => estouro(p, 0xff6a1a)); else if (e.sp === 'poison') { Snd.play('splat', q, { rate: .6 }); for (let i = 0; i < 70; i++) depois(i * .07, () => FX.emit({ x: q.x + FX.r(3.4), y: .4 + Math.random(), z: q.z + FX.r(3.4) }, { x: FX.r(.4), y: .4, z: FX.r(.4) }, 1.8, 1, 2.8, 0xb8f04a, 0x3f7a12, .1)); }
    else if (e.sp === 'ice') { Snd.play('ice', p, { vol: 1.3, rate: .7 }); for (let i = 0; i < 150; i++) depois(i * .008, () => FX.emit({ x: p.x + FX.r(8), y: 4 + Math.random() * 3, z: p.z + FX.r(8) }, { x: 3, y: -3.4, z: 1 }, 1.4, .3, .12, 0xffffff, 0x9fe4ff, .6)); depois(.4, () => { Snd.play('freeze', p); for (let i = 0; i < 26; i++) sprout(p.x + FX.r(8), p.z + FX.r(8), .7 + Math.random()); }); }
    else if (e.sp === 'crystal') { depois(.45, () => { Snd.play('freeze', q); S.shake = .3; for (let i = 0; i < 34; i++) sprout(q.x + FX.r(4), q.z + FX.r(4), 1 + Math.random() * 1.2, Math.random() * .3); }); } else if (e.sp === 'wind') for (let i = 0; i < 26; i++) gust(V(q.x, .8 + i % 5 * .5, q.z), i * 1.3, 4.6, 2, i * .13, .2);
    else if (e.sp === 'tide') { const y = Math.atan2(q.x - p.x, q.z - p.z); Snd.play('splat', q, { vol: 1.5, rate: .5 }); for (let i = 0; i < 220; i++) depois(.2 + i * .003, () => { const w = FX.r(4), a = Math.random() * 2; FX.emit({ x: q.x - Math.sin(y) * 5 + Math.cos(y) * w, y: .3 + a, z: q.z - Math.cos(y) * 5 - Math.sin(y) * w }, { x: Math.sin(y) * 11, y: 1.6, z: Math.cos(y) * 11 }, .9, .7, .3, 0xe8fffc, 0x1f9ab0, .3, -5); }); }
    else if (e.sp === 'steel') { o.mergulho = .4; depois(.4, () => estouro(q, 0xffb84a)); } else if (e.sp === 'night') { o.mergulho = .7; Snd.play('charge', p, { rate: .8 }); }
  }

  // ---------- quadro a quadro ----------
  function frame(dt, t) {
    tickFx(dt); tickNewLite(dt); if (fase !== 'luta' && fase !== 'fim') return;
    if (fase === 'luta') { acum += Math.min(dt, .1) * rapido; while (acum >= VB.DT && !s.fim) { acum -= VB.DT; if (rever) while (ri < rever.length && rever[ri].t <= s.tick) { const { t: q, ...o } = rever[ri++]; o.k === 'desiste' ? VB.desiste(s) : VB.ordem(s, o); } VB.passo(s); } eventos(); if (fase !== 'luta') return; }
    const k = 1 - Math.exp(-dt * 9);
    for (const o of ar) {
      const a = o.a, m = o.m.root; if (o.caiu) { if (o.caiu > 2) { m.visible = false; continue; } o.caiu += dt; m.position.y = Math.max(.25, m.position.y - dt * 6); m.rotation.z += (1.3 - m.rotation.z) * dt * 4; m.scale.multiplyScalar(o.caiu > 1.2 ? 1 - dt * 3 : 1); continue; } if (!a.on) continue;
      const b = a.alvo != null && VB.acha(s, a.alvo), px = m.position.x, pz = m.position.z; let ax = a.x, az = a.z; for (const q of ar) if (q !== o && q.a.on && q.a.up) { const ex = a.x - q.a.x, ez = a.z - q.a.z, D = Math.hypot(ex, ez), f = Math.max(0, 2.6 - D) / 2; if (f) { const g = D > .3 ? Math.atan2(ex, ez) : a.i * 2.1; ax += Math.sin(g) * f; az += Math.cos(g) * f; } } // só no desenho: dragões no mesmo alvo abrem espaço entre si
      m.position.x += (ax - px) * k; m.position.z += (az - pz) * k; o.br = Math.max(0, o.br - dt); o.bico = Math.max(0, o.bico - dt * 2.4); o.mergulho = Math.max(0, (o.mergulho || 0) - dt);
      const alto = a.sp === 'steel' && a.luta ? 1.2 : 2.7, y = (o.mergulho ? 5.5 : alto) + Math.sin(t * 2.1 + a.i * 2) * .16; m.position.y += (y - m.position.y) * dt * 3.4; const vx = ax - px, vz = az - pz, dir = a.luta && b ? Math.atan2(b.x - m.position.x, b.z - m.position.z) : Math.hypot(vx, vz) > .04 ? Math.atan2(vx, vz) : m.rotation.y; m.rotation.y += Math.atan2(Math.sin(dir - m.rotation.y), Math.cos(dir - m.rotation.y)) * Math.min(1, dt * 7);
      o.m.swipe = Math.sin(o.bico * Math.PI); o.m.animate(t + a.i * 1.7, o.br > .12 ? 1 : 0, a.luta ? .55 : .1, 1); if (o.br > .12) { sopra(a.sp, o.m, o.para, dt); if (o.para2) sopra(a.sp, o.m, o.para2, dt, 1); }
      if (a.some > 0 && Math.random() < dt * 40) FX.emit({ x: m.position.x + FX.r(.9), y: m.position.y + FX.r(.6), z: m.position.z + FX.r(.9) }, { x: 0, y: .3, z: 0 }, .8, .6, 1.1, 0x8a6ae0, 0x2a1a5a, .3); if (a.furia > 0 && Math.random() < dt * 30) FX.burst(m.position, 0xffffff, 0xff7a4a, 1, 1.4, 1.2, .3); if (a.forte > 0 && Math.random() < dt * 9) FX.emit({ x: m.position.x + FX.r(.9), y: m.position.y - .4, z: m.position.z + FX.r(.9) }, { x: 0, y: 1.2, z: 0 }, .9, .15, .03, 0xffffff, 0xff7ac0, 1.2);
      if (a.preso > 0 && !o.cris) { o.cris = 1; for (let i = 0; i < 4; i++) sprout(m.position.x + FX.r(.7), m.position.z + FX.r(.7), 1.5); } else if (a.preso <= 0) o.cris = 0;
    }
    for (const o of pe) { const a = o.a, m = o.m.root; if (o.caiu) { o.caiu += dt; m.rotation.x = -Math.min(1.5, o.caiu * 4); if (o.caiu > 1.4) m.visible = false; continue; } const vx = a.x - m.position.x, vz = a.z - m.position.z, v = Math.hypot(vx, vz), b = a.alvo != null && VB.acha(s, a.alvo); m.position.x += vx * k; m.position.z += vz * k; const dir = v > .03 ? Math.atan2(vx, vz) : b ? Math.atan2(b.x - a.x, b.z - a.z) : m.rotation.y; m.rotation.y += Math.atan2(Math.sin(dir - m.rotation.y), Math.cos(dir - m.rotation.y)) * Math.min(1, dt * 8); o.bico = Math.max(0, o.bico - dt * 3); if (v > .03) o.p += dt * (a.t === 'gking' ? 6 : 9); o.m.walk(o.p, o.bico, 0, 0, t); m.position.y = .04 + Math.sin(o.bico * Math.PI) * .16; }
    for (const b of s.b) if (b.up && b.t !== 'muro' && b.t !== 'espinho' && b.t !== 'enfeite') { // fumaça, fogo e gelo contam o estado da construção
      const q = b.hp / b.max, h = VM.alto[b.t], R = VR.B[b.t].r * .6; if (q < .7 && Math.random() < dt * (q < .35 ? 14 : 6)) FX.emit({ x: b.x + FX.r(R), y: h * (.4 + Math.random() * .5), z: b.z + FX.r(R) }, { x: .3, y: 1.4, z: 0 }, 1.5, .5, 1.5, 0x6a625c, 0x2a2624, 0); if (q < .4 && Math.random() < dt * 22) FX.emit({ x: b.x + FX.r(R), y: h * (.2 + Math.random() * .6), z: b.z + FX.r(R) }, { x: 0, y: 1.6, z: 0 }, .6, .5, .08, 0xffd65a, 0xe0380a, 1);
      if (b.gelo > 0 && Math.random() < dt * 26) FX.emit({ x: b.x + FX.r(R * 1.4), y: Math.random() * h, z: b.z + FX.r(R * 1.4) }, { x: 0, y: .2, z: 0 }, .9, .3, .1, 0xffffff, 0x8fd8ff, .8); }
    for (const [id, g] of Vila.pecas()) if (g.dm) { g.br = Math.max(0, (g.br || 0) - dt); const b = s.b.find(q => q.id === id); g.dm.animate(t + g.w, g.br > .12 ? 1 : 0, .05); if (g.br > .12 && b.up) sopra(b.d.sp, g.dm, g.para, dt); }
    const a = mao < 3 && !rever && s.time[mao], on = a && a.on && a.up; anel.visible = !!on; if (on) { const m = ar[mao].m.root.position; anel.position.set(m.x, .32, m.z); anel.scale.setScalar(1.25 + Math.sin(t * 4) * .06); } const b = on && a.alvo != null && VB.acha(s, a.alvo), g = b || (on && a.vai); marca.visible = !!g; if (g) { marca.position.set(g.x, .3, g.z); marca.scale.setScalar(b ? VR.B[b.t].r + .35 + Math.sin(t * 6) * .07 : .6); }
    barras(); if ((uiT += dt) > .1) { uiT = 0; if (fase === 'luta') tick(); }
  }
  function tickNewLite(dt) { tickGusts(dt); for (let i = S.spikes.length; i--;) { const q = S.spikes[i], t = (q.t += dt); if (t < 0) continue; const k = Math.min(1, t * 10) * (1 - smooth(.55, .85, t)); q.m.scale.set(q.k, Math.max(.01, q.k * k), q.k); if (t > .85) { scene.remove(q.m); S.spikes.splice(i, 1); } } }

  // ---------- fim ----------
  function acaba() {
    fase = 'fim'; tick(); if (!rever) { const p = VB.placar(s), v = eu(); ganho = VB.ganha(v, r, p.estrelas, hoje()); v.ult = { r: r.id, op: { time: op.time, pe: op.pe, peLv: op.peLv, semente: op.semente }, ordens: s.ordens, est: p.estrelas }; Vila.salva(); }
    depois(1.3, () => { if (fase === 'fim') { Snd.play(VB.placar(s).estrelas ? 'up' : 'crumble'); Vila.ui(); } }); marca.visible = anel.visible = false;
  }
  function telaFim() {
    const p = VB.placar(s), e = p.estrelas; T('vbar').innerHTML = ''; T('vtag').innerHTML = ''; T('vtag').dataset.k = ''; T('vila').classList.add('aberta'); T('vpan').hidden = false;
    T('vpan').innerHTML = `<header><h2>${e > 2 ? 'Vitória total!' : e ? 'Vitória!' : 'Ainda não foi desta vez'}</h2><button class="ib" data-v="casa" aria-label="Voltar para a sua vila">${IC.x}</button></header><div class="est">${starRow(e)}</div><p class="cho">${r.nome}: ${p.pct}% destruído</p>
      ${rever ? '<p class="pq">Este foi um replay. Ele não dá prêmio.</p>' : e ? `<p class="cho">${OUROI} +${n0(ganho.ouro)} de ouro${ganho.recorde ? ', novo recorde' : ''}</p>${ganho.cheio ? '' : '<p class="pq">Depois de 10 vitórias no dia, o prêmio é menor. Amanhã volta ao normal.</p>'}` : `<p>Você não perde nada: dragões e construções continuam iguais.</p><p class="pq">${s.time.some(a => a.on && !a.up) ? 'Mande os três dragões juntos e derrube primeiro as torres e balistas do lado por onde entrar.' : 'Destrua 40% da vila para ganhar a primeira estrela.'}</p>`}
      <div class="fi">${btn('casa', IC.vila, 'Minha vila', '', 'main')}${btn('denovo', IC.ataca, 'Atacar de novo')}${btn('replay', IC.play, 'Ver o replay')}</div>`;
  }
  function ui() { if (fase === 'olha') telaOlha(); else if (fase === 'luta') telaLuta(); else telaFim(); }

  // ---------- toque ----------
  function tap(e) {
    if (fase !== 'luta' || rever || s.fim) return; const g = Vila.solo(e), rc = canvas.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top; if (!g) return;
    if (mao === 3) { if (!resta()) return; VB.ordem(s, { k: 'aliados', x: g.x, z: g.z }); eventos(); mao = Math.max(0, s.time.findIndex(a => a.up)); return tick(); }
    let b = null, m = 1; for (const q of s.b) if (q.up && VB.conta(q.t)) { const p = project(q.x, VM.alto[q.t] * .4, q.z), l = project(q.x + q.r, VM.alto[q.t] * .4, q.z), w = Math.max(22, Math.abs(l.x - p.x) * 1.15), d = Math.hypot(p.x - x, p.y - y) / w; if (d < m) { m = d; b = q; } }
    for (const o of ar) if (o.a.on && o.a.up && o.a.i !== mao && !b) { const p = project(o.m.root.position.x, o.m.root.position.y, o.m.root.position.z); if (Math.hypot(p.x - x, p.y - y) < 30) { mao = o.a.i; return tick(); } } // tocar num dragão seu, longe de alvos, passa o comando para ele
    const a = s.time[mao]; if (!a.up) { const i = s.time.findIndex(q => q.up); if (i < 0) return; mao = i; return tap(e); } const novo = !a.on; if (!VB.ordem(s, { k: 'vai', a: mao, x: b ? b.x : g.x, z: b ? b.z : g.z, ...(b ? { b: b.id } : {}) })) return;
    Snd.play('boot', g, { vol: .5 }); shockwave(b ? b.x : g.x, .35, b ? b.z : g.z, b ? b.r + .6 : 1, b ? 0xff7a5a : 0x5fffe0); eventos(); if (novo) { const i = s.time.findIndex(q => q.up && !q.on); if (i >= 0) mao = i; } tick(); // depois da primeira ordem, já oferece o próximo dragão
  }
  const faz = {
    espia: q => { espia(q.r); return 1; }, leva(q) { const v = eu(), id = +q.d; if (v.time.includes(id)) v.time = v.time.filter(i => i !== id); else { if (v.time.length > 2) v.time.shift(); v.time.push(id); } Vila.salva(); }, luta() { luta(); return 1; }, casa() { casa(); return 1; }, denovo() { espia(r.id); return 1; },
    mao(q) { mao = +q.i; const a = s.time[mao]; if (a && a.on && a.up && camera.aspect < .95) { cam.x = a.x * .6; cam.z = a.z * .6 + 3; } tick(); return 1; }, poder(q) { const i = +q.i; if (!VB.ordem(s, { k: 'poder', a: i })) aviso('Chegue mais perto de um alvo'); else eventos(); tick(); return 1; },
    recua() { if (fase !== 'luta' || rever || !s.comecou) return fase === 'luta' && rever ? faz.fimr() : (casa(), 1); if (!sair) { sair = 1; aviso('Toque de novo para encerrar o ataque'); setTimeout(() => { sair = 0; }, 2600); return 1; } sair = 0; VB.desiste(s); eventos(); return 1; },
    replay() { const u = eu().ult; revive(u); return 1; }, vel() { rapido = rapido === 1 ? 2 : rapido === 2 ? 4 : 1; }, fimr() { fase = 'fim'; while (!s.fim) { while (ri < rever.length && rever[ri].t <= s.tick) { const { t, ...o } = rever[ri++]; o.k === 'desiste' ? VB.desiste(s) : VB.ordem(s, o); } VB.passo(s); } s.ev.length = 0; Vila.ui(); return 1; },
  };
  function revive(u) { r = VB.RIVAIS.find(q => q.id === u.r); const w = VB.rival(u.r); op = { ...u.op, b: w.b, dr: w.dr }; luta(u.ordens); }
  function casa() { limpaCena(); fase = ''; s = null; T('vpan').innerHTML = ''; Vila.casa(); }
  const volta = () => { if (fase === 'luta') faz.recua(); else casa(); };
  return { lista, ui, tap, frame, faz, volta, limpaCena, get s() { return s; }, get fase() { return fase; }, get mao() { return mao; }, robo: j => VB.robo(s, j) };
})();
