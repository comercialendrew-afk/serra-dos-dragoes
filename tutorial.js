// Tutorial aos poucos: cada lição aparece uma única vez, na hora em que passa a fazer sentido na campanha.
const Tut = (() => {
  const seen = () => Camp.data.seen, dragon = f => S.dragons.find(f || (() => true)), ph = i => S.phase && S.phase.i === i, calmNow = () => !S.running && !S.over, view = v => S.screen === 'menu' && document.body.dataset.v === v, q = s => document.querySelector(s);
  const best = () => world.perches.find(p => !p.dragon), won = n => Object.keys(Camp.data.ph).length >= n;
  // when: quando aparece; at: para onde a seta aponta (elemento da tela ou pedra); done: some sozinha ao ser feita; sem done, tem botão "Entendi"
  const STEPS = [
    // ---- Fase 1: o básico ----
    { id: 'map', when: () => view('camp') && !won(1), at: () => q('[data-c="play"]'), t: 'Este é o mapa da serra', x: 'Cada bolinha é uma fase. Vença uma para abrir a próxima. Toque em <b>Jogar esta fase</b> para começar.', done: () => S.screen === 'game' },
    { id: 'place', when: () => ph(0) && calmNow() && !S.dragons.length && !(S.sel && !S.sel.dragon), at: best, t: 'Escolha uma pedra', x: 'Os dragões pousam nas pedras com este símbolo. Toque na que está marcada, bem ao lado da estrada.', done: () => S.dragons.length },
    { id: 'choose', when: () => ph(0) && !S.dragons.length && S.sel && !S.sel.dragon && !(cel.matches && Toque.pick), at: () => q('#dock [data-buy="fire"]'), t: 'Escolha um dragão', x: 'Cada um ataca de um jeito e custa ouro. Comece pelo <b>Dragão de Fogo</b>.', done: () => S.dragons.length },
    { id: 'wave', when: () => ph(0) && calmNow() && S.wave === 0 && S.dragons.length && !(cel.matches && S.sel), at: () => q('#go'), t: 'Chame os invasores', x: 'Seu dragão ataca sozinho. Quando estiver pronto, toque em <b>Chamar onda</b>.', done: () => S.wave > 0 },
    { id: 'eggs', when: () => ph(0) && S.running && S.waveT > 3, at: () => q('#eggs').parentElement, t: 'Proteja os ovos', x: 'Quem chega ao ninho rouba um ovo e volta pela estrada. Derrube o ladrão antes da saída e o ovo volta para você.' },
    { id: 'pickup', when: () => ph(0) && calmNow() && S.wave >= 1 && !(S.sel && S.sel.dragon) && dragon(d => canUp(d)), at: () => dragon(d => canUp(d)).perch, t: 'Melhore seu dragão', x: 'Você ganhou ouro. Toque no seu dragão para ver as melhorias.', done: () => dragon(d => d.up.some(Boolean)) },
    { id: 'up', when: () => ph(0) && calmNow() && S.sel && S.sel.dragon && canUp(S.sel.dragon) && !(cel.matches && Toque.pick), at: () => q('#dock [data-up]:not(:disabled)'), t: 'Compre uma melhoria', x: 'Um toque e pronto. Ele cresce a cada melhoria. A cada <b>3 melhorias</b>, muda de forma e fica bem mais forte.', done: () => dragon(d => d.up.some(Boolean)) },
    { id: 'hint', when: () => ph(0) && calmNow() && S.wave >= 2 && !S.sel, at: () => q('#dock .hint'), t: 'Ouça os vigias', x: 'Antes de cada onda, eles dão uma pista do que vem. Use-a para decidir onde gastar o ouro.' },
    // ---- Depois da fase 1: Santuário ----
    { id: 'sanct', when: () => view('camp') && won(1) && !Object.keys(Camp.data.up).some(k => Camp.data.up[k]), at: () => q('#camp [data-c="sanct"]'), t: 'Visite o Santuário', x: 'Os ovos que você salvou viraram filhotes e renderam <b>escamas</b>. Vamos gastá-las?', done: () => view('sanct') },
    { id: 'perk', when: () => view('sanct') && won(1) && q('#sanct [data-pk]:not(:disabled)'), at: () => q('#sanct [data-pk]:not(:disabled)'), t: 'Melhorias para sempre', x: 'O que você compra aqui vale em todas as fases. Escolha uma para começar.', done: () => Object.keys(Camp.data.up).some(k => Camp.data.up[k]) },
    // ---- Fase 2: estratégia ----
    { id: 'missions', when: () => ph(1) && calmNow() && S.wave === 0 && !S.sel, at: () => q('#dock .mini'), t: 'Missões da fase', x: 'São opcionais, mas rendem escamas extras para o Santuário.' },
    { id: 'elements', when: () => ph(1) && calmNow() && S.sel && !S.sel.dragon && S.dragons.length === 1, at: () => q(`#dock [data-buy]:not(.${S.dragons[0].type})`), t: 'Misture os elementos', x: 'Alguns invasores são imunes a fogo, veneno ou gelo. Quem usa um elemento só acaba perdendo.' },
    { id: 'speed', when: () => ph(1) && S.running && S.wave >= 2 && S.waveT > 2, at: () => q('#speed'), t: 'Com pressa?', get x() { return Anuncio.preso() ? 'Este botão acelera a batalha. Um anúncio libera a velocidade até você fechar o jogo. Ao lado fica a pausa.' : 'Este botão acelera a batalha. Ao lado fica a pausa.'; } },
    { id: 'move', when: () => ph(1) && calmNow() && S.wave >= 2 && S.sel && S.sel.dragon, at: () => q('#dock [data-move]'), t: 'Mude de pedra', x: 'Entre as ondas, o dragão pode voar de graça para outra pedra livre.' },
    // ---- Fase 3: chefe ----
    { id: 'boss', when: () => S.phase && S.phase.boss && calmNow() && S.wave === S.phase.n - 1 && !S.sel, at: () => q('#go'), t: 'O chefe vem aí', x: 'A próxima é a última onda, e o chefe da região vem junto. Gaste seu ouro antes de chamar.' },
    { id: 'aim', when: () => S.phase && S.phase.i >= 2 && calmNow() && S.sel && S.sel.dragon, at: () => q('#dock [data-mode]'), t: 'Escolha o alvo', x: 'Aqui você decide quem o dragão ataca antes: o primeiro da fila, o mais forte ou o mais perto.' },
    { id: 'hatch', when: () => view('sanct') && Camp.data.eggs.length, at: () => q('#sanct [data-c="hatch"]'), t: 'Um ovo especial', x: 'Os chefes guardam ovos de espécies novas. Toque em <b>Chocar o ovo</b> para conhecer o seu novo dragão.', done: () => !Camp.data.eggs.length },
    { id: 'free', when: () => view('home') && won(3), at: () => q('[data-h="free"]'), t: 'Modo livre', x: 'Quer treinar sem compromisso? Aqui você joga em quatro mapas, fora da história.' },
    // ---- Laços, equipe, herói e desafio ----
    { id: 'day', when: () => view('camp') && dayOpen() && !dayDone(), at: () => q('#camp [data-c="day"]'), t: 'Desafio do dia', x: 'Uma regra diferente a cada dia, e escamas de prêmio. Jogar em dias seguidos paga mais.' },
    { id: 'bonds', when: () => view('camp') && lacosOpen() && !Object.keys(Camp.data.bond).length, at: () => q('#camp [data-c="sanct"]'), t: 'Conheça os amigos', x: 'O Santuário ganhou uma parte nova: os <b>Laços</b>. Venha conhecer a história da pessoa que cuida de cada dragão.', done: () => view('sanct') },
    { id: 'bondtab', when: () => view('sanct') && S.tab === 'ninho' && lacosOpen() && !Object.keys(Camp.data.bond).length, at: () => q('#sanct [data-tab="lacos"]'), t: 'Abra os Laços', x: 'Cada nível deixa a dupla mais forte: o dragão fere mais, e o amigo dele luta melhor na estrada.', done: () => S.tab === 'lacos' },
    { id: 'queentab', when: () => view('sanct') && rainhaOpen() && S.tab !== 'rainha', at: () => q('#sanct [data-tab="rainha"]'), t: 'Ninhos da Rainha', x: 'Com a Rainha livre, você pode reconstruir os oito ninhos da serra. Cada um guarda uma bênção.', done: () => S.tab === 'rainha' },
    { id: 'crew', when: () => view('camp') && q('#camp [data-c="crew"]'), at: () => q('#camp [data-c="crew"]'), t: 'Monte sua equipe', x: 'Aqui você escolhe os <b>6 dragões</b> e o amigo que vai ajudar você nesta fase.' },
    { id: 'hero', when: () => S.running && canHero() && S.foes.filter(e => e.out).length > 1, at: () => q('#herob'), t: 'Peça ajuda', x: 'Os amigos dos dragões chegaram! <b>Toque neste botão</b>: um deles corre até a estrada, luta por alguns segundos e volta para descansar. Depois, pode ser chamado de novo.', done: () => S.track.hero },
    { id: 'aurora', when: () => S.phase && calmNow() && dragon(d => d.type === 'aurora'), at: () => dragon(d => d.type === 'aurora').perch, t: 'A luz da Aurora', x: 'Os dragões dentro do alcance dela batem mais forte e mais rápido. Coloque-a <b>entre os outros</b>.' },
    // ---- Quando acontecer ----
    { id: 'combo', when: () => S.phase && calmNow() && S.track.combos && !S.sel, at: () => q('#dock .hint'), t: 'Você fez uma combinação', x: 'Dois elementos no mesmo invasor causam <b>dano extra</b>. Deixe esses dragões perto um do outro. O Guia mostra todas.' },
    { id: 'fly', when: () => S.phase && S.running && S.foes.some(e => e.air), at: () => S.foes.find(e => e.air), t: 'Invasores voadores', x: 'Eles passam por cima das poças, então <b>o veneno não alcança</b>. Fogo e gelo acertam. Congelados, eles caem no chão.' },
    { id: 'rune', when: () => S.phase && S.running && S.foes.some(e => e.ring && e.out), at: () => S.foes.find(e => e.ring && e.out), t: 'Cavaleiro Rúnico', x: 'O escudo de runas copia o dragão em que você <b>mais investiu</b> e fica imune a ele. Fortaleça também outra espécie.' },
    { id: 'fallen', when: () => S.phase && S.running && S.ground.length, at: () => S.ground[0], t: 'O ovo caiu na estrada', x: 'A partir daqui, o ovo fica onde o ladrão caiu. Quem passar por ele <b>pega e foge dali mesmo</b>.' },
    { id: 'rescue', when: () => S.phase && canRescue(), at: () => q('#resc button'), t: 'Resgate', x: 'Entre as ondas, um dragão pode buscar <b>um</b> ovo caído. Os outros ficam no chão para a próxima onda.', done: () => S.rescued },
    { id: 'queen', when: () => S.q && S.q.ready && !S.q.out && S.running, at: () => q('#royal'), t: 'A Rainha', x: 'Toque aqui para trazê-la à batalha. Ela varre a estrada inteira com luz, e nem os chefes resistem. São <b>3 voos</b>.', done: () => S.q && S.q.out },
    { id: 'power', when: () => S.phase && S.running && dragon(d => d.stage >= POWER_STAGE && powerReady(d)), at: () => q('#powers .pw:not(:disabled)'), t: 'Poder especial', x: 'Seu dragão virou <b>Ancião</b>. Toque neste botão durante a onda para usar o poder; depois ele recarrega.', done: () => S.track.powers > 0 },
  ];
  const canUp = d => [0, 1, 2].some(k => { const c = upCost(d, k); return c !== null && S.gold >= c; });
  const box = document.createElement('div'), arrow = document.createElement('div'); box.id = 'coach'; arrow.id = 'coachar'; box.hidden = arrow.hidden = true; box.setAttribute('role', 'status'); arrow.setAttribute('aria-hidden', 'true');
  arrow.innerHTML = '<svg viewBox="0 0 48 56"><path d="M24 54L4 28h12V4h16v24h12z" fill="#ffd15a" stroke="#3a2205" stroke-width="4" stroke-linejoin="round"/></svg>'; document.body.append(arrow, box);
  let cur = null, lit = null, wait = 0;
  const mark = id => { seen()['t_' + id] = true; saveCamp(); }, hide = () => { box.hidden = arrow.hidden = true; if (lit) lit.classList.remove('coached'); lit = cur = null; };
  box.onclick = e => { const a = e.target.closest('button')?.dataset.t; if (!a || !cur) return; if (a === 'off') { seen().t_off = true; saveCamp(); } else mark(cur.id); hide(); wait = .5; };
  function place(s) { // posiciona o balão e a seta junto do alvo, sem cobri-lo
    const T = s.at(); if (!T) return false; let r; const el = T instanceof Element ? T : null;
    if (el) { r = el.getBoundingClientRect(); if (!r.width) return false; } else { const c = canvas.getBoundingClientRect(), p = project(T.x, T.y + (T.dragon ? 1.9 : 1.5), T.z), x = Math.max(24, Math.min(c.width - 24, p.x)), y = Math.max(70, Math.min(c.height - 20, p.y)); r = { left: c.left + x - 18, right: c.left + x + 18, top: c.top + y - 10, bottom: c.top + y + 40, width: 36, height: 50 }; }
    if (lit !== el) { if (lit) lit.classList.remove('coached'); lit = el; if (el) el.classList.add('coached'); }
    const W = innerWidth, H = innerHeight, b = box.getBoundingClientRect(), cx = r.left + r.width / 2, need = b.height + 74, up = r.top > need || r.top > H - r.bottom, ay = up ? r.top - 56 : r.bottom + 6;
    arrow.style.transform = `translate(${Math.max(4, Math.min(W - 44, cx - 20))}px,${ay}px) ${up ? '' : 'rotate(180deg)'}`;
    const rd = cel.matches && el && el.closest('.roda') && Toque.roda; if (rd) { const x = rd.lado === 'e' ? 10 : W - b.width - 10, y = rd.lado === 'b' ? rd.y + rd.m + b.height + 16 < H - 76 ? rd.y + rd.m + 12 : Math.max(60, rd.y - rd.m - b.height - 12) : 62; box.style.transform = `translate(${rd.lado === 'b' ? (W - b.width) / 2 : x}px,${y}px)`; return true; } // no celular, o balão não cobre a roda
    box.style.transform = `translate(${Math.max(10, Math.min(W - b.width - 10, cx - b.width / 2))}px,${Math.max(8, Math.min(H - b.height - 8, up ? ay - b.height - 8 : ay + 58))}px)`; return true;
  }
  function tick(dt) {
    if (S.cine || seen().t_off || document.querySelector('dialog[open]') || S.paused || S.over && S.screen === 'game') { if (cur) hide(); return; }
    for (const s of STEPS) if (s.done && !seen()['t_' + s.id] && s === cur && s.done()) { mark(s.id); hide(); wait = .35; return; }
    if ((wait -= dt) > 0) return;
    if (cur && !cur.when()) hide();
    if (!cur) { const s = STEPS.find(s => !seen()['t_' + s.id] && s.when() && s.at()); if (!s) { wait = .2; return; } cur = s; box.innerHTML = `<b>${s.t}</b><p>${s.x}</p><div>${s.done ? '' : '<button class="main" data-t="ok">Entendi</button>'}<button class="lnk" data-t="off">Pular tutorial</button></div>`; box.hidden = arrow.hidden = false; }
    if (!place(cur)) hide();
  }
  // Quem já jogava antes do tutorial não precisa rever o básico
  function init() { const D = Camp.data, n = Object.keys(D.ph).length; if (n && !STEPS.some(s => D.seen['t_' + s.id])) { const upto = n >= 3 ? 'aim' : n >= 2 ? 'move' : 'hint'; for (const s of STEPS) { D.seen['t_' + s.id] = true; if (s.id === upto) break; } } }
  init();
  return { tick, hide, wants: id => !seen().t_off && !seen()['t_' + id], ids: STEPS.map(s => 't_' + s.id).concat('t_off'), again() { for (const k in seen()) if (k.startsWith('t_')) delete seen()[k]; saveCamp(); hide(); }, get step() { return cur && cur.id; } };
})();
