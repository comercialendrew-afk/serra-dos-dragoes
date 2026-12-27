// Combinações de elementos, mortes por elemento, entrada dos chefes e câmera que acompanha a batalha (celular).

// ---------- combinações ----------
const comboOf = (e, el) => {
  const cold = e.slowT > 0 || e.freezeT > 0, hot = e.burnT > 0;
  if (el === 'echo') return e.freezeT > 0 || e.trapT > 0 ? 'sino' : null; if (el === 'magma') return e.wetT > 0 ? 'obsidiana' : null; if (el === 'sun') return e.trapT > 0 || e.freezeT > 0 ? 'prisma' : e.wetT > 0 ? 'arcoiris' : null; if (el === 'mirror') return null;
  if (el === 'fire' && e.rootT > 0) return 'coivara'; if (el === 'fire' && e.blindT > 0) return 'vidro';
  if (e.wetT > 0 && el === 'thunder') return 'eletro'; if (el === 'tide') return hot ? 'vapor' : null; if (el === 'steel') return cold ? 'quebra' : null; if (el === 'wind') return hot ? 'fogareu' : null; if (el === 'fire' && e.wetT > 0) return 'vapor';
  return el === 'thunder' ? (cold ? 'raio' : null) : el === 'night' ? (cold ? 'estilhaco' : null) : el === 'fire' ? (e.poison.size ? 'toxica' : cold ? 'choque' : null) : el === 'ice' && hot ? 'choque' : null;
};
function combo(e, el, n) { // chamado a cada golpe direto que acertou; o dano extra ignora armadura
  if (e.comboT > 0) return; const id = comboOf(e, el); if (!id || S.who === 'twin' && e.mark === 'twin') return; // as duas cabeças não combinam entre si
  const c = COMBOS[id], b = V(e.x, e.y + .3 + e.model.height * .4, e.z);
  e.comboT = COMBO_CD; if (id === 'eletro') jolt(e, .7); e.hp -= n * c.k * (e.def.boss ? .6 : 1) * (1 + Camp.nest('fundo')); S.track.combos = (S.track.combos || 0) + 1;
  FX.burst(b, 0xffffff, c.color, 16, 3.4, 1.3, .34); if (S.time - (S.comboSaid ?? -9) > .3 || S.time < S.comboSaid) { S.comboSaid = S.time; UI.float(e.x, e.y + e.model.height + 1.1, e.z, c.name + '!', c.css); shockwave(e.x, e.y + .3, e.z, c.area || 1, c.color); for (const [s, v, r] of c.snd) Snd.play(s, e, { vol: v, rate: r }); }
  if (c.area) { const L = S.foes.filter(f => f !== e && f.hp > 0 && !f.imm.includes(el) && Math.hypot(f.x - e.x, f.z - e.z) < c.area).slice(0, 4); for (const f of L) { f.hp -= n * c.near; f.last = el; if (id === 'fogareu' && !f.imm.includes('fire')) { f.burnT = Math.max(f.burnT, 2.5); f.burn = Math.max(f.burn, e.burn); } } }
}
const comboWith = t => S.dragons.some(d => Object.values(COMBOS).some(c => { const A = DRAGONS[t].elems, B = DRAGONS[d.type].elems, [x, y] = c.of; return d.type !== t && (A.includes(x) && B.includes(y) || A.includes(y) && B.includes(x)); }));

// ---------- mortes: cada elemento derruba de um jeito ----------
S.dead = []; S.bits = [];
const BITG = { ice: [0, 1, 2].map(i => P(CRYSTAL, i % 2 ? 0xe8f8ff : 0x9fdcff, V(0, 0, -.2), V(.12 + i * .03, .1, .36 + i * .08))), stone: [0, 1, 2].map(i => P(lumpy(new THREE.SphereGeometry(1, 10, 8), .16, 3, i * 3), [0x8a8078, 0x6d655f, 0x7a7884][i], V(0, 0, 0), V(.17 + i * .05, .13 + i * .03, .15 + i * .03))) };
const melts = Array.from({ length: 24 }, () => { const u = { uD: { value: 0 }, uK: { value: 0 }, uC: { value: C3(0) }, uE: { value: C3(0) } }; return { m: meltMaterial(u), u, busy: false }; });
const SOFT = { fire: [0x120c0a, 0xff6a14, 1.9], poison: [0x4f8a14, 0xb8ff3a, 2], thunder: [0x1c1a20, 0xfff08a, 1.7], night: [0x2a1450, 0xa070ff, .95], fall: [0x4a4040, 0xc8b8a0, 1.5], queen: [0xfff0c8, 0xffe08a, 1.3] };
function shatter(e, kind) {
  const n = e.def.boss ? 24 : e.def.hp > 200 ? 14 : 9, h = e.model.height, k = .7 + h * .22;
  for (let i = 0; i < n; i++) {
    const m = mesh(BITG[kind][i % 3], kind === 'ice' ? MAT.frozen : MAT.stone), a = Math.random() * 6.3, v = 1 + Math.random() * 2.2; m.position.set(e.x + Math.cos(a) * .2, e.y + .2 + Math.random() * h * .7, e.z + Math.sin(a) * .2); m.rotation.set(a, a * 2, a * 3); m.scale.setScalar(k * (.7 + Math.random() * .6)); scene.add(m);
    S.bits.push({ m, t: 0, k: m.scale.x, vx: Math.cos(a) * v, vy: 1.5 + Math.random() * 3, vz: Math.sin(a) * v, s: FX.r(9) });
  }
  FX.burst(V(e.x, e.y + h * .4, e.z), kind === 'ice' ? 0xffffff : 0xd8ccb8, kind === 'ice' ? 0x8fdcff : 0x7a6e60, n * 2, 3, kind === 'ice' ? .8 : 0, .3); while (S.bits.length > 90) scene.remove(S.bits.shift().m);
}
function lay(e) { // o invasor saiu de S.foes; aqui o corpo termina a cena
  if (['devourer', 'worm', 'serpent', 'first', 'eclipse'].includes(e.type)) { const M = e.model; M.setMat(MAT.base); for (const k of M.root.children) if (k !== M.g) k.visible = false; shockwave(e.x, .6, e.z, 8, 0xff2438); S.shake = .5; Snd.play('roarNight', e, { vol: 1.5, rate: .6 }); S.dead.push({ e, M, free: true, dark: true, t: 0, y: e.y }); return; }
  if (e.type === 'iron') { // a armadura se desfaz e o dragão sobe, livre
    const M = e.model; M.setMat(MAT.base); M.rider.visible = M.armor.visible = false; for (const k of M.root.children) if (k !== M.g) k.visible = false; shatter(e, 'stone'); shockwave(e.x, .6, e.z, 6, 0xffb070); Snd.play('roarThunder', e, { delay: .5, vol: 1.3, rate: .9 }); S.dead.push({ e, M, free: true, t: 0, y: e.y }); return;
  }
  const how = e.how, rock = e.type === 'golem' || e.type === 'gargoyle' || ['geode', 'oak', 'sphinx'].includes(e.type), M = e.model;
  if (how === 'ice' || rock && how !== 'night') { scene.remove(M.root); shatter(e, how === 'ice' || e.type === 'geode' ? 'ice' : 'stone'); return; }
  const slot = melts.find(q => !q.busy); if (!slot) { scene.remove(M.root); FX.burst(V(e.x, e.y + .6, e.z), 0xfff2d0, 0x8a6a50, 10, 2.5, .2); return; }
  const [c, edge, T] = SOFT[how] || SOFT.fall; slot.busy = true; slot.u.uD.value = slot.u.uK.value = 0; slot.u.uC.value.set(c); slot.u.uE.value.set(edge).multiplyScalar(how === 'fall' ? .3 : 3);
  for (const k of M.root.children) if (k !== M.g) k.visible = false; for (const m of M.parts) { m.material = slot.m; m.children[0].visible = false; }
  const o = { e, M, how, slot, t: 0, T: T * (e.def.boss ? 1.35 : 1), vy: 0, y: e.y, s: M.g.scale.x, side: Math.random() < .5 ? -1 : 1 };
  if (how === 'poison') { const m = o.pool = new THREE.Mesh(poolG, POOLM.clone()); m.position.set(e.x, .22, e.z); m.renderOrder = 1; scene.add(m); }
  S.dead.push(o);
}
function unlay(o) { scene.remove(o.M.root); if (o.free) return; o.slot.busy = false; if (o.pool) { scene.remove(o.pool); o.pool.material.dispose(); } }
function tickDead(dt) {
  for (let i = S.bits.length; i--;) { const b = S.bits[i], p = b.m.position; b.t += dt; b.vy -= 12 * dt; p.x += b.vx * dt; p.y += b.vy * dt; p.z += b.vz * dt; if (p.y < .2) { p.y = .2; b.vy *= -.3; b.vx *= .55; b.vz *= .55; b.s *= .4; } b.m.rotation.x += b.s * dt; b.m.rotation.z += b.s * .7 * dt; b.m.scale.setScalar(b.k * Math.min(1, (1.9 - b.t) * 3)); if (b.t > 1.88) { scene.remove(b.m); S.bits.splice(i, 1); } }
  for (let i = S.dead.length; i--;) {
    if (S.dead[i].dark) { // o Devorador tomba, apaga e solta as luzes dos ovos que engoliu
      const o = S.dead[i], k = (o.t += dt) / 3.4, M = o.M, q = smooth(.05, .32, k); M.air = 1 - q; M.down = q * q; M.walk(0, k < .3 ? 1 : 0, k < .3 ? 1 : 0, 0, S.time); if (q > .98 && !o.hit) { o.hit = true; Snd.play('stomp', o.e, { vol: 2, rate: .6 }); S.shake = .5; FX.burst(V(o.e.x, .3, o.e.z), 0xd8ccb8, 0x8a7a68, 40, 5, 0, .8); }
      if (Math.random() < dt * 40) FX.emit({ x: o.e.x + FX.r(1.6), y: .4 + Math.random() * 1.6, z: o.e.z + FX.r(1.6) }, { x: FX.r(.6), y: 1.8 + Math.random(), z: FX.r(.6) }, 1.8, .2, .05, 0xffffff, [0xffd98a, 0x7fd8ee, 0x9cd850, 0xff7a4a][Math.random() * 4 | 0], 1.4); if (k > .8) M.root.scale.setScalar(Math.max(.01, (1 - k) * 5)); if (k >= 1) { unlay(o); S.dead.splice(i, 1); } continue; }
    if (S.dead[i].free) { const o = S.dead[i], k = (o.t += dt) / 3.4, q = k * k, r = o.M.root.position; o.M.air = 1; o.M.walk(0, k < .4 ? 1 : 0, 0, 0, S.time); r.y = o.y + q * 17; r.x = o.e.x + Math.sin(o.e.yaw) * q * 12; r.z = o.e.z + Math.cos(o.e.yaw) * q * 12; if (k >= 1) { unlay(o); S.dead.splice(i, 1); } continue; }
    const o = S.dead[i], { M, e, how } = o, u = o.slot.u, k = (o.t += dt) / o.T, h = M.height, R = M.root, at = (r, y) => ({ x: e.x + FX.r(r), y: o.y + y, z: e.z + FX.r(r) });
    if (k >= 1) { unlay(o); S.dead.splice(i, 1); continue; }
    if (o.y > .1 && how !== 'night') { o.vy -= 10 * dt; o.y = Math.max(.1, o.y + o.vy * dt); } R.position.y = o.y;
    const down = smooth(.18, .5, k);
    if (how === 'fire') { // se debate, vira carvão e se desfaz em cinza
      M.walk(e.walk + o.t * 9, 0, 1 - down, 0, S.time); u.uK.value = smooth(0, .4, k); u.uD.value = smooth(.34, 1, k) * 1.1; M.g.rotation.x += down * .5; M.g.scale.set(o.s, o.s * (1 - down * .3), o.s);
      if (Math.random() < dt * 40 * (1 - k)) FX.emit(at(.28, Math.random() * h * .8), { x: .3, y: 1.5, z: 0 }, .8, .4, .06, 0xffc04a, 0xd8300a, 1); if (Math.random() < dt * 34) FX.emit(at(.3, h * (.9 - k * .6)), { x: .5 + FX.r(.4), y: .7, z: FX.r(.3) }, 1.5, .1, .16, 0x6a605c, 0x2a2624, 0);
    } else if (how === 'poison') { // amolece e derrete numa poça
      M.walk(e.walk, 0, .3 * (1 - k), 0, S.time); u.uK.value = smooth(0, .5, k) * .85; u.uD.value = smooth(.8, 1, k) * 1.1; const q = smooth(.1, .85, k); M.g.scale.set(o.s * (1 + q * .55), o.s * (1 - q * .9), o.s * (1 + q * .55)); M.g.rotation.z = Math.sin(o.t * 7) * .1 * (1 - q);
      o.pool.scale.setScalar(.2 + q * h * .5); o.pool.material.uniforms.opacity.value = .6 * smooth(1, .75, k); if (Math.random() < dt * 22) FX.emit(at(.45, .2 + (1 - q) * h * .5), { x: 0, y: .8, z: 0 }, .7, .1, .3, 0xd8ff6a, 0x5a9a1a, .3);
    } else if (how === 'thunder') { // enrijece, cai duro e fumega
      const zap = k < .28, f = smooth(.28, .5, k); M.walk(e.walk, 0, zap ? 1 : 0, zap ? 2.4 : 0, S.time); if (zap && Math.random() < dt * 30) { const a = at(.3, Math.random() * h), b = at(.3, Math.random() * h); lightning(V(a.x, a.y, a.z), V(b.x, b.y, b.z), .05, .08); }
      M.g.rotation.x = -1.5 * f * f; M.g.position.y = .16 * f; u.uK.value = zap ? .5 + .5 * Math.sin(o.t * 70) : .85; u.uD.value = smooth(.6, 1, k) * 1.1; if (!zap && Math.random() < dt * 18) FX.emit(at(.4, .3), { x: .2, y: 1.1, z: 0 }, 1.2, .2, .8, 0x6a6660, 0x2c2a2c, 0);
      if (f > .95 && !o.hit) { o.hit = true; FX.burst(V(e.x, .2, e.z), 0xc8b8a0, 0x8a7a68, 8, 1.8, 0, .4); }
    } else if (how === 'night') { // engolido pela sombra
      const q = k * k; u.uK.value = smooth(0, .5, k); M.g.scale.setScalar(o.s * (1 - q)); R.position.y = o.y + q * h * .5; M.g.rotation.y = k * k * 9; u.uD.value = k * .5; for (let j = 0; j < 2; j++) { const a = Math.random() * 6.3; FX.emit({ x: e.x + Math.cos(a) * 1.1, y: o.y + h * .5 + FX.r(.6), z: e.z + Math.sin(a) * 1.1 }, { x: -Math.cos(a) * 3, y: 0, z: -Math.sin(a) * 3 }, .34, .12, .4, 0xe8d8ff, 0x6a30e0, 1.2); }
      if (k > .9 && !o.hit) { o.hit = true; shockwave(e.x, o.y + h * .5, e.z, 1.3, 0x8a5aff); }
    } else { M.g.rotation.x = -1.5 * down * down; M.g.position.y = .16 * down; u.uD.value = smooth(.55, 1, k) * 1.1; }
    if (u.uD.value > .5) for (const m of M.parts) m.castShadow = false;
  }
}
function clearDead() { for (const o of S.dead) unlay(o); for (const b of S.bits) scene.remove(b.m); S.dead = []; S.bits = []; S.cine = null; document.getElementById('view').classList.remove('cine'); }

// ---------- entrada do chefe ----------
const BOSS_ROAR = { gking: [['roarPoison', 1.05], ['horn', 1.2]], icegiant: [['roarIce', .7], ['stomp', .7]], lich: [['roarNight', .75], ['bone', .7]], salalord: [['roarFire', .85], ['clang', .7]], hunter: [['horn', .8], ['dieBig', .8]], warden: [['clang', .42], ['dieBig', .75]], iron: [['roarFire', .7], ['roarThunder', .75]], geode: [['crumble', .6], ['stomp', .6]], devourer: [['roarNight', .6], ['roarFire', .6]], oak: [['crumble', .5], ['roarPoison', .6]], captain: [['horn', .6], ['dieBig', .7]], worm: [['roarPoison', .55], ['stomp', .6]], sphinx: [['roarThunder', .7], ['crumble', .7]], sleepless: [['roarNight', .5], ['clang', .4]], roc: [['harpy', .5], ['roarIce', 1.5]], smith: [['clang', .4], ['dieBig', .65]], serpent: [['roarIce', .5], ['shatter', .6]], spore: [['crumble', .45], ['heal', .5]], first: [['roarNight', .45], ['roarThunder', .5]], vidra: [['shatter', .5], ['freeze', .6]], nimbo: [['roarThunder', .6], ['dieBig', .6]], hora: [['clang', .4], ['crumble', .6]], breu: [['horn', .5], ['dieBig', .6]], eclipse: [['roarNight', .4], ['roarFire', .5]] };
const CINE = 4.4;
function bossScene(e) { // o tempo para, a câmera desce até a toca e o chefe ruge
  if (calm) { UI.toast(`<b>${e.def.name}</b>${e.def.hint}`, 4200); return; }
  S.cine = { e, t: 0 }; e.bar.visible = false; const el = document.getElementById('cine'); el.innerHTML = `<b>${e.def.name}</b><span>${e.def.hint}</span><small>Toque para pular</small>`; document.getElementById('view').classList.add('cine');
}
function endScene() { if (!S.cine) return; S.cine.e.bar.visible = true; S.cine = null; document.getElementById('view').classList.remove('cine'); }
function tickScene(dt) {
  const c = S.cine, e = c.e; c.t += dt; if (!S.foes.includes(e) || c.t >= CINE) return endScene();
  const go = c.t > .5 && c.t < 2.2; if (go) { e.d += dt * 1.15; e.walk += dt * 5.4 / Math.sqrt(e.model.height); const f = Math.floor(e.walk / Math.PI); if (f !== e.foot) { e.foot = f; Snd.play(STEP[e.type], e, { vol: 1.5, rate: .85 }); S.shake = Math.max(S.shake, .12); } placeFoe(e, dt); }
  if (c.t > 2.25 && !c.roar) { c.roar = true; for (const [n, r] of BOSS_ROAR[e.type]) Snd.play(n, e, { vol: 1.5, rate: r }); shockwave(e.x, .4, e.z, 5, ELEM[e.def.imm[0]]?.color ?? 0xffc83a); S.shake = .4; FX.burst(V(e.x, .4, e.z), 0xd8c8b0, 0x8a7a68, 26, 4, 0, .6); }
  const r = c.roar ? Math.sin(Math.min(1, (c.t - 2.25) / 1.3) * Math.PI) : 0; e.model.walk(e.walk, r, 0, r * .8, c.t); S.shake = Math.max(0, S.shake - dt * .5);
}
const cineA = V(0, 0, 0), cineB = V(0, 0, 0), cineC = V(0, 0, 0);
function sceneCamera() { // mistura a câmera do jogo com a do chefe
  const { e, t } = S.cine, k = smooth(0, .9, t) * smooth(CINE, CINE - .9, t), h = e.model.height, q = world.at(e.d + 1.2), dx = q.x - world.at(e.d - .4).x, dz = q.z - world.at(e.d - .4).z, l = Math.hypot(dx, dz) || 1, D = (2.6 + h * 1.3) * (camera.aspect < .95 ? 1.3 : 1) * (e.type === 'iron' ? 1.4 : e.type === 'devourer' ? 1.5 : 1);
  cineA.set(e.x + dx / l * D - dz / l * D * .34, 1.1 + h * .62, e.z + dz / l * D + dx / l * D * .34); cineB.set(cam.x, 0, cam.z).lerp(cineC.set(e.x, h * .56, e.z), k); camera.position.lerp(cineA, k); camera.lookAt(cineB);
}

// ---------- câmera no celular ----------
const fitP = V(0, 0, 0);
function fitTall() { // menor distância em que toca, pedras e ninho cabem na tela em pé
  const L = world.perches.map(p => [p.x, p.y + 1, p.z]); for (let d = CAVE - 1; d < world.len; d += 3) { const p = world.at(d); L.push([p.x, .5, p.z]); } L.push([world.nest.x + 1.9, 0, world.nest.z]);
  cam.z = 0; cam.x = 0; for (cam.dist = 20; cam.dist < 70; cam.dist += .75) { let ok = false; for (let i = 0; i < 4; i++) { lookGame(); camera.updateMatrixWorld(); let a = 9, b = -9, c = 9, e = -9; for (const q of L) { fitP.set(...q).project(camera); a = Math.min(a, fitP.y); b = Math.max(b, fitP.y); c = Math.min(c, fitP.x); e = Math.max(e, fitP.x); } ok = b < .84 && a > -.93 && c > -.94 && e < .94; const my = (a + b) / 2 + .045, mx = (c + e) / 2; cam.x -= my * cam.dist * .4; cam.z -= mx * cam.dist * .27; if (ok) break; } if (ok) break; }
  cam.home = { x: cam.x, z: cam.z }; cam.base = cam.dist;
}
const phone = () => camera.aspect < .95 || sideOn.matches, canFollow = () => !calm, followOn = () => store.follow ?? phone(), following = () => canFollow() && S.screen === 'game' && followOn(); // no celular já vem ligada; no computador, desligada. O botão #camb muda
// Segue a tropa durante a onda, sem balançar: o destino anda devagar, tem uma folga, e a câmera vai atrás dele.
// Quem mexe na câmera ou toca numa pedra fica com o controle por alguns segundos; depois ela volta a seguir sozinha.
const goal = { x: 0, z: 0, d: 0, tx: 0, tz: 0, td: 0, home: null, sel: null, wait: 0, ox: 0, oz: 0 };
function followFight(dt) {
  if (!following() || !cam.home) { goal.home = null; return; } if (S.sel !== goal.sel) { goal.sel = S.sel; if (S.sel) goal.wait = 1.8; }
  if (cam.free) { cam.free = false; goal.wait = 3; } if (ptr.size) goal.wait = Math.max(goal.wait, 1); if (S.moving || !S.running && S.sel) goal.wait = Math.max(goal.wait, .2); if (goal.wait > 0) { goal.wait -= dt; goal.home = null; return; }
  const H = cam.home, tall = camera.aspect < .95; let x = H.x, z = H.z, d = 1, L = S.running ? S.foes.filter(e => e.out && !e.dead) : [];
  if (goal.home !== H) Object.assign(goal, { home: H, x: cam.x, z: cam.z, d: cam.dist / cam.base, tx: cam.x, tz: cam.z, td: cam.dist / cam.base });
  if (L.length) { let mx = 0, mz = 0, sx = 0, sz = 0, W = 0, top = -9; for (const f of L) top = Math.max(top, f.d); const p = f => 1 / (1 + ((top - f.d) / 7) ** 2); for (const f of L) { const q = p(f); W += q; mx += f.x * q; mz += f.z * q; } mx /= W; mz /= W; for (const f of L) { const q = p(f) / W; sx += (f.x - mx) ** 2 * q; sz += (f.z - mz) ** 2 * q; } // quem está mais perto do ninho pesa mais
    d = Math.max(tall ? .62 : .74, Math.min(tall ? .86 : .92, Math.max((Math.sqrt(sx) * 3 + 11) / 41, (Math.sqrt(sz) * 3 + 9) / 25))); const w = tall ? .95 : .7; x += (mx - x) * w; z += (mz - z) * (tall ? .4 : w); } // em pé, quase ignora o zigue-zague da estrada
  else if (S.running) { x = goal.tx - goal.ox; z = goal.tz - goal.oz; d = goal.td; } // ninguém à vista no meio da onda: espera onde está
  const cob = S.sel && !sideOn.matches ? $('dock').offsetHeight / canvas.clientHeight * cam.dist * .42 : 0; goal.ox = Math.sin(cam.yaw) * cob; goal.oz = Math.cos(cam.yaw) * cob; x += goal.ox; z += goal.oz; // com o painel aberto embaixo, a tropa fica no meio do que sobrou
  const far = Math.hypot(x - goal.tx, z - goal.tz), folga = S.running ? 1.8 : 0; if (far > folga) { const q = 1 - folga / far; goal.tx += (x - goal.tx) * q; goal.tz += (z - goal.tz) * q; } if (Math.abs(d - goal.td) > .08 || !S.running) goal.td = d;
  const a = 1 - Math.exp(-dt * 1.1), k = 1 - Math.exp(-dt * 2), top = 5.5 * dt, m = v => Math.max(-top, Math.min(top, v)); goal.x += m((goal.tx - goal.x) * a); goal.z += m((goal.tz - goal.z) * a); goal.d += (goal.td - goal.d) * a; cam.x += (goal.x - cam.x) * k; cam.z += (goal.z - cam.z) * k; cam.dist += (goal.d * cam.base - cam.dist) * k;
}

// ---------- cenas da história: o chefe caído e o dragão que o venceu ----------
// fall: segundo em que o chefe desaba; pal: cores da fumaça que sai dele
const TALES = {
  r1: { i: 2, boss: 'gking', star: 'fire', pal: [0xffe9a0, 0x9a8a50, .6] },
  r2: { i: 5, boss: 'icegiant', star: 'thunder', pal: [0xffffff, 0x9fd8f4, .4] },
  r3: { i: 8, boss: 'lich', star: 'twin', pal: [0x9affc8, 0x1f7a5a, 1] },
  r4: { i: 11, boss: 'salalord', star: 'night', pal: [0xffb04a, 0x5a2a1a, .9] },
  r5: { i: 14, boss: 'warden', star: 'queen', pal: [0xd8d0e8, 0x5a5468, .3], flyby: true },
  r6: { i: 17, boss: 'hunter', star: 'fire', pal: [0xd0c0ff, 0x4a3a78, .5], freed: true },
  r7: { i: 20, boss: 'geode', star: 'ice', pal: [0xf0d8ff, 0x7a4ad0, 1] },
  end: { i: 24, boss: 'devourer', star: 'queen', pal: [0xffe9b0, 0xff8a4a, 1.4], freed: true },
  r9: { i: 29, boss: 'oak', star: 'fire', pal: [0xe0ff9a, 0x5a8a2a, 1] },
  r10: { i: 34, boss: 'captain', star: 'thunder', pal: [0xc8fff4, 0x2a8a9a, 1] },
  r11: { i: 39, boss: 'worm', star: 'ice', pal: [0xffe8b8, 0xb88a50, .3] },
  r12: { i: 44, boss: 'sphinx', star: 'night', pal: [0xffe9a0, 0xc8a85a, .9] },
  end2: { i: 49, boss: 'sleepless', star: 'aurora', pal: [0xffffff, 0x9ac4ff, 1.4] },
  r14: { i: 54, boss: 'roc', star: 'thunder', pal: [0xffe0b0, 0xb84a4a, .6] },
  r15: { i: 59, boss: 'smith', star: 'tide', pal: [0xffc060, 0x5a3a34, .9] },
  r16: { i: 64, boss: 'serpent', star: 'magma', pal: [0xffffff, 0x7ac8f0, .8] },
  r17: { i: 69, boss: 'spore', star: 'fire', pal: [0xffd0e0, 0xd85a8a, .9] },
  end3: { i: 74, boss: 'first', star: 'echo', pal: [0xfff4d0, 0xffd07a, 1.5] },
  r19: { i: 79, boss: 'vidra', star: 'steel', pal: [0xffffff, 0xa8c8f0, 1.2] },
  r20: { i: 84, boss: 'nimbo', star: 'mirror', pal: [0xffffff, 0xc8e0f8, .4] },
  r21: { i: 89, boss: 'hora', star: 'sun', pal: [0xffd890, 0xc87a3a, .9] },
  r22: { i: 94, boss: 'breu', star: 'sun', pal: [0xe0d0ff, 0x6a4ac0, 1] },
  end4: { i: 99, boss: 'eclipse', star: 'queen', pal: [0xffe8a0, 0xffa040, 1.6] },
};
const FALL_AT = 1.5, FLY_IN = 2.3, FLY_T = 2.2;
S.tale = null;
function clearTale() { const c = S.tale; if (!c) return; S.tale = null; delete document.body.dataset.tale; if (c instanceof Quadro) return c.end(); scene.remove(c.M.root); if (c.slot) c.slot.busy = false; for (const m of [c.D, ...c.kids.map(k => k.m)]) dropModel(m.root); if (c.iron) dropModel(c.iron.root); }
function tale(key) {
  const T = TALES[key], f = PHASES[T.i]; UI.menuMap = { ...phaseMap(f), queda: true, pts: [[-27, -5], [-19, -3], [-12, 2], [-5, 4.4], [2, 4.6], [6.2, 3], [6, -.6]] }; loadWorld(UI.menuMap); /* estrada própria: passa pela frente do ninho, onde o chefe cai */ S.screen = 'menu'; S.view = 'story'; S.show = null; S.kidsOn = false; document.body.className = 'menu'; document.body.dataset.tale = key; for (const p of world.perches) p.ring.visible = false; if (world.queen) { world.queen.root.visible = world.chains.visible = false; }
  const n = world.nest, M = enemyModel(T.boss, 2), big = Math.max(1, 4 / M.height), h = M.height * big, flip = ['salalord', 'hunter', 'sleepless', 'smith', 'vidra', 'breu'].includes(T.boss) ? -1 : 1, yaw = flip * (Math.PI / 2 + .12), /* flip: cai com o escudo para trás */ x = n.x - (T.boss === 'devourer' ? 6.8 : ['worm', 'serpent', 'first', 'eclipse'].includes(T.boss) ? 5.8 : 3.4), z = n.z + 4.3, fx = Math.sin(yaw), fz = Math.cos(yaw);
  const st = T.star === 'queen' ? { t: 'queen', s: 4 } : S.star && T.i === S.star.i ? S.star : { t: T.star, s: 3 }, D = dragonModel(st.t, Math.max(2, st.s)), k = st.t === 'queen' ? 1.3 : 1.25 + st.s * .12, gy = (a, b) => Math.max(.1, world.height(a, b));
  const c = S.tale = { key, T, M, h, D, st, k, t: 0, x, z, fx, fz, yaw, c: V(x, gy(x, z), z), kids: [], beat: 0 };
  { const off = M.dragon ? 0 : h * .45; M.root.position.set(x + fx * off, c.c.y, z + fz * off); } M.root.rotation.y = yaw; M.root.scale.setScalar(big); scene.add(M.root);
  const P0 = world.perches.slice().sort((p, q) => Math.hypot(p.x - x + 1.6, p.z - z + 4) - Math.hypot(q.x - x + 1.6, q.z - z + 4))[0], a = P0.x, b = P0.z; c.to = V(a, P0.y, b); // pousa na pedra atrás do chefe
  c.from = V(a - 15, 15, b - 9); c.face = .62; D.root.scale.setScalar(k); D.root.position.copy(c.from); scene.add(D.root);
  for (let i = 0; i < 3; i++) { const m = dragonModel([st.t, 'fire', 'ice'][i], 0), q = [[-2.6, .4], [-1.7, 2.1], [1.6, -1.6]][i], X = n.x + q[0], Z = n.z + q[1]; m.root.scale.setScalar(.6 + i * .06); m.root.position.set(X, gy(X, Z), Z); m.root.rotation.y = Math.atan2(x - X, z - Z); scene.add(m.root); c.kids.push({ m, x: X, z: Z, y: gy(X, Z), a: m.root.rotation.y, w: i * 1.3 }); }
  if (T.flyby || T.freed) { const I = c.iron = ironModel(); I.air = 1; if (T.freed) { I.rider.visible = I.armor.visible = false; } scene.add(I.root); }
  if (key === 'r3') { c.slot = melts.find(q => !q.busy); if (c.slot) { c.slot.busy = true; const u = c.slot.u; u.uD.value = u.uK.value = 0; u.uC.value.set(0xb8ae90); u.uE.value.set(0x6affb0).multiplyScalar(3); } }
  if (calm) c.t = 9; resize(); tickTale(0);
}
function tickTale(dt) {
  if (S.tale instanceof Quadro) return S.tale.tick(dt);
  const c = S.tale, { M, D, T, h, st, k } = c; if (!calm) c.t += dt; const t = c.t, now = performance.now() / 1000, g = M.g, was = c.beat, hit = n => { if (c.beat < n && !calm) { c.beat = n; return true; } };
  // o chefe cambaleia, desaba e fica no chão
  const q = smooth(FALL_AT - .1, FALL_AT + .62, t), down = q * q, bounce = Math.max(0, Math.sin((t - FALL_AT - .62) * 9)) * Math.max(0, .1 - (t - FALL_AT - .62) * .2);
  if (M.dragon) { M.air = 1 - q; M.down = down; }
  M.walk(t < FALL_AT ? Math.sin(t * 5) * .5 : .5, 0, 1 - smooth(FALL_AT + .3, FALL_AT + .9, t), 0, t); if (!M.dragon) { g.rotation.x = t < FALL_AT ? Math.sin(t * 3.4) * .13 : -1.5 * down + bounce; g.rotation.y = 0; g.rotation.z = t < FALL_AT ? Math.sin(t * 4.3) * .12 : .1 * down; g.position.y = .16 * h * .3 * down; }
  if (!M.dragon && q > .5) { const [, l1, l2, a1, a2] = M.parts; l1.rotation.x = .12; l2.rotation.x = -.2; a1.rotation.set(-.35 * q, 0, .95 * q); a2.rotation.set(-.2 * q, 0, -1.15 * q); }
  if (t > .15 && hit(1)) Snd.play('dieBig', null, { vol: .9, rate: .85 });
  if (t > FALL_AT + .55 && hit(2)) { c.shake = .35; Snd.play('stomp', null, { vol: 1.5, rate: .7 }); for (let i = 0; i < 34; i++) { const u = Math.random() - .5, s = i % 2 ? 1 : -1; FX.emit({ x: c.x + c.fx * u * h, y: c.c.y + .2, z: c.z + c.fz * u * h }, { x: c.fz * s * (1 + Math.random() * 3) + FX.r(1), y: .5 + Math.random() * 1.6, z: -c.fx * s * (1 + Math.random() * 3) }, .8 + Math.random() * .8, .35, 1.25, 0xd8ccb8, 0x8a7a68, 0, 0, 2); } if (T.boss === 'warden') Snd.play('clang', null, { vol: .9, rate: .45, delay: .1 }); }
  const lying = t > FALL_AT + .7; if (lying && Math.random() < dt * 15) { const u = Math.random() - .5; FX.emit({ x: c.x + c.fx * u * h * .8 + FX.r(.3), y: c.c.y + .35 + Math.random() * .4, z: c.z + c.fz * u * h * .8 + FX.r(.3) }, { x: .12 + FX.r(.15), y: .75, z: FX.r(.15) }, 2.2, .1 + Math.random() * .1, .04, ...T.pal); }
  if (c.slot) { const u = c.slot.u; if (lying && M.parts[0].material !== c.slot.m) for (const m of M.parts) { m.material = c.slot.m; if (m.children[0]) m.children[0].visible = false; } u.uK.value = smooth(2.4, 5, t) * .55; u.uD.value = smooth(3, 8, t) * .46; }
  // o dragão desce, pousa e ruge
  const e = Math.max(0, Math.min(1, (t - FLY_IN) / FLY_T)), s = 1 - (1 - e) * (1 - e), r = D.root, fly = e < 1 ? Math.min(1, (1 - e) * 6) : 0, dx = c.to.x - c.from.x, dz = c.to.z - c.from.z;
  r.position.lerpVectors(c.from, c.to, s); r.position.y = c.to.y + (c.from.y - c.to.y) * Math.pow(1 - s, 1.5) + fly * Math.sin(t * 10) * .08; const turn = Math.atan2(dx, dz); r.rotation.set(-.3 * Math.sin(e * Math.PI) * fly, turn + (c.face - turn) * smooth(.6, 1, e), 0, 'YXZ');
  const u = t - FLY_IN - FLY_T, cy = u > .5 ? (u - .5) % 8 : -1, roarK = cy > 0 && cy < 1.9 ? Math.sin(cy / 1.9 * Math.PI) : 0, spread = cy > 0 && cy < 2.2 ? Math.sin(cy / 2.2 * Math.PI) * .75 : 0;
  D.animate(now, roarK > .25 ? 1 : 0, roarK * -.35 + .18 * (1 - roarK), Math.max(fly, spread));
  if (e >= 1 && hit(3)) { c.shake = .2; dust(c.to); Snd.play('land', null, { rate: .8 }); }
  if (cy > .1 && cy < 1 && c.said !== Math.floor((u - .5) / 8)) { c.said = Math.floor((u - .5) / 8); if (!calm && c.said < 2) ROAR[st.t].forEach((n, i) => Snd.play(n, null, { rate: 1, vol: .8 - c.said * .4, delay: i * .2 })); }
  // filhotes: assustados no começo, pulam de alegria depois
  for (const b of c.kids) { const w = now * 6 + b.w * 3, joy = lying ? smooth(0, 1, t - FALL_AT - 1) * (Math.sin(now * .9 + b.w * 2) > -.2 ? 1 : 0) : 0; b.m.root.position.y = b.y + Math.abs(Math.sin(w)) * .3 * joy; b.m.root.rotation.y = b.a + Math.sin(now * 1.3 + b.w) * .3; b.m.animate(now + b.w, 0, 0, joy * .8); }
  if (c.iron) { // ao fundo, o Dragão de Ferro leva o Caçador embora; no final, voa livre
    const p = (t * (T.freed ? .22 : .16) + (T.freed ? 1.1 : .25)) % 6.283, R = T.freed ? 8 : 15, n = world.nest, I = c.iron, X = n.x + (T.freed ? 3 : -1) + Math.cos(p) * R, Z = n.z - 13 + Math.sin(p) * (T.freed ? 4 : 5); I.root.scale.setScalar(T.freed ? .62 : .6); I.root.position.set(X, (T.freed ? 4.4 : 4.6) + Math.sin(t * .6) * .5, Z); I.root.rotation.y = Math.atan2(-Math.sin(p) * R, Math.cos(p) * 5); I.walk(0, T.freed && t % 6 > 4.6 ? 1 : 0, 0, 0, now); }
  c.shake = Math.max(0, (c.shake || 0) - dt * .5);
}
function taleCamera() { // enquadra o chefe e o dragão acima do texto, com um movimento lento
  if (S.tale instanceof Quadro) return S.tale.look();
  const c = S.tale, tall = camera.aspect < .95, t = c.t, D = (8.6 + c.h * .9) * (tall ? 1.55 : 1) * (1.16 - .16 * smooth(0, 6, t)), a = .1 + Math.sin(t * .16) * .2, X = c.x + (tall ? -.5 : .3), y = c.c.y, up = c.iron ? .7 : c.st.t === 'queen' ? .8 : 0;
  camera.position.set(X + Math.sin(a) * D, y + .8 + D * .46, c.z + Math.cos(a) * D); camera.lookAt(X, y + (tall ? -.3 : .75) + up - (canvas.clientHeight < 480 ? 2.1 : 0), c.z - 1.6);
  if (c.shake && !calm) { camera.position.x += FX.r(c.shake * .5); camera.position.y += FX.r(c.shake * .5); }
}
