// Quadros da história: uma cena 3D própria para cada página que não é a queda de um chefe (essa fica em TALES, cenas.js).
// Posições em relação ao ninho: x para a direita, z na direção da câmera. O texto cobre a parte de baixo da tela.
const QROAD = [[-27, -5], [-19, -9], [-12, -10], [-3, -9], [4, -8], [7, -4], [6, -.6]]; // chega por trás: nenhuma pedra na frente da câmera
const NIGHT = { sky: ['#0c1030', '#4a4a86'], fog: 0x2c2f58, sun: 0x8fa6ff, amb: 0x5a64a8, gnd: 0x1c1c38 }, DAWN = { sky: ['#5a86c8', '#ffd29a'], fog: 0xf0cba4, sun: 0xffdca4, amb: 0xd8dcff, gnd: 0x7a6a4a }, DUSK = { sky: ['#3a2f66', '#f08a5a'], fog: 0xb8788a, sun: 0xffb27a, amb: 0xb8a4dc, gnd: 0x54405a };
const CHAINRIG = () => { const L = []; for (const [x, z] of [[-1.9, 1.3], [1.9, 1.3], [-1.9, -1.5], [1.9, -1.5]]) { L.push(P(G_.cyl, 0x3c4152, V(x, .8, z), V(.12, 2.8, .12))); for (let i = 0; i < 9; i++) { const k = i / 8, p = V(x, 2, z).lerp(V(x * .28, .9, z * .3), k); p.y -= Math.sin(k * Math.PI) * .35; L.push(P(new THREE.TorusGeometry(.12, .035, 6, 12), 0x9aa3ad, p, 1, [i % 2 * 1.57, .5, 0])); } } return mesh(merge(L)); };
// põe um osso da pessoa numa direção do corpo (frente = +z); usado para sentar no dragão
function boneTo(M, a, b, dir) { const A = M.B[M.by[a]], B = M.B[M.by[b]], p = V(0, 0, 0), q = V(0, 0, 0), G = new THREE.Quaternion(), H = new THREE.Quaternion(); A.updateWorldMatrix(true, true); A.getWorldPosition(p); B.getWorldPosition(q); q.sub(p).normalize(); M.g.getWorldQuaternion(G); const w = dir.clone().normalize().applyQuaternion(G), t = new THREE.Quaternion().setFromUnitVectors(q, w); A.getWorldQuaternion(H); H.premultiply(t); A.parent.getWorldQuaternion(G); A.quaternion.copy(G.invert().multiply(H)); A.updateWorldMatrix(false, true); }
function sit(M) { if (!M.B) return; for (const [k, s] of [['l', 1], ['r', -1]]) { boneTo(M, 'thigh_' + k, 'calf_' + k, V(.75 * s, -.35, .75)); boneTo(M, 'calf_' + k, 'foot_' + k, V(.12 * s, -1, -.15)); } }

class Quadro {
  constructor() { this.t = 0; this.L = []; this.n = world.nest; this.cam = { at: [0, 1.6, 0], D: 11, el: .3, a: 0 }; }
  gy(x, z) { return Math.max(.08, world.height(x, z)); }
  put(root, x, z, yaw, o) { const X = this.n.x + x, Z = this.n.z + z; root.position.set(X, o.y !== undefined ? o.y : this.gy(X, Z) + (o.up || 0), Z); root.rotation.y = yaw; scene.add(root); }
  dragon(t, stage, x, z, yaw, o = {}) { const m = dragonModel(t, stage), a = { root: m.root, w: this.L.length * 1.7, end: () => dropModel(m.root) }; m.root.scale.setScalar(o.k || 1); this.put(m.root, x, z, yaw, o); a.y = m.root.position.y; a.go = (q, now) => { if (o.f) o.f(q, now, m, a); else m.animate(now + a.w, 0, .12, 0); }; this.L.push(a); return m; }
  mate(t, x, z, yaw, o = {}) { const M = mateModel(t), k = o.k || 1.15; M.root.scale.multiplyScalar(k); this.put(M.root, x, z, yaw, o); M.play(o.play || 'idle'); this.L.push({ root: M.root, end: () => M.root.parent && M.root.parent.remove(M.root), go: (q, now, dt) => { if (o.f) o.f(q, now, M, dt); M.tick(dt); if (o.bare && M.B) for (const h of M.B[M.by.hand_r].children) if (!h.isBone) h.visible = false; } }); return M; }
  rider(t, m, o = {}) { const M = mateModel(t); M.root.scale.multiplyScalar(o.k || .62); M.root.position.set(0, o.y || 1.05, o.z || .1); m.root.add(M.root); M.play('idle'); this.L.push({ root: M.root, end: () => m.root.remove(M.root), go: (q, now, dt) => { M.tick(dt); sit(M); } }); return M; }
  foe(t, tier, x, z, yaw, o = {}) { const M = enemyModel(t, tier), w = this.L.length; M.root.scale.setScalar(o.k || 1); this.put(M.root, x, z, yaw, o); this.L.push({ root: M.root, end: () => scene.remove(M.root), go: (q, now) => { if (o.f) o.f(q, now, M); else M.walk(Math.sin(now * 1.4 + w) * .1, 0, 0, 0, now); } }); return M; }
  add(m, x, z, yaw = 0, o = {}) { this.put(m, x, z, yaw, o); this.L.push({ root: m, end: () => scene.remove(m), go: o.f ? (q, now) => o.f(q, now, m) : null }); return m; }
  egg(x, z, k = 1.5, o = {}) { const m = eggMesh(); m.scale.setScalar(k); this.add(m, x, z, 0, { up: .3 * k, ...o }); m.rotation.z = Math.sin(x * 7) * .2; return m; }
  tick(dt) { if (!calm) this.t += dt; const now = performance.now() / 1000; for (const a of this.L) if (a.go) a.go(this.t, now, dt); if (this.fx && !calm) this.fx(dt, this.t); }
  look() { const c = this.cam, n = this.n, tall = camera.aspect < .95, t = this.t, e = smooth(0, 7, t), D = c.D * (tall ? c.tall || 1.45 : 1) * (1.28 - .12 * e), a = c.a + Math.sin(t * .15) * .09, X = n.x + c.at[0] + (tall ? c.tx || 0 : 0), Z = n.z + c.at[2], Y = c.at[1] + (c.hi ? 0 : this.gy(n.x, n.z)); const p = camera.position.set(X + Math.sin(a) * D, Y + c.el * D, Z + Math.cos(a) * D); if (!c.hi) p.y = Math.max(p.y, this.gy(p.x, p.z) + .8); camera.lookAt(X, Y - D * (canvas.clientHeight < 480 ? .2 : tall ? .1 : .13), Z); if (this.shake > 0 && !calm) { p.x += FX.r(this.shake * .3); p.y += FX.r(this.shake * .3); } }
  end() { for (const a of this.L.reverse()) a.end(); }
}
const nearQ = (q, x, z, r = 1) => ({ x: q.n.x + x + FX.r(r), z: q.n.z + z + FX.r(r) });
const roars = (from, gap, k = .9, w = 0) => (t, now, m, a) => { const u = (t - from) % gap, r = t > from && u < 1.8 ? Math.sin(u / 1.8 * Math.PI) : 0; m.animate(now + a.w, r > .25 ? 1 : 0, r * -.35 + .15 * (1 - r), Math.max(w, r * k)); };
const flies = (dx, dy, dz, amp = .25) => (t, now, m, a) => { const p = m.root.position; a.p ??= p.clone(); p.set(a.p.x + dx * t, a.p.y + dy * t + Math.sin(now * .9 + a.w) * amp, a.p.z + dz * t); m.animate(now + a.w, 0, 0, 1); };

const QUADROS = {
  intro: [
    { map: () => ({ ...MAPS[0], ...DAWN }), set(q) { // a Rainha no ninho, com os ovos sob as asas
      q.dragon('queen', 4, 0, -2.1, .12, { k: 1.45, f: roars(3.2, 9, .85, .32) });
      [['fire', -2.7, 1.5, .5], ['ice', 2.6, 1.7, -.5], ['poison', -3.7, .2, .9]].forEach(([t, x, z, y], i) => q.dragon(t, 0, x, z, y, { k: .7, f: (T, now, m, a) => { m.root.position.y = a.y + Math.abs(Math.sin(now * 5 + i * 2)) * .18 * (Math.sin(now * .8 + i * 2) > .2 ? 1 : 0); m.animate(now + a.w, 0, .1, 0); } }));
      q.cam = { at: [0, 2.3, -.8], D: 11.5, el: .16, a: -.18 }; q.fx = dt => { if (Math.random() < dt * 9) FX.emit({ ...nearQ(q, 0, 0, 5), y: .6 + Math.random() * 3 }, { x: .2, y: .35, z: 0 }, 3, .08, .04, 0xfff6c0, 0xffd25a, .8); };
    } },
    { map: () => ({ ...FORT, ...NIGHT }), hide: true, set(q) { // o Caçador e a Rainha acorrentada
      const m = q.dragon('queen', 4, -2.6, -.6, .75, { k: 1.35, f: (t, now, m) => { const s = Math.max(0, Math.sin(now * .8)) ** 6; m.animate(now, 0, .55 - s * .3, .1 + s * .35); } }); q.add(CHAINRIG(), -2.6, -.6, .75).scale.setScalar(1.2);
      q.foe('hunter', 2, 1.7, 1.2, -1.7, { k: .8 }); [[4, .1, -1.7], [4.6, 2.5, -2], [3.5, -1.7, -1.4]].forEach(([x, z, y]) => q.foe('soldier', 1, x, z, y, { k: .8 }));
      const T = [[.7, -2.2], [5.4, 1.1]]; for (const [x, z] of T) q.add(mesh(merge([rod(V(0, -.2, 0), V(0, 2.1, 0), .09, .07, 0x5b3d2a), P(G_.cyl, 0x3c4152, V(0, 2.2, 0), V(.17, .28, .17))])), x, z);
      q.cam = { at: [.5, 1.8, 0], D: 10.5, el: .2, a: .1, tall: 1.6 }; q.fx = dt => { for (const [x, z] of T) if (Math.random() < dt * 34) FX.emit({ ...nearQ(q, x, z, .07), y: q.gy(q.n.x + x, q.n.z + z) + 2.35 }, { x: FX.r(.15), y: 1.5, z: FX.r(.1) }, .6, .42, .05, 0xffd65a, 0xe0380a, 1.2); };
    } },
    { map: () => ({ ...MAPS[1], ...DUSK }), m: ['fire', 'thunder', 'night'], hide: true, set(q) { // ferreira, rei e ladra em volta da fogueira; o ninho vazio fica ao fundo
      q.n = { x: q.n.x - 6, z: q.n.z + 2 };
      q.mate('thunder', -.2, -.7, .05, { play: 'formal' }); q.mate('fire', -2.3, .6, 1.1, { play: 'talk' }); q.mate('night', 2.2, .5, -1.1, { play: 'idle' });
      q.add(mesh(merge([0, 1, 2, 3].map(i => rod(V(Math.sin(i * 1.57) * .55, .02, Math.cos(i * 1.57) * .55), V(-Math.sin(i * 1.57) * .1, .42, -Math.cos(i * 1.57) * .1), .09, .07, 0x5b3d2a)))), 0, 1.3);
      q.dragon('fire', 2, -9, -11, 1.4, { k: 1, y: 8.4, f: flies(.55, 0, .04) }); q.dragon('night', 2, -12, -13, 1.4, { k: 1, y: 10, f: flies(.55, 0, .04) }); // passam longe: os dragões que eles procuram
      q.cam = { at: [0, 1.5, .2], D: 8.6, el: .12, a: 0, tall: 1.5 }; q.fx = dt => { const y = q.gy(q.n.x, q.n.z + 1.3); for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) FX.emit({ ...nearQ(q, 0, 1.3, .16), y: y + .3 }, { x: FX.r(.2), y: 1.5, z: FX.r(.15) }, .7, .5, .05, 0xffd65a, 0xe0380a, 1.2); if (Math.random() < dt * 6) FX.emit({ ...nearQ(q, 0, 1.3, .2), y: y + .8 }, { x: FX.r(.4), y: 1.7, z: 0 }, 1.8, .05, .02, 0xffe08a, 0xff5a1a, 1.4); };
    } },
    { map: () => ({ ...MAPS[0], ...DUSK }), keep: true, set(q) { // três dragões guardam o ninho; no alto, a Rainha espera
      [['fire', -2.6, .9, -.5], ['poison', 2.5, 1, .5], ['ice', .1, -2.3, 0]].forEach(([t, x, z, y], i) => q.dragon(t, i === 2 ? 2 : 1, x, z, y, { k: i === 2 ? 1.15 : .95, f: roars(1.6 + i * 1.1, 9, .7) }));
      const s = q.dragon('queen', 4, -6.6, -8, .5, { k: 1.15, y: 2.6, f: (t, now, m) => m.animate(now, 0, .4, .12) }); const R = mesh(merge([P(G_.cyl, 0x4a4c58, V(0, -2.6, 0), V(2.3, 5.2, 2.3)), P(G_.cyl, 0x6a6d78, V(0, -.12, 0), V(2.6, .3, 2.6))])); q.add(R, -6.6, -8, 0, { y: 2.55 }); q.add(CHAINRIG(), -6.6, -8, .5, { y: 2.6 });
      q.cam = { at: [-1, 2, -1], D: 12, el: .2, a: .16, tall: 1.5, tx: -.6 };
    } },
  ],
  r5: [null, { map: () => ({ ...FORT, ...DAWN }), m: ['thunder', 'fire'], hide: true, set(q) { // a Rainha conta o que sabe
    q.dragon('queen', 4, 1.9, -1, -.72, { k: 1.5, f: (t, now, m) => m.animate(now, 0, .42 + Math.sin(now * .7) * .08, .1) }); q.mate('thunder', -2.6, 1.1, 1.9, { play: 'idle' }); q.mate('fire', -3.7, .2, 1.7, { play: 'talk' });
    const I = ironModel(); I.air = 1; I.root.scale.setScalar(.5); q.add(I.root, -5, -15, -1.3, { y: 7.5, f: (t, now, m) => { m.position.x = q.n.x - 3 - t * .5; m.position.y = 7.5 + t * .09 + Math.sin(now) * .2; I.walk(0, 0, 0, 0, now); } }); // o Caçador foge ao longe
    q.cam = { at: [-.6, 1.9, 0], D: 9.6, el: .16, a: .05, tall: 1.6 };
  } }],
  r6: [null, { map: () => ({ ...CUME, ...NIGHT }), hide: true, set(q) { // a fenda azul
    const N = 26, pt = i => { const k = i / N; return [-7 + k * 14, 1.6 + Math.sin(i * 1.9) * .55 + Math.sin(i * .7) * .7 - k * 1.4]; }, strip = (w, c, up, g) => { const p = [], ix = []; for (let i = 0; i <= N; i++) { const [x, z] = pt(i), h = w * Math.sin(i / N * Math.PI) ** .6 * (1 + Math.sin(i * 2.7) * .22); for (const s of [-1, 1]) { const X = q.n.x + x, Z = q.n.z + z + h * s; p.push(X, q.gy(X, Z) + up, Z); } if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix); const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(g), side: THREE.DoubleSide })); scene.add(m); q.L.push({ root: m, end: () => { scene.remove(m); G.dispose(); m.material.dispose(); }, go: g > 1 ? (t, now) => m.material.color.set(c).multiplyScalar(g * (.85 + Math.sin(now * 2.3) * .2)) : null }); };
    strip(1.15, 0x0a0c1c, .1, 1); strip(.72, 0x1c6ad0, .13, 1.1); strip(.36, 0x7ae6ff, .16, 2.2);
    const C = []; for (let i = 0; i < 26; i++) { const [x, z] = pt(2 + i % 23), s = i % 2 ? 1 : -1, h = .5 + (i * 7 % 5) * .24; C.push(blade(CRYSTAL, V(x, -.2, z + s * .95), V(x + Math.sin(i) * .25, h, z + s * (1.05 + h * .25)), .16, .16, i % 3 ? 0x5ac8ff : 0xb0f0ff, V(0, 0, 1), 2)); } q.add(mesh(merge(C)), 0, 0);
    [[-3, 1.7], [.4, 1.1], [3.3, .6]].forEach(([x, z], i) => q.foe('wraith', 2, x, z, i * .4 - .4, { k: 1.1, f: (t, now, M) => { M.root.position.y = -2.6 + 3.6 * smooth(1.5 + i * 1.2, 5 + i * 1.2, calm ? 20 : t) + Math.sin(now * 1.3 + i) * .15; M.walk(now * 2, 0, 0, 0, now); } }));
    q.dragon('thunder', 3, -4.2, -2.2, .7, { k: 1.25, f: roars(2.5, 8, .8) }); q.dragon('fire', 3, 3.6, -2.6, -.5, { k: 1.25, f: roars(4, 8, .8) }); q.shake = .25;
    q.cam = { at: [0, 1.4, .2], D: 12, el: .34, a: -.08, tall: 1.4 }; q.fx = (dt, t) => { q.shake = Math.max(0, .25 - t * .05); if (Math.random() < dt * 40) { const [x, z] = pt(2 + Math.random() * (N - 4) | 0); FX.emit({ ...nearQ(q, x, z, .2), y: .3 }, { x: FX.r(.2), y: 1.6 + Math.random(), z: 0 }, 1.8, .14, .03, 0xe0ffff, 0x3a9aff, 1.3); } };
  } }],
  r7: [null, { map: () => ({ ...COVIL, sky: ['#160610', '#7a2430'], fog: 0x4a2028, sun: 0xffa890, amb: 0x9a7484 }), m: ['steel'], hide: true, set(q) { // lembrança: o Caçador, o companheiro e a sombra do Devorador
    q.foe('devourer', 2, 2.6, -5.4, -.35, { k: 1.05, up: .3, f: (t, now, M) => { M.walk(0, t > 2 && t % 8 < 2.4 ? 1 : 0, 0, 0, now); } }); q.mate('steel', -1.7, 1.7, 2.6, { play: 'idle', k: 1.15 });
    q.dragon('steel', 3, -3.9, .5, 2, { k: 1.15, f: (t, now, m) => m.animate(now, 0, .5, 0) }); for (const [x, z] of [[.2, 1.6], [.9, 2.1], [1.6, 1.5]]) q.egg(x, z, 1);
    q.cam = { at: [-.6, 2.4, -.6], D: 11.5, el: .14, a: -.12, tall: 1.55 }; q.fx = dt => { if (Math.random() < dt * 16) FX.emit({ ...nearQ(q, 1, -4, 5), y: .4 }, { x: .1, y: .8, z: .1 }, 2.6, .5, 1.3, 0x5a1a24, 0x1a060c, 0, 0, 1); };
  } }],
  end: [null,
    { map: () => ({ ...COVIL, sky: ['#3a2a4a', '#f0a07a'], fog: 0xc08a80, sun: 0xffd2ac, amb: 0xe0c8dc }), m: ['steel'], hide: true, set(q) { // sem armas, diante da Rainha
      q.dragon('queen', 4, 2.5, -1, -.8, { k: 1.45, f: (t, now, m) => m.animate(now, 0, .38 + Math.sin(now * .6) * .07, .15) }); q.mate('steel', -1.5, 1.3, 2, { play: 'formal', bare: true });
      q.dragon('steel', 4, -4.4, -1.6, .9, { k: 1.25, f: (t, now, m, a) => { const k = calm ? 1 : smooth(1, 3.6, t); m.root.position.y = a.y + (1 - k) * 7; m.root.position.x = q.n.x - 4.4 - (1 - k) * 5; if (k === 1 && !a.on) { a.on = true; if (!calm) { dust(m.root.position); Snd.play('land', null, { rate: .85 }); } } m.animate(now, 0, .25, 1 - smooth(.8, 1, k)); } }); for (const [x, z] of [[.1, 2], [.8, 2.4], [-3.2, 2.4]]) q.egg(x, z, 1);
      q.cam = { at: [-.7, 2, -.2], D: 11, el: .18, a: .06, tall: 1.6 };
    } },
    { map: () => ({ ...MAPS[1], ...DAWN }), m: ['steel', 'fire', 'thunder', 'night', 'ice'], hide: true, set(q) { // a volta para casa, com o sol nascendo
      [['steel', 4, 0, 0, 1.15], ['fire', 3, -3.3, 1.3, 1], ['thunder', 3, -3.6, -2.4, 1], ['night', 3, -6.8, .2, .95], ['ice', 3, -7.4, -3.6, .95]].forEach(([t, s, x, z, k], i) => { const m = q.dragon(t, s, x + 2.6, z, 1.2, { k: k * 1.15, y: 12 + [0, -.7, .8, .5, 1.5][i], f: flies(0, 0, 0, .3) }); q.rider(t, m, { y: { night: .28, steel: 1.22, ice: 1.02, thunder: 1.12 }[t] }); const e = eggMesh(); e.scale.setScalar(.85); e.position.set(0, -.12, .35); m.root.add(e); });
      q.cam = { at: [-1.2, 12.9, -.6], D: 14, el: .14, a: .3, hi: true, tall: 1.6, tx: 1.4 }; q.fx = dt => { if (Math.random() < dt * 26) FX.emit({ x: q.n.x + 9, y: 9 + Math.random() * 7, z: q.n.z + FX.r(7) }, { x: -9, y: 0, z: -3 }, 2.2, .16, .3, 0xffffff, 0xffe6c8, .2); };
    } },
    { map: () => ({ ...MAPS[0], ...DAWN }), m: ['fire', 'poison', 'ice', 'steel'], set(q) { // a serra inteira em volta da Rainha
      q.dragon('queen', 4, 0, -2, 0, { k: 1.45, f: (t, now, m) => { const b = calm ? 1 : smooth(2.2, 4, t) * (1 - smooth(6.5, 8, t)); m.animate(now, 0, .12 + b * .75, .3 * (1 - b)); } });
      [['fire', -4.3, -1.6, .5], ['ice', 4.3, -1.6, -.5], ['thunder', -6.6, -3.4, .5], ['night', 6.6, -3.4, -.5]].forEach(([t, x, z, y], i) => q.dragon(t, 3, x, z, y, { k: 1.1, f: roars(5 + i * .5, 11, .8) })); [['poison', -2.5, 1.7, .4], ['wind', 2.4, 1.9, -.4], ['tide', 3.6, .9, -.6]].forEach(([t, x, z, y]) => q.dragon(t, 0, x, z, y, { k: .68 }));
      q.mate('fire', -3.8, 1.3, .5, { play: 'dance' }); q.mate('ice', 4.9, .9, -.5, { play: 'idle' }); q.mate('poison', -5, .6, .6, { play: 'talk' });
      ['twin', 'wind'].forEach((t, i) => q.dragon(t, 3, 0, 0, 0, { k: .7, f: (T, now, m) => { const a = T * .3 + i * 3.1; m.root.position.set(q.n.x + Math.cos(a) * 8, 7.4 + i, q.n.z - 9 + Math.sin(a) * 5); m.root.rotation.y = Math.atan2(-Math.sin(a) * 8, Math.cos(a) * 5); m.animate(now + i, 0, 0, 1); } }));
      q.cam = { at: [0, 2.5, -.8], D: 13, el: .16, a: 0, tall: 1.5 };
    } },
  ],
  r8: [
    { map: () => ({ ...MAPS[0], ...DAWN }), set(q) { // os filhotes dormem em volta da Rainha, e nenhum acorda
      q.dragon('queen', 4, 0, -2.2, .1, { k: 1.45, f: (t, now, m) => m.animate(now, 0, .62 + Math.sin(now * .6) * .06, .22) });
      [['fire', -2.7, 1.4, .5], ['ice', 2.6, 1.6, -.5], ['poison', -1.1, 2.4, .2], ['thunder', 1.1, 2.7, -.3], ['tide', 3.9, .3, -.8]].forEach(([t, x, z, y], i) => q.dragon(t, 0, x, z, y, { k: .72, f: (T, now, m, a) => { m.root.position.y = a.y - .12; m.root.rotation.z = (i % 2 ? 1 : -1) * .5; m.animate(now * .25 + a.w, 0, .9, 0); } }));
      q.cam = { at: [0, 2, -.4], D: 11, el: .2, a: -.12 }; q.fx = dt => { if (Math.random() < dt * 7) FX.emit({ ...nearQ(q, 0, 1.6, 3.6), y: .7 }, { x: .5, y: .9, z: -.2 }, 3.4, .13, .03, 0xffffff, 0x9ac0ff, 1.2); }; // os sonhos sobem e vão embora
    } },
    { map: () => ({ ...CAP2.mapas[0], ...DUSK }), m: ['fire', 'steel'], hide: true, set(q) { // na entrada da mata
      q.dragon('queen', 4, 3.2, -1.4, -.75, { k: 1.4, f: (t, now, m) => m.animate(now, 0, .3 + Math.sin(now * .7) * .08, .12) }); q.mate('fire', -1.6, 1.3, 2, { play: 'talk' }); q.mate('steel', -2.9, .6, 1.6, { play: 'idle' });
      q.dragon('fire', 3, -4.9, -1.6, 1, { k: 1.15, f: roars(4, 9, .6) }); q.cam = { at: [-.4, 1.9, 0], D: 10.6, el: .15, a: .06, tall: 1.6 };
      q.fx = dt => { if (Math.random() < dt * 9) FX.emit({ ...nearQ(q, 0, -4, 8), y: .6 + Math.random() * 3 }, { x: FX.r(.4), y: .2, z: 0 }, 3, .1, .1, 0xf0ff9a, 0x9ad04a, 1.5); };
    } },
  ],
  r9: [null, { map: () => ({ ...CAP2.mapas[0], ...DAWN }), m: ['root', 'fire'], hide: true, set(q) { // Embla e o ovo que sonha alto
    q.mate('root', .5, 1.3, -.35, { play: 'talk', k: 1.25 }); q.egg(1.7, 1.9, 1.7); q.mate('fire', -1.9, 1.5, 1.2, { play: 'idle' }); q.dragon('root', 1, 3.6, -1.2, -.7, { k: 1.25 }); q.dragon('fire', 3, -4.2, -1.8, .8, { k: 1.2, f: roars(4, 10, .5) });
    q.cam = { at: [-.2, 1.6, .2], D: 9.2, el: .15, a: .05, tall: 1.55 }; q.fx = dt => { if (Math.random() < dt * 10) FX.emit({ ...nearQ(q, 1.7, 1.9, .3), y: 1 }, { x: FX.r(.2), y: 1, z: 0 }, 2, .12, .03, 0xffffff, 0x9aff8a, 1.3); };
  } }],
  r11: [null, { map: () => ({ ...CAP2.mapas[2] }), m: ['sand', 'root'], hide: true, set(q) { // Hakon e o mapa cheio de riscos
    q.mate('sand', .4, 1.4, -.3, { play: 'talk', k: 1.25, bare: true }); q.mate('root', -2.1, 1.4, 1.3, { play: 'idle' }); q.dragon('sand', 2, 3.4, -.9, -.6, { k: 1.2, f: roars(3.5, 9, .6) }); q.dragon('root', 3, -4.6, -1.8, .8, { k: 1.15 }); q.egg(1.9, 1.9, 1.4);
    const J = mesh(merge([0, 1, 2, 3, 4].flatMap(i => { const x = -1 + i * .55, z = (i % 2) * .5; return [turn([[.1, 0], [.24, .16], [.27, .36], [.16, .55], [.11, .64], [.15, .7]], 1, [0xb8683c, 0xd08a50][i % 2], .02).rotateZ(i === 3 ? 1.35 : 0).translate(x, i === 3 ? .24 : -.03, z), P(new THREE.TorusGeometry(.2, .016, 6, 24).rotateX(Math.PI / 2), 0xe2b13c, V(x, .5, z), i === 3 ? .01 : 1)]; }))); q.add(J, -.6, 3, 0); // jarros vazios
    q.cam = { at: [-.2, 1.6, .3], D: 9.6, el: .16, a: -.05, tall: 1.55 }; q.fx = dt => { if (Math.random() < dt * 22) FX.emit({ x: q.n.x - 8, y: .3 + Math.random() * 2.5, z: q.n.z + FX.r(6) }, { x: 5, y: .1, z: 0 }, 3, .12, .3, 0xffe8b8, 0xc89a5a, 0); };
  } }],
  r12: [null, { map: () => ({ ...CAP2.mapas[4] }), hide: true, set(q) { // lembrança: o rei vela o filhote que não acordou
    q.foe('sleepless', 2, 1.9, -.6, -.85, { k: 1.05, f: (t, now, M) => { M.walk(0, 0, 0, 0, now); } }); q.dragon('ice', 0, -.6, 1.4, 1, { k: .85, f: (t, now, m, a) => { m.root.position.y = a.y - .12; m.root.rotation.z = .5; m.animate(0, 0, .95, 0); } });
    q.add(mesh(merge(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, r = 2 + (i % 3) * .35, h = .3 + (i * 7 % 5) * .08; return [P(G_.cyl, 0xf4ecd8, V(Math.cos(a) * r, h / 2, Math.sin(a) * r), V(.07, h, .07)), P(G_.ball, 0xffc860, V(Math.cos(a) * r, h + .07, Math.sin(a) * r), V(.04, .085, .04), null, 2)]; }).flat())), -.4, 1.2);
    q.cam = { at: [.3, 1.8, 0], D: 9.6, el: .2, a: -.1, tall: 1.55 }; q.fx = dt => { if (Math.random() < dt * 10) FX.emit({ ...nearQ(q, -.4, 1.2, 2.2), y: .6 }, { x: 0, y: .7, z: 0 }, 2, .07, .02, 0xfff0c0, 0xffa030, 1.3); };
  } }],
  end2: [null,
    { map: () => ({ ...CAP2.mapas[4], sky: ['#2a3a7a', '#e8b8c8'], fog: 0x9a94c0 }), m: ['root', 'sand', 'aurora'], hide: true, set(q) { // os jarros quebram e os sonhos sobem
      q.dragon('aurora', 4, 2.6, -1.4, -.6, { k: 1.3, f: roars(2.4, 8, .85) }); q.dragon('queen', 4, -3, -1.8, .7, { k: 1.35, f: roars(4.2, 9, .7) }); q.mate('root', -1, 1.6, .5, { play: 'dance' }); q.mate('sand', .4, 1.9, -.2, { play: 'talk', bare: true }); q.mate('aurora', 1.9, 1.5, -.5, { play: 'formal' });
      q.cam = { at: [0, 2.6, -.4], D: 11.5, el: .1, a: 0, tall: 1.5 }; q.fx = dt => { for (let i = 0; i < 2; i++) if (Math.random() < dt * 60) FX.emit({ ...nearQ(q, 0, -.6, 6), y: .4 }, { x: FX.r(.4), y: 1.8 + Math.random(), z: 0 }, 3.6, .16, .05, 0xffffff, [0xffd98a, 0x9ac8ff, 0xffa0d0][i + (Math.random() * 2 | 0)], 1.5); };
    } },
    { map: () => ({ ...MAPS[0], ...DAWN }), m: ['fire', 'root', 'sand', 'steel'], set(q) { // todos acordados, e ninguém dorme mais
      q.dragon('queen', 4, 0, -2.3, 0, { k: 1.45, f: (t, now, m) => m.animate(now, 0, .3 + Math.max(0, Math.sin(now * 1.3)) * .25, .25) });
      [['fire', -2.8, 1.5], ['ice', 2.7, 1.7], ['poison', -1.3, 2.5], ['thunder', 1.2, 2.8], ['tide', 4, .5], ['root', -4.1, .4], ['sand', .1, 1.6]].forEach(([t, x, z], i) => q.dragon(t, 0, x, z, 0, { k: .74, f: (T, now, m, a) => { const u = now * (4 + i % 3) + i * 2; m.root.position.y = a.y + Math.abs(Math.sin(u)) * .34; m.root.rotation.y = Math.sin(now * .9 + i * 1.7) * 1.6; m.animate(now + a.w, 0, 0, .5); } }));
      q.dragon('root', 4, -5.4, -2.8, .6, { k: 1.15, f: roars(3, 9, .8) }); q.dragon('sand', 4, 5.4, -2.8, -.6, { k: 1.15, f: roars(4, 9, .8) }); q.mate('root', -5.2, 1.2, .6, { play: 'dance' }); q.mate('sand', 5.4, 1.2, -.6, { play: 'dance', bare: true });
      q.cam = { at: [0, 2.3, -.4], D: 13, el: .16, a: 0, tall: 1.5 };
    } },
  ],
  r13: [
    { map: () => ({ ...MAPS[0], ...DUSK }), m: ['fire'], set(q) { // a Rainha chama os filhotes, e falta um
      q.dragon('queen', 4, 0, -2.2, .15, { k: 1.45, f: roars(2, 6, .7) }); [['fire', -2.6, 1.5, .6], ['ice', 2.6, 1.6, -.6], ['poison', -1.1, 2.5, .2], ['sand', 1.3, 2.7, -.3]].forEach(([t, x, z, y]) => q.dragon(t, 0, x, z, y, { k: .74 })); q.mate('fire', 4.3, .9, -.9, { play: 'idle' });
      const E = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(CRYG, CRYM()); m.rotation.y = -Math.PI / 2; return q.add(m, 0, 0, 0); }); q.cam = { at: [0, 2.1, -.4], D: 11.4, el: .2, a: -.1 }; q.fx = (dt, t) => E.forEach((m, i) => { const k = ((t * .28 + i / 4) % 1); m.position.set(q.n.x + 1 + k * 9, 3 + k * 3, q.n.z - 2.2 - k * 3); m.rotation.set(0, 0, 0); m.scale.setScalar(.4 + k * 3); m.material.uniforms.k.value = (1 - k) * .5 * (i === 3 ? .15 : 1); });
    } },
    { map: () => ({ ...CAP3.mapas[0], ...DAWN }), m: ['sand', 'root'], hide: true, set(q) { // na beira do mapa
      q.dragon('queen', 4, 3, -1.5, -.7, { k: 1.4, f: (t, now, m) => m.animate(now, 0, .25 + Math.sin(now * .7) * .08, .15) }); q.mate('sand', -1.7, 1.4, 1.8, { play: 'talk', bare: true }); q.mate('root', -3, .8, 1.5, { play: 'idle' }); q.dragon('sand', 3, -5, -1.7, .9, { k: 1.15, f: roars(4, 9, .5) }); q.cam = { at: [-.4, 1.9, 0], D: 10.8, el: .14, a: .06, tall: 1.6 };
      q.fx = dt => { if (Math.random() < dt * 12) FX.emit({ x: q.n.x - 8, y: .4 + Math.random() * 2.5, z: q.n.z + FX.r(6) }, { x: 4, y: .1, z: 0 }, 3, .1, .25, 0xffe0c0, 0xc88a60, 0); };
    } },
  ],
  r14: [null, { map: () => ({ ...CAP3.mapas[0] }), m: ['echo', 'sand'], hide: true, set(q) { // Eyvind, a trompa e o ovo que repete
    q.mate('echo', .5, 1.4, -.3, { play: 'talk', k: 1.25 }); q.egg(1.8, 1.9, 1.7); q.mate('sand', -1.9, 1.5, 1.2, { play: 'idle', bare: true }); q.dragon('echo', 1, 3.7, -1.1, -.7, { k: 1.3, f: roars(2.5, 6, .5) }); q.dragon('thunder', 3, -4.4, -1.8, .8, { k: 1.15 });
    const E = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 6, 40).rotateX(Math.PI / 2), CRYM()); return q.add(m, 1.8, 1.9, 0); }); q.cam = { at: [-.1, 1.6, .2], D: 9.4, el: .16, a: .05, tall: 1.55 }; q.fx = (dt, t) => E.forEach((m, i) => { const k = (t * .5 + i / 3) % 1; m.scale.setScalar(.4 + k * 2); m.position.y = q.gy(m.position.x, m.position.z) + .5 + k * .5; m.material.uniforms.k.value = (1 - k) * .6; });
  } }],
  r15: [null, { map: () => ({ ...CAP3.mapas[1] }), m: ['magma', 'steel'], hide: true, set(q) { // Gudrun tira o ovo da fornalha
    q.mate('magma', .5, 1.4, -.3, { play: 'talk', k: 1.25 }); q.egg(1.9, 1.9, 1.7); q.mate('steel', -2, 1.4, 1.2, { play: 'idle' }); q.dragon('magma', 1, 3.8, -1.1, -.7, { k: 1.3 }); q.dragon('tide', 3, -4.6, -1.8, .8, { k: 1.15, f: roars(4, 9, .6) });
    q.add(mesh(merge([turn([[.95, 0], [.9, .5], [.62, 1.1], [.36, 1.5], [.34, 2.1]], 1, 0x4a3a3e, .05), P(G_.ball2, 0xff8a24, V(0, .42, .74), V(.36, .34, .2), null, 2), P(new THREE.TorusGeometry(.38, .09, 8, 22), 0x2a2026, V(0, .42, .82))])), 2.1, -.2, -.3);
    q.cam = { at: [0, 1.6, .2], D: 9.6, el: .16, a: -.05, tall: 1.55 }; q.fx = dt => { if (Math.random() < dt * 24) FX.emit({ ...nearQ(q, 2, .6, .6), y: .6 }, { x: FX.r(.6), y: 1.8, z: .3 }, 1.6, .1, .03, 0xffd07a, 0xff4a10, 1.5); };
  } }],
  r17: [null, { map: () => ({ ...CAP3.mapas[4], ...NIGHT }), hide: true, set(q) { // lembrança: o primeiro dragão, sozinho com um ninho vazio
    q.foe('first', 2, .6, -1.6, -.3, { k: .95, f: (t, now, M) => { M.air = 0; M.walk(0, 0, 0, 0, now * .35); } }); q.cam = { at: [.2, 2.4, -.6], D: 12.5, el: .16, a: -.12, tall: 1.5 };
    q.fx = dt => { if (Math.random() < dt * 16) FX.emit({ ...nearQ(q, 0, -1, 7), y: 5 + Math.random() * 2 }, { x: FX.r(.15), y: -.5, z: 0 }, 5, .1, .04, 0xffffff, 0xffe09a, 1.4); };
  } }],
  r18: [
    { map: () => ({ ...MAPS[0], sky: ['#3c4478', '#c8a0a8'], fog: 0x8a86a8, sun: 0xc8b0c0, amb: 0x8c94c8, gnd: 0x3c3a58 }), set(q) { // o galo canta, e o sol demora
      q.dragon('queen', 4, 2.4, -2.4, -.3, { k: 1.4, f: (t, now, m) => m.animate(now, 0, .2 + Math.sin(now * .7) * .08, .1) }); q.dragon('fire', 0, -1.4, 2.1, .6, { k: .74 }); q.dragon('ice', 0, .4, 2.6, -.2, { k: .74 }); q.dragon('magma', 0, -2.9, 1.2, .9, { k: .74 }); q.mate('fire', -4.2, 1, .8, { play: 'idle' }); q.mate('echo', 4.6, 1.3, -.8, { play: 'idle', bare: true });
      q.cam = { at: [-.6, 2.4, -.4], D: 11.8, el: .15, a: .12, tall: 1.5 };
    } },
    { map: () => ({ ...MAPS[0], ...DUSK }), m: ['aurora'], set(q) { // a Rainha com os filhotes nas patas, e O Primeiro sabe de onde ele vem
      q.dragon('queen', 4, 2.6, -1.4, -.5, { k: 1.4, f: (t, now, m) => m.animate(now, 0, .3 + Math.sin(now * .6) * .06, .08) }); [['fire', 1.5, 1.1, .8], ['tide', 3, 1.5, -.4], ['sand', 4.3, .6, -1]].forEach(([t, x, z, y]) => q.dragon(t, 0, x, z, y, { k: .74, f: (T, now, m, a) => m.animate(now * .3 + a.w, 0, .45, 0) })); q.foe('first', 2, -3.3, -2.6, .6, { k: .92, f: (t, now, M) => { M.air = 0; M.walk(0, 0, 0, 0, now * .4); } }); q.mate('aurora', -.6, 1.8, .4, { play: 'talk' }); q.cam = { at: [-.2, 2.3, -.5], D: 12.4, el: .16, a: -.08, tall: 1.5 };
    } },
  ],
  r19: [null, { map: () => ({ ...CAP4.mapas[0] }), m: ['mirror', 'echo'], hide: true, set(q) { // Vidar, o escudo e o dragão que imita
    q.mate('mirror', .4, 1.4, -.25, { play: 'talk', k: 1.25 }); q.egg(1.8, 1.9, 1.6); q.dragon('mirror', 2, 3.8, -1, -.7, { k: 1.25, f: roars(2.5, 7, .5) }); q.dragon('steel', 2, -4.3, -1.6, .8, { k: 1.15, f: roars(2.9, 7, .5) }); q.mate('echo', -2, 1.4, 1.1, { play: 'idle', bare: true }); q.cam = { at: [0, 1.7, .2], D: 9.6, el: .15, a: .05, tall: 1.55 };
    q.fx = dt => { if (Math.random() < dt * 12) FX.emit({ ...nearQ(q, 3.4, -.6, 1.8), y: .6 + Math.random() * 2.4 }, { x: 0, y: .25, z: 0 }, .9, .13, .02, 0xffffff, 0xd8c8ff, 1.7); };
  } }],
  r20: [null, { map: () => ({ ...CAP4.mapas[1] }), m: ['sun', 'mirror'], hide: true, set(q) { // Solveig encontra o ovo do sol
    q.mate('sun', .6, 1.4, -.25, { play: 'dance', k: 1.25 }); q.egg(1.9, 1.8, 1.8); q.mate('mirror', -2, 1.4, 1.1, { play: 'idle' }); q.dragon('sun', 1, 3.9, -1.1, -.7, { k: 1.35, f: roars(3, 7, .6) }); q.dragon('mirror', 3, -4.5, -1.7, .8, { k: 1.15 }); q.cam = { at: [0, 1.7, .2], D: 9.8, el: .15, a: -.05, tall: 1.55 };
    q.fx = dt => { if (Math.random() < dt * 26) FX.emit({ ...nearQ(q, 1.9, 1.8, .7), y: .5 }, { x: FX.r(.3), y: 1.3, z: 0 }, 1.4, .13, .03, 0xffffff, 0xffc840, 1.7); };
  } }],
  r22: [null, { map: () => ({ ...MAPS[0], ...NIGHT }), set(q) { // lembrança: ele passa por cima das casas e ninguém acorda
    [['fire', -2.2, 1.5, .8], ['ice', 1.2, 2.2, -.5], ['root', 3.2, 1.2, -.9]].forEach(([t, x, z, y]) => q.dragon(t, 0, x, z, y, { k: .8, f: (T, now, m, a) => m.animate(now * .3 + a.w, 0, .5, 0) })); q.dragon('queen', 4, -4.6, -2.2, .6, { k: 1.25, f: (t, now, m) => m.animate(now * .4, 0, .5, 0) });
    q.foe('eclipse', 2, 4.5, -7, -1.1, { k: .72, up: 3.6, f: (t, now, M) => { M.air = 1; M.root.position.x -= .006; M.walk(0, 0, 0, 0, now); } }); q.cam = { at: [0, 3, -1], D: 13.5, el: .1, a: 0, tall: 1.5 }; q.fx = dt => { if (Math.random() < dt * 14) FX.emit({ ...nearQ(q, 0, -3, 8), y: 5 + Math.random() * 3 }, { x: 0, y: -.1, z: 0 }, 3, .09, .03, 0xffffff, 0xa8b8ff, 1.4); };
  } }],
  end4: [null,
    { map: () => ({ ...CAP4.mapas[4], ...NIGHT }), m: ['echo'], hide: true, set(q) { // os filhotes acordados fazem companhia
      q.foe('eclipse', 2, 2.8, -2.2, -.75, { k: .92, f: (t, now, M) => { M.air = 0; M.down = .3 * (1 - smooth(4, 8, t)); M.walk(0, 0, 0, 0, now * .5); } }); [['fire', -.6, 1.1, 1], ['echo', -1.9, 1.9, 1.1], ['ice', .5, 2.4, .9], ['magma', -3, .8, 1.2], ['root', -.9, 3, 1.3], ['night', 1.5, 1.6, .6], ['sun', -2.3, -.2, 1.2]].forEach(([t, x, z, y], i) => q.dragon(t, 0, x, z, y, { k: .74, f: (T, now, m, a) => { const c = Math.max(0, Math.sin(now * .5 + i * 1.9) - .7) * 3; m.animate(now * .7 + a.w, c > .5 ? 1 : 0, -.25, 0); } })); q.dragon('queen', 4, -5.4, -1.8, .9, { k: 1.25, f: (t, now, m) => m.animate(now, 0, .1, .05) }); q.cam = { at: [-.6, 2.3, -.3], D: 12.4, el: .17, a: .04, tall: 1.5 };
      q.fx = dt => { if (Math.random() < dt * 12) FX.emit({ ...nearQ(q, 0, 0, 5), y: .4 + Math.random() * 2 }, { x: 0, y: .3, z: 0 }, 2.4, .1, .03, 0xffffff, 0xffd890, 1.5); };
    } },
    { map: () => ({ ...MAPS[0], sky: ['#6a9ae0', '#ffc070'], fog: 0xffcf90, sun: 0xffc468, amb: 0xffe6cc, gnd: 0x8a6a44 }), m: ['sun', 'mirror', 'fire', 'echo'], set(q) { // a primeira manhã
      q.foe('eclipse', 2, 3.6, -3.6, -.4, { k: .86, f: (t, now, M) => { M.air = 0; M.walk(0, t > 3 && t % 9 < 2 ? 1 : 0, 0, 0, now * .6); } }); q.dragon('queen', 4, -3.4, -3, .3, { k: 1.35, f: roars(4, 9, .8) }); q.dragon('sun', 3, .2, -3.4, 0, { k: 1.1, f: roars(2, 9, .9) });
      [['mirror', -2.7, 1.5], ['sun', 2.7, 1.7], ['fire', -1.3, 2.5], ['echo', 1.2, 2.8], ['root', 4, .5], ['magma', -4.1, .4], ['ice', .1, 1.6]].forEach(([t, x, z], i) => q.dragon(t, 0, x, z, 0, { k: .74, f: (T, now, m, a) => { const u = now * (4 + i % 3) + i * 2; m.root.position.y = a.y + Math.abs(Math.sin(u)) * .34; m.root.rotation.y = Math.sin(now * .9 + i * 1.7) * 1.6; m.animate(now + a.w, 0, 0, .5); } }));
      q.mate('sun', -5.3, 1.2, .6, { play: 'dance' }); q.mate('mirror', 5.5, 1.2, -.6, { play: 'dance' }); q.cam = { at: [0, 2.5, -.4], D: 13, el: .15, a: 0, tall: 1.5 }; q.fx = (dt, t) => { if (Math.random() < dt * 34) FX.emit({ ...nearQ(q, 0, -2, 7), y: .4 }, { x: 0, y: .9, z: 0 }, 3, .12, .03, 0xffffff, 0xffd060, 1.6); };
    } },
  ],
  end3: [null,
    { map: () => ({ ...CAP3.mapas[4] }), m: ['echo'], hide: true, set(q) { // o Eco repete o nome
      q.foe('first', 2, 2.9, -1.5, -.85, { k: .95, f: (t, now, M) => { M.air = 0; M.down = .35 * (1 - smooth(5, 8, t)); M.walk(0, 0, 0, 0, now * .5); } }); q.dragon('echo', 3, -2.5, .5, 1.2, { k: 1.2, f: roars(2.2, 9, .55) }); q.mate('echo', -4, 1.4, 1.2, { play: 'idle' });
      const E = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(CRYG, CRYM()); return q.add(m, 0, 0, 0); }); q.cam = { at: [0, 2.2, -.4], D: 11.8, el: .15, a: 0, tall: 1.5 }; q.fx = (dt, t) => { E.forEach((m, i) => { const k = Math.min(1, Math.max(0, (t - 2.5 - i * .4) * .4)); m.position.set(q.n.x - 1.8 + k * 3.6, 1.9 + k * .8, q.n.z + .3 - k * 1.4); m.rotation.set(0, 1.15, 0); m.scale.setScalar(.3 + k * 1.1); m.material.uniforms.k.value = Math.sin(k * Math.PI) * .9; }); if (t > 5 && Math.random() < dt * 40) FX.emit({ ...nearQ(q, 2.9, -1.5, 1.6), y: .6 }, { x: FX.r(.4), y: 1.6, z: 0 }, 3, .14, .04, 0xffffff, 0xffd890, 1.5); };
    } },
    { map: () => ({ ...MAPS[0], ...DUSK }), m: ['echo', 'magma', 'fire', 'steel'], set(q) { // todos em casa, e um a mais
      q.foe('first', 2, -2.6, -3.4, .35, { k: .95, f: (t, now, M) => { M.air = 0; M.walk(0, 0, 0, 0, now * .5); } }); q.dragon('queen', 4, 3, -2.6, -.3, { k: 1.4, f: roars(3, 9, .7) });
      [['echo', -2.8, 1.5], ['magma', 2.7, 1.7], ['fire', -1.3, 2.5], ['ice', 1.2, 2.8], ['root', 4, .5], ['sand', -4.1, .4], ['night', .1, 1.6]].forEach(([t, x, z], i) => q.dragon(t, 0, x, z, 0, { k: .74, f: (T, now, m, a) => { const u = now * (4 + i % 3) + i * 2; m.root.position.y = a.y + Math.abs(Math.sin(u)) * .34; m.root.rotation.y = Math.sin(now * .9 + i * 1.7) * 1.6; m.animate(now + a.w, 0, 0, .5); } }));
      q.mate('echo', -5.2, 1.2, .6, { play: 'dance' }); q.mate('magma', 5.4, 1.2, -.6, { play: 'dance' }); q.cam = { at: [0, 2.3, -.4], D: 13, el: .16, a: 0, tall: 1.5 };
    } },
  ],
};

function quadro(key, i) { // monta a página; os amigos da próxima já começam a carregar
  const Q = QUADROS[key][i], next = QUADROS[key][i + 1]; clearTale(); UI.menuMap = { ...Q.map(), pts: QROAD, flat: true }; loadWorld(UI.menuMap);
  S.screen = 'menu'; S.view = 'story'; S.show = null; S.kidsOn = false; document.body.className = 'menu'; document.body.dataset.tale = key; for (const p of world.perches) p.ring.visible = false; if (world.queen) world.queen.root.visible = world.chains.visible = false;
  if (Q.hide) for (const e of world.eggs) e.visible = false; const q = S.tale = new Quadro(); Q.set(q); resize(); q.tick(0); for (const t of next && next.m || []) loadMate(t); if (!calm) canvas.animate([{ opacity: 0 }, { opacity: 1 }], 600);
}
