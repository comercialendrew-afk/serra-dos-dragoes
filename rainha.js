// A Rainha em batalha (fases com `queen` em campaign.js) e a festa do final, com os agradecimentos.

// ---------- a Rainha ----------
// Na última onda, o chefe ferido abre a chance de chamá-la. Cada voo varre a estrada do ninho até a toca e ignora imunidades.
const QUEEN = { uses: 3, cd: 10, foe: 1, boss: .16, T: 4.4, high: 5, at: { warden: .8, devourer: .6, eclipse: .6 } }; // foe e boss: parte da vida total tirada por voo; at: vida do chefe que abre a chance
S.q = null;
const royalEl = document.getElementById('royal');
function setQueen(f) { S.q = f && f.queen ? { who: f.queen, ready: false, out: false, left: QUEEN.uses, cd: 0, t: 0, mode: null, yaw: 0 } : null; royalEl.hidden = true; }
function watchQueen(e) {
  const q = S.q; if (!q || q.ready || e.type !== q.who || !e.out || e.hp <= 0 || e.hp > e.max * QUEEN.at[q.who] && e.dir > 0 && S.nest > 3) return; q.ready = true;
  if (q.who === 'warden') { UI.float(e.x, e.model.height + 1.4, e.z, 'A chave caiu!', '#ffe08a'); Snd.play('clang', e, { rate: 1.5, vol: 1.4 }); FX.burst(V(e.x, 1.6, e.z), 0xffffff, 0xffe08a, 26, 3.4, 1.2, .3); UI.toast('<b>A chave da Rainha caiu</b>Toque em Libertar a Rainha.', 5000); }
  else { Snd.play('roarThunder', null, { rate: .8, vol: .8 }); UI.toast('<b>Um rugido responde ao longe</b>A Rainha está pronta. Toque para chamá-la.', 5000); }
}
const queenOut = () => !!(S.q && S.q.out);
const canRoyal = () => { const q = S.q; return !!q && q.ready && S.screen === 'game' && S.running && !S.paused && !S.over && !S.cine && (!q.out || q.mode === 'hover' && q.cd <= 0 && q.left > 0); };
function callQueen() {
  if (!canRoyal()) return false; const q = S.q; if (q.out) { flyQueen('go'); return true; }
  q.out = true; S.track.queen = true;
  if (!world.queen) { const m = world.queen = dragonModel('queen', 4); m.root.scale.setScalar(1.35); m.root.position.set(-24, 13, -20); world.root.add(m.root); }
  const p = world.queen.root.position; q.yaw = world.queen.root.rotation.y;
  if (world.chains) { world.chains.visible = false; for (let i = 0; i < 20; i++) { const m = mesh(BITG.stone[i % 3], CHAINM); m.position.set(p.x + FX.r(1.9), p.y + .6 + Math.random() * 1.6, p.z + FX.r(1.5)); m.scale.setScalar(.6); scene.add(m); S.bits.push({ m, t: 0, k: .6, vx: FX.r(4), vy: 3 + Math.random() * 3, vz: FX.r(4), s: FX.r(9) }); } Snd.play('shatter', p, { vol: 1.6, rate: .7 }); Snd.play('clang', p, { vol: 1.6, rate: .6 }); }
  FX.burst(V(p.x, p.y + 1.4, p.z), 0xffffff, 0xffe08a, 80, 6, 1.4, .6); shockwave(p.x, p.y + .3, p.z, 8, 0xffe08a); S.shake = .5; ROAR.queen.forEach((n, i) => Snd.play(n, null, { rate: .92, vol: 1.3, delay: .15 + i * .2 }));
  for (const d of S.dragons) { if (d.stun > 0) unstun(d); d.pcd = 0; FX.burst(V(d.perch.x, d.perch.y + 1, d.perch.z), 0xffffff, 0xffe08a, 12, 2.4, 1.2, .3); } // o rugido dela solta e anima os outros dragões
  UI.toast(`<b>A Rainha ${q.who === 'warden' ? 'está livre' : 'chegou'}</b>Os poderes de todos os dragões recarregaram.`, 3600); flyQueen('go'); return true;
}
function flyQueen(mode) { // go: vai até o ninho; sweep: varre a estrada; back: volta a planar; hover: espera
  const q = S.q, p = world.queen.root.position, n = world.nest; q.mode = mode; q.t = 0; q.a = p.clone();
  if (mode === 'go') { q.left--; q.cd = QUEEN.cd; q.b = V(n.x, QUEEN.high, n.z); q.T = .7 + q.a.distanceTo(q.b) / 24; } else if (mode === 'sweep') { q.hit = new Set(); q.T = QUEEN.T; Snd.play('roarThunder', null, { rate: 1.05, vol: 1 }); } else if (mode === 'back') { q.b = V(n.x - 6, 6.6, n.z - 6); q.T = .8 + q.a.distanceTo(q.b) / 13; }
}
function tickQueen(dt) {
  const q = S.q; if (!q || !q.out) return; const M = world.queen, r = M.root, p = r.position, ox = p.x, oz = p.z; q.t += dt; q.clock = (q.clock || 0) + dt; if (q.cd > 0) q.cd -= dt; const k = q.T ? Math.min(1, q.t / q.T) : 1; let burn = 0, lean = 0;
  if (q.mode === 'go' || q.mode === 'back') { const e = k * k * (3 - 2 * k); p.lerpVectors(q.a, q.b, e); p.y += Math.sin(e * Math.PI) * 1.4; lean = -.2 * Math.sin(k * Math.PI); if (k >= 1) flyQueen(q.mode === 'go' && !S.over ? 'sweep' : q.mode === 'go' ? 'back' : 'hover'); }
  else if (q.mode === 'sweep') {
    const d = world.len - .5 + (CAVE - world.len) * k, c = world.at(d), f = world.at(Math.max(0, d - 1.8)); burn = 1; lean = .22; p.set(c.x, QUEEN.high + Math.sin(q.clock * 3) * .25, c.z);
    M.mouth.getWorldPosition(mouthPos); dirV.set(f.x - mouthPos.x, .2 - mouthPos.y, f.z - mouthPos.z).normalize();
    for (let i = 0; i < 9; i++) { const v = 15 + Math.random() * 5; FX.emit(mouthPos, { x: dirV.x * v + FX.r(1.9), y: dirV.y * v, z: dirV.z * v + FX.r(1.9) }, .34, .3, 1.3, 0xffffff, i % 3 ? 0xffd36a : 0x9af0ff, 1.3); } if (Math.random() < dt * 26) FX.burst(V(f.x + FX.r(.9), .4, f.z + FX.r(.9)), 0xffffff, 0xffe08a, 5, 2.2, 1.3, .36); if (Math.random() < dt * 5) shockwave(f.x, .3, f.z, 2.6, 0xffe9a8);
    for (const e of S.foes) if (e.out && e.hp > 0 && !q.hit.has(e) && Math.abs(e.d - d) < 1.7) { q.hit.add(e); e.shell = 0; e.hp -= e.max * (e.def.boss ? QUEEN.boss : QUEEN.foe); e.last = 'queen'; FX.burst(chest(e), 0xffffff, 0xffe08a, 16, 3, 1.4, .36); }
    if (k >= 1) flyQueen('back');
  } else p.y = 6.6 + Math.sin(q.clock * 1.4) * .3;
  const dx = p.x - ox, dz = p.z - oz, want = q.mode === 'hover' ? .5 : Math.hypot(dx, dz) > .004 ? Math.atan2(dx, dz) : q.yaw; q.yaw += wrap(want - q.yaw) * Math.min(1, dt * 6); r.rotation.set(lean, q.yaw, 0, 'YXZ'); M.animate(q.clock, burn, burn * .7, 1); const beat = Math.floor((q.clock * 10 - 1.2) / 6.283); if (beat !== q.beat) { q.beat = beat; Snd.play('flap', p, { rate: .85, vol: 1.1 }); }
  if (Math.random() < dt * 22) FX.emit({ x: p.x + FX.r(1.6), y: p.y + 1 + FX.r(.8), z: p.z + FX.r(1.6) }, { x: 0, y: -.5, z: 0 }, 1.2, .14, .03, 0xffffff, 0xffe08a, 1.3);
}
function royalButton() {
  const q = S.q, on = !!q && q.ready && S.running && !S.over; royalEl.hidden = !on; if (!on) return; const t = !q.out ? (q.who === 'warden' ? 'Libertar a Rainha' : 'Chamar a Rainha') : 'Luz da Rainha', s = !q.out ? 'Ela varre a estrada inteira' : !q.left ? 'Ela já deu tudo de si' : q.mode === 'hover' && q.cd <= 0 ? (q.left > 1 ? `Pronta: ${q.left} voos` : 'Pronta: último voo') : q.cd > 0 ? Math.ceil(q.cd) + ' s' : 'Voltando';
  if (royalEl.dataset.k !== t + s) { royalEl.dataset.k = t + s; royalEl.innerHTML = `${IC.dragon}<span><b>${t}</b><small>${s}</small></span>`; } royalEl.disabled = !canRoyal() && !S.paused; royalEl.classList.toggle('call', !q.out);
}
royalEl.onclick = () => { if (callQueen()) royalButton(); };

// ---------- a festa do final ----------
// Amigos e família do dono do jogo: [nome, apelido]. Sem apelido, deixe ''
const FRIENDS = [['Daniel', 'ontr0x'], ['Gabriel', 'GGoulart'], ['Rafael', '']], FAMILY = [['J', 'Matriarca'], ['J&amp;L', 'Herança']];
const people = L => `<ul class="ppl">${L.map(([n, a]) => `<li><b>${n}</b>${a ? `<span>${a}</span>` : ''}</li>`).join('')}</ul>`;
S.fest = null;
function clearFest() { const F = S.fest; if (!F) return; S.fest = null; for (const f of F.fly) dropModel(f.m.root); }
function thanks(cap = 0) { // cap: capítulo que acabou de terminar
  const N = (cap + 1) * 25, SP = TYPES.slice(0, 11 + cap * 2);
  clearTale(); S.view = 'thanks'; S.kidsOn = false; S.show = { t: 'queen', s: 4 }; UI.menuMap = { ...MAPS[0], sky: ['#5a7fc0', '#ffcf9a'], fog: 0xf0cfa8, sun: 0xffd9a0 }; UI.menu(); document.body.dataset.v = 'thanks'; for (const e of world.eggs) e.visible = false; const n0 = world.nest;
  const lite = innerWidth < 700, fly = SP.filter((t, i) => t !== 'steel' && (!lite || i % 2 === 0)).map((t, i) => { const m = dragonModel(t, 4); m.root.scale.setScalar(.62); scene.add(m.root); return { m, a: i / (SP.length + 1) * 6.283, y: 5.2 + (i % 3) * 1.1, t: i * 1.3 }; });
  { const I = ironModel(); I.air = 1; I.rider.visible = I.armor.visible = false; I.root.scale.setScalar(.6); scene.add(I.root); fly.push({ m: { root: I.root, animate: t => I.walk(0, 0, 0, 0, t) }, a: SP.length / (SP.length + 1) * 6.283, y: 6, t: 4 }); } // o dragão que o Caçador prendia no ferro, agora livre
  for (let i = 0; i < 4; i++) { const m = dragonModel(TYPES[i], 0); m.root.scale.setScalar(.66); scene.add(m.root); S.kids.push({ m, a: i * 1.05 + .3, r: 2.6 + (i % 3) * .7, t: i * 1.7, go: 0, wait: i * .5, dir: i % 2 ? 1 : -1 }); }
  [...SP.slice(0, 5), 'twin2', ...SP.slice(5)].forEach((t, i) => { const h = Math.ceil((SP.length + 1) / 2), sd = i < h ? -1 : 1, k = i < h ? h - 1 - i : i - h; addMate(t, n0.x + sd * (2.7 + k * .92), n0.z + (k % 2 ? -.5 : 1.3), -sd * .2, 1.2); }); // os companheiros em volta do ninho
  const D = Camp.data, stars = Object.values(D.ph).reduce((s, p) => s + p.s, 0), el = $('thanksbox');
  el.innerHTML = `<h2>Obrigado por chegar até aqui</h2>
    <p>${cap > 2 ? 'Você atravessou cem fases, do primeiro goblin ao último pedaço de noite, e devolveu a manhã ao mundo. A campanha terminou, e a serra é sua.' : cap > 1 ? 'Você desceu até o fundo do mundo e devolveu o nome a quem esperava há mil anos. São 75 fases vencidas.' : cap ? 'Você atravessou a mata, o mar e o deserto, fez um rei descansar e devolveu os sonhos aos filhotes. São 50 fases vencidas.' : 'Você venceu as 25 fases da serra, libertou a Rainha e trouxe os ovos de volta.'} Não foi fácil, e era para não ser.</p>
    <ul><li><b>${Camp.saved()}</b> de ${N * 10} ovos salvos</li><li><b>${stars}</b> de ${N * 3} estrelas</li></ul>
    <h3>Aos amigos</h3><p>Que jogaram primeiro, deram ideias e pediram mais fases. Esta história cresceu por causa de vocês.</p>${people(FRIENDS)}
    <h3>À família</h3><p>Que é o ninho para onde a gente sempre volta.</p>${people(FAMILY)}
    <h3>A quem fez os sons e os personagens</h3><p>Quaternius, que modelou as pessoas; Cici Fyre, que emprestou a voz; Kenney, Wyzowl, Frank Wen e os autores do OpenGameArt e do Freesound, que deixam seu trabalho livre para outras pessoas criarem.</p>
    <h3>Aos ${['onze', 'treze', 'quinze', 'dezessete'][cap]} dragões e seus companheiros</h3><p>Tyra, Yrsa, Ivar, Harald, Ulf e Rolf, Sigrid, Leif, Helga, Torsten, Bjorn${[' e Freya', ', Freya, Embla e Hakon', ', Freya, Embla, Hakon, Eyvind e Gudrun', ', Freya, Embla, Hakon, Eyvind, Gudrun, Vidar e Solveig'][cap]}, que passaram ${N} fases ao lado de um dragão sem reclamar.</p>
    <h3>E a você, guardião</h3><p>Obrigado por cuidar de cada ovo. Quando quiser voltar, a Rainha vai estar no ninho, esperando.</p>
    ${!cap ? '<p class="more">Mas a história não acabou: alguém, além da serra, está roubando os sonhos dos filhotes. O capítulo 2 está aberto no mapa.</p>' : cap === 1 ? '<p class="more">Mas uma noite dessas, um nome gritado na serra não voltou no eco. O capítulo 3 está aberto no mapa.</p>' : cap === 2 ? '<p class="more">Mas o sol tem acordado cada dia mais tarde. O capítulo 4, o último, está aberto no mapa.</p>' : stars < N * 3 ? '<p class="more">Ainda há estrelas para buscar, e a dificuldade Lenda está aberta.</p>' : '<p class="more">Todas as estrelas são suas. A serra não tem mais nada para ensinar a você.</p>'}`;
  S.fest = { fly, t: 0, hold: 2.6, y: 0 }; el.scrollTop = 0; resize(); roarHero(); Snd.play('save'); $('thanksgo').focus({ preventScroll: true });
}
function tickFest(dt) {
  const F = S.fest, n = world.nest, now = performance.now() / 1000; F.t += dt;
  for (const f of F.fly) { const a = f.a - F.t * .34, R = 9.5, X = n.x + Math.cos(a) * R, Z = n.z - 8 + Math.sin(a) * 6.5; f.m.root.position.set(X, f.y + Math.sin(F.t * .8 + f.t) * .4, Z); f.m.root.rotation.set(0, Math.atan2(Math.sin(a) * R, -Math.cos(a) * 6.5), .18, 'YXZ'); f.m.animate(now + f.t, 0, 0, 1); }
  if (!calm && Math.random() < dt * 9) { const c = ELEM[TYPES[Math.random() * TYPES.length | 0]].color; FX.emit({ x: n.x + FX.r(7), y: 7 + Math.random() * 2, z: n.z - 2 + FX.r(5) }, { x: FX.r(.3), y: -.9, z: 0 }, 5, .13, .1, 0xffffff, c, .7); }
  const el = $('thanksbox'); if (calm) return; if (F.hold > 0) F.hold -= dt; else { F.y += dt * 26; if (Math.abs(el.scrollTop - F.y) > 60) F.y = el.scrollTop; el.scrollTop = F.y; } // sobe sozinho; mexer no texto pausa por um tempo
}
for (const ev of ['wheel', 'pointerdown', 'touchmove', 'keydown']) document.getElementById('thanks').addEventListener(ev, () => { if (S.fest) { S.fest.hold = 4; S.fest.y = $('thanksbox').scrollTop; } }, { passive: true });
function festCamera(now) {
  const n = world.nest, tall = camera.aspect < .95, a = .12 + (calm ? 0 : Math.sin(now * .2) * .16), D = tall ? 19 : 15, sx = tall ? 0 : 3.6; camera.position.set(n.x + sx + Math.sin(a) * D, 5.2, n.z + Math.cos(a) * D); camera.lookAt(n.x + sx, tall ? .2 : 3.9, n.z - 2);
}
document.getElementById('thanksgo').onclick = () => go('home');
