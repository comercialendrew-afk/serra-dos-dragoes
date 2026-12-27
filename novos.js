// Os cinco dragões mais novos em ação: Vento, Maré, Ferro, Cristal e Aurora. Fogo, Veneno, Gelo, Trovão, Duas Cabeças e Sombra ficam em game.js.
S.spikes = [];
const CALL = { wind: [['flap', .6, 1.6]], steel: [['growl', .8, 1.4], ['flap', .9, .8]], crystal: [['freeze', .75, .9]], aurora: [['heal', 1.15, 1.6]] };
const callNew = d => { for (const [n, r, v] of CALL[d.el]) Snd.play(n, d.perch, { rate: r * (1.15 - .15 * d.size), vol: v }); };
const ahead = (d, e) => S.foes.map(f => { const x = f.x - d.perch.x, z = f.z - d.perch.z, r = Math.hypot(x, z); return { f, r, ok: f.out && f.hp > 0 && r < d.st.range + .3 && (f === e || Math.abs(wrap(Math.atan2(x, z) - d.aim)) < d.st.area) }; }).filter(h => h.ok).sort((a, b) => (b.f === e) - (a.f === e) || a.r - b.r).slice(0, d.st.targets).map(h => h.f);
const around = (x, z, r, cap, main, ground) => S.foes.filter(f => f.out && f.hp > 0 && !(ground && f.air) && (f === main || Math.hypot(f.x - x, f.z - z) < r + .3)).sort((a, b) => (b === main) - (a === main) || Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, cap);

// ---------- efeitos nos invasores ----------
function shove(e, n) { // empurra pela estrada, contra o sentido em que ele anda; quem voa cai
  if (e.pushCd > 0 || e.trapT > 0 || e.hp <= 0) return; e.push = n * (e.def.boss ? .25 : e.def.hp > 300 ? .5 : 1) * Math.pow(.78, e.pushN || 0); e.pushN = (e.pushN || 0) + 1; e.pushCd = 3.4; /* cada empurrão no mesmo invasor rende menos: sem isso ele nunca chegava */ if (e.air && !e.def.boss) { e.land = 1.5; say(e, 'Derrubado!', 'wind'); }
}
function soak(e) { e.wetT = bondOf('tide') >= 5 ? 6 : 3.6; if (e.burnT > 0) e.burnT = e.burn = 0; if (bondOf('tide') >= 5 && !(e.slowT > 0)) { e.slowT = 1; e.slow = .2; } if (Math.random() < .3) Snd.play('splat', e, { rate: .8, vol: .5 }); }
const SPIKEG = [0, 1].map(k => { const L = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + k * .3, r = .34 + (i % 3) * .1, q = V(Math.cos(a) * r, -.12, Math.sin(a) * r), h = [.95, .6, .78][i % 3]; L.push(blade(CRYSTAL, q, V(Math.cos(a) * r * (.35 + (i % 2) * .3), h, Math.sin(a) * r * (.35 + (i % 2) * .3)), .1, .1, GEMS[i % 3], V(0, 0, 1), i % 4 ? 3 : 2)); } return merge(L); });
function snare(e, t) { // pontas de cristal saem do chão, entram na armadura e prendem
  if (e.air || e.hp <= 0 || e.trapCd > 0 || e.imm.includes('crystal')) return; if (e.def.boss) { e.slowT = 1.6; e.slow = Math.max(e.slowT > 0 ? e.slow : 0, .4); return; }
  e.trapT = t; e.trapCd = t + 2.6; e.push = 0; if (!e.trap) { e.trap = mesh(SPIKEG[S.foes.indexOf(e) & 1]); e.model.root.add(e.trap); } e.trap.visible = true; e.trapK = 0; e.trapS = .72 + e.model.height * .24; e.trap.scale.setScalar(.01); ache(e, 'cold', .1);
}
function sprout(x, z, k, wait = 0) { const m = mesh(SPIKEG[Math.random() * 2 | 0]); m.position.set(x, .1, z); m.rotation.y = Math.random() * 6; m.scale.setScalar(.01); scene.add(m); S.spikes.push({ m, k, t: -wait }); }
function clearSpikes() { for (const s of S.spikes) scene.remove(s.m); S.spikes = []; for (const g of S.gusts) scene.remove(g.m); S.gusts = []; }
function newFoe(e, dt) {
  e.pushCd = (e.pushCd || 0) - dt; e.wetT = (e.wetT || 0) - dt; e.trapT = (e.trapT || 0) - dt; e.trapCd = (e.trapCd || 0) - dt; e.held = (e.held || 0) - dt; e.litT = (e.litT || 0) - dt;
  if (e.push > 0) { const k = Math.min(e.push, dt * (3 + e.push * 4)); e.push -= k; e.d = Math.max(OUT + .3, Math.min(world.len - 1.4, e.d - k * e.dir)); if (Math.random() < dt * 20) FX.emit({ x: e.x + FX.r(.3), y: .2, z: e.z + FX.r(.3) }, { x: FX.r(1), y: .5, z: FX.r(1) }, .5, .16, .5, 0xe8dcc4, 0xb0a088, 0); }
  if (e.wetT > 0 && Math.random() < dt * 9) FX.emit({ x: e.x + FX.r(.25), y: e.y + .3 + Math.random() * e.model.height * .6, z: e.z + FX.r(.25) }, { x: 0, y: -1.6, z: 0 }, .4, .09, .05, 0xd8fffa, 0x2aa8c0, .3);
  if (e.trap && e.trap.visible) { e.trapK = Math.min(1, e.trapK + dt * 9); const s = e.trapS; e.trap.scale.set(s, s * e.trapK, s); if (e.trapT <= 0) { e.trap.visible = false; Snd.play('shatter', e, { vol: .5, rate: 1.2 }); FX.burst(V(e.x, e.y + .5, e.z), 0xffffff, 0xb49aff, 8, 2.4, .7, .22); } }
}
function spread(e) { const L = around(e.x, e.z, 1.9, 3); for (const f of L) if (f !== e && !f.imm.includes('fire')) { f.burnT = Math.max(f.burnT, 2.5); f.burn = Math.max(f.burn, e.burn); } } // laço 5 do Fogo

// Lâminas de vento: meias-luas de ar que saem das asas e se abrem até o alvo
const GUSTG = (() => { const pos = [], uv = [], idx = [], n = 28; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = u * 1.15, w = .3 * Math.pow(1 - u * u, .8); for (const k of [0, 1]) { const r = 1 - w * k; pos.push(Math.sin(a) * r, 0, Math.cos(a) * r - 1); uv.push(i / n, k); } if (i < n) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; })();
const gustMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float k; void main(){ float s=.6+.4*sin(u.x*46.+u.y*5.); float a=pow(max(0.,1.-u.y),1.4)*smoothstep(0.,.18,u.x)*smoothstep(0.,.18,1.-u.x)*s*k; gl_FragColor=vec4(vec3(.93,1.,.96)*1.15,a); }' });
S.gusts = [];
function gust(from, yaw, len, size, wait = 0, tilt = 0) { const m = new THREE.Mesh(GUSTG, gustMat()); m.position.copy(from); m.rotation.set(0, yaw, tilt, 'YXZ'); m.visible = false; scene.add(m); S.gusts.push({ m, a: from.clone(), yaw, len, size, t: -wait, drop: Math.max(0, from.y - .55) }); }
function tickGusts(dt) { for (let i = S.gusts.length; i--;) { const g = S.gusts[i], t = (g.t += dt) / .42; if (t < 0) continue; const m = g.m, z = g.len * (1 - Math.pow(1 - Math.min(1, t), 1.6)); m.visible = true; m.position.set(g.a.x + Math.sin(g.yaw) * z, g.a.y - g.drop * Math.min(1, t * 1.3), g.a.z + Math.cos(g.yaw) * z); m.scale.setScalar(g.size * (.45 + t * .9)); m.material.uniforms.k.value = Math.min(1, t * 6) * (1 - smooth(.6, 1, t)); if (t >= 1) { scene.remove(m); m.material.dispose(); S.gusts.splice(i, 1); } } }

// ---------- ataques ----------
const tipA = V(0, 0, 0);
const NOVO = {
  wind(d, e) { // as asas batem e a rajada sai delas, não da boca
    const p = d.perch, s = d.st; d.aim = Math.atan2(e.x - p.x, e.z - p.z); const sx = Math.sin(d.aim), cz = Math.cos(d.aim), v = 15;
    if (d.breath > .12 && d.breath < .68) if (Math.random() < .7) for (const w of d.model.wings) { w.outer.getWorldPosition(tipA); for (let i = 0; i < 1 + (d.up[1] >> 2); i++) { const a = d.aim + FX.r(s.area * .75), y = -(tipA.y - .6) / s.range; FX.emit({ x: tipA.x + FX.r(.5), y: tipA.y + FX.r(.35), z: tipA.z + FX.r(.5) }, { x: Math.sin(a) * v, y: y * v, z: Math.cos(a) * v }, s.range / v * 1.05, .14, .62, 0xffffff, 0xcfe8dc, .15, 0, .4); } }
    if (d.breath > .1 && d.breath < .6 && Math.random() < .3) { const r = 1 + Math.random() * s.range * .8; FX.emit({ x: p.x + sx * r + FX.r(.8), y: .25, z: p.z + cz * r + FX.r(.8) }, { x: sx * 6, y: .9, z: cz * 6 }, .55, .2, .8, 0xd8ccb0, 0xa89878, 0, 0, 1); }
    if (d.fired || d.breath > .45) return; d.fired = true; Snd.play('flap', p, { rate: .55, vol: 2 }); for (const w of d.model.wings) { w.outer.getWorldPosition(tipA); for (let i = 0; i < 2; i++) gust(tipA, d.aim - Math.sign((tipA.x - p.x) * cz - (tipA.z - p.z) * sx) * .1, s.range * .9, 1.35 + s.area * 1.1, i * .09, FX.r(.25)); } gust(V(p.x + sx, p.y + .9, p.z + cz), d.aim, s.range * .9, 1.7 + s.area * 1.5, .05);
    for (const f of ahead(d, e)) { damage(f, s.dmg, 'wind'); shove(f, DRAGONS.wind.push * (1 + d.up[0] * .2) * (bondOf('wind') >= 5 ? 1.4 : 1)); }
  },
  steel(d, e) { // salta até o alvo e alterna: ergue-se e desce a pata com o peso do corpo, ou morde e sacode. Em quem voa, sempre morde
    const p = d.perch, s = d.st, q = 1 - d.breath / .95, r = d.model.root, M = d.model; const nth = d.blows || 0; if (!d.fired) { d.bites = !!e.air || nth % 2 === 1; M.side = nth % 4 < 2 ? 1 : -1; }
    if (d.lx === undefined || q < .3) { const D = Math.hypot(e.x - p.x, e.z - p.z) || 1, k = Math.max(0, D - (d.bites ? 1.55 : 1.25) * d.size) / D; d.lx = p.x + (e.x - p.x) * k; d.lz = p.z + (e.z - p.z) * k; }
    const k = q < .3 ? smooth(0, .3, q) : 1 - smooth(.72, 1, q), hop = Math.sin(Math.min(1, q < .3 ? q / .3 : q > .72 ? (q - .72) / .28 : 0) * Math.PI) * 1.1, HIT = .52; r.position.set(p.x + (d.lx - p.x) * k, p.y + (Math.max(.1, world.height(d.lx, d.lz)) - p.y) * k + hop, p.z + (d.lz - p.z) * k);
    if (d.bites) { const o = smooth(.12, .4, q) * (1 - smooth(HIT - .05, HIT, q)), back = smooth(.2, .4, q) * (1 - smooth(.42, HIT, q)), go = smooth(.42, HIT, q) * (1 - smooth(.7, .85, q)); M.bite = o; M.lunge = go * 1.1 - back * .55; M.shake = go * Math.sin((q - HIT) * 58) * (q > HIT ? 1 : 0); r.rotation.x = -.12 * back + .12 * go; }
    else { const up = smooth(.18, .42, q) * (1 - smooth(.45, HIT, q)), down = smooth(.45, HIT, q) * (1 - smooth(.66, .82, q)); M.swipe = up * 1.25 - down * .12; M.lunge = -.35 * up + .4 * down; M.bite = up * .55; r.rotation.x = -.85 * up + .16 * down; r.position.y += .62 * up * d.size; } // de pé nas patas de trás
    if (d.fired || q < HIT) return; d.fired = true; d.blows = (d.blows || 0) + 1; const L = around(e.x, e.z, s.area, s.targets, e.hp > 0 ? e : null), heavy = bondOf('steel') >= 5 && d.blows % 3 === 0, c = chest(e);
    if (d.bites) { Snd.play('clang', e, { rate: 1.05, vol: 1 }); Snd.play('bone', e, { rate: .75, vol: 1.8 }); S.shake = Math.min(.4, S.shake + .06); FX.burst(c, 0xfff0c0, 0xff9a3a, 12, 3.4, 1.4, .14); }
    else { Snd.play('stomp', e, { rate: .8, vol: 1.8 }); Snd.play('crumble', e, { rate: 1.1, vol: 1 }); S.shake = Math.min(.45, S.shake + .16); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, v = 2.6 + Math.random() * 2; FX.emit({ x: e.x + Math.cos(a) * .4, y: .25, z: e.z + Math.sin(a) * .4 }, { x: Math.cos(a) * v, y: .5 + Math.random() * .9, z: Math.sin(a) * v }, .55 + Math.random() * .35, .3, 1.05, 0xd8ccb8, 0x8a7a68, 0, 0, 2.6); } for (let i = 0; i < 12; i++) FX.emit({ x: e.x + FX.r(.4), y: .3, z: e.z + FX.r(.4) }, { x: FX.r(2.6), y: 3 + Math.random() * 2.6, z: FX.r(2.6) }, .75, .13, .1, 0x9a8c7c, 0x5a4e46, 0, -11, 0); } // poeira em roda e lascas de pedra
    for (const f of L) { damage(f, s.dmg * (f === e ? 1 : .6), 'steel'); f.pain = 1; if (heavy && !f.def.boss) f.held = .9; }
  },
  crystal(d, e) { // crava as patas, e as pontas correm por baixo da terra até o alvo
    const p = d.perch, s = d.st; if (d.fired || d.breath > .36) return; d.fired = true; const dx = e.x - p.x, dz = e.z - p.z, D = Math.hypot(dx, dz) || 1; for (let i = 0, n = Math.max(1, D / 1.5 | 0); i < n; i++) { const r = 1.5 + i * 1.5; if (r < D - .6) sprout(p.x + dx / D * r, p.z + dz / D * r, .42, i * .045); }
    const L = around(e.x, e.z, s.area, s.targets, e.hp > 0 ? e : null, true), wait = D / 1.5 * .045; S.later.push({ t: wait, f: () => { Snd.play('crumble', e, { vol: .7, rate: 1.4 }); Snd.play('freeze', e, { vol: .9, rate: 1.1 }); sprout(e.x, e.z, .95 + d.up[1] * .08); for (const f of L) { if (f.hp <= 0) continue; if (damage(f, s.dmg * (f === e ? 1 : .7), 'crystal')) snare(f, (DRAGONS.crystal.trap + d.up[0] * .15) * (bondOf('crystal') >= 5 ? 1.5 : 1)); FX.burst(V(f.x, .4, f.z), 0xffffff, 0xb49aff, 7, 2.6, .8, .24); } } });
  },
  aurora(d, e) { // pétalas de luz que buscam o alvo; a força maior dela está nos vizinhos
    const s = d.st; if (d.fired || d.breath > .4) return; d.fired = true; d.model.mouth.getWorldPosition(mouthPos); const from = mouthPos.clone();
    around(e.x, e.z, 2.4, s.targets, e).forEach((f, i) => throwOrb(from, chest(f), .4 + i * .05, i % 2 ? 0x8affd8 : 0xff7ac0, .12, p => { FX.burst(p, 0xffffff, i % 2 ? 0x8affd8 : 0xff8ac8, 8, 2, 1.3, .26); f.litT = 5; if (f.hp > 0) damage(f, s.dmg, 'aurora'); }, 1));
  },
};
// Luz da Aurora: vizinhos no alcance batem mais forte, atacam mais depressa e se soltam antes
const boostOf = d => (DRAGONS.aurora.boost + d.up[0] * .05 + d.stage * .02) * (S.sky > 0 ? 2 : 1);
let boostT = 0;
function tickNew(dt) {
  tickGusts(dt);
  for (let i = S.spikes.length; i--;) { const s = S.spikes[i], t = (s.t += dt); if (t < 0) continue; const k = Math.min(1, t * 10) * (1 - smooth(.55, .85, t)); s.m.scale.set(s.k, Math.max(.01, s.k * k), s.k); if (t > .85) { scene.remove(s.m); S.spikes.splice(i, 1); } }
  const A = S.dragons.filter(d => d.type === 'aurora' && !d.fly && !(d.stun > 0)); S.sky = (S.sky || 0) - dt;
  if ((boostT -= dt) <= 0) { boostT = .35; for (const d of S.dragons) { let b = 0; if (d.type !== 'aurora') for (const a of A) if (S.sky > 0 || Math.hypot(a.perch.x - d.perch.x, a.perch.z - d.perch.z) < a.st.range + .6) b = Math.max(b, boostOf(a)); if ((d.boost || 0) !== b) { d.boost = b; refreshDragon(d); if (S.sel === d.perch) UI.dock(); } } }
  for (const d of S.dragons) if (d.boost) { if (d.stun > 0) d.stun -= dt * (bondOf('aurora') >= 5 ? 3 : 1); if (Math.random() < dt * (S.sky > 0 ? 16 : 6)) { const p = d.model.root.position, a = Math.random() * 6.3; FX.emit({ x: p.x + Math.cos(a) * .9 * d.show, y: p.y + .1, z: p.z + Math.sin(a) * .9 * d.show }, { x: -Math.sin(a) * .7, y: 1.3, z: Math.cos(a) * .7 }, 1.2, .13, .03, 0xffffff, Math.random() < .5 ? 0xff7ac0 : 0x7affd0, 1.2); } }
}

// ---------- poderes ----------
const NEWPOW = {
  wind(d, s, big, after) { for (let i = 0; i < 70; i++) after(i * .022, () => FX.emit({ x: 22 + Math.random() * 8, y: .5 + Math.random() * 4, z: FX.r(14) }, { x: -34, y: FX.r(1), z: FX.r(2) }, 1.5, .2, .9, 0xffffff, 0xcfe8dc, .2)); Snd.play('flap', null, { rate: .4, vol: 2 }); for (let i = 0; i < 16; i++) after(i * .08, () => gust(V(17, 1.2 + Math.random() * 2, FX.r(11)), -1.57 + FX.r(.12), 34, 3.6 + Math.random() * 2, 0, FX.r(.3))); after(.4, () => { Snd.play('flap', null, { rate: .45, vol: 2 }); S.shake = .35; for (const f of S.foes) if (f.out) { damage(f, s.dmg * 1.6 * big, 'wind'); f.pushCd = 0; f.trapT = 0; shove(f, 6 * big); } }); },
  tide(d, s, big, after) { const L = world.len, hit = new Set(); Snd.play('splat', null, { rate: .5, vol: 2 }); Snd.play('ice', null, { rate: .55, vol: 1 }); for (let i = 0; i < 40; i++) after(i * .05, () => { const at = L - 1 - (L - OUT) * i / 39, c = world.at(at), n = world.at(Math.max(0, at - 1)), l = Math.hypot(n.x - c.x, n.z - c.z) || 1, ux = (n.x - c.x) / l, uz = (n.z - c.z) / l; for (let j = 0; j < 22; j++) { const w = FX.r(1.7); FX.emit({ x: c.x - uz * w + FX.r(.3), y: .2 + Math.random() * 1.3, z: c.z + ux * w + FX.r(.3) }, { x: ux * 7, y: 1.6 + Math.random() * 1.6, z: uz * 7 }, .6, .5, .9, 0xf4ffff, 0x1f9ab0, .3, -6); } for (const f of S.foes) if (f.out && !hit.has(f) && Math.abs(f.d - at) < 1.6) { hit.add(f); damage(f, s.dmg * 4.5 * big, 'tide'); soak(f); f.pushCd = 0; if (!f.air) shove(f, 1.6); } }); },
  steel(d, s, big, after) { d.breath = 0; after(.35, () => { Snd.play('stomp', null, { vol: 2, rate: .55 }); Snd.play('boom', null, { vol: 1.4, rate: .7 }); S.shake = .5; shockwave(d.perch.x, d.perch.y + .2, d.perch.z, 16, 0xffb070); for (const f of S.foes) if (f.out) { f.armor = 0; damage(f, s.dmg * 1.5 * big, 'steel'); if (!f.def.boss && !f.air) f.held = 1.4; if (!f.air) FX.burst(V(f.x, .3, f.z), 0xd8ccb8, 0x8a7a68, 8, 3, 0, .5); } }); },
  crystal(d, s, big, after) { S.foes.filter(f => f.out && !f.air).forEach((f, i) => after(.15 + i * .05, () => { if (f.hp <= 0) return; sprout(f.x, f.z, 1.1); Snd.play('crumble', f, { vol: .6, rate: 1.4 }); damage(f, s.dmg * 2.6 * big, 'crystal'); f.trapCd = 0; snare(f, 2.6 * big); })); },
  aurora(d, s, big, after) { S.sky = 9 * big; boostT = 0; for (const q of S.dragons) { if (q.stun > 0) unstun(q); FX.burst(V(q.perch.x, q.perch.y + 1, q.perch.z), 0xffffff, 0xff7ac0, 20, 3, 1.4, .3); } for (const f of S.foes) f.litT = 9; for (let i = 0; i < 150; i++) after(i * .055, () => FX.emit({ x: FX.r(24), y: 6 + Math.random() * 4, z: -12 + FX.r(5) }, { x: .8, y: -.5, z: 0 }, 2.6, 1.3, 2.4, i % 2 ? 0xffb0dc : 0xb0ffe4, i % 2 ? 0xff5ab0 : 0x3ad8a8, .8)); Snd.play('save'); },
};
