// Capítulo 2 em ação: ataques da Raiz e da Areia, chefes novos e a regra de cada região. Os números e textos ficam em capitulo2.js.
S.hedges = []; S.whirls = [];
Object.assign(CALL, { root: [['crumble', 1.25, .7], ['growl', .9, .9]], sand: [['flap', .8, 1.1], ['growl', 1.1, .8]] });

// ---------- moita de raízes na estrada ----------
const HEDGEG = (() => { const T = [], bark = (x, y, z) => C3(0x4a2f1c).lerp(C3(0x8a6240), .5 + .5 * Math.sin(x * 9 + y * 13 + z * 7)); for (let i = 0; i < 13; i++) { const x = (i / 12 - .5) * 2.1, z = Math.sin(i * 2.4) * .3, h = .42 + (i * 5 % 4) * .12, a = V(x, -.15, z), b = V(x + Math.cos(i * 1.9) * .22, h, z * .3 + Math.sin(i) * .2), c = V(x + Math.cos(i * 1.9) * .55, h * .5, -z + .1), e = V(x + Math.cos(i * 1.9) * .62, -.1, -z); T.push(tube([a, b, c, e], [.075, .065, .05, .03], bark, 16, 7)); for (const [p, k] of [[b, .2], [c, .15]]) T.push(P(G_.cone, 0xd8c8a0, V(p.x, p.y + .08, p.z), V(.026, k, .026), [Math.sin(i) * .6, 0, Math.cos(i) * .6])); T.push(blade(LEAF, b, V(b.x + Math.cos(i) * .2, b.y + .15, b.z + Math.sin(i) * .2), .07, .012, i % 2 ? [0x3a6a24, 0x9ad05a] : [0x6a7a20, 0xd8c84a], V(0, 1, .3), 0)); } return merge(T); })();
const VINEG = (() => { const T = []; for (let k = 0; k < 4; k++) { const L = []; for (let i = 0; i <= 14; i++) { const u = i / 14, a = k * 1.57 + u * 5, r = .62 - u * .26; L.push(V(Math.cos(a) * r, -.1 + u * 1.05, Math.sin(a) * r)); } T.push(tube(L, [.07, .055, .04, .012], 0x5a3c22, 34, 7)); for (let i = 3; i < 14; i += 3) { const p = L[i]; T.push(blade(LEAF, p, p.clone().multiplyScalar(1.35).add(V(0, .08, 0)), .055, .01, [0x3a6a24, 0x9ad05a], V(0, 1, 0), 0)); } } return merge(T); })();
function plant(at, o) { // o: dano, prende por quanto tempo, quantos agarra, quanto dura
  at = Math.max(OUT + .6, Math.min(world.len - 2, at)); const p = roadAt(at, 0), m = mesh(HEDGEG); m.position.set(p.x, .1, p.z); m.rotation.y = p.yaw; m.scale.set(1, .01, 1); scene.add(m); Snd.play('crumble', p, { vol: .55, rate: 1.5 });
  S.hedges.push({ m, d: at, t: 0, T: 4.6, hit: new Set(), ...o }); for (let i = 0; i < 9; i++) FX.emit({ x: p.x + FX.r(.9), y: .2, z: p.z + FX.r(.5) }, { x: FX.r(1), y: 1.4 + Math.random(), z: FX.r(1) }, .5, .2, .4, 0x8a7050, 0x5a4430, 0, -5);
}
function grasp(e, dmg, hold) { // raízes sobem pelas pernas e seguram; chefe só fica mais lento
  if (e.hp <= 0 || !damage(e, dmg, 'root')) return; if (e.def.boss) { e.slowT = 1.8; e.slow = Math.max(e.slowT > 0 ? e.slow : 0, .45); e.rootCd = 2.2; return; }
  e.held = Math.max(e.held || 0, hold); e.rootT = hold; e.rootCd = hold + 2.4; e.push = 0; if (!e.vine) { e.vine = mesh(VINEG); e.model.root.add(e.vine); } e.vine.visible = true; e.vineK = 0; ache(e, 'cold', .2);
}
function tickHedges(dt) {
  for (let i = S.hedges.length; i--;) { const h = S.hedges[i]; h.t += dt; const k = Math.min(1, h.t * 5) * (1 - smooth(h.T - .5, h.T, h.t)); h.m.scale.set(1, Math.max(.01, k), 1);
    if (h.t > .15) for (const e of S.foes) if (e.out && !e.air && e.hp > 0 && !(e.under > 0) && !h.hit.has(e) && !(e.rootCd > 0) && Math.abs(e.d - h.d) < .55 && h.hit.size < h.cap) { h.hit.add(e); if (h.by === 'hero') { damage(e, h.dmg, 'hero'); if (!e.def.boss) { e.held = h.hold; e.rootT = h.hold; e.rootCd = h.hold + 2; } } else grasp(e, h.dmg, h.hold); if (h.hit.size >= h.cap) h.T = Math.min(h.T, h.t + .8); }
    if (h.t > h.T) { scene.remove(h.m); S.hedges.splice(i, 1); } }
}
NOVO.root = (d, e) => { // crava as patas da frente e a raiz corre por baixo da terra até a estrada
  const p = d.perch, s = d.st; if (d.fired || d.breath > .38) return; d.fired = true; const at = e.d + e.v * e.dir * .35, q = world.at(at), D = Math.hypot(q.x - p.x, q.z - p.z) || 1;
  for (let i = 1; i < D / .8; i++) { const r = i * .8 / D; S.later.push({ t: i * .025, f: () => { for (let j = 0; j < 3; j++) FX.emit({ x: p.x + (q.x - p.x) * r + FX.r(.2), y: Math.max(.1, world.height(p.x + (q.x - p.x) * r, p.z + (q.z - p.z) * r)) + .1, z: p.z + (q.z - p.z) * r + FX.r(.2) }, { x: FX.r(.5), y: 1.3, z: FX.r(.5) }, .45, .16, .3, 0x9a8060, 0x5a4430, 0, -5); } }); }
  S.later.push({ t: D * .03, f: () => plant(at, { dmg: s.dmg, hold: (DRAGONS.root.hold + d.up[0] * .12) * (bondOf('root') >= 5 ? 1.4 : 1), cap: s.targets }) });
};

// ---------- redemoinho de areia ----------
const TWISTM = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, uT: U.time, uN: { value: NOISE } }, vertexShader: 'varying vec2 u;uniform float uT;void main(){u=uv;vec3 p=position;p.x+=sin(uT*5.+p.y*3.)*.12*p.y;p.z+=cos(uT*4.+p.y*2.6)*.12*p.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: `varying vec2 u;uniform float k,uT;uniform sampler2D uN;void main(){float n=texture2D(uN,vec2(u.x*2.+u.y*1.3-uT*1.1,u.y*.8-uT*.35)).r,m=texture2D(uN,vec2(u.x*3.-uT*1.7,u.y*1.6)).r;float a=(.22+.78*smoothstep(.3,.62,n*.55+m*.55))*smoothstep(0.,.1,u.y)*smoothstep(1.,.55,u.y)*k;gl_FragColor=vec4(mix(vec3(.3,.13,.04),vec3(.95,.66,.32),smoothstep(.25,.7,m)),a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
const TWISTG = (() => { const g = new THREE.CylinderGeometry(1, .22, 2.6, 28, 10, true).translate(0, 1.3, 0); return g; })();
NOVO.sand = (d, e) => { // enrola a cauda, sopra, e o redemoinho sobe a estrada contra a tropa
  const p = d.perch, s = d.st; d.model.mouth.getWorldPosition(mouthPos); if (Math.random() < .8) FX.emit(mouthPos, { x: (e.x - mouthPos.x) * 1.6 + FX.r(1), y: -1 + FX.r(.6), z: (e.z - mouthPos.z) * 1.6 + FX.r(1) }, .5, .18, .5, 0xffe8b8, 0xc89a5a, .1);
  if (d.fired || d.breath > .36) return; d.fired = true; whirl(e.d + e.dir * .9, -e.dir, { dmg: s.dmg, r: s.area, cap: s.targets, blind: (DRAGONS.sand.blind + d.up[0] * .15) * (bondOf('sand') >= 5 ? 1.4 : 1) });
};
function whirl(at, dir, o) { const m = new THREE.Mesh(TWISTG, TWISTM()); m.renderOrder = 2; scene.add(m); S.whirls.push({ m, d: at, dir, t: 0, hit: new Set(), ...o }); Snd.play('flap', world.at(at), { rate: .5, vol: 1.2 }); }
function dazzle(e, dmg, t) { if (e.hp <= 0 || !damage(e, dmg, 'sand')) return; if (!(e.blindT > 0)) say(e, 'Cego!', 'sand'); e.blindT = Math.max(e.blindT || 0, t * (e.def.boss ? .8 : 1)); }
function tickWhirls(dt) {
  for (let i = S.whirls.length; i--;) { const w = S.whirls[i]; w.t += dt; w.d = Math.max(OUT, Math.min(world.len - 1, w.d + w.dir * 3 * dt)); const p = world.at(w.d), k = Math.min(1, w.t * 4) * (1 - smooth(1.6, 2.1, w.t)); w.m.position.set(p.x, .1, p.z); w.m.scale.set(w.r * .75, .85 + w.r * .2, w.r * .75); w.m.material.uniforms.k.value = k;
    if (Math.random() < dt * 40) { const a = Math.random() * 6.3; FX.emit({ x: p.x + Math.cos(a) * w.r, y: .25, z: p.z + Math.sin(a) * w.r }, { x: -Math.sin(a) * 3, y: 1.6, z: Math.cos(a) * 3 }, .6, .16, .35, 0xffe8b8, 0xb88a50, .05); }
    for (const e of S.foes) if (e.out && e.hp > 0 && !w.hit.has(e) && w.hit.size < w.cap && Math.hypot(e.x - p.x, e.z - p.z) < w.r + .3) { w.hit.add(e); dazzle(e, w.dmg, w.blind); }
    if (w.t > 2.1) { scene.remove(w.m); w.m.material.dispose(); S.whirls.splice(i, 1); } }
}
Object.assign(NEWPOW, {
  root(d, s, big, after) { Snd.play('crumble', null, { rate: .55, vol: 2 }); S.shake = .4; const n = 11; for (let i = 0; i < n; i++) after(i * .07, () => plant(world.len - 2 - (world.len - OUT - 3) * i / (n - 1), { dmg: 0, hold: .1, cap: 0 })); S.foes.filter(f => f.out && !f.air).forEach((f, i) => after(.3 + i * .04, () => { f.rootCd = 0; grasp(f, s.dmg * 2.8 * big, 2.6 * big); })); },
  sand(d, s, big, after) { Snd.play('flap', null, { rate: .4, vol: 2 }); for (let i = 0; i < 130; i++) after(i * .02, () => FX.emit({ x: -26 + FX.r(4), y: .4 + Math.random() * 4, z: FX.r(14) }, { x: 24, y: FX.r(1), z: FX.r(3) }, 2, .5, 1.9, 0xffe4ac, 0xb8824a, .06)); for (const t of [.4, 1.3, 2.2]) after(t, () => { S.shake = .2; for (const f of S.foes.slice()) if (f.out) dazzle(f, s.dmg * .95 * big, 5 * big); }); },
});

// ---------- regras das regiões ----------
const MOONA = C3(0x0a1230), MOONB = C3(0x2a3a5c), MOONL = C3(0x9ab4ff), LUZ = ['fire', 'thunder', 'twin', 'aurora'];
const GLOWM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;void main(){float a=pow(max(0.,1.-length(u)*2.),1.6);gl_FragColor=vec4(vec3(1.,.66,.3)*a*k,a*k);}' });
const GLOWG = new THREE.PlaneGeometry(11, 11).rotateX(-Math.PI / 2);
const SEAM = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, uT: U.time, uN: { value: NOISE } }, vertexShader: 'varying vec2 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec2 w;uniform float k,uT;uniform sampler2D uN;void main(){float a=texture2D(uN,w*.055+vec2(uT*.05,uT*.02)).r,b=texture2D(uN,w*.11-vec2(uT*.04,uT*.06)).r,f=smoothstep(.5,.62,a*.55+b*.5)*smoothstep(.72,.6,a*.55+b*.5);gl_FragColor=vec4(mix(vec3(.04,.24,.3),vec3(.75,.95,.95),f*.75+b*.12),k*(.56+f*.3));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
const ARCHG = (() => { const st = (x, y, z) => C3(0xd8ccb4).lerp(C3(0x9a8c78), .5 + .5 * Math.sin(y * 9 + x * 5)), L = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI; return V(Math.cos(a) * 1.35, 1.35 + Math.sin(a) * 1.2, 0); }); return merge([tube(L, [.2, .2, .2], st, 34, 9), ...[-1, 1].flatMap(s => [turn([[.27, -.1], [.22, .1], [.2, 1.36]], 1, st, 0).translate(1.35 * s, 0, 0), P(roundBox, st, V(1.35 * s, .05, 0), V(.62, .22, .62)), blade(CRYSTAL, V(1.35 * s, 1.5, 0), V(1.75 * s, 2.1, 0), .1, .1, [0x2a7ac8, 0xc8f4ff], V(0, 0, 1), 2)]), blade(CRYSTAL, V(0, 2.5, 0), V(0, 3.25, 0), .16, .16, [0x2a7ac8, 0xc8f4ff], V(0, 0, 1), 2)]); })();
const GATEM = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, uT: U.time, uN: { value: NOISE } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k,uT;uniform sampler2D uN;void main(){float r=length(u)*2.,a=atan(u.y,u.x);float n=texture2D(uN,vec2(a*.32+r*.5-uT*.12,r*.5-uT*.22)).r;float e=smoothstep(1.,.86,r);gl_FragColor=vec4(mix(vec3(.12,.45,1.),vec3(.85,1.,1.),n*n*1.6+smoothstep(.7,1.,r)*.6)*1.5,e*k*(.35+n*.6));}' });
const Regra = (() => {
  const HEMI = hemi.intensity, SUN = sun.intensity; let id = null, R = null, o = {}, sigT = 0;
  const wv = () => S.running ? S.wave : S.wave + 1, noite = () => id === 'noite' && wv() % 2 === 0;
  const lit = d => S.dragons.some(q => LUZ.includes(q.type) && (q === d || Math.hypot(q.perch.x - d.perch.x, q.perch.z - d.perch.z) < 5.6));
  const cobertas = w => { const a = (S.phase ? S.phase.i : 0) * 1.7 + w * 2.4, L = world.perches.slice().sort((p, q) => q.x * Math.cos(a) * .6 + q.z * Math.sin(a) - p.x * Math.cos(a) * .6 - p.z * Math.sin(a)); return new Set(L.slice(0, Math.max(2, Math.round(L.length * .4)))); };
  const sig = d => id === 'noite' ? noite() && !lit(d) ? 1 : 0 : id === 'areia' && o.set && o.set.has(d.perch) ? d.type === 'sand' ? 3 : 2 : EXTRA[id] && EXTRA[id].sig ? EXTRA[id].sig(d, wv()) : 0;
  const luz = k => { if (k === o.k) return; o.k = k; hemi.intensity = HEMI * (1 - .52 * k); sun.intensity = SUN * (1 - .66 * k); sun.color.set(S.map.sun).lerp(MOONL, k); const u = skyMat.uniforms; u.a.value.set(S.map.sky[0]).lerp(MOONA, k); u.b.value.set(S.map.sky[1]).lerp(C3(S.map.fog), .3).lerp(MOONB, k); scene.fog.color.copy(u.b.value); GLOWM.uniforms.k.value = k * .5; };
  function limpa() { if (EXTRA[id] && EXTRA[id].limpa) EXTRA[id].limpa(o); for (const p of S.lava) scene.remove(p.m); for (const c of S.cries) scene.remove(c.m); for (const r of S.rays) scene.remove(r.m); S.rays = []; S.lava = []; S.cries = []; if (o.k) { hemi.intensity = HEMI; sun.intensity = SUN; } for (const m of o.m || []) { scene.remove(m); if (m.own) m.material.dispose(); } if (o.kid) dropModel(o.kid.m.root); for (const h of S.hedges) scene.remove(h.m); for (const w of S.whirls) scene.remove(w.m); S.hedges = []; S.whirls = []; id = null; R = null; o = { m: [] }; }
  const add = m => { m.own = true; scene.add(m); o.m.push(m); return m; };
  function mar() { if (o.sea) return; o.sea = add(new THREE.Mesh(new THREE.PlaneGeometry(130, 90).rotateX(-Math.PI / 2), SEAM())); o.sea.renderOrder = 1; o.lv = 0; o.t = 0; o.up = 0; }
  function liga() {
    limpa(); const r = S.phase && REGIONS[S.phase.r].regra; if (!r) return; R = r; id = r.id;
    if (id === 'mare') mar();
    if (id === 'portal') { o.t = 0; o.on = 0; o.gate = [.3, .56].map(k => { const d = world.len * k, p = roadAt(d, 0), a = mesh(ARCHG), q = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), GATEM()); a.position.set(p.x, .1, p.z); a.rotation.y = p.yaw; q.position.y = 1.3; a.add(q); scene.add(a); o.m.push(a); return { d, a, q, x: p.x, z: p.z }; }); }
    if (id === 'noite') o.halo = []; if (EXTRA[id] && EXTRA[id].liga) EXTRA[id].liga(o, add);
    vento(); luz(noite() ? 1 : 0); for (const d of S.dragons) refreshDragon(d);
  }
  function vento() { if (id !== 'areia') return; o.w = wv(); o.set = cobertas(o.w); for (const m of o.veil || []) { scene.remove(m); m.material.dispose(); o.m.splice(o.m.indexOf(m), 1); } o.veil = [...o.set].map(p => { const m = add(new THREE.Mesh(TWISTG, TWISTM())); m.position.set(p.x, p.y - .5, p.z); m.scale.set(2.5, 1.3, 2.5); m.material.uniforms.k.value = .92; return m; }); }
  function sobe(t) { mar(); o.up = Math.max(o.up, t); Snd.play('ice', null, { rate: .45, vol: 1.4 }); Snd.play('splat', null, { rate: .5, vol: 1.6 }); UI.float(world.nest.x, 3, world.nest.z, 'A maré subiu!', '#7fe4ee'); }
  function onda() { if (EXTRA[id] && EXTRA[id].onda) EXTRA[id].onda(o); if (id === 'mare') { o.t = 0; o.up = 0; } if (id === 'portal') { o.t = 0; o.on = 0; } if (id === 'sonho') { fim(false); o.at = S.wave > 1 ? 9 + (S.wave * 7 % 5) : 1e9; } }
  function fim(ok) { const c = o.kid; if (!c) return; o.kid = null; const p = c.m.root.position; if (ok) { const k = earn(22 + S.wave * 3); UI.float(p.x, 2, p.z, 'Acordou! +' + k, '#ffd98a'); Snd.play('save', null, { vol: .7 }); FX.burst(V(p.x, .8, p.z), 0xffffff, 0xffe08a, 22, 3, 1.2, .3); } dropModel(c.m.root); }
  function filhote(dt) {
    if (!o.kid) { if (!S.running || S.waveT < o.at) return; o.at = 1e9; const T = Camp.team(), m = dragonModel(T[S.wave % T.length], 0); m.root.scale.setScalar(.62); scene.add(m.root); o.kid = { m, d: world.len - 2.6, t: 0 }; UI.toast('<b>Um filhote saiu dormindo</b>Não deixe ninguém chegar perto dele.', 2400); Snd.play('growl', world.at(world.len - 2.6), { rate: 2 }); return; }
    const c = o.kid; c.t += dt; c.d = Math.max(world.len * .5, c.d - .95 * dt); const p = roadAt(c.d, 0); c.m.root.position.set(p.x, .12 + Math.abs(Math.sin(c.t * 4)) * .05, p.z); c.m.root.rotation.set(0, p.yaw + Math.PI, Math.sin(c.t * 4) * .09); c.m.animate(c.t * .6, 0, .35, 0); if ((c.z = (c.z || 0) - dt) < 0) { c.z = 1.6; UI.float(p.x, 1.6, p.z, 'z z z', '#cfe0ff'); }
    const e = S.foes.find(f => f.out && f.hp > 0 && !f.def.boss && !(f.under > 0) && f.freezeT <= 0 && f.carry < (f.def.steal || 1) && Math.abs(f.d - c.d) < .55);
    if (e && S.nest > 0) { o.kid = null; dropModel(c.m.root); S.nest--; S.track.stolen++; e.carry++; e.dir = -1; giveEggs(e.model, e.type, e.carry); syncEggs(); Snd.play('egg'); UI.float(e.x, 2.4, e.z, 'Pegou o filhote!', '#ff9a8a'); }
    else if (c.t > 13 || !S.running) fim(true);
  }
  function tick(dt) {
    tickHedges(dt); tickWhirls(dt); tickLava(dt); tickArcos(dt); tickManha(dt);
    for (const e of S.foes) { e.rootT = (e.rootT || 0) - dt; e.rootCd = (e.rootCd || 0) - dt; if (e.lavaT > 0) e.lavaT -= dt; if (e.vine && e.vine.visible) { e.vineK = Math.min(1, e.vineK + dt * 6); const s = .6 + e.model.height * .3; e.vine.scale.set(s, s * e.vineK, s); if (e.rootT <= 0) e.vine.visible = false; }
      if (e.blindT > 0) { e.blindT -= dt; if (Math.random() < dt * 14) { const a = Math.random() * 6.3; FX.emit({ x: e.x + Math.cos(a) * .35, y: e.y + e.model.height * .85, z: e.z + Math.sin(a) * .35 }, { x: -Math.sin(a) * 1.6, y: .1, z: Math.cos(a) * 1.6 }, .5, .16, .26, 0xffe8b8, 0xb88a50, .05); } }
      if (e.type === 'worm') { const was = e.under > 0; if (was) e.under -= dt; const f = was ? -3.4 : .1; e.y += (f - e.y) * Math.min(1, dt * (was ? 4 : 7)); e.bar.visible = e.y > -.8; if (was && Math.random() < dt * 60) FX.emit({ x: e.x + FX.r(.8), y: .2, z: e.z + FX.r(.8) }, { x: FX.r(2), y: 2 + Math.random() * 2, z: FX.r(2) }, .6, .3, .8, 0xf0d8a0, 0xa87844, 0, -7); if (was && e.under <= 0) emerge(e); } }
    if (!id) { if (o.sea) agua(dt); return; }
    if ((sigT -= dt) < 0) { sigT = .25; if (id === 'areia' && o.w !== wv()) vento(); for (const d of S.dragons) if ((d.rs || 0) !== sig(d)) { refreshDragon(d); if (S.sel === d.perch) UI.dock(); } if (o.halo) { const L = S.dragons.filter(d => LUZ.includes(d.type)); while (o.halo.length < L.length) { const m = new THREE.Mesh(GLOWG, GLOWM); m.renderOrder = 1; scene.add(m); o.m.push(m); o.halo.push(m); } o.halo.forEach((m, i) => { m.visible = !!L[i] && o.k > 0; if (L[i]) m.position.set(L[i].perch.x, L[i].perch.y + .15, L[i].perch.z); }); } }
    if (id === 'areia') for (const p of o.set) if (Math.random() < dt * 16) { const a = Math.random() * 6.3; FX.emit({ x: p.x + Math.cos(a) * 1.9, y: p.y + Math.random() * 1.8, z: p.z + Math.sin(a) * 1.9 }, { x: -Math.sin(a) * 4, y: .5, z: Math.cos(a) * 4 }, .8, .25, .6, 0xc88a48, 0x7a4a20, .05); }
    if (id === 'noite') { const w = noite() ? 1 : 0, k = o.k || 0; if (k !== w) luz(Math.abs(w - k) < .01 ? w : k + Math.sign(w - k) * Math.min(Math.abs(w - k), dt * .6)); }
    if (id === 'mare') { if (S.running) { o.t += dt; if (o.t > 15 && !o.warn) { o.warn = true; UI.toast('<b>A maré vai subir</b>O fogo se apaga e a tropa corre.', 1700); } if (o.t > 17) { o.t = 0; o.warn = false; sobe(7); } } agua(dt); }
    if (id === 'portal') { o.t += S.running ? dt : 0; const on = S.running && o.t % 16 > 9; if (on && !o.on) { Snd.play('charge', o.gate[0], { rate: .7, vol: 1.3 }); } o.on = on; for (const g of o.gate) { const u = g.q.material.uniforms.k; u.value += ((on ? 1 : o.t % 16 > 7.6 && S.running ? .28 : 0) - u.value) * Math.min(1, dt * 5); }
      if (on) for (const e of S.foes) if (e.out && e.dir > 0 && !e.def.boss && !e.gate && e.hp > 0 && Math.abs(e.d - o.gate[0].d) < .3) { e.gate = true; FX.burst(chest(e), 0xffffff, 0x5ab4ff, 14, 2.6, 1.2, .3); e.d = o.gate[1].d; e.push = 0; e.rootT = e.held = e.trapT = 0; placeFoe(e, dt); FX.burst(chest(e), 0xffffff, 0x5ab4ff, 14, 2.6, 1.2, .3); Snd.play('plasma', e, { rate: 1.4, vol: .6 }); } }
    if (id === 'sonho') filhote(dt); if (EXTRA[id]) EXTRA[id].tick(dt, o);
  }
  function agua(dt) { if (o.up > 0) o.up -= dt; if (!S.running) o.up = 0; o.lv += ((o.up > 0 ? 1 : 0) - o.lv) * Math.min(1, dt * 1.6); o.sea.visible = o.lv > .02; o.sea.position.y = -.5 + o.lv * .92 + Math.sin(S.time * 1.3) * .025; o.sea.material.uniforms.k.value = Math.min(1, o.lv * 1.5); if (alta()) for (const e of S.foes) if (e.out && !e.air) { e.wetT = Math.max(e.wetT || 0, .5); e.burnT = Math.min(e.burnT, 0); } }
  const alta = () => o.sea && o.lv > .55;
  return { liga, limpa, onda, tick, sobe, get id() { return id; }, get o() { return o; },
    passo: e => (alta() && !e.air && !e.def.boss ? 1.28 : 1) * (EXTRA[id] && EXTRA[id].passo ? EXTRA[id].passo(e, o) : 1) * (e.carry ? 1 - Camp.nest('banquisa') : 1) * (e.pressa > 0 ? 1.4 : 1),
    dragao(d) { const n = d.rs = sig(d), s = d.st; s.range *= 1 + Camp.nest('floresta'); s.dmg *= 1 + Camp.nest('salao') + Camp.nest('origem') + Camp.nest('alvorada'); if (EXTRA[id] && EXTRA[id].dragao) EXTRA[id].dragao(s); s.rate *= 1 - Camp.nest('canion') - Camp.nest('nuvens'); if (n === 4) s.dmg *= 1.4, s.burn *= 1.4; if (n === 5) s.dmg *= .5, s.burn *= .5; if (n === 1) s.range *= .76; if (n === 2) { s.range *= .88; s.rate *= 1.35; } if (n === 3) s.rate *= .85; },
    nota: d => ['', '. No escuro: enxerga menos. Ponha um dragão de luz por perto', '. Na tempestade: mais lento e enxerga menos', '. Na tempestade: ataca mais depressa', '. Brilha nesta onda: 40% mais forte', '. Apagado nesta onda: metade da força'][d.rs || 0],
    aviso(w) { if (!R) return null; const c = w === 1 ? `<b>${R.nome}.</b> ${R.text}` : null; if (id === 'noite') return w % 2 ? c : '<b>Noite fechada.</b> Nesta onda os dragões enxergam menos. Fogo, Trovão, Duas Cabeças e Aurora iluminam quem está perto.'; if (id === 'areia') return c || '<b>O vento mudou.</b> A tempestade cobriu outras pedras: mude de lugar quem ficou no meio dela.'; if (EXTRA[id] && EXTRA[id].aviso) return (c ? c + ' ' : '') + EXTRA[id].aviso(w); return c; } };
})();

// ---------- chefes ----------
const perto = (e, r, n) => S.dragons.filter(d => !d.fly && !d.dive && !(d.stun > 0) && Math.hypot(d.perch.x - e.x, d.perch.z - e.z) < r).sort((a, b) => Math.hypot(a.perch.x - e.x, a.perch.z - e.z) - Math.hypot(b.perch.x - e.x, b.perch.z - e.z)).slice(0, n);
const STONEM = new THREE.MeshStandardMaterial({ color: 0xb8aa94, transparent: true, opacity: .62, roughness: .95, flatShading: true });
function prende(d, t, word, kind) { if (!S.dragons.includes(d) || d.fly || d.dive || d.stun > 0) return; stun(d, t, false, word); if (!d.cage) return; if (kind === 'raiz') { d.cage.geometry = VINEG; d.cage.material = MAT.base; d.cage.position.y = d.perch.y; d.cage.scale.setScalar(1.9 * d.size); } else if (kind === 'pedra') { d.cage.geometry = ICEG; d.cage.material = STONEM; } else d.cage.visible = false; }
const reforco = (e, call, t, n, msg) => { const k = e.hp < e.max * .33 ? 2 : e.hp < e.max * .66 ? 1 : 0; if (k <= (e.calls || 0)) return false; e.calls = k; e.abT = 3; call(t, n); Snd.play('horn', e, { rate: .9, vol: .8 }); UI.toast(msg, 2400); return true; };
function emerge(e) { Snd.play('stomp', e, { vol: 2, rate: .6 }); Snd.play('crumble', e, { vol: 1.4, rate: .8 }); shockwave(e.x, .4, e.z, 5, 0xffd890); S.shake = .4; FX.burst(V(e.x, .5, e.z), 0xffe8b8, 0xa87844, 34, 5, 0, .6); for (const d of perto(e, 7, 1)) prende(d, 2.2, 'Soterrado!', 'pedra'); }
const CHEFES = {
  oak(e, call) { if (reforco(e, call, 'bark', 3, '<b>A mata acordou</b>O Carvalho chamou Tronqueiros.')) return; const [d] = perto(e, 9, 1); if (!d) { e.abT = 1; return; } e.abT = 11; e.hitT = .5; Snd.play('crumble', e, { rate: .7, vol: 1.6 }); throwOrb(chest(e), V(d.perch.x, d.perch.y + .6, d.perch.z), .6, 0x9ad05a, .22, () => prende(d, 3.4, 'Enraizado!', 'raiz'), 1.4); },
  captain(e, call) { e.abT = 15; e.hitT = .5; Snd.play('horn', e, { rate: .55, vol: 1.6 }); Regra.sobe(6.5); call('drowned', e.hp < e.max * .5 ? 3 : 2); UI.float(e.x, e.model.height + 1, e.z, 'Maré, suba!', '#7fe4ee'); },
  worm(e) { if (e.d > world.len - 8 || e.freezeT > 0) { e.abT = 2; return; } e.abT = 13; e.under = 3; e.burnT = 0; e.poison.clear(); Snd.play('crumble', e, { rate: .6, vol: 1.8 }); FX.burst(V(e.x, .4, e.z), 0xffe8b8, 0xa87844, 30, 4, 0, .6); UI.float(e.x, 3, e.z, 'Mergulhou!', '#f2d49a'); },
  sphinx(e, call) { if (reforco(e, call, 'gargoyle', 2, '<b>As estátuas despertaram</b>A Vigia chamou Gárgulas.')) return; const d = perto(e, 9.5, 9).sort((a, b) => b.spent - a.spent)[0]; if (!d) { e.abT = 1; return; } e.abT = 12; e.hitT = .5; e.land = 3.6; Snd.play('land', e, { vol: 1.5, rate: .8 }); throwOrb(chest(e), V(d.perch.x, d.perch.y + 1, d.perch.z), .45, 0xffd86a, .24, () => prende(d, 4, 'Petrificado!', 'pedra'), .6); },
  sleepless(e, call) { if (reforco(e, call, 'wraith', 3, '<b>Os sonhos roubados se levantam</b>O rei chamou Espectros.')) return; const L = S.dragons.filter(d => !d.fly && !d.dive && !(d.stun > 0)).sort((a, b) => b.spent - a.spent).slice(0, 2); if (!L.length) { e.abT = 1; return; } e.abT = 13; e.hitT = .5; Snd.play('heal', e, { rate: .45, vol: 2 }); shockwave(e.x, .5, e.z, 8, 0xbfe0ff); for (const d of L) throwOrb(chest(e), V(d.perch.x, d.perch.y + 1.2, d.perch.z), .8, 0xbfe0ff, .24, () => { prende(d, 3.6, 'Dormiu!', 'sono'); for (const t of [.6, 1.5, 2.4]) S.later.push({ t, f: () => d.stun > 0 && UI.float(d.perch.x, d.perch.y + 2.4 * d.size, d.perch.z, 'z z z', '#cfe0ff') }); }, 2); },
};
