// Combinações de elementos, mortes por elemento, entrada dos chefes e câmera que acompanha a batalha (celular).

// ---------- combinações ----------
const comboOf = (e, el) => {
  const cold = e.slowT > 0 || e.freezeT > 0, hot = e.burnT > 0;
  return el === 'thunder' ? (cold ? 'raio' : null) : el === 'night' ? (cold ? 'estilhaco' : null) : el === 'fire' ? (e.poison.size ? 'toxica' : cold ? 'choque' : null) : el === 'ice' && hot ? 'choque' : null;
};
function combo(e, el, n) { // chamado a cada golpe direto que acertou; o dano extra ignora armadura
  if (e.comboT > 0) return; const id = comboOf(e, el); if (!id || S.who === 'twin' && e.mark === 'twin') return; // as duas cabeças não combinam entre si
  const c = COMBOS[id], b = V(e.x, e.y + .3 + e.model.height * .4, e.z);
  e.comboT = COMBO_CD; e.hp -= n * c.k * (e.def.boss ? .6 : 1); S.track.combos = (S.track.combos || 0) + 1;
  FX.burst(b, 0xffffff, c.color, 16, 3.4, 1.3, .34); if (S.time - (S.comboSaid ?? -9) > .3 || S.time < S.comboSaid) { S.comboSaid = S.time; UI.float(e.x, e.y + e.model.height + 1.1, e.z, c.name + '!', c.css); shockwave(e.x, e.y + .3, e.z, c.area || 1, c.color); for (const [s, v, r] of c.snd) Snd.play(s, e, { vol: v, rate: r }); }
  if (c.area) { const L = S.foes.filter(f => f !== e && f.hp > 0 && !f.imm.includes(el) && Math.hypot(f.x - e.x, f.z - e.z) < c.area).slice(0, 4); for (const f of L) { f.hp -= n * c.near; f.last = el; } }
}
const comboWith = t => S.dragons.some(d => Object.values(COMBOS).some(c => { const A = DRAGONS[t].elems, B = DRAGONS[d.type].elems, [x, y] = c.of; return d.type !== t && (A.includes(x) && B.includes(y) || A.includes(y) && B.includes(x)); }));

// ---------- mortes: cada elemento derruba de um jeito ----------
S.dead = []; S.bits = [];
const BITG = { ice: [0, 1, 2].map(i => P(CRYSTAL, i % 2 ? 0xe8f8ff : 0x9fdcff, V(0, 0, -.2), V(.12 + i * .03, .1, .36 + i * .08))), stone: [0, 1, 2].map(i => P(lumpy(new THREE.SphereGeometry(1, 10, 8), .16, 3, i * 3), [0x8a8078, 0x6d655f, 0x7a7884][i], V(0, 0, 0), V(.17 + i * .05, .13 + i * .03, .15 + i * .03))) };
const melts = Array.from({ length: 24 }, () => { const u = { uD: { value: 0 }, uK: { value: 0 }, uC: { value: C3(0) }, uE: { value: C3(0) } }; return { m: meltMaterial(u), u, busy: false }; });
const SOFT = { fire: [0x120c0a, 0xff6a14, 1.9], poison: [0x4f8a14, 0xb8ff3a, 2], thunder: [0x1c1a20, 0xfff08a, 1.7], night: [0x2a1450, 0xa070ff, .95], fall: [0x4a4040, 0xc8b8a0, 1.5] };
function shatter(e, kind) {
  const n = e.def.boss ? 24 : e.def.hp > 200 ? 14 : 9, h = e.model.height, k = .7 + h * .22;
  for (let i = 0; i < n; i++) {
    const m = mesh(BITG[kind][i % 3], kind === 'ice' ? MAT.frozen : MAT.stone), a = Math.random() * 6.3, v = 1 + Math.random() * 2.2; m.position.set(e.x + Math.cos(a) * .2, e.y + .2 + Math.random() * h * .7, e.z + Math.sin(a) * .2); m.rotation.set(a, a * 2, a * 3); m.scale.setScalar(k * (.7 + Math.random() * .6)); scene.add(m);
    S.bits.push({ m, t: 0, k: m.scale.x, vx: Math.cos(a) * v, vy: 1.5 + Math.random() * 3, vz: Math.sin(a) * v, s: FX.r(9) });
  }
  FX.burst(V(e.x, e.y + h * .4, e.z), kind === 'ice' ? 0xffffff : 0xd8ccb8, kind === 'ice' ? 0x8fdcff : 0x7a6e60, n * 2, 3, kind === 'ice' ? .8 : 0, .3); while (S.bits.length > 90) scene.remove(S.bits.shift().m);
}
function lay(e) { // o invasor saiu de S.foes; aqui o corpo termina a cena
  if (e.type === 'iron') { // a armadura se desfaz e o dragão sobe, livre
    const M = e.model; M.setMat(MAT.base); M.rider.visible = M.armor.visible = false; for (const k of M.root.children) if (k !== M.g) k.visible = false; shatter(e, 'stone'); shockwave(e.x, .6, e.z, 6, 0xffb070); Snd.play('roarThunder', e, { delay: .5, vol: 1.3, rate: .9 }); S.dead.push({ e, M, free: true, t: 0, y: e.y }); return;
  }
  const how = e.how, rock = e.type === 'golem' || e.type === 'gargoyle', M = e.model;
  if (how === 'ice' || rock && how !== 'night') { scene.remove(M.root); shatter(e, how === 'ice' ? 'ice' : 'stone'); return; }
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
const BOSS_ROAR = { gking: [['roarPoison', 1.05], ['horn', 1.2]], icegiant: [['roarIce', .7], ['stomp', .7]], lich: [['roarNight', .75], ['bone', .7]], salalord: [['roarFire', .85], ['clang', .7]], hunter: [['horn', .8], ['dieBig', .8]], warden: [['clang', .42], ['dieBig', .75]], iron: [['roarFire', .7], ['roarThunder', .75]] };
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
  const { e, t } = S.cine, k = smooth(0, .9, t) * smooth(CINE, CINE - .9, t), h = e.model.height, q = world.at(e.d + 1.2), dx = q.x - world.at(e.d - .4).x, dz = q.z - world.at(e.d - .4).z, l = Math.hypot(dx, dz) || 1, D = (2.6 + h * 1.3) * (camera.aspect < .95 ? 1.3 : 1) * (e.type === 'iron' ? 1.4 : 1);
  cineA.set(e.x + dx / l * D - dz / l * D * .34, 1.1 + h * .62, e.z + dz / l * D + dx / l * D * .34); cineB.set(cam.x, 0, cam.z).lerp(cineC.set(e.x, h * .56, e.z), k); camera.position.lerp(cineA, k); camera.lookAt(cineB);
}

// ---------- câmera no celular ----------
const fitP = V(0, 0, 0);
function fitTall() { // menor distância em que toca, pedras e ninho cabem na tela em pé
  const L = world.perches.map(p => [p.x, p.y + 1, p.z]); for (let d = CAVE - 1; d < world.len; d += 3) { const p = world.at(d); L.push([p.x, .5, p.z]); } L.push([world.nest.x + 1.9, 0, world.nest.z]);
  cam.z = 0; cam.x = 0; for (cam.dist = 20; cam.dist < 70; cam.dist += .75) { let ok = false; for (let i = 0; i < 4; i++) { lookGame(); camera.updateMatrixWorld(); let a = 9, b = -9, c = 9, e = -9; for (const q of L) { fitP.set(...q).project(camera); a = Math.min(a, fitP.y); b = Math.max(b, fitP.y); c = Math.min(c, fitP.x); e = Math.max(e, fitP.x); } ok = b < .84 && a > -.93 && c > -.94 && e < .94; const my = (a + b) / 2 + .045, mx = (c + e) / 2; cam.x -= my * cam.dist * .4; cam.z -= mx * cam.dist * .27; if (ok) break; } if (ok) break; }
  cam.home = { x: cam.x, z: cam.z }; cam.base = cam.dist;
}
const following = () => camera.aspect < .95 && S.screen === 'game' && store.follow !== false && !calm;
function followFight(dt) { // aproxima e segue a tropa durante a onda; mexer na câmera devolve o controle até a próxima onda
  if (!following() || cam.free || !cam.home) return; let x = cam.home.x, z = cam.home.z, dist = cam.base, L = S.running ? S.foes.filter(e => e.out) : [];
  if (L.length) { let a = 99, b = -99, c = 99, e = -99; for (const f of L) { a = Math.min(a, f.x); b = Math.max(b, f.x); c = Math.min(c, f.z); e = Math.max(e, f.z); } const far = Math.max((b - a + 11) / 41, (e - c + 9) / 25); dist = cam.base * Math.max(.6, Math.min(1, far)); const w = smooth(1, .7, dist / cam.base); x += ((a + b) / 2 - x) * w; z += ((c + e) / 2 - z) * w; }
  const k = 1 - Math.exp(-dt * 1.3); cam.x += (x - cam.x) * k; cam.z += (z - cam.z) * k; cam.dist += (dist - cam.dist) * k;
}
