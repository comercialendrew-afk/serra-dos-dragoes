// Vila: cena 3D, toque e telas. As regras ficam em vila-regras.js, os números em vila-ritmo.js e os modelos em vila-modelos.js.
IC.vila = IC.nest.replace(/>.*<\/svg>/s, '><path d="M3 11l5-5 5 5v9H3zM13 13l3.500-3.500L21 13v7h-8zM6.500 20v-4h3v4"/></svg>'.replace(/(\.\d)00/g, '$1')); IC.rede = IC.nest.replace(/>.*<\/svg>/s, '><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg>'); IC.ok = IC.nest.replace(/>.*<\/svg>/s, '><path d="M4.5 12.5l5 5L19.5 7"/></svg>');
const Vila = (() => {
  const B = VR.B, T = id => document.getElementById(id), n0 = n => Math.floor(n).toLocaleString('pt-BR'), now = () => Date.now() + (on ? Rede.desvio : 0), esc3 = k => ({ tesouro: OURO, mina: SCALE })[k];
  const OURO = '<svg class="ic" viewBox="0 0 24 24" role="img" aria-label="ouro"><circle cx="12" cy="12" r="10" fill="#ffd15a"/><circle cx="12" cy="12" r="6" fill="none" stroke="#a8721c" stroke-width="2"/></svg>';
  let on = false, v, meu = null, luta = false, sel = null, aba = null, novo = null, cena = '', pecas = new Map(), muros = { k: '', m: [] }, gente = [], cupula = null, alvo = null, mao = null, seg = null, tinta = null, fila = null, feito = [], certeza = -1, uiT = 0, girou = 0;
  // o que a campanha já liberou
  const C = { get fases() { return Object.keys(Camp.data.ph).length; }, tem: sp => Camp.has(sp), regiao: k => PHASES.every(f => f.r !== k || Camp.won(f.i)) }, tem = sp => v.tudo || C.tem(sp), rei = () => v.tudo || Camp.won(2);
  const manda = (k, q) => { if (on) Rede.manda(k, q); }, salva = () => { if (on) return; store.vila = meu || v; persist(); }, dr = id => v.dr.find(d => d.id === id), nome = b => b.t === 'enfeite' ? VR.DECO[b.k][0] : B[b.t].nome, modelo = b => b.t === 'enfeite' ? b.k : b.t;
  const tempo = s => { s = Math.max(0, Math.ceil(s)); if (s < 60) return s + ' s'; const m = Math.floor(s / 60), h = Math.floor(m / 60), d = Math.floor(h / 24); return d ? `${d} d ${h % 24} h` : h ? `${h} h ${m % 60} min` : `${m} min${s % 60 ? ` ${s % 60} s` : ''}`; };
  function aviso(t) { const e = T('vaviso'); e.textContent = t; e.className = 'on'; clearTimeout(aviso.t); aviso.t = setTimeout(() => { e.className = ''; }, 2800); }

  // ---------- cena ----------
  const ESTRADA = [[-34, 13], [-24, 10.5], [-15, 6.6], [-7, 3.1], [0, 0]], sai = o => { world.root.remove(o.g); if (o.anel) { world.root.remove(o.anel); o.anel.geometry.dispose(); } if (o.dm) { world.root.remove(o.dm.root); dropModel(o.dm.root); } };
  function limpa() { for (const o of pecas.values()) sai(o); pecas.clear(); for (const m of muros.m) world.root.remove(m); muros = { k: '', m: [] }; for (const p of gente) world.root.remove(p.m.root); gente = []; if (cupula) world.root.remove(cupula); cupula = null; tiraNovo(); largaFila(); cena = ''; }
  function terreno() { const k = v.cena + VR.raio(v); if (cena === k) return; const r = VR.raio(v); if (cena && cam.vila) { cena = k; enquadra(true); } loadWorld({ ...mapById(v.cena), vila: r + .4, pts: ESTRADA }); cena = k; }
  function monta() { // só refaz o que mudou
    terreno(); const vivos = new Set();
    for (const b of v.b) {
      if (b.t === 'muro') continue; const g = b.d && dr(b.d), k = [b.t, b.k, b.lv, b.x, b.z, !!b.fim, g && g.sp + g.lv].join(); vivos.add(b.id); const old = pecas.get(b.id); if (old && old.k === k) { old.b = b; continue; } if (old) sai(old);
      const o = { k, b, g: new THREE.Group(), w: b.id * 1.7 }; o.g.position.set(b.x, .02, b.z); const s = 1 + Math.max(0, b.lv - 1) * .012, m = mesh(VM.G(modelo(b), b.lv), VM.mat(modelo(b)));
      m.scale.set(s, b.lv ? s : .5, s); m.rotation.y = b.t === 'balista' ? Math.atan2(b.x, b.z) : 0; o.g.add(m); if (b.fim && b.t !== 'ninho') { const a = mesh(VM.G('obra'), MAT.vila), r = B[b.t].r / 1.15; a.scale.set(r, Math.max(.7, VM.alto[b.t] / 2.9), r); o.g.add(a); }
      if (g) { const f = VR.forma(g.lv); o.dm = dragonModel(g.sp, f); o.dm.root.scale.setScalar(.74 + f * .06); o.dm.root.position.set(b.x, 1, b.z); o.dm.root.rotation.y = Math.atan2(b.x, b.z); world.root.add(o.dm.root); }
      world.root.add(o.g); pecas.set(b.id, o);
    }
    for (const [id, o] of pecas) if (!vivos.has(id)) { sai(o); pecas.delete(id); }
    muralha(); povo(); const tt = v.b.some(b => b.t === 'totem' && b.lv); if (tt && !cupula) { cupula = new THREE.Mesh(new THREE.SphereGeometry(3, 44, 22, 0, 6.2832, 0, 1.5708), escudoMat); cupula.renderOrder = 4; world.root.add(cupula); } else if (!tt && cupula) { world.root.remove(cupula); cupula = null; }
    if (novo && novo.velho) mostra(novo.velho, false);
  }
  const escudoMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: C3(0x4ff0d4) } }, vertexShader: 'varying vec3 n,q;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);q=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,q;uniform vec3 c;void main(){float f=pow(1.-abs(dot(n,q)),2.6);gl_FragColor=vec4(c*(.7+f),clamp(f*.5+.03,0.,.6));}' });
  function muralha() { // postes que se ligam aos vizinhos
    const L = v.b.filter(b => b.t === 'muro' && !(novo && novo.velho === b) && !(fila && fila.solta && fila.ids.has(b.id))), k = L.map(b => b.x + ',' + b.z + ',' + VR.nivelMuro(v, b)).join(' '); if (k === muros.k) return; for (const m of muros.m) world.root.remove(m); muros = { k, m: [] }; if (!L.length) return;
    const at = (x, z) => Math.round(x / 1.5) + ',' + Math.round(z / 1.5), K = new Set(L.map(b => at(b.x, b.z))), E = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Euler(), nv = b => VR.nivelMuro(v, b), h = b => .92 + nv(b) * .03;
    for (const b of L) { const tem = (i, j) => K.has(at(b.x + i * 1.5, b.z + j * 1.5)); if (tem(1, 0)) E.push([b, 0, 1]); if (tem(0, 1)) E.push([b, -Math.PI / 2, 1]); for (const [i, j, a] of [[1, 1, -Math.PI / 4], [1, -1, Math.PI / 4]]) if (tem(i, j) && !tem(i, 0) && !tem(0, j)) E.push([b, a, 1.4142]); }
    const poe = (g, n, f) => { if (!n) return; const m = new THREE.InstancedMesh(g, MAT.vila, n); for (let i = 0; i < n; i++) m.setMatrixAt(i, f(i)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; world.root.add(m); muros.m.push(m); };
    for (const g of [1, 4, 7, 10]) { const P = L.filter(b => VM.grau(nv(b)) === VM.grau(g)), T = E.filter(e => VM.grau(nv(e[0])) === VM.grau(g)); // um desenho por grau
      poe(VM.G('poste', g), P.length, i => M.compose(V(P[i].x, 0, P[i].z), Q.identity(), V(1, h(P[i]), 1))); poe(VM.G('trecho', g), T.length, i => M.compose(V(T[i][0].x, 0, T[i][0].z), Q.setFromEuler(U.set(0, T[i][1], 0)), V(T[i][2], h(T[i][0]), 1))); }
  }
  function povo() { // aliados passeando em volta do acampamento
    if (luta) return;
    const a = v.b.find(b => b.t === 'acamp' && b.lv), k = a ? [a.x, a.z, rei()].join() : ''; if (povo.k === k && (gente.length || !a)) return; povo.k = k; for (const p of gente) world.root.remove(p.m.root); gente = []; if (!a) return;
    for (let i = 0; i < 3 + rei(); i++) { const t = i > 2 ? 'gking' : 'goblin', m = enemyModel(t, i % 3); if (i > 2) m.root.scale.setScalar(.6); world.root.add(m.root); gente.push({ m, x: a.x, z: a.z, a: i * 1.9, r: i > 2 ? 2.2 : 1.9, v: i > 2 ? .22 : .34 + i * .05, p: i }); }
  }
  const mostra = (b, on) => { if (b.t === 'muro') { muros.k = ''; return muralha(); } const o = pecas.get(b.id); if (o) { o.g.visible = on; if (o.dm) o.dm.root.visible = on; } };
  // câmera: a vila inteira cabe na tela; no celular em pé dá para aproximar com dois dedos
  function enquadra(fica) { const z = fica && cam.vila && cam.dist / cam.base, x0 = cam.x, z0 = cam.z, a = camera.aspect, t = 2 * Math.tan(20 * Math.PI / 180), pe = a < .95; cam.yaw = cam.yaw0 = 0; cam.pitch = .9; const L = VR.raio(v) * 2; cam.base = Math.max(L * (pe ? 1.02 : 1.12) / (t * a), L * 1.04 * Math.sin(.9) / t); cam.dist = cam.base * (pe ? .66 : .86); if (scene.fog) { scene.fog.near = cam.base + 22; scene.fog.far = cam.base + 95; } cam.x = 0; cam.z = pe ? 2 : .6; if (z) { cam.dist = cam.base * z; cam.x = x0; cam.z = z0; } else alvo = null; cam.vila = true; } // fica: só o tamanho da tela mudou, então respeita onde a pessoa deixou a câmera
  function foca(b) { if (camera.aspect >= .95) return; alvo = { x: b.x * .9, z: b.z + cam.dist * .2 }; } // em pé, o painel cobre a metade de baixo

  // ---------- telas ----------
  const btn = (k, ic, t, s = '', c = '', at = '') => `<button class="${c}" data-v="${k}" ${at}>${ic}<span>${t}${s ? `<small>${s}</small>` : ''}</span></button>`, linha = (a, b) => `<li><span>${a}</span><b>${b}</b></li>`, SE = (m, c) => m ? 'disabled' : c || '';
  // acelerar com escamas: o = 'ovo', 'treino' ou '' (a construção aberta)
  const visto = k => !!(store.vdica && store.vdica[k]), marcaVisto = k => { (store.vdica = store.vdica || {})[k] = 1; persist(); }, acAlvo = o => o === 'ovo' ? v.ovo : o === 'treino' ? v.treino : sel, acTxt = p => `${n0(p)} ${p > 1 ? 'escamas' : 'escama'}`;
  const acBtn = o => { const q = acAlvo(o); if (!q || !q.fim) return ''; const p = VR.aceleraPreco(v, q, now()); return `<div class="fi"><button class="main" data-v="acelera" data-o="${o}" ${SE(v.esc < p)}>${SCALE}<span>Terminar agora<small data-ac="${o}">${acTxt(p)}</small></span></button>${anBtn(o)}</div>`; };
  const anQuanto = () => { const m = Math.round(RITMO.anuncio.horas * 60); return m % 60 ? `${m} minutos` : `${m / 60} hora${m > 60 ? 's' : ''}`; }, anTem = () => (!on || RITMO.anuncio.ligado) && Anuncio.pode();
  const anBtn = o => !anTem() ? '' : o === 'ouro' || o === 'esc' ? `<div class="fi">${btn('anuncio', IC.play, `Ver anúncio: +${n0(VR.anGanha(v, o))} ${o === 'esc' ? 'escamas' : 'de ouro'}`, '', '', `data-o="${o}"`)}</div>` : btn('anuncio', IC.play, `Ver anúncio: menos ${anQuanto()}`, '', '', `data-o="${o}"`);
  // o próximo passo, para quem nunca viu a vila: [texto, botão, construção sugerida]
  function meta() {
    const ob = !visto('acelera') && v.b.find(b => b.fim && b.fim - now() > 5e3 && v.esc >= VR.aceleraPreco(v, b, now())); if (ob) return ['Com pressa? Termine a obra com escamas', 'abreobra', ob.id];
    const q = t => v.b.some(b => b.t === t && b.lv), f = t => v.b.some(b => b.t === t && b.fim), n = VR.ninho(v), falta = VR.pedidas(n.lv) - v.feitas;
    if (v.feitas < 1 && !VR.obras(v)) return ['Construa mais uma torre', 'loja', 'torre']; if (!v.est && VB.livres(v).length) return ['Faça o seu primeiro ataque', 'rivais']; if (v.est && v.def == null && !on) return ['Teste a defesa da sua vila', 'defesas']; if (!q('incub')) return [f('incub') ? 'A Incubadora está em obra' : 'Construa a Incubadora', 'loja', 'incub']; if (v.dr.length < 4) return [v.ovo ? 'Seu ovo está chocando' : 'Choque um dragão novo', 'drags'];
    if (n.fim) return ['O ninho está em obra', 'ninho']; if (n.lv > 9) return ['Ninho no nível máximo', 'ninho']; if (falta > 0 && !v.tudo) return [`${falta} ${falta > 1 ? 'obras' : 'obra'} para melhorar o ninho`, 'loja', ['torre', 'acamp', 'guarda', 'balista', 'totem', 'tesouro', 'mina'].find(t => !VR.naoConstroi(v, t, null, C))]; if (C.fases < RITMO.fases[n.lv] && !v.tudo) return [`Missão: vença ${RITMO.fases[n.lv]} ${RITMO.fases[n.lv] > 1 ? 'fases' : 'fase'} da campanha`, 'guia']; const m = VR.naoMelhora(v, n, C); return [m && !/Faltam|equipes/.test(m) ? m : `Melhore o ninho para o nível ${n.lv + 1}`, 'ninho'];
  }
  function ui() {
    document.body.classList.toggle('vluta', !!meu); if (meu) return Ataque.ui();
    const n = VR.ninho(v), top = T('vtop'), bar = T('vbar'), el = T('vila'); document.body.classList.toggle('vnovo', !!(novo || fila));
    top.innerHTML = `<button class="ib" data-v="sai" aria-label="Voltar ao início">${IC.back}</button><span class="s nv" title="Nível do ninho">${IC.nest}<b>${n.lv}</b><small>ninho</small></span><span class="s">${OURO}<b id="vou">${n0(v.ouro)}</b></span><span class="s">${SCALE}<b id="ves">${n0(v.esc)}</b></span><span class="s ob" title="Equipes de obra">${IC.gfx}<b id="vob"></b></span>`;
    if (fila) bar.innerHTML = `<p class="dica"><b>Linha de ${fila.ids.size} pedaços</b><span id="vfila"></span></p>` + btn('fpronto', IC.ok, 'Pronto', '', 'main') + btn('fgira', IC.restart, 'Girar') + bDesf(), marcaFila();
    else if (novo) { const muro = novo.b.t === 'muro' && !novo.velho; bar.innerHTML = `<p class="dica"><b>${nome(novo.b)}</b><span id="vcabe"></span></p>` + (novo.solto ? '' : muro ? btn('chega', IC.ok, 'Pronto', '', 'main') + bDesf() : btn('poe', IC.ok, 'Colocar aqui', '', 'main') + btn('chega', IC.x, 'Cancelar')); marcaNovo(); }
    else { const [mt, onde, alv] = meta(); bar.innerHTML = `<button class="meta" data-v="${onde}" ${onde === 'abreobra' ? `data-b="${alv}"` : ''}><small>Próximo passo</small><b>${mt}</b></button>` + btn('loja', IC.vila, 'Construir', '', 'main') + btn('rivais', IC.ataca, 'Atacar', '', 'main') + btn('drags', IC.dragon, 'Dragões', v.ovo ? 'ovo chocando' : v.treino ? 'treinando' : '') + btn('mais', IC.menu, 'Mais') + bDesf() + (Rede.pronto ? btn('rede', IC.rede, on ? Rede.limpo(Rede.apelido) : 'On-line', on ? 'conta on-line' : 'contra jogadores') : ''); }
    painel(); tickUi(true); el.classList.toggle('aberta', !T('vpan').hidden);
  }
  // desfazer: vale por pouco mais de dois minutos
  const podeDesf = () => { while (feito.length && now() - feito[0].t > VR.DESFAZ - 2e4) feito.shift(); return feito.length; }, bDesf = () => podeDesf() ? btn('desfaz', IC.back, 'Desfazer') : '', anota = o => { feito.push({ ...o, t: now() }); if (feito.length > 30) feito.shift(); };
  const carta = (t, k) => { const m = VR.naoConstroi(v, t, k, C), c = VR.preco(v, t), trava = /Vença|Mais no|Limite/.test(m); return `<button class="ct" data-v="novo" data-t="${t}" ${k ? `data-k="${k}"` : ''} ${m ? 'disabled' : ''}><img src="${VM.foto(k || t)}" alt=""><span><b>${k ? VR.DECO[k][0] : B[t].nome}</b><small>${m || (k ? 'Enfeite' : B[t].txt)}</small></span><em>${trava ? LOCK : OURO + n0(c)}</em>${k ? '' : `<i>${VR.conta(v, t)}/${VR.limite(v, t)}</i>`}</button>`; };
  // missões: o que falta para o próximo ninho e o que só a campanha libera
  function guia() {
    const n = VR.ninho(v).lv, f = RITMO.fases[n], ob = VR.pedidas(n), m = (ok, a, b) => `<li class="${ok ? 'ok' : ''}"><span>${a}</span><b>${b}${ok ? IC.ok : ''}</b></li>`, tr = TYPES.filter(s => !tem(s)).length;
    return `<p>A vila e a campanha crescem juntas: as fases que você vence na campanha liberam níveis do ninho, dragões e aliados aqui.</p>${n > 9 ? '<p class="cho">Seu ninho já está no nível máximo.</p>' : `<h3>Missões para o ninho nível ${n + 1}</h3><ul class="fx ms">${m(v.feitas >= ob, 'Obras na vila', `${Math.min(v.feitas, ob)} de ${ob}`)}${f ? m(C.fases >= f, 'Fases vencidas na campanha', `${Math.min(C.fases, f)} de ${f}`) : ''}</ul>${f ? '' : `<p class="pq">A partir do ninho 3, a campanha também conta: a primeira missão é vencer ${RITMO.fases[2]} fase.</p>`}`}
      <h3>A campanha também libera</h3><ul class="fx ms">${m(!tr, 'Dragões novos para chocar', tr ? `faltam ${tr} espécies` : 'todos')}${m(rei(), 'Rei Goblin como aliado', rei() ? 'com você' : 'vença a fase 3')}</ul><div class="fi">${btn('campanha', IC.play, 'Jogar a campanha', '', 'main')}${btn('fecha', IC.vila, 'Ver a vila')}</div><p class="pq">${on ? 'Suas fases vencidas passam para o on-line quando você abre esta vila de novo. ' : ''}Obra demorada? Toque nela e use escamas para terminar na hora.</p>`;
  }
  const abas = () => `<div class="es abas"><button data-v="loja2" aria-pressed="${aba === 'loja'}">Construções</button><button data-v="enf" aria-pressed="${aba === 'enf'}">Enfeites</button></div>`;
  function painel() {
    const p = T('vpan'), n = VR.ninho(v); let h = '', tit = '';
    if (novo) { /* a cena fica livre para escolher o lugar */ }
    else if (aba === 'loja') { tit = 'Construir'; h = `${abas()}${anBtn('ouro')}<div class="lj">${['torre', 'incub', 'acamp', 'guarda', 'balista', 'totem', 'tesouro', 'mina', 'muro', 'espinho'].map(t => carta(t)).join('')}</div>`; }
    else if (aba === 'guia') { tit = 'Como a vila cresce'; h = guia(); }
    else if (aba === 'rede') { tit = on ? 'Conta on-line' : 'Jogar on-line'; h = Rede.painel(on); }
    else if (aba === 'rivais') { tit = 'Batalhas'; h = Ataque.lista(); }
    else if (aba === 'registro') { tit = 'Batalhas'; h = Ataque.registro(); }
    else if (aba === 'semana') { tit = 'Batalhas'; h = Ataque.semana(); }
    else if (aba === 'amigos') { tit = 'Batalhas'; h = Ataque.amigos(); }
    else if (aba === 'defesas' || aba === 'ranque') { tit = 'Batalhas'; h = Ataque[aba](); }
    else if (aba === 'enf') { tit = 'Construir'; h = `${abas()}<p class="pq">Ficam prontos na hora e são só visuais. ${VR.conta(v, 'enfeite')} de ${VR.limite(v, 'enfeite')} na vila.</p><div class="lj">${Object.keys(VR.DECO).map(k => carta('enfeite', k)).join('')}</div>`; }
    else if (aba === 'drags') { const q = v.ovo, inc = v.b.some(b => b.t === 'incub' && b.lv); tit = 'Dragões da vila';
      h = `<ul class="dv">${v.dr.map(d => { const g = VR.guarda(v, d.id), m = VR.naoTreina(v, d), on = v.treino && v.treino.id === d.id; return `<li>${icon(d.sp)}<span><b>${ELEM[d.sp].name}, nível ${d.lv}</b><small>${STAGES[VR.forma(d.lv)]}, ${g ? 'de guarda' : 'livre'}</small></span>${on ? `<b class="cr" data-fim="${v.treino.fim}"></b>` : `<button data-v="treina" data-d="${d.id}" ${SE(m)} title="${m}">Treinar<small>${d.lv > 14 ? 'Máximo' : /ninho/.test(m) ? 'Pede ninho maior' : SCALE + n0(VR.treinoPreco(d))}</small></button>`}</li>`; }).join('')}</ul><p class="pq">Quem está de guarda não sai para atacar. Um dragão treina por vez.</p>${acBtn('treino')}${anBtn('esc')}
        <h3>Incubadora <small>${v.dr.length} de ${RITMO.dragVagas[n.lv - 1]} dragões</small></h3>${q ? `<p class="cho">${icon(q.sp)} Ovo de ${ELEM[q.sp].name}: <b class="cr" data-fim="${q.fim}"></b></p>${acBtn('ovo')}` : !inc ? `<p class="pq">Construa a Incubadora para chocar dragões novos.</p>` : `<p class="pq">${VR.naoChoca(v, 'fire', C) || `Escolha a espécie. Cada ovo custa ${n0(VR.ovoPreco(v))} escamas.`}</p><div class="es">${TYPES.map(s => { const m = VR.naoChoca(v, s, C); return `<button data-v="choca" data-s="${s}" ${SE(m)} title="${m}">${tem(s) ? icon(s) : LOCK}${ELEM[s].name}</button>`; }).join('')}</div>${TYPES.some(s => !tem(s)) ? '<p class="pq">Os que têm cadeado são libertados nas fases da campanha.</p>' : ''}`}`; }
    else if (aba === 'arrs') { tit = 'Arrumações da vila'; h = `<p>Guarde até ${VR.ARR} jeitos de arrumar a vila e troque quando quiser, de graça.</p>${Array.from({ length: VR.ARR }, (_, i) => { const A = v.arr && v.arr[i]; return `<h3>Arrumação ${i + 1}</h3>${A ? `<p class="pq">${A.length} peças guardadas.</p>` : '<p class="pq">Vazia.</p>'}<div class="fi">${A ? btn('usa', IC.vila, 'Usar esta', '', 'main', `data-d="${i}"`) : ''}${btn('guarda', IC.ok, A ? certeza === i ? 'Tocar de novo para trocar' : 'Guardar a de agora por cima' : 'Guardar a vila de agora', '', certeza === i ? 'danger' : '', `data-d="${i}"`)}</div>`; }).join('')}<p class="pq">O que você construir depois fica onde estiver ou vai para o espaço livre mais perto.</p><div class="fi">${btn('mais', IC.back, 'Voltar')}</div>`; }
    else if (aba === 'mais') { tit = 'Mais'; h = `<div class="fi">${btn('guia', IC.nest, 'Missões: como a vila cresce')}</div><div class="fi">${btn('arrs', IC.vila, 'Arrumações da vila')}</div><h3>Cenário</h3><div class="es">${VR.CENA.map((k, i) => { const ok = v.tudo || !i || C.regiao(i); return `<button data-v="cena" data-k="${k}" aria-pressed="${v.cena === k}" ${ok ? '' : 'disabled'}>${ok ? '' : LOCK}${REGIONS[i].name}</button>`; }).join('')}</div><p class="pq">Cada região vencida na campanha libera um cenário e um enfeite. São só visuais.</p><h3>Aliados</h3><p class="pq">${rei() ? 'O Rei Goblin passou para o seu lado.' : 'Vença o Rei Goblin, na fase 3 da campanha, e ele passa para o seu lado.'}</p>${on ? '' : `<!-- TESTE --><h3>Para testar</h3><div class="fi">${btn('tudo', '', v.tudo ? 'Tudo liberado' : 'Liberar tudo para testar', '', '', `aria-pressed="${v.tudo}"`)}${btn('zera', IC.restart, girou ? 'Tocar de novo para apagar' : 'Recomeçar a vila', '', girou ? 'danger' : '')}</div><p class="pq">Liberar tudo ignora a campanha e enche o ouro e as escamas. No jogo final isto não existe.</p><!-- FIM TESTE -->`}<div class="fi">${btn('opc', IC.sound, 'Som, gráfico e guia')}${btn('sai', IC.exit, 'Sair da vila')}</div>`; }
    else if (sel) { const b = sel, m = VR.naoMelhora(v, b, C), r = VR.rende(b), g = b.d && dr(b.d), hora = RITMO.modo === 'teste' ? ['por segundo', 1 / RITMO.teste.hora] : ['por hora', 1]; tit = nome(b); if (b.t === 'muro') h = muroPainel(b); else {
      const val = (x, q) => (x * q).toLocaleString('pt-BR', { maximumFractionDigits: 1 }), prox = !B[b.t].pronto && b.lv < 10 && VR.rende({ ...b, lv: b.lv + 1 });
      h = `${B[b.t].pronto ? '' : `<p class="nl">${b.lv ? `Nível ${b.lv}` : 'Primeira obra'}</p>`}<p>${B[b.t].txt}</p><ul class="fx">${r ? linha('Rende', `${val(r, hora[1])} ${hora[0]}`) + linha('Guardado', `<span id="vgd"></span> de ${n0(VR.cabeMax(b))}`) + (prox ? linha('No próximo nível', `${val(prox, hora[1])} ${hora[0]}`) : '') : ''}${B[b.t].alcance && b.t !== 'guarda' ? linha('Alcance', 'círculo na cena') : ''}${b.t === 'ninho' && b.lv < 10 ? linha('Obras feitas', `${Math.min(v.feitas, VR.pedidas(b.lv))} de ${VR.pedidas(b.lv)}`) + linha('Fases vencidas', `${C.fases} de ${RITMO.fases[b.lv]}`) + linha('Libera', 'terreno maior, ' + libera(b.lv)) : ''}</ul>
      ${b.t === 'acamp' ? `<p class="pq">${rei() ? 'O Rei Goblin luta ao seu lado.' : 'Vença o Rei Goblin, na fase 3 da campanha, e ele passa para o seu lado.'}</p>` : ''}${b.t === 'guarda' && b.lv ? `<h3>Quem fica de guarda</h3>${g ? `<p class="pq">${VR.LADO[g.sp][1]}</p>` : ''}<div class="es">${v.dr.map(d => `<button data-v="vigia" data-d="${d.id}" aria-pressed="${b.d === d.id}">${icon(d.sp)}${ELEM[d.sp].name} ${d.lv}</button>`).join('')}</div>` : ''}${b.t === 'incub' && b.lv ? btn('drags', IC.dragon, 'Chocar um dragão') : ''}
      ${b.fim ? `<p class="cho">Em obra: <b class="cr" data-fim="${b.fim}"></b></p>${acBtn('')}` : ''}
      ${m && !b.fim && !B[b.t].pronto && b.lv < 10 ? `<p class="pq mot">${m}.</p>` : ''}<div class="fi">${b.fim || B[b.t].pronto ? '' : `<button class="main" data-v="melhora" ${SE(m)}><span>${b.lv > 9 ? 'Nível máximo' : 'Melhorar'}${b.lv > 9 ? '' : `<small>${n0(VR.preco(v, b.t))} de ouro, ${tempo(VR.tempo(v, b.t))}</small>`}</span></button>`}${b.t === 'ninho' && b.lv < 10 && C.fases < RITMO.fases[b.lv] && !v.tudo ? btn('campanha', IC.play, 'Jogar a campanha') : ''}${r && b.lv ? btn('pega', esc3(b.t), 'Recolher') : ''}${b.t === 'ninho' ? '' : btn('move', IC.move, 'Mover')}${B[b.t].pronto ? btn('tira', IC.trash, 'Retirar') : ''}</div>`; } }
    const k = [aba, sel && sel.id].join(), y = k === p.dataset.k ? p.scrollTop : 0, fi = document.activeElement, escr = [...p.querySelectorAll('input')].map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value, e === fi && [e.selectionStart, e.selectionEnd]]); p.dataset.k = k; p.hidden = !h; p.innerHTML = h && `<header><h2>${tit}</h2><button class="ib" data-v="fecha" aria-label="Fechar">${IC.x}</button></header>${h}`; p.scrollTop = y; for (const [id, x, f] of escr) { const e = T(id); if (!e) continue; const cx = e.type === 'checkbox'; cx ? e.checked = x : e.value = x; if (f) { e.focus({ preventScroll: true }); if (!cx) e.setSelectionRange(...f); } } if (aba === 'rede') Rede.depois(); // o que a pessoa está escrevendo sobrevive quando a tela se refaz
  }
  // muralha: melhora um pedaço, a linha dele ou todos
  const grupoMuro = q => q === 'linha' ? VR.linhaMuro(v, sel) : q === 'todos' ? v.b.filter(b => b.t === 'muro') : [sel];
  function muroPainel(b) {
    VR.contaMuros(v, []); // muro antigo ganha o nível antes de aparecer
    const n = VR.ninho(v).lv, vida = lv => n0(VB.vida('muro', lv)), op = (q, t) => { const L = grupoMuro(q), c = VR.contaMuros(v, L); if (q !== 'um' && L.length < 2) return ''; const parte = c.paga.length && c.paga.length < c.pode; return `<button class="${q === 'um' ? 'main' : ''}" data-v="muros" data-q="${q}" ${SE(!c.paga.length)}><span>${t}${q === 'um' ? '' : ` (${c.pode})`}<small>${!c.pode ? b.n > 9 ? 'Nível máximo' : `Pede ninho nível ${n + 1}` : parte ? `Seu ouro paga ${c.paga.length}: ${n0(c.custo)}` : `${n0(c.total)} de ouro`}</small></span></button>`; };
    return `<p class="nl">Nível ${b.n}</p><p>${B.muro.txt}</p><ul class="fx">${linha('Vida', vida(b.n))}${b.n < 10 ? linha('No próximo nível', vida(b.n + 1)) : ''}</ul><div class="fi mu">${op('um', 'Melhorar este')}${op('linha', 'Melhorar a linha')}${op('todos', 'Melhorar todos')}</div>${b.n >= n && n < 10 ? `<p class="pq">O muro vai até o nível do ninho, que hoje é ${n}.</p>` : ''}<p class="pq">Para mudar de lugar, segure o pedaço e arraste.</p><div class="fi">${VR.linhaMuro(v, b).length > 1 ? btn('mlinha', IC.move, 'Mover a linha') : ''}${btn('novo', IC.vila, 'Desenhar mais', '', '', `data-t="muro" ${VR.naoConstroi(v, 'muro', null, C) ? 'disabled' : ''}`)}${btn('tira', IC.trash, 'Retirar')}</div>`;
  }
  const libera = n => Object.keys(RITMO.limite).filter(t => !['muro', 'espinho', 'enfeite'].includes(t) && RITMO.limite[t][n] > RITMO.limite[t][n - 1]).map(t => B[t].nome).join(', ') || 'melhorias maiores';
  function tickUi(ja) {
    const set = (id, x) => { const e = T(id); if (e && e.textContent !== x) e.textContent = x; }; set('vou', n0(v.ouro)); set('ves', n0(v.esc)); set('vob', `${VR.obras(v)}/${RITMO.construtores}`); if (sel && VR.rende(sel)) set('vgd', n0(sel.s || 0));
    for (const e of T('vpan').querySelectorAll('[data-fim]')) { const x = tempo((e.dataset.fim - now()) / 1000); if (e.textContent !== x) e.textContent = x; }
    for (const e of T('vpan').querySelectorAll('[data-ac]')) { const q = acAlvo(e.dataset.ac); if (!q || !q.fim) continue; const p = VR.aceleraPreco(v, q, now()), x = acTxt(p); if (e.textContent !== x) e.textContent = x; e.closest('button').disabled = v.esc < p; }
    const L = novo ? [] : v.b.filter(b => b.fim || VR.rende(b) && (b.s || 0) >= VR.cabeMax(b) * .15), f = T('vtag'), k = L.map(b => b.id + (b.fim ? 'o' : 'c')).join(); if (f.dataset.k !== k) { f.dataset.k = k; f.innerHTML = L.map(b => b.fim ? `<span data-v="abreobra" data-b="${b.id}"><b></b><i><u></u></i></span>` : `<button data-v="pega" data-b="${b.id}" aria-label="Recolher: ${nome(b)}">${esc3(b.t)}</button>`).join(''); placas(); }
    for (const e of f.children) { const b = v.b.find(q => q.id === +e.dataset.b); if (b && b.fim) { e.firstChild.textContent = tempo((b.fim - now()) / 1000); e.querySelector('u').style.width = Math.min(100, (now() - b.ini) / (b.fim - b.ini) * 100) + '%'; } }
    if (!ja && aba !== 'mais') { const s = [aba, v.ouro >= 0 && T('vpan').querySelectorAll(':disabled').length].join(); if (aba || sel) { const m = motivos(); if (m !== tickUi.m) { tickUi.m = m; ui(); } } else { const m = meta()[0]; if (m !== tickUi.t) { tickUi.t = m; ui(); } } }
  }
  // muda quando algum botão do painel aberto passa a poder (ou deixa de poder) ser usado
  const motivos = () => aba === 'loja' || aba === 'enf' ? Object.keys(B).filter(t => t !== 'ninho').map(t => +!!VR.naoConstroi(v, t, 'bandeira', C)).join('') : aba === 'drags' ? v.dr.map(d => +!!VR.naoTreina(v, d)).join('') + !!VR.naoChoca(v, 'fire', C) : sel ? sel.t === 'muro' ? sel.id + '|' + ['um', 'linha', 'todos'].map(q => VR.contaMuros(v, grupoMuro(q)).paga.length).join() : sel.id + '|' + !!VR.naoMelhora(v, sel, C) + sel.lv : '';

  // ---------- colocar e mover ----------
  const verde = new THREE.MeshBasicMaterial({ color: 0x3dff6a, transparent: true, opacity: .8, depthWrite: false }), rubro = new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: .8, depthWrite: false });
  function tiraNovo() { if (!novo) return; world.root.remove(novo.g); novo = null; mao = null; apagaTinta(); }
  function comeca(b, velho, solto) { // solto: pego direto na cena, segurando
    aba = null; sel = null; tiraNovo(); const g = new THREE.Group(), pe = new THREE.Mesh(new THREE.CircleGeometry(B[b.t].r + .3, 44).rotateX(-Math.PI / 2), verde); pe.position.y = .2; pe.renderOrder = 5; g.add(mesh(b.t === 'muro' ? VM.G('poste') : VM.G(modelo(b), b.lv), VM.mat(modelo(b))), pe); world.root.add(g); novo = { b: { ...b }, g, pe, velho, ok: false };
    if (velho && solto) { novo.solto = true; mostra(velho, false); leva(b.x, b.z); return ui(); }
    if (velho) mostra(velho, false); else { let m = null, md = 1e9; const p0 = { x: alvo ? cam.x : 0, z: 4 }; for (let r = 3; r < 12.6; r += .75) for (let a = 0; a < 36; a++) { const q = { t: b.t, x: VR.prende(b.t, Math.cos(a * .1745) * r), z: VR.prende(b.t, Math.sin(a * .1745) * r) }, d = Math.hypot(q.x - p0.x, q.z - p0.z); if (d < md && VR.cabe(v, q)) { m = q; md = d; } } if (m) { novo.b.x = m.x; novo.b.z = m.z; } }
    leva(novo.b.x, novo.b.z); if (camera.aspect < .95) alvo = { x: novo.b.x * .6, z: novo.b.z * .6 + 3 }; ui();
  }
  function leva(x, z) { const b = novo.b, X = VR.prende(b.t, x), Z = VR.prende(b.t, z); if (Math.hypot(X, Z) > VR.raio(v) + 1) return; b.x = X; b.z = Z; novo.ok = VR.cabe(v, b, novo.velho && novo.velho.id); novo.g.position.set(X, .03, Z); novo.pe.material = novo.ok ? verde : rubro; marcaNovo(); }
  function marcaNovo() { const e = T('vcabe'), p = T('vbar').querySelector('[data-v=poe]'), m = novo.b.t === 'muro' && !novo.velho; if (e) { e.textContent = m ? tinta && tinta.n + tinta.x ? `${tinta.n} ${tinta.n === 1 ? 'pedaço' : 'pedaços'}, ${n0(tinta.n * VR.preco(v, 'muro'))} de ouro${tinta.x ? `. ${tinta.x} em vermelho não ${tinta.x > 1 ? 'entram' : 'entra'}` : ''}` : `Arraste pelo chão para desenhar. ${VR.conta(v, 'muro')} de ${VR.limite(v, 'muro')}` : novo.ok ? 'Solte aqui para colocar' : 'Não cabe aqui'; e.className = novo.ok || m ? '' : 'nao'; } if (p) p.disabled = !novo.ok; }
  function poe() {
    if (!novo.ok) { Snd.play('club', null, { vol: .4 }); aviso('Não cabe aí. Tente outro lugar.'); return; } const { b, velho } = novo, muro = b.t === 'muro' && !velho;
    if (velho) { const de = [velho.id, velho.x, velho.z]; if (VR.move(v, velho, b.x, b.z)) { manda('move', { b: velho.id, x: velho.x, z: velho.z }); if (de[1] !== velho.x || de[2] !== velho.z) anota({ L: [de] }); } tiraNovo(); pecas.get(velho.id) && (pecas.get(velho.id).k = ''); sel = null; } else { const q = VR.constroi(v, b, now(), C); if (!q) { aviso(VR.naoConstroi(v, b.t, b.k, C)); tiraNovo(); monta(); return ui(); } manda('constroi', { t: q.t, x: q.x, z: q.z, k: q.k }); if (q.h) anota({ tira: [q.id] }); if (!muro) { tiraNovo(); sel = null; } }
    Snd.play(muro ? 'boot' : 'land', b, { vol: .7, rate: 1.1 }); dust(V(b.x, .1, b.z)); salva(); monta(); if (muro) { leva(b.x, b.z); const m = VR.naoConstroi(v, 'muro', null, C); if (m) { aviso(m); tiraNovo(); } } ui();
  }

  // ---------- segurar, arrastar e soltar ----------
  const vaza = () => { const o = novo && novo.velho; tiraNovo(); if (o) mostra(o, true); muros.k = ''; monta(); }, largaPeca = vaza;
  function ergue() { const s = seg, b = s && v.b.find(q => q.id === s.id); seg = null; if (!b) return; comeca(b, b, true); mao = { dx: s.dx, dz: s.dz, e: s.e }; vibra(25); Snd.play('boot', b, { vol: .6, rate: 1.3 }); if (moved > 8) segue(); }
  function segue() { const g = solo(mao.e); if (!g) return; if (mao.fila) { const c = casaDe(g); return levaFila(mao.a0[0] + c[0] - mao.c0[0], mao.a0[1] + c[1] - mao.c0[1]); } if (mao.muro) return pinta(casaDe(g)); mao.foi = true; leva(g.x - mao.dx, g.z - mao.dz); }
  function solta(e) { // o dedo saiu da tela, ou entrou um segundo dedo (cancela)
    seg = null; const m = mao; mao = null; if (m && m.fila && fila) return e && e.type === 'pointerup' ? soltaFila() : (levaFila(...m.a0), marcaFila()); if (!m || !novo) return; const desiste = !e || e.type !== 'pointerup';
    if (m.muro) { if (desiste || !tinta) return apagaTinta(), marcaNovo(); return assentaMuro(); }
    if (desiste) { if (novo.solto) { vaza(); ui(); } return; } if (!m.foi) return;
    if (novo.ok) return vibra(15), poe(); Snd.play('club', null, { vol: .4 }); if (novo.velho) { aviso('Não cabe aí. Voltou para o lugar'); vaza(); ui(); } else marcaNovo();
  }
  // perto da beirada, a câmera anda junto
  function beirada(dt) { const r = canvas.getBoundingClientRect(), x = mao.e.clientX - r.left, y = mao.e.clientY - r.top, w = 46, f = (p, m) => p < w ? 1 - p / w : p > m - w ? (m - w - p) / w : 0, dx = f(x, r.width), dy = f(y, r.height); if (!dx && !dy || moved <= 8) return; alvo = null; const R = VR.raio(v), a = cam.x, b = cam.z; pan(Math.max(-1, Math.min(1, dx)) * dt * 420, Math.max(-1, Math.min(1, dy)) * dt * 420); cam.x = Math.max(-R, Math.min(R, cam.x)); cam.z = Math.max(-R, Math.min(R, cam.z)); if (a !== cam.x || b !== cam.z) { lookGame(); camera.updateMatrixWorld(); segue(); } }

  // ---------- desenhar a muralha ----------
  // Linhas retas (de lado, para cima ou na diagonal). Quando o dedo se afasta duas casas da linha, ela faz um canto e começa outra; voltando pelo mesmo caminho, apaga
  const PM = B.muro.passo, casaDe = g => [Math.round(g.x / PM), Math.round(g.z / PM)], longe = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  function rumo(a, b) { const k = Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI / 4)) * Math.PI / 4; return [Math.round(Math.cos(k)), Math.round(Math.sin(k))]; }
  const ponta = (a, d, p) => { const n = Math.max(0, Math.round(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]))); return [a[0] + d[0] * n, a[1] + d[1] * n]; };
  function tracado(o, p) { // o: { nos: cantos, d: direção da linha atual }
    for (let k = 0; k < 40; k++) { const a = o.nos.at(-1); if (!o.d) { if (longe(a, p) < 1) return [a]; o.d = rumo(a, p); }
      const f = ponta(a, o.d, p), fora = longe(f, p); if (longe(a, f) < 2 && fora) { const n = o.nos.length, z = n > 1 && rumo(o.nos[n - 2], a), d = rumo(a, p); if (z && d[0] === -z[0] && d[1] === -z[1]) { o.nos.pop(); o.d = z; continue; } if (d[0] !== o.d[0] || d[1] !== o.d[1]) { o.d = d; return [...o.nos, ponta(a, d, p)]; } }
      if (fora < 2) return [...o.nos, f]; o.nos.push(f); o.d = null; } return [...o.nos, p];
  }
  const casas = L => { const o = [], ja = new Set(), poe1 = c => { const k = c.join(); if (!ja.has(k)) { ja.add(k); o.push(c); } }; poe1(L[0]); for (let i = 1; i < L.length; i++) { const d = rumo(L[i - 1], L[i]); for (let c = L[i - 1].slice(), k = 0; k < 90 && longe(c, L[i]); k++) { c = [c[0] + d[0], c[1] + d[1]]; poe1(c); } } return o; };
  function pinta(p) {
    if (!tinta) { const mk = (g, m) => { const q = new THREE.InstancedMesh(g, m, 160); q.count = 0; q.frustumCulled = false; world.root.add(q); return q; }, disco = new THREE.CircleGeometry(.62, 24).rotateX(-Math.PI / 2); tinta = { o: { nos: [mao.c], d: null }, k: '', n: 0, x: 0, L: [], disco, m: [mk(VM.G('poste'), VM.mat('muro')), mk(disco, verde), mk(disco, rubro)] }; tinta.m[1].renderOrder = tinta.m[2].renderOrder = 5; novo.g.visible = false; }
    const k = p.join(); if (k === tinta.k) return; tinta.k = k; const M = new THREE.Matrix4(), max = Math.min(VR.limite(v, 'muro') - VR.conta(v, 'muro'), Math.floor(v.ouro / VR.preco(v, 'muro'))), ha = new Set(v.b.filter(b => b.t === 'muro').map(b => casaDe(b).join())); let n = 0, x = 0; tinta.L = [];
    for (const c of casas(tracado(tinta.o, p)).slice(0, 150)) { if (ha.has(c.join())) continue; const X = c[0] * PM, Z = c[1] * PM, bom = n < max && VR.cabe(v, { t: 'muro', x: X, z: Z }); if (bom) { tinta.m[0].setMatrixAt(n, M.makeTranslation(X, .03, Z)); tinta.m[1].setMatrixAt(n++, M.makeTranslation(X, .2, Z)); tinta.L.push([X, Z]); } else tinta.m[2].setMatrixAt(x++, M.makeTranslation(X, .2, Z)); }
    if (n !== tinta.n) vibra(6); tinta.n = n; tinta.x = x; tinta.m[0].count = tinta.m[1].count = n; tinta.m[2].count = x; for (const m of tinta.m) m.instanceMatrix.needsUpdate = true; marcaNovo();
  }
  function apagaTinta() { if (!tinta) return; for (const m of tinta.m) { world.root.remove(m); m.dispose(); } tinta.disco.dispose(); tinta = null; if (novo) novo.g.visible = true; }
  function assentaMuro() {
    const L = tinta.L, fora = tinta.x; apagaTinta(); let n = 0; const ids = []; for (const [x, z] of L) { const q = VR.constroi(v, { t: 'muro', x, z }, now(), C); if (!q) continue; n++; ids.push(q.id); manda('constroi', { t: 'muro', x: q.x, z: q.z }); if (n % 3 === 1) dust(V(x, .1, z)); }
    const m = VR.naoConstroi(v, 'muro', null, C); if (n) { anota({ tira: ids }); Snd.play('land', null, { vol: .7, rate: 1.1 }); vibra(20); salva(); const u = L.at(-1); leva(u[0], u[1]); } else if (fora) Snd.play('club', null, { vol: .4 }); if (m) { aviso(n ? `${n} ${n > 1 ? 'pedaços postos' : 'pedaço posto'}. ${m}` : m); tiraNovo(); } monta(); ui();
  }
  // ---------- mover uma linha inteira de muro ----------
  // fila: { ids, a: casa do pedaço que serve de guia, off: distância dos outros até ele, solta: fora do lugar, m: desenho }
  function comecaFila(b) {
    const L = VR.linhaMuro(v, b), a = casaDe(b), disco = new THREE.CircleGeometry(.62, 24).rotateX(-Math.PI / 2), mk = (g, m) => { const q = new THREE.InstancedMesh(g, m, L.length); q.frustumCulled = false; world.root.add(q); return q; };
    fila = { ids: new Map(L.map(q => { const c = casaDe(q); return [q.id, [c[0] - a[0], c[1] - a[1]]]; })), a, solta: false, ok: true, disco, m: [mk(VM.G('poste', VR.nivelMuro(v, b)), VM.mat('muro')), mk(disco, verde)] }; fila.m[1].renderOrder = 5; aba = sel = null; desenhaFila();
  }
  const posFila = () => [...fila.ids].map(([id, o]) => [id, (fila.a[0] + o[0]) * PM, (fila.a[1] + o[1]) * PM]);
  function desenhaFila() {
    const L = posFila(), ids = fila.ids, M = new THREE.Matrix4(), w = { b: v.b.filter(b => b.t === 'ninho' || !ids.has(b.id)) }; fila.ok = L.every(q => VR.cabe(w, { t: 'muro', x: q[1], z: q[2] })); L.forEach((q, i) => { fila.m[0].setMatrixAt(i, M.makeTranslation(q[1], .03, q[2])); fila.m[1].setMatrixAt(i, M.makeTranslation(q[1], .2, q[2])); });
    fila.m[0].visible = fila.solta; fila.m[1].material = fila.ok ? verde : rubro; for (const m of fila.m) m.instanceMatrix.needsUpdate = true; muralha(); marcaFila();
  }
  function marcaFila() { const e = T('vfila'); if (!e || !fila) return; e.textContent = !fila.ok ? 'Não cabe aqui' : mao ? 'Solte para colocar' : 'Segure e arraste a linha'; e.className = fila.ok ? '' : 'nao'; }
  function levaFila(i, j) { if (fila.a[0] === i && fila.a[1] === j || Math.hypot(i, j) * PM > VR.raio(v) + 2) return; fila.a = [i, j]; const o = v.b.find(b => fila.ids.has(b.id) && !fila.ids.get(b.id)[0] && !fila.ids.get(b.id)[1]); fila.solta = !o || casaDe(o).join() !== fila.a.join() || fila.virou; vibra(4); desenhaFila(); }
  function assentaFila() { // põe no lugar, se couber
    const L = posFila(), de = L.map(q => { const b = v.b.find(b => b.id === q[0]); return [b.id, b.x, b.z]; }); if (!L.some((q, i) => q[1] !== de[i][1] || q[2] !== de[i][2])) { fila.solta = false; desenhaFila(); return true; } if (!VR.arruma(v, L)) return false;
    manda('arruma', { L }); anota({ L: de }); fila.solta = fila.virou = false; Snd.play('land', null, { vol: .7, rate: 1.1 }); vibra(20); salva(); monta(); if (fila) desenhaFila(); /* o terreno pode ter crescido agora, e a cena recomeça */ ui(); return true;
  }
  function soltaFila() { if (!assentaFila()) { Snd.play('club', null, { vol: .4 }); voltaFila(); aviso('Não cabe aí. A linha voltou para o lugar'); } }
  function voltaFila() { const L = v.b.filter(b => fila.ids.has(b.id)), a = casaDe(L[0]); fila.ids = new Map(L.map(q => { const c = casaDe(q); return [q.id, [c[0] - a[0], c[1] - a[1]]]; })); fila.a = a; fila.solta = fila.virou = false; muros.k = ''; desenhaFila(); }
  function largaFila() { if (!fila) return; for (const m of fila.m) { world.root.remove(m); m.dispose(); } fila.disco.dispose(); fila = null; mao = null; muros.k = ''; }
  function desfaz() {
    podeDesf(); const o = feito.pop(); if (!o) return; const h = now(); if (novo && novo.velho) vaza(); largaFila(); sel = null; const ok = o.tira ? VR.desfaz(v, o.tira, h) : VR.arruma(v, o.L); if (!ok) return aviso('Não dá mais para desfazer');
    manda(o.tira ? 'desfaz' : 'arruma', { L: o.tira || o.L }); Snd.play('boot', null, { vol: .7 }); vibra(12); aviso(o.tira ? 'Desfeito. O ouro voltou' : 'Desfeito'); salva(); monta();
  }
  function pega(b) { const n = VR.recolhe(v, b); if (!n) return; manda('recolhe', { b: b.id }); salva(); Snd.play('coin', b, { vol: 1.6 }); FX.burst(V(b.x, 2, b.z), 0xffffff, b.t === 'mina' ? 0x4ff0d4 : 0xffc83a, 18, 3, 1, .3); UI.float(b.x, 3, b.z, '+' + n0(n), b.t === 'mina' ? '#5ff5da' : '#ffd15a'); }

  function placas() { for (const e of T('vtag').children) { const b = v.b.find(q => q.id === +e.dataset.b); if (!b) continue; const p = project(b.x, b.fim ? 1.2 : VM.alto[b.t] + .4, b.z); e.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`; } }

  // seta "Toque aqui": aparece nas primeiras obras e na primeira vez que dá para acelerar
  const seta = document.createElement('div'); seta.id = 'vseta'; seta.setAttribute('aria-hidden', 'true'); seta.innerHTML = '<b>Toque aqui</b><i></i>'; document.body.appendChild(seta);
  function apontado() {
    if (fila) return null;
    if (meu || v.tudo || document.documentElement.classList.contains('limpo')) return null; const [, onde, x] = meta(), novato = v.feitas < 4, q = s => document.querySelector(s); if (!novato && onde !== 'abreobra' && !(sel && sel.fim)) return null; if (novo) return novo.velho || novo.b.t === 'muro' || !novo.ok ? null : q('#vbar [data-v=poe]');
    if (aba === 'loja') return onde === 'loja' && x ? q(`#vpan .ct[data-t="${x}"]:not(:disabled)`) : null; if (aba) return null; if (sel) return sel.fim && !visto('acelera') ? q('#vpan [data-v=acelera]:not(:disabled)') : null; return onde === 'abreobra' ? q(`#vtag [data-b="${x}"]`) : onde === 'loja' && !x ? null : q('#vbar>.meta');
  }
  function aponta(dt) {
    if ((aponta.t = (aponta.t || 0) - dt) < 0 || (aponta.e && !aponta.e.isConnected)) { aponta.t = .3; aponta.e = apontado(); } const e = aponta.e; let ok = !!e; if (ok) { const r = e.getBoundingClientRect(), P = e.closest('#vpan'), p = P && P.getBoundingClientRect(); ok = r.width > 0 && (!p || r.top > p.top + 30 && r.top + 20 < p.bottom); if (ok) { const x = Math.max(62, Math.min(innerWidth - 62, r.left + r.width / 2)); seta.style.transform = `translate(${x}px,${Math.max(52, r.top + 5)}px)`; } } seta.className = ok ? e.matches('.ct,[data-v=poe]') ? 'on so' : 'on' : ''; // so: só a seta, para não tampar o texto de cima
  }

  function fogueira(b, dt) { const y = b.k === 'braseiro' ? 1.4 : b.k === 'fogueira' ? .8 : 0; if (y && Gfx.level && !calm && Math.random() < dt * 14) FX.emit({ x: b.x + FX.r(.08), y, z: b.z + FX.r(.08) }, { x: FX.r(.15), y: 1.2, z: FX.r(.15) }, .6, .26, .04, 0xffd65a, 0xe0380a, 1); }

  // ---------- visita à vila de um rival (vila-ataque.js); a do jogador fica guardada em meu ----------
  function visita(w, briga) { if (!meu) meu = v; luta = !!briga; v = { ...w, b: w.b.map(b => ({ ...b })) }; aba = sel = null; limpa(); monta(); enquadra(); cam.dist = cam.base * (camera.aspect < .95 ? .8 : luta && !sideOn.matches ? 1.16 : .95); if (luta) cam.z += sideOn.matches ? 1 : 2; T('vtag').innerHTML = ''; T('vtag').dataset.k = ''; }
  function casa() { if (!meu) return; v = meu; meu = null; luta = false; limpa(); monta(); enquadra(); ui(); }
  function cai(id) { // construção derrubada: some e deixa os destroços
    const b = v.b.find(q => q.id === id); if (!b) return; if (b.t === 'muro') { v.b = v.b.filter(q => q !== b); return muralha(); } const o = pecas.get(id); if (!o) return; for (const m of [...o.g.children]) o.g.remove(m); if (o.dm) { world.root.remove(o.dm.root); dropModel(o.dm.root); o.dm = null; } if (b.t === 'espinho') return; const m = mesh(VM.G('ruina'), MAT.vila), r = B[b.t].r; m.scale.set(r, .7 + r * .3, r); m.rotation.y = id * 1.3; o.g.add(m); b.lv = 0; if (b.t === 'totem' && cupula) { world.root.remove(cupula); cupula = null; }
  }

  // ---------- quadro a quadro ----------
  function frame(dt, t) {
    if (meu && luta) { seta.className = ''; for (const o of pecas.values()) if (o.b.k === 'braseiro' || o.b.k === 'fogueira') fogueira(o.b, dt); return Ataque.frame(dt, t); }
    if (alvo) { const k = 1 - Math.exp(-dt * 6); cam.x += (alvo.x - cam.x) * k; cam.z += (alvo.z - cam.z) * k; if (Math.hypot(alvo.x - cam.x, alvo.z - cam.z) < .03) alvo = null; }
    for (const o of pecas.values()) { if (o.dm) { const c = (t + o.w * 3) % 11; o.dm.animate(t + o.w, 0, .05 + Math.sin(t * .5 + o.w) * .1, c < 1.6 ? Math.sin(c / 1.6 * Math.PI) * .5 : 0); }
      if (Gfx.level && !calm) { if (o.b.t !== 'acamp') fogueira(o.b, dt); const b = o.b, fogo = b.t !== 'acamp' ? null :  b.t === 'acamp' && b.lv && !b.fim ? [.1, .6, .85] : null; if (fogo && Math.random() < dt * 14) FX.emit({ x: b.x + fogo[0] + FX.r(.08), y: fogo[1], z: b.z + fogo[2] + FX.r(.08) }, { x: FX.r(.15), y: 1.2, z: FX.r(.15) }, .6, .26, .04, 0xffd65a, 0xe0380a, 1); if (b.fim && Math.random() < dt * 5) FX.emit({ x: b.x + FX.r(1), y: .3 + Math.random() * 1.6, z: b.z + FX.r(1) }, { x: FX.r(.5), y: .5, z: FX.r(.5) }, .9, .3, .5, 0xe8d8b8, 0xa89878, 0); } }
    for (const p of gente) { p.a += p.v * dt * (calm ? .3 : 1); const x = p.x + Math.sin(p.a) * p.r, z = p.z + Math.cos(p.a) * p.r; p.m.root.position.set(x, .04, z); p.m.root.rotation.y = p.a + Math.PI / 2; p.p += dt * p.v * p.r * 4.2; p.m.walk(p.p, 0, 0, 0, t); }
    if (seg && !seg.pronto && performance.now() - seg.t0 > 280) { seg.pronto = true; ergue(); }
    if (mao && ptr.size === 1) beirada(dt);
    if (novo) novo.g.children[0].position.y = calm ? 0 : .06 + Math.sin(t * 5) * .05;
    const q = novo ? novo.b : aba ? null : sel, r = q && (B[q.t].alcance || B[q.t].r + .25); rangeRing.visible = !!q && !(novo && !B[q.t].alcance); rangeFill.visible = !!q && !novo; if (q) for (const m of [rangeRing, rangeFill]) { m.position.set(q.x, .3, q.z); m.scale.setScalar(r); }
    if (meu) { seta.className = ''; return Ataque.frame(dt, t); } placas(); aponta(dt);
    if ((uiT += dt) < .25) return; uiT = 0; const ev = VR.avanca(v, now());
    for (const e of ev) { if (e.k === 'obra') { Snd.play('up'); FX.burst(V(e.b.x, 1.5, e.b.z), 0xffffff, 0xffc83a, 40, 5, 1, .4); aviso(e.b.t === 'ninho' ? `Ninho nível ${e.b.lv}: o terreno cresceu` : e.b.lv > 1 ? `${nome(e.b)}: nível ${e.b.lv}` : `${nome(e.b)}: obra pronta`); } else if (e.k === 'ovo') { Snd.play('shatter'); Snd.play(ROAR[e.d.sp][0], null, { vol: .6 }); aviso(`Nasceu um dragão: ${DRAGONS[e.d.sp].name}`); } else { Snd.play('up'); aviso(e.forma ? `${ELEM[e.d.sp].name} virou ${STAGES[VR.forma(e.d.lv)]}` : `${ELEM[e.d.sp].name}: nível ${e.d.lv}`); } }
    if (ev.length) { salva(); monta(); ui(); } else tickUi();
  }

  // ---------- toque ----------
  const raio = new THREE.Raycaster(), chao = new THREE.Plane(V(0, 1, 0), 0), p2 = new THREE.Vector2();
  function solo(e) { const r = canvas.getBoundingClientRect(); p2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); raio.setFromCamera(p2, camera); return raio.ray.intersectPlane(chao, V(0, 0, 0)); }
  function embaixo(e) { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let o = null, m = 1; for (const b of v.b) { const h = b.t === 'muro' ? .7 : VM.alto[b.t] * .35, c = project(b.x, h, b.z), q = project(b.x + B[b.t].r, h, b.z), w = Math.max(b.t === 'muro' ? 11 : 20, Math.abs(q.x - c.x) * 1.1), d = Math.hypot(c.x - x, c.y - y) / w; if (d < m) { m = d; o = b; } } return o; }
  function tap(e) {
    if (meu) return Ataque.tap(e); if (document.documentElement.classList.contains('limpo')) return;
    if (fila) return;
    if (novo && novo.solto) { const o = novo.velho; largaPeca(); sel = o; foca(o); return ui(); } // segurou e soltou sem arrastar
    if (novo) { const g = solo(e); if (!g) return; if (Math.hypot(g.x - novo.b.x, g.z - novo.b.z) > B[novo.b.t].r || novo.b.t === 'muro') leva(g.x, g.z); poe(); return; } // toque no lugar já coloca
    const b = embaixo(e); seg = null; aba = null; sel = b; if (b) { if (VR.rende(b) && !b.fim && (b.s || 0) >= VR.cabeMax(b) * .15) pega(b); Snd.play('boot', b, { vol: .5 }); foca(b); } ui();
  }
  function down(e) {
    seg = null; if (meu) return; if (ptr.size > 1) return solta({ type: 'pointercancel' }); if (e.button === 2 || document.documentElement.classList.contains('limpo')) return; const g = solo(e); if (!g) return;
    if (fila) { const c = casaDe(g); if (posFila().some(q => Math.hypot(q[1] - g.x, q[2] - g.z) < 1.5)) { mao = { fila: true, e, c0: c, a0: [...fila.a] }; marcaFila(); } return; }
    if (novo) { if (novo.b.t === 'muro' && !novo.velho) mao = { muro: true, e, c: casaDe(g) }; else if (Math.hypot(g.x - novo.b.x, g.z - novo.b.z) < Math.max(1.6, B[novo.b.t].r + .7)) mao = { dx: g.x - novo.b.x, dz: g.z - novo.b.z, e }; return; }
    const b = embaixo(e); if (b && b.t !== 'ninho') seg = { id: b.id, dx: g.x - b.x, dz: g.z - b.z, e, t0: performance.now(), ja: e.pointerType === 'mouse' || sel === b }; // ja: o mouse, ou quem já está escolhido, arrasta sem esperar
  }
  function drag(e) { // true: o arrasto é da peça, e a câmera fica parada
    if (meu) { alvo = null; return false; }
    if (seg) { seg.e = e; if (!seg.ja) { if (moved > 8) seg = null; } else { if (moved > 8) ergue(); return true; } }
    if (!mao) { alvo = null; return false; } mao.e = e; if (moved > 8) segue(); return true;
  }

  const FAZ = {
    mlinha() { comecaFila(sel); }, fpronto() { if (fila.solta && !fila.ok) { voltaFila(); aviso('Não cabia. A linha voltou para o lugar'); } largaFila(); monta(); }, desfaz() { desfaz(); },
    fgira() { const L = [...fila.ids].sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]), m = L[L.length >> 1][1]; fila.a = [fila.a[0] + m[0], fila.a[1] + m[1]]; fila.ids = new Map(L.map(([id, o]) => { const i = o[0] - m[0], j = o[1] - m[1]; return [id, [-j || 0, i]]; })); fila.solta = fila.virou = true; muros.k = ''; vibra(8); desenhaFila(); if (fila.ok) assentaFila(); else aviso('Virada assim não cabe aqui. Arraste para outro lugar'); },
    arrs() { aba = 'arrs'; sel = null; certeza = -1; }, guarda(q) { const i = +q.d; if (v.arr && v.arr[i] && certeza !== i) { certeza = i; return; } certeza = -1; VR.guardaArr(v, i); manda('guarda', { i }); Snd.play('clang', null, { vol: .5 }); aviso(`Arrumação ${i + 1} guardada`); salva(); },
    usa(q) { const i = +q.d, de = VR.lugares(v); certeza = -1; if (!VR.usaArr(v, i)) return aviso('Esta arrumação não cabe mais'); manda('usa', { i }); anota({ L: de }); Snd.play('land', null, { vol: .8 }); salva(); monta(); aba = null; aviso(`Arrumação ${i + 1} no lugar`); },
    anuncio(q) { const o = q.o || '', id = sel && sel.id; Anuncio.ve(() => { const g = o === 'ouro' || o === 'esc', a = g ? o : o === 'ovo' ? v.ovo : o === 'treino' ? v.treino : v.b.find(b => b.id === id); if (S.screen !== 'vila' || meu) return; const n = g && VR.anGanha(v, o); if (!VR.anuncia(v, a, now())) return; manda('anuncio', o ? { o } : { b: id }); Snd.play(g ? 'coin' : 'up'); aviso(g ? `+${n0(n)} ${o === 'esc' ? 'escamas' : 'de ouro'}` : `Menos ${anQuanto()}`); salva(); ui(); }); return 1; },
    guia() { aba = aba === 'guia' ? null : 'guia'; sel = null; }, campanha() { sai1(); go('camp'); return 1; }, abreobra(q) { const b = v.b.find(b => b.id === +q.b); if (b) { aba = null; sel = b; foca(b); } },
    acelera(q) { const o = q.o || '', a = acAlvo(o); if (!VR.acelera(v, a, now())) return; manda('acelera', o ? { o } : { b: a.id }); marcaVisto('acelera'); Snd.play('coin', null, { vol: 1.2 }); salva(); },
    rivais2() { aba = 'rivais'; }, defesas() { aba = 'defesas'; sel = null; }, registro() { aba = 'registro'; sel = null; }, semana() { aba = 'semana'; sel = null; }, amigos() { aba = 'amigos'; sel = null; }, rede() { aba = aba === 'rede' ? null : 'rede'; sel = null; }, ranque() { aba = 'ranque'; },
    rivais() { aba = /rivais|defesas|ranque|registro|semana|amigos/.test(aba) ? null : 'rivais'; sel = null; },
    loja() { aba = aba === 'loja' || aba === 'enf' ? null : 'loja'; sel = null; }, loja2() { aba = 'loja'; }, enf() { aba = 'enf'; sel = null; }, drags() { aba = aba === 'drags' ? null : 'drags'; sel = null; }, mais() { girou = 0; aba = aba === 'mais' ? null : 'mais'; sel = null; }, ninho() { aba = null; sel = VR.ninho(v); foca(sel); }, fecha() { aba = sel = null; },
    novo(q) { comeca({ t: q.t, k: q.k, lv: 1, x: 0, z: 0 }); return 1; }, poe() { poe(); return 1; }, chega() { vaza(); }, move() { comeca(sel, sel); return 1; },
    pega(q) { const b = q.b ? v.b.find(b => b.id === +q.b) : sel; pega(b); }, melhora() { if (VR.melhora(v, sel, now(), C)) { manda('melhora', { b: sel.id }); Snd.play('axe'); salva(); monta(); } }, muros(q) { const L = grupoMuro(q.q), n = VR.contaMuros(v, L).paga, ids = L.map(b => b.id); if (!VR.melhoraMuros(v, L)) return; manda('muros', { L: ids }); Snd.play('axe'); Snd.play('up', null, { vol: .6 }); vibra(20); for (const b of n.slice(0, 40)) FX.burst(V(b.x, 1, b.z), 0xffffff, 0xffc83a, 5, 2, .6, .25); aviso(n.length > 1 ? `${n.length} pedaços melhorados` : `Muralha: nível ${n[0].n}`); salva(); monta(); }, tira() { if (VR.retira(v, sel)) manda('retira', { b: sel.id }); sel = null; salva(); monta(); },
    vigia(q) { const id = +q.d; if (VR.poe(v, sel, id)) manda('poe', { b: sel.id, d: id }); if (sel.d) Snd.play(ROAR[dr(id).sp][0], sel, { vol: .6 }); salva(); monta(); }, choca(q) { if (VR.choca(v, q.s, now(), C)) { manda('choca', { sp: q.s }); Snd.play('egg'); salva(); } }, treina(q) { if (VR.treina(v, dr(+q.d), now())) { manda('treina', { d: +q.d }); Snd.play('clang', null, { vol: .5 }); salva(); } },
    cena(q) { v.cena = q.k; manda('cena', { k: q.k }); salva(); monta(); enquadra(); }, opc() { openOptions(); return 1; }, sai() { sai1(); return 1; }, dica() { v.viu.girar = 1; salva(); document.body.classList.remove('vgira'); return 1; },
    tudo() { v.tudo = !v.tudo; if (v.tudo) { v.ouro = Math.max(v.ouro, 60000); v.esc = Math.max(v.esc, 9000); } salva(); povo.k = ''; monta(); }, zera() { if (!girou) { girou = 1; return; } girou = 0; v = VR.nova(now()); v.viu.girar = 1; salva(); aba = null; monta(); aviso('Vila recomeçada'); },
  };
  function sai1() { if (meu) { Ataque.limpaCena(); v = meu; meu = null; luta = false; } document.body.classList.remove('vluta'); VR.avanca(v, now()); salva(); larga(); limpa(); S.screen = 'menu'; document.body.classList.remove('vgira', 'vnovo'); T('vtag').innerHTML = ''; T('vtag').dataset.k = ''; go('home'); }
  const larga = () => { if (on) { on = false; RITMO.modo = Rede.modo0; } };
  // resposta do servidor: a vila dele substitui a da tela, sem perder o que só este aparelho sabe
  function recebe(w, nao) {
    if (!on || !w) return; const a = meu || v, sabe = {}; for (const k of ['viu', 'time', 'ult', 'def']) if (a[k] !== undefined) sabe[k] = a[k]; const cara = q => q.cena + q.b.map(b => [b.id, b.lv, !!b.fim, b.d]).join('|') + q.dr.map(d => d.id + '.' + d.lv).join() + !!q.ovo + !!q.treino, antes = cara(a); for (const k in a) delete a[k]; Object.assign(a, w, sabe); if (nao) aviso('O servidor corrigiu a sua vila'); if (meu) return;
    if (sel) sel = v.b.find(b => b.id === sel.id) || null; if (novo && novo.velho) novo.velho = v.b.find(b => b.id === novo.velho.id) || novo.velho; if (fila && [...fila.ids.keys()].some(id => !v.b.some(b => b.id === id))) largaFila(); monta(); if (nao || cara(a) !== antes) ui();
  }
  function caiu(t) { if (!on) return; if (meu) Ataque.limpaCena(); meu = null; luta = false; abre(); aba = 'rede'; ui(); aviso(t); }
  function abre(w) { // w: vila do servidor; sem ela, abre a de treino
    feito = [];
    larga(); if (S.screen === 'vila') { if (meu) { Ataque.limpaCena(); meu = null; luta = false; } if (v) limpa(); } on = !!w; document.body.classList.remove('vluta');
    clearTale(); v = w || (store.vila && store.vila.v === 1 ? store.vila : VR.nova(now())); S.view = 'vila'; S.kidsOn = false; S.show = null; S.phase = null; S.over = S.running = S.paused = false; S.screen = 'vila'; document.body.className = 'vila'; document.body.dataset.v = 'vila'; aba = sel = null; povo.k = ''; tickUi.m = tickUi.t = ''; cena = ''; cam.vila = false;
    VR.avanca(v, now()); salva(); monta(); resize(); enquadra(); if (on && !visto('guia')) { marcaVisto('guia'); aba = 'guia'; } ui(); if (!v.viu.girar) document.body.classList.add('vgira');
  }
  Object.assign(FAZ, Ataque.faz, Rede.faz);
  const volta = () => { if (meu) return Ataque.volta(); if (fila) FAZ.fpronto(); else if (novo) FAZ.chega(); else if (aba || sel) FAZ.fecha(); else return sai1(); ui(); };
  for (const id of ['vila', 'vtag', 'vgira']) T(id).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || b.disabled || !FAZ[b.dataset.v]) return; const k = b.dataset.v, d = { ...b.dataset }; if (!FAZ[k](d)) { ui(); const f = T('vila').querySelector(`[data-v="${k}"]${d.d ? `[data-d="${d.d}"]` : d.k ? `[data-k="${d.k}"]` : ''}`); if (f) f.focus({ preventScroll: true }); } });
  return { get on() { return on; }, recebe, caiu, aviso, visita, casa, cai, ui, salva, solo, rei, vira: (id, a) => { const o = pecas.get(id); if (o && o.g.children[0]) o.g.children[0].rotation.y = a; }, peca: id => pecas.get(id), pecas: () => pecas, get eu() { return meu || v; }, abre, frame, tap, down, drag, up: solta, enquadra, limpa, volta, get v() { return v; }, get novo() { return novo; }, get fila() { return fila; }, faz: (k, q = {}) => FAZ[k](q) || ui(), avanca: s => { v.t -= s * 1000; for (const b of v.b) if (b.fim) { b.fim -= s * 1000; b.ini -= s * 1000; } for (const o of [v.ovo, v.treino]) if (o) { o.fim -= s * 1000; o.ini -= s * 1000; } } };
})();
function clearVila() { if (world) Vila.limpa(); }
