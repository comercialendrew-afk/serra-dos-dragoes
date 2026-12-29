// Regras do jogo e laço de renderização. A interface fica em ui.js.
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .5, 260);
const hemi = new THREE.HemisphereLight(0xffffff, 0x555555, 1.25), sun = new THREE.DirectionalLight(0xffffff, 3.4);
sun.position.set(-20, 34, 16); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .06; sun.shadow.bias = -.0004;
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 26, bottom: -26, near: 1, far: 90 });
scene.add(hemi, sun, sun.target, FX.points, sky);
const pmrem = new THREE.PMREMGenerator(renderer); let envRT;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let world, hero;
const S = { screen: 'menu', map: MAPS[0], wave: 0, gold: 0, nest: 10, lost: 0, running: false, endless: false, speed: 1, paused: false, time: 0, queue: [], foes: [], dragons: [], shots: [], pools: [], sel: null, over: false, ground: [], fetch: 0, rescued: false };
S.diff = 1; S.purse = 0; S.coins = []; S.kids = []; S.egg = null; S.spotted = []; S.phase = null; S.track = { max: 0, types: [], stage: 0, powers: 0, stolen: 0 };
const dragonCost = t => Math.round(DRAGONS[t].cost * (1 + ECON.grow * S.dragons.length) * (1 - Camp.nest('cume') - Camp.nest('vulcao')) / 5) * 5;
const TOQUE = matchMedia('(pointer: coarse)').matches;
// Qualidade: começa no alto e desce sozinha se o aparelho não acompanhar
const Gfx = {
  level: matchMedia('(pointer: fine)').matches ? 3 : (navigator.deviceMemory || 8) < 4 ? 1 : 2, auto: true, t: 0, n: 0, calma: 7000, names: ['leve', 'médio', 'alto', 'máximo'],
  apply() {
    const l = this.level; if (world) for (const g of world.grass) g.count = Math.round(g.userData.full * [.15, .5, 1, 1][l]);
    sun.shadow.radius = l > 2 ? 2 : 1; Post.fine = l > 1; Post.max = l > 2; const s = [1024, 2048, TOQUE ? 2048 : 4096, 4096][l]; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } resize();
  },
  corte: 0, preso: false, // corte 1: menos pontos na tela. preso: o aparelho só mostra 30 quadros por segundo (Modo Pouca Energia do iPhone); piorar a imagem não adianta
  nitidez() { return Math.min(devicePixelRatio || 1, [1, 1.3, TOQUE ? 1.75 : 2, 2][this.level]) * (this.corte ? .82 : 1); },
  desce() { if (TOQUE && !this.corte) { this.corte = 1; resize(); } else { this.level--; this.apply(); UI.ctl(); } if (!this.preso) { store.nivel = { n: this.level, c: this.corte, t: Date.now(), v: 2 }; persist(); } },
  tick(ms) {
    if (!this.auto || !this.level || ms <= 0) return; this.t += Math.min(ms, 500); if (Math.abs(ms - 33.3) < 4) this.r = (this.r || 0) + 1; if (++this.n < 90 && this.t < 5000) return; const m = this.t / this.n, r = (this.r || 0) / this.n; this.t = this.n = this.r = 0;
    if (performance.now() < this.calma) { if (m > 70) this.desce(); return; } // logo depois de carregar um mapa há engasgos que não dizem nada sobre o aparelho
    if (TOQUE && r > .85) { if (!this.preso) { this.preso = true; if (!this.corte) this.desce(); } return; } // 30 certinhos: é o aparelho economizando. Só tira um pouco dos pontos e para aí
    if (m < 26) this.preso = false; if (m > (TOQUE ? 21 : this.level > 2 ? 22 : 30)) this.desce();
  },
};

const overlay = o => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, depthTest: false });
const rangeRing = new THREE.Mesh(new THREE.RingGeometry(.975, 1, 72).rotateX(-Math.PI / 2), overlay(.9));
const rangeFill = new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2), overlay(.13));
rangeRing.renderOrder = rangeFill.renderOrder = 3; rangeRing.visible = rangeFill.visible = false; scene.add(rangeRing, rangeFill);

function loadWorld(map) {
  if (world) { scene.remove(world.root); world.dispose(); }
  clearUnits(); S.map = map; world = buildWorld(map); scene.add(world.root);
  hemi.color.set(map.amb); hemi.groundColor.set(map.gnd); sun.color.set(map.sun);
  scene.fog = new THREE.Fog(map.fog, 52, 125);
  const k = skyMat.uniforms; k.a.value.set(map.sky[0]); k.b.value.set(map.sky[1]).lerp(new THREE.Color(map.fog), .3); k.s.value.set(map.sun); scene.fog.color.copy(k.b.value);
  Gfx.calma = performance.now() + 5000; k.g.value.set(map.gnd).multiplyScalar(.5); Post.tom(map); const es = new THREE.Scene(), em = new THREE.Mesh(sky.geometry, skyMat); es.add(em); k.env.value = 1; const old = envRT; envRT = pmrem.fromScene(es, 0, 1, 400); k.env.value = 0; scene.environment = envRT.texture; if (old) old.dispose();
  Gfx.apply();
}
// Pede à placa de vídeo todos os programas de uma vez, para ela montar vários ao mesmo tempo; um por um, no primeiro quadro, a tela ficava parada
function aquece() { const t = renderer.getRenderTarget(); if (Gfx.level) Post.aquece(renderer); renderer.setRenderTarget(Gfx.level ? Post.alvos.main : null); const p = prova(); scene.add(p); renderer.compile(scene, camera); scene.remove(p); renderer.setRenderTarget(t); guarda(); }
// Um invasor em miniatura de cada material (gelo, fogo, raio, veneno, morte), para o celular preparar tudo antes da luta e não engasgar no primeiro golpe
let provas = null; const prova = () => { if (provas) return provas; const M = enemyModel('goblin', 0), g = M.tinta.geometry, r = provas = new THREE.Group(); r.add(M.root); for (const m of [MAT.frozen, MAT.shock, MAT.burn, MAT.poison, melts[0].m]) { const s = new THREE.SkinnedMesh(g, m); s.castShadow = s.receiveShadow = true; s.bind(M.tinta.skeleton, UM); r.add(s); } return r; };
const guardados = new Set(), guarda = () => { for (const p of renderer.info.programs) if (!guardados.has(p)) { guardados.add(p); p.usedTimes++; } }; // programa pronto não é jogado fora ao trocar de mapa
function dropModel(root) { scene.remove(root); root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.skeleton) o.skeleton.dispose(); }); }
function clearUnits() {
  for (const e of S.foes) scene.remove(e.model.root);
  for (const d of S.dragons) { dropModel(d.model.root); if (d.cage) scene.remove(d.cage); }
  for (const k of S.kids) dropModel(k.m.root); S.kids = []; if (S.egg) { scene.remove(S.egg.m); S.egg = null; }
  for (const c of S.coins) scene.remove(c.m); S.coins = [];
  for (const p of S.pools) scene.remove(p.mesh);
  if (hero) { dropModel(hero.root); hero = null; }
  clearFx(); clearDead(); clearTale(); clearFest(); setQueen(null); clearSpikes(); Regra.limpa(); clearHero(); clearMates(); clearVila();
  S.foes = []; S.dragons = []; S.shots = []; S.pools = []; S.queue = []; S.sel = null; S.moving = null; clearGround(); FX.clear();
}
function showMenu(map) {
  loadWorld(map); S.screen = 'menu'; S.running = false;
  const n = world.nest;
  if (S.kidsOn) { // Santuário: os filhotes dos ovos salvos brincam em volta do ninho
    const T = TYPES.filter(Camp.has).reverse(), N = Math.min(Gfx.level ? 7 : 4, Camp.saved() ? 1 + Math.floor(Camp.saved() / 9) : 0);
    for (let i = 0; i < N; i++) { const m = dragonModel(T[i % T.length], i > 4 ? 1 : 0); m.root.scale.setScalar(.62 + (i % 3) * .08); scene.add(m.root); S.kids.push({ m, a: i * 2.4 + .4, r: 2.6 + (i % 3) * .75, t: i * 1.7, go: 0, wait: 1 + i * .7, dir: i % 2 ? 1 : -1 }); }
    world.eggs.forEach((e, i) => { e.visible = i < 3 + (Camp.data.eggs.length ? 0 : 4); });
  } else {
    hero = dragonModel(S.show ? S.show.t : map.fav, S.show ? S.show.s : 3, S.show && bondOf(S.show.t) >= 10); hero.root.scale.setScalar(S.show ? 1.15 + S.show.s * .15 : 1.6);
    hero.root.position.set(n.x - .6, Math.max(.2, world.height(n.x - .6, n.z - 3) * .7), n.z - 2.9); hero.root.rotation.y = .5; scene.add(hero.root); if (S.show) showMates(S.show.t);
  }
  for (const p of world.perches) p.ring.visible = false; aquece();
}
const newTrack = () => ({ max: 0, types: [], stage: 0, powers: 0, stolen: 0 });
function startMap(map, save, phase) {
  if (save) S.diff = save.diff ?? 1; S.phase = phase || null; S.kidsOn = false; S.daily = phase && phase.daily || null;
  loadWorld(map); setQueen(S.phase); S.track = save && save.track ? { ...newTrack(), ...save.track } : newTrack();
  Object.assign(S, { screen: 'game', wave: 0, gold: Math.round(ECON.start * DIFFS[S.diff].gold * (1 + Camp.perk('gold')) * (dayMod('poor') ? .75 : 1)), purse: 0, nest: 10, lost: 0, running: false, endless: false, paused: false, over: false, time: 0, rescued: false });
  if (save) {
    Object.assign(S, { wave: save.wave, gold: save.gold, lost: save.lost, nest: 10 - save.lost - (save.eggs || []).length, endless: !!save.endless, rescued: !!save.resc }); for (const q of save.eggs || []) addGround(q[0], q[1]);
    for (const d of save.dragons) {
      let p = world.perches[d.p]; if (save.v !== 2) { // partida salva quando havia mais pedras: vai para a livre mais próxima
        const o = world.was[d.p]; p = o && world.perches.filter(q => !q.dragon).sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0]; }
      if (!p || p.dragon) { S.gold += d.s; continue; } // sem pedra livre: devolve o ouro
      const x = placeDragon(p, d.t); x.up = d.up.slice(); x.mode = d.m; x.spent = d.s; refreshDragon(x); }
  }
  Regra.liga(); setHero(heroPick()); resetCamera(); syncEggs(); aquece();
}
const snapshot = () => ({ v: 2, dy: S.daily || undefined, map: S.map.id, f: S.phase ? S.phase.i : null, track: S.track, diff: S.diff, wave: S.wave, gold: S.gold, lost: S.lost, endless: S.endless, eggs: S.ground.map(o => [+o.d.toFixed(2), +o.lane.toFixed(2)]), resc: S.rescued, dragons: S.dragons.map(d => ({ p: world.perches.indexOf(d.perch), t: d.type, up: d.up.slice(), m: d.mode, s: d.spent })) });

// ---------- dragões ----------
const mapBonus = t => DRAGONS[t].elems.reduce((s, e) => s + (S.map.dragon[e] || 1), 0) / DRAGONS[t].elems.length;
function stats(type, up) {
  const D = DRAGONS[type], st = stageOf(up), bonus = mapBonus(type);
  return {
    dmg: D.dmg * POWER[up[0]] * STAGE_BONUS[st] * bonus * (1 + Camp.perk('dmg')) * (1 + bondOf(type) * .02), range: (D.range + up[1] * .55) * (1 + Camp.perk('range')), area: D.area * (1 + up[1] * .2), targets: CROWD[up[2]] + (type === 'thunder' && bondOf(type) >= 5 ? 2 : 0), stage: st, rate: D.rate * (type === 'twin' && bondOf(type) >= 5 ? .88 : 1),
    burn: (D.burn || 0) * POWER[up[0]] * bonus, slow: Math.min(.75, (D.slow || 0) + up[0] * .05), freeze: (D.freeze || 0) * bonus + up[0] * .05,
  };
}
const sizeOf = up => .7 + (up[0] + up[1] + up[2]) * .07; // cada melhoria faz o dragão crescer 10% do tamanho inicial
function refreshDragon(d) {
  d.st = stats(d.type, d.up); Regra.dragao(d); if (d.boost) { d.st.dmg *= 1 + d.boost; d.st.burn *= 1 + d.boost; }
  if (d.stage !== d.st.stage) {
    if (d.model) dropModel(d.model.root);
    d.model = dragonModel(d.type, d.st.stage, bondOf(d.type) >= 10); d.model.root.position.set(d.perch.x, d.perch.y, d.perch.z); scene.add(d.model.root);
    if (d.stage !== undefined) { FX.burst(V(d.perch.x, d.perch.y + 1, d.perch.z), 0xffffff, ELEM[d.type].color, 70, 5, 1, .6); shockwave(d.perch.x, d.perch.y + .2, d.perch.z, 4, ELEM[d.type].color); d.shout = true; UI.toast(`<b>${DRAGONS[d.type].name}: ${STAGES[d.st.stage]}</b>${d.st.stage === POWER_STAGE ? `Novo poder: ${POWERS[d.type].name}.` : d.st.stage === 4 ? 'Forma máxima. O poder recarrega mais rápido.' : 'Nova forma, mais dano.'}`, 3200); }
    d.stage = d.st.stage;
  }
  d.size = sizeOf(d.up) * .94; d.show ??= d.size;
}
function pathYaw(perch) { // direção do trecho de caminho mais próximo
  let best = 9, yaw = 0; for (let i = 0; i < world.len; i += .5) { const p = world.at(i), q = Math.hypot(p.x - perch.x, p.z - perch.z); if (q < best) { best = q; yaw = Math.atan2(p.x - perch.x, p.z - perch.z); } } return yaw;
}
function moveDragon(d, to) {
  if (S.running || d.fly || d.dive || to.dragon) return false; // regra: só muda de lugar entre ondas
  const a = d.perch, dist = Math.hypot(to.x - a.x, to.z - a.z);
  a.dragon = null; a.ring.visible = true; to.dragon = d; to.ring.visible = false; d.perch = to; d.target = null; d.breath = 0;
  d.fly = { a: V(a.x, a.y, a.z), b: V(to.x, to.y, to.z), t: 0, T: 1.1 + dist / 9, h: 2.6 + dist * .13, end: pathYaw(to) };
  dust(d.fly.a); roar(d, .8); return true;
}
function dust(p) { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.3; FX.emit({ x: p.x, y: p.y + .1, z: p.z }, { x: Math.cos(a) * 3.2, y: .5 + Math.random(), z: Math.sin(a) * 3.2 }, .6 + Math.random() * .3, .3, 1, 0xe8dcc4, 0xa89878, 0, 0, 2.5); } }
function wingBeat(d, pos, vol) { const k = Math.floor((d.t * 10 - 1.2) / 6.283); if (k !== d.beat) { d.beat = k; Snd.play('flap', pos, { rate: 1.35 - .3 * d.size, vol: vol * (.7 + .3 * d.size) }); } } // som no começo de cada batida para baixo
function tickFlight(d, dt) {
  const f = d.fly, m = d.model.root; f.t += dt; const k = Math.min(1, f.t / f.T), e = k * k * (3 - 2 * k), up = Math.min(1, f.leg ? 1 : k * 5, f.next ? 1 : (1 - k) * 4.5);
  m.position.lerpVectors(f.a, f.b, e); m.position.y += Math.sin(Math.PI * Math.pow(k, .85)) * f.h + Math.sin(d.t * 10) * .1 * up;
  const turn = wrap((k > .8 ? f.end : Math.atan2(f.b.x - f.a.x, f.b.z - f.a.z)) - d.yaw); d.yaw += turn * Math.min(1, dt * 6);
  const lean = Math.abs(turn) > 2.6 ? 0 : -Math.max(-.5, Math.min(.5, turn * .6)) * up; /* meia-volta: sem inclinar, para não dar tranco */ f.roll = (f.roll || 0) + (lean - (f.roll || 0)) * Math.min(1, dt * 8); m.rotation.set((k < .5 ? -.3 : .22) * up * Math.abs(1 - 2 * k), d.yaw, f.roll, 'YXZ');
  d.model.animate(d.t, 0, 0, up); wingBeat(d, m.position, 1);
  if (d.egg) d.egg.position.set(m.position.x + Math.sin(d.yaw) * .25, m.position.y - .12, m.position.z + Math.cos(d.yaw) * .25);
  if (k < 1) return; if (f.next) return f.next(); d.fly = null; d.cd = .5; m.rotation.set(0, d.yaw, 0); m.position.copy(f.b); dust(f.b); Snd.play('land', d.perch, { rate: 1.3 - .25 * d.size }); if (S.sel === d.perch) UI.dock();
}
function placeDragon(perch, type) {
  const d = { perch, type, up: [0, 0, 0], mode: DRAGONS[type].mode || 0, el: DRAGONS[type].elems[0], hd: 0, pcd: 0, fury: 0, spent: dragonCost(type), cd: .4, breath: 0, yaw: pathYaw(perch), pitch: 0, aim: 0, t: Math.random() * 9, grow: 0 };
  perch.dragon = d; perch.ring.visible = false; S.dragons.push(d); refreshDragon(d); return d;
}
function buy(perch, type) {
  const cost = dragonCost(type); if (perch.dragon || S.gold < cost || dayStop(type)) return null;
  S.gold -= cost; const d = placeDragon(perch, type); if (Camp.perk('born')) { d.up[DRAGONS[type].mode ? 0 : 2] = 1; refreshDragon(d); }
  const T = S.track; T.max = Math.max(T.max, S.dragons.length); if (!T.types.includes(type)) T.types.push(type); roar(d); Snd.play('flap', perch); Snd.play('land', perch, { delay: .25, vol: .6 });
  FX.burst(V(perch.x, perch.y + .5, perch.z), 0xffffff, ELEM[type].color, 26, 3, .6); return d;
}
const upCost = (d, k) => d.up[k] >= MAXUP ? null : Math.round(DRAGONS[d.type].cost * UPCOST[d.up[k]] * (1 - Camp.nest('dunas')) / 5) * 5;
function upgrade(d, k) {
  const c = upCost(d, k); if (c === null || S.gold < c) return false;
  S.gold -= c; d.spent += c; d.up[k]++; refreshDragon(d); d.pop = .5; S.track.stage = Math.max(S.track.stage, d.stage); UI.float(d.perch.x, d.perch.y + 3 * d.size, d.perch.z, 'Cresceu!', ELEM[d.type].css); Snd.play('up', d.perch); if (d.shout) roar(d, 1.15); else Snd.play('growl', d.perch, { vol: 1.5, rate: 1.3 - .3 * d.size }); d.shout = false; FX.burst(V(d.perch.x, d.perch.y + 1, d.perch.z), 0xffffff, ELEM[d.type].color, 18, 2.5, .6); return true;
}
const sellValue = d => Math.round(d.spent * ECON.sell);
function sell(d) { if (d.cage) unstun(d); endFetch(d); S.gold += sellValue(d); dropModel(d.model.root); d.perch.dragon = null; d.perch.ring.visible = true; S.dragons.splice(S.dragons.indexOf(d), 1); Snd.play('coin', d.perch, { vol: 2 }); }

function pickTarget(d) {
  let best = null, bv = -Infinity;
  for (const e of S.foes) {
    if (!e.out || ['poison', 'crystal', 'root'].includes(d.type) && e.air || e.under > 0) continue; // ainda dentro da toca, ou voando acima das poças
    const r = Math.hypot(e.x - d.perch.x, e.z - d.perch.z); if (r > d.st.range) continue;
    let v = d.mode === 1 ? e.hp : d.mode === 2 ? -r : e.carry ? 1e4 + (world.len - e.d) : e.d;
    if (DRAGONS[d.type].elems.every(x => e.imm.includes(x))) v -= 1e6; // só ataca um imune se não houver outro alvo
    if (d.type === 'poison' && e.poison.has(d)) v -= 5;
    if (d.type === 'ice' && e.slowT > .4 || d.type === 'crystal' && e.trapT > 0 || d.type === 'wind' && e.pushCd > 0 || d.type === 'root' && (e.rootCd > 0 || S.hedges.some(h => Math.abs(h.d - e.d) < 1.2)) || d.type === 'sand' && e.blindT > .5) v -= 3; if (d.type === 'wind' && e.air) v += 4;
    if (v > bv) { bv = v; best = e; }
  }
  return best;
}
const mouthPos = V(0, 0, 0), dirV = V(0, 0, 0), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function tickDragon(d, dt) {
  const s = d.st, p = d.perch, m = d.model;
  d.t += dt; d.cd -= dt * (d.fury > 0 ? 3 : 1) * (1 + (d.boost || 0) * .5); if (d.fury > 0) d.fury -= dt; if (S.running && d.pcd > 0) d.pcd -= dt; aura(d, dt); d.breath = Math.max(0, d.breath - dt); d.grow = Math.min(1, d.grow + dt * 2.5);
  if (d.stun > 0) { d.stun -= dt; d.t -= dt; d.cd += dt; if (d.stun <= 0) unstun(d); return; }
  if (d.dive) { m.root.scale.setScalar(d.show); return tickDive(d, dt); }
  if (d.fly) { m.root.scale.setScalar(d.show += (d.size - d.show) * Math.min(1, dt * 5)); tickFlight(d, dt); return; }
  if (!d.breath) d.target = pickTarget(d);
  const e = d.target;
  if (e) {
    const k = wrap(Math.atan2(e.x - p.x, e.z - p.z) - d.yaw); d.yaw += k * Math.min(1, dt * 9);
    d.pitch += (Math.min(1, 3.2 / (1 + Math.hypot(e.x - p.x, e.z - p.z))) - d.pitch) * Math.min(1, dt * 6);
    if (d.cd <= 0 && Math.abs(k) < .35 && !d.breath) {
      const E = DRAGONS[d.type].elems; if (E.length > 1) { d.hd = 1 - d.hd; if (e.imm.includes(E[d.hd]) && !e.imm.includes(E[1 - d.hd])) d.hd = 1 - d.hd; } d.el = E[d.hd] || E[0];
      d.cd = s.rate; d.breath = { poison: Math.min(.62, s.rate * .8 / (d.fury > 0 ? 3 : 1)), thunder: .4, night: .55, wind: .8, steel: .95, crystal: .6, aurora: .6, root: .6, sand: .6, echo: .7, magma: .62, mirror: .55, sun: .7 }[d.el] || .5; d.fired = false; if (NOVO[d.el]) callNew(d); else
      Snd.play({ thunder: 'charge', night: 'charge', tide: 'splat' }[d.el] || d.el, p, { rate: 1.22 - .22 * d.size, vol: .75 + .25 * d.size });
    }
  }
  if (d.breath && NOVO[d.el]) NOVO[d.el](d, e);
  else if (d.breath) {
    const el = d.el, cone = el === 'fire' || el === 'ice' || el === 'tide'; m.mouths[Math.min(d.hd, m.mouths.length - 1)].getWorldPosition(mouthPos);
    if (cone) {
      d.aim = Math.atan2(e.x - p.x, e.z - p.z);
      dirV.set(e.x - mouthPos.x, 0, e.z - mouthPos.z).normalize(); dirV.y = -(mouthPos.y - e.y - .4) / (e.air ? Math.max(2, Math.hypot(e.x - p.x, e.z - p.z)) : s.range);
      FX.breath(el, mouthPos, dirV, s.range * .88, s.area * .8, 2 + d.up[1] + (d.up[2] >> 1));
    } else if (el === 'poison') { if (!d.fired) { d.fired = true; spit(d, e); } if (d.jet) gush(mouthPos, d.jet, dt, d.up[1]); }
    else if (!d.fired) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.3, r = .7; FX.emit({ x: mouthPos.x + Math.cos(a) * r, y: mouthPos.y + FX.r(.5), z: mouthPos.z + Math.sin(a) * r }, { x: -Math.cos(a) * 3, y: 0, z: -Math.sin(a) * 3 }, .22, .1, .34, 0xffffff, ELEM[el].color, 1.4); } // energia se juntando na boca
    if (!d.fired && d.breath < ({ thunder: .16, night: .2 }[el] || .3)) {
      d.fired = true;
      if (el === 'thunder') chain(d, e, mouthPos); else if (el === 'night') plasma(d, e, mouthPos);
      else {
        const hit = S.foes.map(f => { const x = f.x - p.x, z = f.z - p.z, r = Math.hypot(x, z); return { f, r, ok: r < s.range + .3 && (f === e || Math.abs(wrap(Math.atan2(x, z) - d.aim)) < s.area) }; })
          .filter(h => h.ok).sort((a, b) => (b.f === e) - (a.f === e) || a.r - b.r).slice(0, s.targets);
        for (const { f } of hit) {
          S.who = d.type; const ok = damage(f, s.dmg, el); S.who = null; if (!ok) continue; f.mark = d.type;
          if (el === 'fire') { if (f.burnT <= 0 && f.hp > 0 && !f.imm.includes('fire')) { Snd.play('ignite', f); ache(f, 'burn', .1); } f.burnT = 2.5; f.burn = Math.max(f.burn, s.burn); continue; }
          if (el === 'tide') { soak(f); continue; }
          f.slow = f.slowT > 0 ? Math.max(f.slow, s.slow) : s.slow; f.slowT = 1.9;
          if (!f.def.boss && f.thaw <= 0 && Math.random() < s.freeze) { f.freezeT = 1.3 * (bondOf('ice') >= 5 ? 1.5 : 1); f.thaw = 4; Snd.play('freeze', f); ache(f, 'cold', .15); }
          f.crackT = Math.min(f.crackT, .1 + Math.random() * .5);
        }
      }
    }
  }
  d.show += (d.size - d.show) * Math.min(1, dt * 5); if (d.pop > 0) d.pop -= dt; // cresce com um pequeno impulso
  m.root.scale.setScalar(d.show * (1 + Math.sin(Math.max(0, d.pop || 0) * 6.3) * .1) * (.3 + .7 * (1 - Math.pow(1 - d.grow, 3)))); m.root.rotation.y = d.yaw;
  // Parado e sem alvo: de vez em quando rosna ou abre e bate as asas
  d.idle = (d.idle ?? 4 + Math.random() * 9) - dt; if (d.idle < 0) { d.idle = 9 + Math.random() * 12; if (!e && Math.random() < .65) d.stretch = 1.9; else if (!d.breath) Snd.play('growl', p, { rate: 1.3 - .3 * d.size }); }
  if (d.stretch > 0) d.stretch -= dt; const st = d.stretch > 0 ? Math.sin(d.stretch / 1.9 * Math.PI) * .6 : 0; if (st > .15) wingBeat(d, p, .55);
  if (d.type === 'steel' && !d.breath) { m.root.position.set(p.x, p.y, p.z); m.root.rotation.x = 0; m.swipe = m.bite = m.lunge = m.shake = 0; }
  m.animate(d.type === 'wind' && d.breath ? d.t * 1.25 : d.t, d.breath && d.el !== 'wind' && d.el !== 'steel' ? 1 : 0, d.type === 'wind' && d.breath ? .1 : d.pitch, d.type === 'wind' && d.breath ? Math.min(1, d.breath * 5, (.8 - d.breath) * 6) : st, d.fury > 0 ? -1 : d.hd);
}
const POOLM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { opacity: { value: .6 }, uN: { value: NOISE }, uT: U.time }, vertexShader: 'varying vec2 u,w;void main(){u=uv-.5;w=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u,w;uniform float opacity,uT;uniform sampler2D uN;void main(){vec4 n=texture2D(uN,w*.16+uT*.03),b=texture2D(uN,w*.3-uT*.02);float d=length(u)*2.+(n.r-.5)*.55,a=smoothstep(.98,.8,d);float e=smoothstep(.55,.95,d),k=smoothstep(.22,.05,b.a);gl_FragColor=vec4(mix(vec3(.12,.34,.02),vec3(.55,1.05,.08),e*.7+k*.8),a*(.45+.5*e+.3*k)*min(1.,opacity*1.7));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
const poolG = new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2);
function spit(d, e) {
  const T = .55, q = world.at(e.d + (e.freezeT > 0 ? 0 : e.v * e.dir * T));
  d.jet = V(q.x, .2, q.z); S.shots.push({ d, b: d.jet, t: 0, T });
}
// Jorro contínuo de veneno: um jato grosso que sai da boca em arco e espirra onde cai
function gush(a, b, dt, lv) {
  const T = .56, G = -21, vx = (b.x - a.x) / T, vz = (b.z - a.z) / T, vy = (b.y - a.y) / T - G * T / 2, k = 1 + lv * .1, puls = .8 + .2 * Math.sin(performance.now() * .05);
  for (let n = dt * 620; n > 0; n--) if (Math.random() < n) { const u = Math.random() * dt, q = Math.random(), core = q < .5, w = core ? .3 : q < .85 ? .85 : 1.7; FX.emit({ x: a.x + vx * u, y: a.y + vy * u, z: a.z + vz * u }, { x: vx + FX.r(w), y: vy + FX.r(w), z: vz + FX.r(w) }, T * (.92 + Math.random() * .2), (core ? .26 : .13) * k * puls, (core ? .42 : .17) * k, core ? 0xc4ee3c : q < .7 ? 0xf0ffa0 : 0x6fb81e, core ? 0x55a012 : 0x2f7a10, core ? .12 : .3, G); }
  FX.emit(a, { x: FX.r(.4), y: -.6, z: FX.r(.4) }, .5, .14, .06, 0xd8ff6a, 0x4f8a1a, .1, -8);
}
function tickShots(dt) {
  for (let i = S.shots.length; i--;) {
    const s = S.shots[i]; s.t += dt; const k = Math.min(1, s.t / s.T);
    if (k < 1) continue;
    S.shots.splice(i, 1); Snd.play('splat', s.b, { rate: 1.12 - s.d.up[1] * .06 }); FX.burst(s.b, 0xd8ff6a, 0x4f8a1a, 14, 3);
    const m = new THREE.Mesh(poolG, POOLM.clone());
    m.position.set(s.b.x, .24 + Math.random() * .03, s.b.z); m.renderOrder = 1; scene.add(m);
    S.pools.push({ d: s.d, mesh: m, x: s.b.x, z: s.b.z, r: s.d.st.area, t: bondOf('poison') >= 5 ? 4.5 : 3, hit: new Set() });
  }
  for (let i = S.pools.length; i--;) {
    const p = S.pools[i]; p.t -= dt; p.age = (p.age || 0) + dt; p.mesh.scale.setScalar(p.r * Math.min(1, p.age * 5 + .2)); p.mesh.material.uniforms.opacity.value = Math.max(0, Math.min(.6, p.t * .8));
    if (p.age < .5) for (let n = dt * 90; n > 0; n--) if (Math.random() < n) FX.emit({ x: p.x + FX.r(.25), y: .3, z: p.z + FX.r(.25) }, { x: FX.r(2.4), y: 1.6 + Math.random() * 2, z: FX.r(2.4) }, .5, .2, .07, 0xe4ff7a, 0x4f9a1a, .3, -10); /* o jato espirra ao cair */ if (Math.random() < dt * 14) { const a = Math.random() * 6.3, r = Math.random() * p.r; FX.emit({ x: p.x + Math.cos(a) * r, y: .3, z: p.z + Math.sin(a) * r }, { x: 0, y: .9, z: 0 }, .8, .12, .4, 0xd2ff5a, 0x5c8f2a, 0); }
    for (const e of S.foes) if (!e.air && Math.hypot(e.x - p.x, e.z - p.z) < p.r + .25 && (p.hit.has(e) || p.hit.size < p.d.st.targets)) {
      const imm = e.imm.includes('poison');
      if (!p.hit.has(e)) { p.hit.add(e); if (imm) say(e, 'Imune', 'poison'); }
      if (!imm) e.poison.set(p.d, { t: 4, dps: p.d.st.dmg });
    }
    if (p.t <= 0) { scene.remove(p.mesh); p.mesh.material.dispose(); S.pools.splice(i, 1); }
  }
}

// ---------- raio, plasma e impactos ----------
const BOLTM = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(4), transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false });
S.fades = []; S.orbs = []; S.later = []; S.shake = 0;
function lightning(a, b, w = .09, life = .24) { // traço quebrado, com dois ramos
  const pos = [], seg = (p, q, k, jit) => { const n = Math.max(4, p.distanceTo(q) * 1.8 | 0), P = []; for (let i = 0; i <= n; i++) { const v = p.clone().lerp(q, i / n), j = i && i < n ? jit : 0; v.x += FX.r(j); v.y += FX.r(j * .7); v.z += FX.r(j); P.push(v); } for (let i = 0; i < n; i++) for (const [x, y, z] of [[k, 0, 0], [0, k, 0], [0, 0, k]]) { const u = P[i], v = P[i + 1]; pos.push(u.x - x, u.y - y, u.z - z, u.x + x, u.y + y, u.z + z, v.x - x, v.y - y, v.z - z, v.x - x, v.y - y, v.z - z, u.x + x, u.y + y, u.z + z, v.x + x, v.y + y, v.z + z); } return P; };
  const P = seg(a, b, w * .5, .28); for (let i = 0; i < 2; i++) { const s = P[1 + Math.random() * (P.length - 2) | 0]; seg(s, s.clone().add(V(FX.r(1.1), FX.r(.8), FX.r(1.1))), w * .22, .16); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const m = new THREE.Mesh(g, BOLTM(0xfff0a0)); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); S.fades.push({ m, t: 0, T: life, own: true, flick: true });
}
const ringG0 = new THREE.RingGeometry(.72, 1, 48).rotateX(-Math.PI / 2), orbG = new THREE.IcosahedronGeometry(1, 2);
function shockwave(x, y, z, r, c) { const m = new THREE.Mesh(ringG0, BOLTM(c)); m.position.set(x, y, z); m.renderOrder = 4; scene.add(m); S.fades.push({ m, t: 0, T: .45, grow: r }); }
function throwOrb(from, to, T, c, size, hit, arc = 0) { const m = new THREE.Mesh(orbG, BOLTM(c)); m.scale.setScalar(size); m.position.copy(from); scene.add(m); S.orbs.push({ m, a: from.clone(), b: to.clone(), t: 0, T, c, size, hit, arc }); }
function clearFx() { for (const r of S.rays || []) { scene.remove(r.m); r.m.material.dispose(); } S.rays = []; for (const f of S.fades) { scene.remove(f.m); f.m.material.dispose(); if (f.own) f.m.geometry.dispose(); } for (const o of S.orbs) { scene.remove(o.m); o.m.material.dispose(); } S.fades = []; S.orbs = []; S.later = []; S.shake = 0; }
function tickFx(dt) {
  S.shake = Math.max(0, S.shake - dt * 1.6);
  tickRaios(dt);
  for (let i = S.later.length; i--;) if ((S.later[i].t -= dt) <= 0) S.later.splice(i, 1)[0].f();
  for (let i = S.fades.length; i--;) { const f = S.fades[i], k = Math.min(1, (f.t += dt) / f.T); f.m.material.opacity = (1 - k) * (f.flick && Math.random() < .3 ? .4 : 1); if (f.grow) f.m.scale.setScalar(.2 + f.grow * (1 - (1 - k) ** 3)); if (k >= 1) { scene.remove(f.m); f.m.material.dispose(); if (f.own) f.m.geometry.dispose(); S.fades.splice(i, 1); } }
  for (let i = S.orbs.length; i--;) { const o = S.orbs[i], k = Math.min(1, (o.t += dt) / o.T), p = o.m.position; p.lerpVectors(o.a, o.b, k); p.y += Math.sin(k * Math.PI) * o.arc; for (let j = 0; j < 2; j++) FX.emit({ x: p.x + FX.r(.12), y: p.y + FX.r(.12), z: p.z + FX.r(.12) }, { x: FX.r(.5), y: FX.r(.5), z: FX.r(.5) }, .4, o.size * 2.6, .1, 0xffffff, o.c, 1.3); if (k >= 1) { scene.remove(o.m); o.m.material.dispose(); S.orbs.splice(i, 1); o.hit(p); } }
}
const chest = e => V(e.x, e.y + .2 + e.model.height * .45, e.z);
function chain(d, e, from) { // salta para o vizinho mais próximo, perdendo força
  let a = from.clone(), cur = e, dmg = d.st.dmg; const seen = new Set(); Snd.play('zap', e);
  for (let i = 0; i < d.st.targets && cur; i++) {
    const b = chest(cur); lightning(a, b, .13 * (1 - i * .05)); FX.burst(b, 0xffffff, 0xffe14a, 6, 2.2, 1.4, .24); damage(cur, dmg, 'thunder'); jolt(cur, .5); seen.add(cur); a = b; dmg *= .86;
    let n = null, m = d.st.area; for (const f of S.foes) if (!seen.has(f) && f.hp > 0) { const q = Math.hypot(f.x - cur.x, f.z - cur.z); if (q < m) { m = q; n = f; } } cur = n;
  }
}
function explode(x, z, r, dmg, el, cap, main) {
  const c = ELEM[el].color; const y0 = main ? main.y : .1; FX.burst(V(x, y0 + .6, z), 0xffffff, c, 40, 5, 1.4, .7); shockwave(x, y0 + .25, z, r * 1.35, c); S.shake = Math.min(.5, S.shake + .12);
  const L = S.foes.map(f => [f, Math.hypot(f.x - x, f.z - z)]).filter(q => q[0] === main || q[1] < r + .3).sort((a, b) => (b[0] === main) - (a[0] === main) || a[1] - b[1]).slice(0, cap);
  for (const [f] of L) { const full = f.hp > f.max * .98; damage(f, dmg * (f === main || !main ? 1 : .55) * (el === 'night' && main && full ? (bondOf('night') >= 5 ? 2.2 : 1.7) : 1), el); }
}
function plasma(d, e, from) {
  const T = Math.max(.12, from.distanceTo(chest(e)) / 24), q = world.at(e.d + (e.freezeT > 0 ? 0 : e.v * e.dir * T)), s = d.st; Snd.play('plasma', d.perch, { rate: 1.15 - .15 * d.size });
  throwOrb(from, V(q.x, e.y + .7, q.z), T, 0x8a5aff, .16 + s.stage * .035, p => { Snd.play('boom', p, { rate: 1.1 }); explode(p.x, p.z, s.area, s.dmg, 'night', s.targets, e.hp > 0 ? e : null); });
}
// Brilho no ar em volta dos dragões Anciões e Lendários
function aura(d, dt) {
  if (d.stage < 3 || Math.random() > dt * (d.stage > 3 ? 13 : 5)) return; const c = d.type === 'twin' ? ELEM[Math.random() < .5 ? 'fire' : 'ice'].color : ELEM[d.type].color, p = d.model.root.position, r = d.show;
  FX.emit({ x: p.x + FX.r(1.1) * r, y: p.y + (.3 + Math.random() * 1.2) * r, z: p.z + FX.r(1.1) * r }, { x: FX.r(.3), y: d.type === 'ice' || d.type === 'poison' ? -.35 : .8, z: FX.r(.3) }, 1.1, .16, .03, 0xffffff, c, 1.3);
}

// ---------- poderes especiais ----------
const powerReady = d => d.stage >= POWER_STAGE && S.running && !S.paused && d.pcd <= 0 && !d.fly && !d.dive && !(d.stun > 0);
function usePower(d) {
  if (!powerReady(d)) return false; if (!S.foes.length) { UI.toast('<b>Nenhum inimigo em campo</b>Guarde o poder para daqui a pouco.', 1500); return false; }
  const s = { ...d.st, dmg: d.st.dmg * (1 + Camp.nest('gruta')) }, big = s.stage > 3 ? 1.35 : 1, after = (t, f) => S.later.push({ t, f }), any = () => { const L = S.foes.filter(f => f.hp > 0); return L[Math.random() * L.length | 0]; };
  S.track.powers++; d.pcd = POWER_CD[s.stage] * (1 - Camp.perk('cd')) * (1 - Camp.nest('ruinas') - Camp.nest('espelhos')) * (bondOf(d.type) >= 7 ? .8 : 1); S.shake = .3; roar(d, 1.3); shockwave(d.perch.x, d.perch.y + .2, d.perch.z, 6, ELEM[d.type].color); UI.toast(`<b>${POWERS[d.type].name}</b>`, 1500);
  const wide = (n, T, f) => { for (let i = 0; i < n; i++) after(T * i / n, () => f({ x: FX.r(23), y: 0, z: FX.r(13) })); };
  if (d.type === 'fire') for (let i = 0; i < 16 * big; i++) after(.3 + i * .2, () => { const e = any(); if (!e) return; const q = world.at(e.d + e.v * e.dir * .55), x = q.x + FX.r(.5), z = q.z + FX.r(.5); throwOrb(V(x - 5, 15, z - 3), V(x, .3, z), .55, 0xff6a1a, .34, p => { Snd.play('boom', p, { rate: .85, vol: .8 }); explode(p.x, p.z, 1.7, s.dmg * 1.1 * big, 'fire', 8); for (const f of S.foes) if (!f.imm.includes('fire') && Math.hypot(f.x - p.x, f.z - p.z) < 2) { f.burnT = 3; f.burn = Math.max(f.burn, s.burn); } }); });
  else if (d.type === 'poison') { wide(170, 3, p => FX.emit({ x: p.x, y: .3 + Math.random(), z: p.z }, { x: .6, y: .25, z: 0 }, 2.4, 1.2, 3.6, 0xb8f04a, 0x3f7a12, .1)); Snd.play('splat', null, { vol: 1.5, rate: .6 }); for (const t of [.4, 1.6, 2.8]) after(t, () => { for (const e of S.foes) if (!e.imm.includes('poison')) { e.poison.set(d.type + 'P', { t: 6, dps: s.dmg * .9 * big }); e.slowT = 4; e.slow = Math.max(e.slowT > 0 ? e.slow : 0, .3); } else say(e, 'Imune', 'poison'); }); }
  else if (d.type === 'ice') { wide(260, 2.6, p => FX.emit({ x: p.x - 3, y: 4 + Math.random() * 3, z: p.z }, { x: 6, y: -3.4, z: 1 }, 1.5, .28, .12, 0xffffff, 0x9fe4ff, .6)); Snd.play('ice', null, { vol: 1.6, rate: .7 }); after(.6, () => { Snd.play('freeze', null, { vol: 1.5, rate: .8 }); for (const e of S.foes) { if (e.imm.includes('ice')) { say(e, 'Imune', 'ice'); continue; } damage(e, s.dmg * 1.5 * big, 'ice'); if (e.def.boss) { e.slowT = 4; e.slow = .6; } else { e.freezeT = 3 * big; e.thaw = 5; e.crackT = Math.random() * .4; } } }); }
  else if (d.type === 'thunder') for (let i = 0; i < 18 * big; i++) after(.2 + i * .16, () => { const e = any(); if (!e) return; const b = chest(e); lightning(V(b.x + FX.r(1.5), 14, b.z + FX.r(1.5)), b, .24, .3); Snd.play(i % 4 ? 'zap' : 'boom', e, { rate: 1.2 }); explode(e.x, e.z, 1.2, s.dmg * 1 * big, 'thunder', 4); jolt(e, .5); });
  else if (d.type === 'twin') { d.fury = 8 * big; d.cd = 0; }
  else if (NEWPOW[d.type]) NEWPOW[d.type](d, s, big, after);
  else { const e = S.foes.filter(f => f.hp > 0).sort((a, b) => b.hp - a.hp)[0]; d.breath = 0; d.dive = { t: 0, e, a: V(d.perch.x, d.perch.y, d.perch.z), hit: false, x: e.x, z: e.z, dmg: s.dmg * 5 * big }; Snd.play('charge', d.perch, { rate: .7, vol: 1.6 }); }
  UI.dock(); return true;
}
function tickDive(d, dt) { // sobe, mergulha no alvo, explode e volta
  const v = d.dive, m = d.model.root; v.t += dt; if (!v.hit && v.e.hp > 0 && S.foes.includes(v.e)) { v.x = v.e.x; v.z = v.e.z; }
  const T1 = .5, T2 = .95, T3 = 2.2, top = V(v.a.x + (v.x - v.a.x) * .35, v.a.y + 7, v.a.z + (v.z - v.a.z) * .35), hit = V(v.x, 1.1, v.z), old = m.position.clone(); let up = 1;
  if (v.t < T1) m.position.lerpVectors(v.a, top, smooth(0, T1, v.t)); else if (v.t < T2) { const k = (v.t - T1) / (T2 - T1); m.position.lerpVectors(top, hit, k * k); FX.emit(m.position, { x: 0, y: 1, z: 0 }, .5, 1.1, .2, 0xffffff, 0x8a5aff, 1.2); }
  else { if (!v.hit) { v.hit = true; Snd.play('boom', hit, { vol: 1.6, rate: .7 }); S.shake = .5; explode(v.x, v.z, 3.2, v.dmg, 'night', 12); v.b = hit; } const k = smooth(T2, T3, v.t); m.position.lerpVectors(v.b, v.a, k); m.position.y += Math.sin(k * Math.PI) * 2.6; up = Math.min(1, (T3 - v.t) * 4); }
  const dx = m.position.x - old.x, dy = m.position.y - old.y, dz = m.position.z - old.z, h = Math.hypot(dx, dz); if (h > .001) d.yaw += wrap(Math.atan2(dx, dz) - d.yaw) * Math.min(1, dt * 9); m.rotation.set(-Math.atan2(dy, h + .02) * .6 * up, d.yaw, 0, 'YXZ'); d.model.animate(d.t, v.t > T1 && v.t < T2 ? 1 : 0, 0, up); wingBeat(d, m.position, 1);
  if (v.t >= T3) { d.dive = null; m.rotation.set(0, d.yaw, 0); m.position.copy(v.a); d.cd = .4; dust(v.a); Snd.play('land', d.perch, { vol: .7 }); }
}

// ---------- inimigos ----------
const barG = new THREE.PlaneGeometry(1, .13), flat = c => new THREE.MeshBasicMaterial({ color: c, depthTest: false });
const immTex = {}, BARC = [0x1a0d10, 0x62e38c, 0xff4f5e].map(c => new THREE.Color(c));
// Todas as barras de vida saem num pedido de desenho só: fundo e vida de cada invasor, sempre de frente para a câmera
const barras = new THREE.InstancedMesh(barG, flat(0xffffff), 300); barras.count = 0; barras.frustumCulled = false; barras.renderOrder = 8; barras.setColorAt(0, BARC[0]); scene.add(barras);
const barM = new THREE.Matrix4(), barP = V(0, 0, 0), barS = V(1, 1, 1), barX = V(1, 0, 0);
function desenhaBarras() {
  let n = 0; barX.set(1, 0, 0).applyQuaternion(camera.quaternion);
  for (const e of S.foes) { const r = e.model.root, k = r.scale.x; if (!e.bar.visible || !r.visible || n > 297) continue; if (e.icon) e.bar.quaternion.copy(r.quaternion).invert().multiply(camera.quaternion);
    barP.copy(r.position); barP.y += e.bar.position.y * k; barras.setMatrixAt(n, barM.compose(barP, camera.quaternion, barS.set((e.bw + .08) * k, 1.5 * k, k))); barras.setColorAt(n++, BARC[0]);
    barP.addScaledVector(barX, -e.bw * (1 - e.vida) / 2 * k); barras.setMatrixAt(n, barM.compose(barP, camera.quaternion, barS.set(e.bw * e.vida * k, k, k))); barras.setColorAt(n++, BARC[e.def.boss ? 2 : 1]); }
  barras.count = n; barras.visible = n > 0; if (n) { for (const a of [barras.instanceMatrix, barras.instanceColor]) { a.clearUpdateRanges?.(); a.needsUpdate = true; } }
}
for (const e of TYPES) { // selo de imunidade: símbolo do elemento riscado
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#1a0d10'; x.beginPath(); x.arc(32, 32, 31, 0, 7); x.fill();
  x.save(); x.translate(11, 11); x.scale(1.75, 1.75); x.fillStyle = x.strokeStyle = ELEM[e].css; x.lineWidth = 2.4;
  const q = new Path2D(ICON[e].match(/ d="([^"]+)/)[1]); if (e === 'ice') x.stroke(q); else x.fill(q); x.restore();
  x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.moveTo(12, 52); x.lineTo(52, 12); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; immTex[e] = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false });
}
const immG = new THREE.PlaneGeometry(.5, .5), auraG = new THREE.RingGeometry(.9, 1.15, 32).rotateX(-Math.PI / 2);
// Cavaleiro Rúnico: a espécie em que o jogador mais investiu
const runeOf = () => { const n = {}; let b = null; for (const d of S.dragons) { n[d.type] = (n[d.type] || 0) + d.spent; if (!b || n[d.type] > n[b]) b = d.type; } return b || 'fire'; };
function runeRing(t) { // runas acesas que giram em volta do corpo
  const T = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, X = (d, y) => V(Math.sin(a + d) * .78, y, Math.cos(a + d) * .78); T.push(rod(X(0, -.2), X(0, .2), .026, .026, 0xffffff)); if (i % 3 === 0) T.push(rod(X(0, .16), X(.2, .02), .024, .024, 0xffffff), rod(X(.2, .02), X(0, -.1), .024, .024, 0xffffff)); else if (i % 3 === 1) T.push(rod(X(0, .2), X(.18, .05), .024, .024, 0xffffff), rod(X(0, 0), X(.18, -.15), .024, .024, 0xffffff)); else T.push(rod(X(-.15, .08), X(0, .2), .024, .024, 0xffffff), rod(X(.15, .08), X(0, .2), .024, .024, 0xffffff)); }
  for (const y of [-.3, .3]) T.push(P(new THREE.TorusGeometry(.78, .016, 6, 48).rotateX(Math.PI / 2), 0xffffff, V(0, y, 0)));
  return new THREE.Mesh(runeG ??= merge(T), new THREE.MeshBasicMaterial({ color: C3(ELEM[t].color).multiplyScalar(1.6) }));
}
let runeG = null;
function spawn(type) {
  const def = ENEMIES[type], mod = S.map.enemy[type] || {}, tier = waveTier(S.wave), model = enemyModel(type, tier), hp = def.hp * waveHp(S.wave) * DIFFS[S.diff].hp * (mod.hp || 1);
  const rune = type === 'rune' ? runeOf() : null, e = {
    type, def, tier, model, hp, max: hp, speed: def.speed * (mod.speed || 1) * (1 - Camp.nest('pico')) * (dayMod('fast') ? 1.18 : 1), armor: def.armor + TIER_ARMOR[tier] + (dayMod('armor') ? 3 : 0), imm: rune ? DRAGONS[rune].elems.slice() : def.imm.slice(), res: def.res || [],
    y: .1, air: false, comboT: 0, last: null, d: 0, dir: 1, lane: (Math.random() - .5) * (def.hp > 300 ? .3 : 1.3), v: 0, x: -99, z: 0, carry: 0, walk: STEP[type] === 'boot' || type === 'skeleton' ? S.time * def.speed * (mod.speed || 1) * 4.2 / Math.sqrt(model.height) : Math.random() * 6, // tropas marcham no mesmo passo
    yaw: Math.PI / 2,
    burnT: 0, burn: 0, slowT: 0, slow: 0, freezeT: 0, thaw: 0, poison: new Map(), healT: 2, sayT: 0, cyc: 0, crackT: 9, toolT: 1 + Math.random() * 5, hitT: 0,
  };
  const b = e.bar = new THREE.Group(), w = e.bw = def.boss ? 2 : .55 + model.height * .22; e.vida = 1; b.position.y = model.height + .35;
  if (e.imm.length) { e.icon = new THREE.Mesh(immG, immTex[rune || e.imm[0]]); e.icon.position.x = -w / 2 - .3; e.icon.renderOrder = 10; b.add(e.icon); }
  if (def.boss) { e.aura = new THREE.Mesh(auraG, new THREE.MeshBasicMaterial({ transparent: true, opacity: .85 })); e.aura.position.y = .2; model.root.add(e.aura); e.aura.material.color.set(def.imm.length ? ELEM[def.imm[0]].color : 0xffc83a); Snd.play('horn', null, { rate: .8 }); }
  if (rune) { e.ring = runeRing(rune); e.ring.position.y = model.height * .42; model.root.add(e.ring); }
  model.root.add(b); scene.add(model.root); S.foes.push(e); if (!S.spotted.includes(type)) { S.spotted.push(type); if (!S.sel && S.running) UI.dock(); } return e;
}
function say(e, text, elem) {
  if (e.sayT > 0 || S.time - (S.said || -9) < .35 && S.time >= S.said) return; e.sayT = 1.2; S.said = S.time; UI.float(e.x, e.y + e.model.height + .8, e.z, text, ELEM[elem].css);
}
function damage(e, n, elem, dot) {
  if (e.hp <= 0 || e.under > 0) return false;
  if (e.imm.includes(elem)) { if (!dot) say(e, 'Imune', elem); return false; }
  if (e.trapT > 0 && elem !== 'crystal') n *= 1.25; /* cristal reflete os golpes dos outros */ if (e.def.boss) n *= 1 + Camp.nest('cratera') + Camp.nest('meianoite');
  if (e.res.includes(elem)) n *= .5; if (e.def.weak && e.def.weak.includes(elem)) n *= 1.4;
  if (e.sombra > 0 && elem !== 'hero' && !FURA.includes(elem)) n *= .5; if (e.shell > 0) { n *= .2; if (!dot) say(e, 'Casca!', 'twin'); }
  if (elem === 'steel' && !dot && e.armor > 0) { e.armor = Math.max(0, e.armor - 2); say(e, 'Armadura quebrada', 'steel'); }
  if (elem !== 'poison' && elem !== 'steel' && elem !== 'echo' && !dot) n = Math.max(n * .3, n - e.armor);
  e.hp -= n; e.last = elem; if (!dot) combo(e, elem, n); return true;
}
function earn(n) { S.purse += n * DIFFS[S.diff].gold * (S.phase ? 1.1 : 1); const k = Math.floor(S.purse); S.purse -= k; S.gold += k; return k; }
const coinG = merge([P(new THREE.CylinderGeometry(.2, .2, .06, 24), 0xe2b13c), P(new THREE.TorusGeometry(.19, .03, 8, 24).rotateX(Math.PI / 2), 0xffe08a), P(G_.octa, 0xffe08a, V(0, 0, 0), V(.09, .045, .09))]);
function dropCoins(e) {
  const k = earn(e.def.gold * (1 + e.tier * .15) * (1 + Camp.perk('coin'))); UI.float(e.x, e.model.height * .6 + .7, e.z, '+' + k, '#ffd15a'); Snd.play('coin', e, { delay: .12 });
  for (let i = 0, n = e.def.boss ? 14 : e.def.gold > 15 ? 5 : e.def.gold > 7 ? 2 : 1; i < n; i++) { const m = mesh(coinG); m.position.set(e.x, .9, e.z); m.rotation.set(1.2, 0, 0); scene.add(m); S.coins.push({ m, t: 0, vx: FX.r(n > 1 ? 1.6 : .5), vy: 4.2 + Math.random() * 1.4, vz: FX.r(n > 1 ? 1.6 : .5) }); }
}
function tickCoins(dt) { for (let i = S.coins.length; i--;) { const c = S.coins[i], p = c.m.position; c.t += dt; c.vy -= 11 * dt; p.x += c.vx * dt; p.y = Math.max(.35, p.y + c.vy * dt); p.z += c.vz * dt; c.m.rotation.y += dt * 9; c.m.scale.setScalar(Math.min(1, (1 - c.t) * 5)); if (c.t > .98) { FX.burst(p, 0xffffff, 0xffc83a, 3, .8, 1, .22); scene.remove(c.m); S.coins.splice(i, 1); } } }
function kill(e) {
  e.how = e.freezeT > 0 || e.last === 'crystal' ? 'ice' : e.last === 'aurora' ? 'queen' : ['wind', 'tide', 'steel', 'hero', 'root', 'sand', 'echo', 'mirror'].includes(e.last) ? 'fall' : e.last === 'magma' || e.last === 'sun' ? 'fire' : e.last; if (e.burnT > 0 && bondOf('fire') >= 5) spread(e); dropCoins(e); die(e);
  FX.burst(V(e.x, e.y + .7, e.z), 0xfff2d0, 0x8a6a50, e.def.boss ? 60 : 9, e.def.boss ? 6 : 2.5, .2, e.def.boss ? .6 : .32);
  const n = e.carry; takeEggs(e.model); if (n && fallRule()) { for (let i = 0; i < n; i++) addGround(e.d + (i - (n - 1) / 2) * .8, e.lane, e.y + e.model.height * .5, true); UI.float(e.x, 2, e.z, n > 1 ? 'Os ovos caíram!' : 'O ovo caiu!', '#ffd15a'); Snd.play('egg', e, { rate: 1.3, vol: .7 }); }
  else if (n) { S.nest += e.carry; UI.float(e.x, 2, e.z, e.carry > 1 ? 'Ovos salvos!' : 'Ovo salvo!', '#5ff5da'); Snd.play('save'); syncEggs(); }
}
function syncEggs() { world.eggs.forEach((m, i) => { m.visible = i < S.nest - S.fetch; }); }

// ---------- ovos caídos na estrada ----------
// Nas fases mais difíceis o ovo fica onde o ladrão morreu, inclusive de uma onda para a outra
const fallRule = () => S.phase ? S.phase.i >= 6 : S.map.id !== 'serra';
const FALL = { wait: 6, slow: .7 }; // segundos até alguém poder pegar; velocidade de quem pegou do chão
const haloG = new THREE.RingGeometry(.42, .56, 40).rotateX(-Math.PI / 2);
function addGround(d, lane, y = .4, roll) {
  d = Math.max(CAVE + 1.2, Math.min(world.len - 2, d)); const p = world.at(d), q = world.at(d + .4), l = Math.hypot(q.x - p.x, q.z - p.z) || 1, x = p.x - (q.z - p.z) / l * lane, z = p.z + (q.x - p.x) / l * lane;
  const m = eggMesh(), halo = new THREE.Mesh(haloG, new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: .8, depthWrite: false })); m.position.set(x, Math.max(.4, y), z); m.rotation.z = 1.25; halo.position.set(x, .24, z); scene.add(m, halo);
  S.ground.push({ d, lane, x, z, m, halo, t: roll ? 0 : 9, vy: roll ? 2.6 : 0 });
}
function dropGround(o) { scene.remove(o.m, o.halo); o.halo.material.dispose(); S.ground.splice(S.ground.indexOf(o), 1); }
function clearGround() { for (const o of [...S.ground]) dropGround(o); S.fetch = 0; S.rescued = false; }
function tickGround(dt) {
  for (const o of S.ground) { o.t += dt; const p = o.m.position; if (p.y > .4 || o.vy > 0) { o.vy -= 11 * dt; p.y += o.vy * dt; o.m.rotation.y += dt * 5; if (p.y < .4) { p.y = .4; o.vy = o.vy < -2 ? -o.vy * .38 : 0; } }
    const w = calm ? .5 : .5 + .5 * Math.sin(S.time * 4 + o.d); o.halo.scale.setScalar(1 + w * .22); o.halo.material.opacity = .45 + w * .45; if (!calm && Math.random() < dt * 3) FX.emit({ x: o.x + FX.r(.3), y: .5, z: o.z + FX.r(.3) }, { x: 0, y: .9, z: 0 }, .9, .08, .02, 0xffffff, 0xffd98a, 1); }
}
function grab(e) { // invasor passa por um ovo no chão: pega e volta dali mesmo. Chefe na ida não se desvia do ninho
  if (!S.ground.length || !e.out || e.carry >= (e.def.steal || 1) || e.def.boss && e.dir > 0) return; const o = S.ground.find(o => o.t > FALL.wait && Math.abs(o.d - e.d) < .4); if (!o) return;
  dropGround(o); e.carry++; e.dir = -1; e.heavy = true; giveEggs(e.model, e.type, e.carry); Snd.play('egg', e); UI.float(e.x, 2.4, e.z, 'Pegou o ovo do chão!', '#ff9a8a');
}
// Resgate: um dragão busca um ovo por intervalo. O ovo já conta como salvo na partida; a cena vem depois
const canRescue = () => S.screen === 'game' && !S.running && !S.over && !S.rescued && S.ground.length > 0 && S.dragons.some(d => !d.fly && !d.dive);
function rescue(o) {
  if (!canRescue() || !S.ground.includes(o)) return false; const d = S.dragons.filter(d => !d.fly && !d.dive).sort((a, b) => Math.hypot(a.perch.x - o.x, a.perch.z - o.z) - Math.hypot(b.perch.x - o.x, b.perch.z - o.z))[0];
  const P0 = d.perch, home = V(P0.x, P0.y, P0.z), at = V(o.x, .75, o.z), nest = V(world.nest.x, 1.5, world.nest.z), m = o.m, halo = o.halo; if (d.cage) unstun(d); S.rescued = true; S.ground.splice(S.ground.indexOf(o), 1); S.nest++; S.fetch = 1; d.egg = null; d.got = m; d.halo = halo; d.target = null; d.breath = 0; syncEggs();
  const leg = (a, b, n, next) => { const L = Math.hypot(b.x - a.x, b.z - a.z); d.fly = { a, b, t: 0, roll: d.fly ? d.fly.roll : 0, T: .75 + L / 10, h: 1.6 + L * .1, end: next ? Math.atan2(b.x - a.x, b.z - a.z) : pathYaw(P0), leg: n, next }; };
  leg(home, at, 0, () => { scene.remove(halo); d.halo = null; m.rotation.set(0, 0, 0); d.egg = m; Snd.play('flap', o, { vol: 1.2 }); FX.burst(at, 0xffffff, 0xffd98a, 14, 2.4, 1, .3);
    leg(at, nest, 1, () => { endFetch(d); UI.float(nest.x, 2.2, nest.z, 'Ovo salvo!', '#5ff5da'); Snd.play('save'); leg(nest, home, 2, null); }); });
  dust(home); roar(d, .7); return true;
}
function endFetch(d) { if (!d.got) return; scene.remove(d.got); if (d.halo) scene.remove(d.halo); d.got = d.egg = d.halo = null; S.fetch = 0; syncEggs(); }
function removeFoe(e, keep) { if (!keep) scene.remove(e.model.root); if (e.aura) e.aura.material.dispose(); S.foes.splice(S.foes.indexOf(e), 1); }
// Habilidades dos chefes
function bossAct(e, dt) {
  e.abT = (e.abT ?? 4) - (e.blindT > 0 ? 0 : dt); // cego, o chefe não prepara nada
  if (e.type === 'salalord') { if (!e.rage && e.hp < e.max * .5) { e.rage = true; UI.toast('<b>O Senhor Salamandra se enfureceu</b>Ele está muito mais rápido.', 2400); Snd.play('roarFire', e, { rate: 1.1 }); shockwave(e.x, .4, e.z, 4, 0xff6a1f); S.shake = .3; } if (e.rage && Math.random() < dt * 20) FX.emit({ x: e.x + FX.r(.6), y: .3 + Math.random() * 1.6, z: e.z + FX.r(.6) }, { x: 0, y: 1.8, z: 0 }, .5, .5, .1, 0xffd65a, 0xe0380a, 1.2); return; }
  if (e.abT > 0) return;
  const call = (t, n) => { for (let i = 0; i < n; i++) { const k = spawn(t); k.d = Math.max(0, e.d - .6 - i * .5); k.dir = 1; FX.burst(V(e.x, .5, e.z), 0xffffff, 0x8affd0, 5, 2, .6); } };
  if (e.type === 'gking') { e.abT = 8; call('goblin', 3); Snd.play('horn', e, { rate: 1.25, vol: .6 }); }
  else if (e.type === 'lich') { e.abT = 7; call('skeleton', 2); Snd.play('bone', e, { vol: 2, rate: .7 }); }
  else if (e.type === 'warden') { e.abT = 11; e.hitT = .5; for (const f of S.foes) if (f !== e && f.dir > 0) { f.rush = 3; FX.burst(V(f.x, f.y + .6, f.z), 0xffffff, 0xffd15a, 3, 1.4, 1, .22); } Snd.play('clang', e, { rate: .4, vol: 2.4 }); Snd.play('clang', e, { rate: .4, vol: 1.6, delay: .55 }); shockwave(e.x, .5, e.z, 7, 0xffd15a); UI.float(e.x, e.model.height + 1, e.z, 'O sino tocou!', '#ffd15a'); }
  else if (e.type === 'geode') { // fecha a casca de cristal
    e.abT = 11; e.shell = 3.6; e.hitT = .5; UI.float(e.x, e.model.height + 1, e.z, 'Casca de cristal!', '#e0b0ff'); Snd.play('freeze', e, { vol: 1.8, rate: .6 }); Snd.play('crumble', e, { vol: 1.2 }); shockwave(e.x, .5, e.z, 5, 0xd88aff);
    if (!e.husk) { e.husk = new THREE.Mesh(ICEG, HUSKM); e.husk.position.y = e.model.height * .5; e.husk.scale.set(1.5, e.model.height * .62, 1.5); e.model.root.add(e.husk); }
  } else if (e.type === 'devourer') { // apaga os dois dragões mais próximos; aos dois terços e a um terço da vida, chama Espectros
    const n = e.hp < e.max * .33 ? 2 : e.hp < e.max * .66 ? 1 : 0; if (n > (e.calls || 0)) { e.calls = n; e.abT = 3; call('wraith', 3); Snd.play('roarNight', e, { vol: 1.4, rate: .7 }); UI.toast('<b>O Devorador chama os Espectros</b>Eles somem e reaparecem mais perto do ninho.', 2600); return; }
    const L = S.dragons.filter(d => !d.fly && !d.dive && !(d.stun > 0) && Math.hypot(d.perch.x - e.x, d.perch.z - e.z) < 9).sort((a, b) => Math.hypot(a.perch.x - e.x, a.perch.z - e.z) - Math.hypot(b.perch.x - e.x, b.perch.z - e.z)).slice(0, 2); if (!L.length) { e.abT = 1; return; }
    e.abT = 11; e.hitT = .5; Snd.play('roarNight', e, { vol: 1.2, rate: .75 }); for (const d of L) throwOrb(V(e.x, e.y + 3, e.z), V(d.perch.x, d.perch.y + 1, d.perch.z), .6, 0xff2438, .3, () => { if (S.dragons.includes(d)) stun(d, 3, false, 'Apagado!'); }, 1.5);
  } else if (CHEFES[e.type]) CHEFES[e.type](e, call);
  else { // gigante, Caçador e Dragão de Ferro: tiram um dragão de combate por alguns segundos
    const L = S.dragons.filter(d => !d.fly && !d.dive && !(d.stun > 0) && Math.hypot(d.perch.x - e.x, d.perch.z - e.z) < 8.5).sort((a, b) => Math.hypot(a.perch.x - e.x, a.perch.z - e.z) - Math.hypot(b.perch.x - e.x, b.perch.z - e.z)), d = L[0]; if (!d) { e.abT = 1; return; }
    const ice = e.type === 'icegiant'; e.abT = ice ? 9 : 11; e.hitT = .5; if (e.type === 'iron') { e.land = 3.4; Snd.play('land', e, { vol: 1.6, rate: .75 }); if (!e.called && e.hp < e.max * .5) { e.called = true; call('gargoyle', 3); UI.toast('<b>Gárgulas!</b>O Caçador chamou reforço do céu.', 2400); } } throwOrb(chest(e), V(d.perch.x, d.perch.y + 1, d.perch.z), .5, ice ? 0x8fe4ff : 0xffb070, .26, () => { if (!S.dragons.includes(d)) return; stun(d, ice ? 4 : 3, ice); }, 1.5);
  }
}
const HUSKM = new THREE.MeshStandardMaterial({ color: 0xd8a8ff, transparent: true, opacity: .42, roughness: .06, emissive: 0x6a2ac0, emissiveIntensity: .6, flatShading: true, depthWrite: false });
const ICEM = new THREE.MeshStandardMaterial({ color: 0xa8e8ff, transparent: true, opacity: .5, roughness: .08, emissive: 0x2a7fae, emissiveIntensity: .5, flatShading: true, depthWrite: false }), CHAINM = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: .8, roughness: .35 });
const ICEG = new THREE.IcosahedronGeometry(1, 1), CHAING = (() => { const T = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; T.push(P(new THREE.TorusGeometry(.13, .04, 6, 10), 0x9aa3ad, V(Math.sin(a), (r - 1) * .45 + Math.sin(a * 2) * .12, Math.cos(a)), 1, [i % 2 * 1.57, a + 1.57, 0])); } return merge(T); })();
function stun(d, t, ice, word) {
  t *= 1 - Camp.nest('fortaleza') - Camp.nest('relogio'); d.stun = t; d.breath = 0; if (!d.fly && !d.dive) { d.model.root.position.set(d.perch.x, d.perch.y, d.perch.z); d.model.root.rotation.x = 0; } UI.float(d.perch.x, d.perch.y + 2.6 * d.size, d.perch.z, word || (ice ? 'Congelado!' : 'Acorrentado!'), ice ? '#8fdcff' : '#ffc890'); Snd.play(ice ? 'freeze' : 'clang', d.perch, { vol: 1.6 });
  d.cage = new THREE.Mesh(ice ? ICEG : CHAING, ice ? ICEM : CHAINM); d.cage.position.set(d.perch.x, d.perch.y + .8 * d.size, d.perch.z); d.cage.scale.set(1.25 * d.size, 1.15 * d.size, 1.45 * d.size); d.cage.rotation.y = d.yaw; scene.add(d.cage);
}
function unstun(d) { if (d.cage) { scene.remove(d.cage); d.cage = null; Snd.play('shatter', d.perch, { vol: .8 }); FX.burst(V(d.perch.x, d.perch.y + 1, d.perch.z), 0xffffff, 0x9fe4ff, 14, 3, .5); } d.stun = 0; }
// Reações de dor: pain = [tipo, tempo até o próximo gemido]
function ache(e, kind, wait = 0) { if (e.hp <= 0 || (e.ache === kind && e.acheT < 1.2)) return; e.ache = kind; e.acheT = wait; }
function jolt(e, t) { if (e.hp <= 0 || e.imm.includes('thunder')) return; if (!(e.shockT > 0)) { Snd.play('buzz', e); moan(e, 'shock'); } e.shockT = Math.max(e.shockT || 0, t); }
const EVERY = { burn: [1.5, 1.8], cold: [2.4, 2.6], sick: [2.2, 2.4] };
function suffer(e, dt, pois) { // geme enquanto o efeito dura; o corpo e as partículas acompanham
  const kind = e.freezeT > 0 ? null : e.burnT > 0 && !e.imm.includes('fire') ? 'burn' : pois ? 'sick' : e.slowT > 0 && !e.imm.includes('ice') ? 'cold' : null, h = e.model.height, at = (k, y) => ({ x: e.x + FX.r(k), y: y + e.y - .1, z: e.z + FX.r(k) });
  if (kind && kind !== e.ache) { e.ache = kind; e.acheT = Math.random() * .5; } if (!kind && e.freezeT <= 0) e.ache = null;
  if (e.ache && (e.acheT -= dt) <= 0) { const [a, b] = EVERY[e.ache]; e.acheT = a + Math.random() * b; moan(e, e.ache, e.ache === 'cold' ? .75 : .9); }
  e.pain = (e.pain || 0) + ((e.shockT > 0 ? 1 : kind === 'burn' ? .75 : kind === 'sick' ? .4 : 0) - (e.pain || 0)) * Math.min(1, dt * 9);
  if (e.burnT > 0 && Math.random() < dt * 24) FX.emit(at(.24, .25 + Math.random() * h * .55), { x: 0, y: 1.7, z: 0 }, .5, .42, .05, 0xffd65a, 0xe0380a, 1); if (e.burnT > 0 && Math.random() < dt * 5) FX.emit(at(.2, h * .7), { x: .2, y: 1.3, z: 0 }, 1.1, .25, .8, 0x4a4040, 0x2a2424, 0);
  if (pois && Math.random() < dt * 9) FX.emit(at(.28, .4 + Math.random() * h * .5), { x: 0, y: .8, z: 0 }, .8, .1, .24, 0xd8ff6a, 0x5a9a1a, .3);
  if (kind === 'cold' && Math.random() < dt * 7) FX.emit(at(.25, h * .6), { x: .1, y: .3, z: .1 }, .9, .14, .5, 0xffffff, 0xa8dcf4, .1);
  if (e.shockT > 0 && Math.random() < dt * 34) { const a = at(.32, .3 + Math.random() * h * .55), b = at(.32, .3 + Math.random() * h * .55); lightning(V(a.x, a.y, a.z), V(b.x, b.y, b.z), .035, .07); }
}
function placeFoe(e, dt) { // posição e direção na estrada
  const p = world.at(e.d), q = world.at(e.d + .4), r = world.at(e.d - .1), dx = q.x - r.x, dz = q.z - r.z, l = Math.hypot(dx, dz) || 1; e.x = p.x - dz / l * e.lane; e.z = p.z + dx / l * e.lane;
  e.yaw += wrap(Math.atan2(dx * e.dir, dz * e.dir) - e.yaw) * Math.min(1, dt * 8); e.model.root.position.set(e.x, e.y, e.z); e.model.root.rotation.y = e.yaw;
}
function tickFoe(e, dt) {
  e.comboT -= dt; e.sayT -= dt; e.thaw -= dt; e.burnT -= dt; e.slowT -= dt; e.freezeT -= dt; newFoe(e, dt); const dots = 1 + Camp.nest('pantano');
  if (e.burnT > 0) damage(e, e.burn * dt * dots, 'fire', true); else e.burn = 0;
  let pois = false;
  for (const [k, p] of e.poison) { p.t -= dt; if (p.t <= 0) e.poison.delete(k); else pois = damage(e, p.dps * dt * dots, 'poison', true) || pois; }
  if (e.def.boss) {
    e.cyc += dt; if (e.type === 'hunter') { const c = Math.floor(e.cyc / 5) % 3; if (e.c !== c) { e.c = c; e.imm = [ELEMS[c]]; e.icon.material = immTex[ELEMS[c]]; e.aura.material.color.set(ELEM[ELEMS[c]].color); } }
    e.aura.scale.setScalar((1.1 + Math.sin(e.cyc * 4) * .1) * Math.max(1, e.model.height / 2.6)); if (e.freezeT <= 0) bossAct(e, dt); watchQueen(e); if (e.husk) { e.shell -= dt; e.husk.visible = e.shell > 0; e.husk.rotation.y += dt * .7; }
  }
  if ((e.type === 'shaman' || e.type === 'lich') && (e.healT -= dt) < 0) {
    e.healT = 3; let any = false;
    for (const f of S.foes) if (f !== e && f.hp > 0 && f.hp < f.max && Math.hypot(f.x - e.x, f.z - e.z) < 3.5) { f.hp = Math.min(f.max, f.hp + f.max * .12); any = true; FX.burst(V(f.x, 1, f.z), 0xc8ffd8, 0x3fe08a, 5, 1.2, .5); }
    if (any) FX.burst(V(e.x, 1.3, e.z), 0xffffff, 0x3fe08a, 10, 2, .7), Snd.play('heal', e);
  }
  e.rush = (e.rush || 0) - dt; e.land = (e.land || 0) - dt; if (e.type === 'iron') { e.model.air = e.land > 0 || e.freezeT > 0 ? 0 : 1; }
  if (e.type === 'wraith' && !e.gone && !(e.litT > 0) && e.hp > 0 && e.hp < e.max * .5 && e.out) { // some e reaparece adiante, limpo de efeitos
    e.gone = true; const puff = () => FX.burst(V(e.x, e.y + .9, e.z), 0xe8f8ff, 0x5a4ab0, 20, 2.6, .8, .5); puff(); e.d = e.dir > 0 ? Math.min(world.len - 2, e.d + 3.6) : Math.max(OUT + .5, e.d - 3.6); e.burnT = e.slowT = e.freezeT = 0; e.burn = 0; e.poison.clear(); placeFoe(e, dt); puff(); Snd.play('charge', e, { rate: 1.5, vol: .8 });
  }
  if (e.hp <= 0) { if (e.copia) { FX.burst(chest(e), 0xffffff, 0xbfe4ff, 20, 3.4, 1, .3); Snd.play('shatter', e, { vol: .5, rate: 1.5 }); removeFoe(e); return; } kill(e); removeFoe(e, true); lay(e); return; }
  e.v = e.freezeT > 0 || e.land > 0 || e.trapT > 0 || e.held > 0 ? 0 : e.speed * (e.rage ? 1.75 : e.rush > 0 ? 1.7 : 1) * (e.carry ? (1 - Camp.perk('thief')) * (e.heavy ? FALL.slow : 1) : 1) * (e.slowT > 0 ? 1 - e.slow * (e.def.boss ? .5 : 1) : 1) * (e.blindT > 0 ? e.def.boss ? .85 : .7 : 1) * (e.under > 0 ? 1.5 : 1) * Regra.passo(e); e.d += e.v * e.dir * dt;
  const end = world.len - 1.3;
  if (e.dir > 0 && e.d >= end) {
    const n = Math.min(S.nest, e.def.steal || 1); e.dir = -1; e.d = end;
    if (n) {
      S.nest -= n; S.track.stolen += n; e.carry = n; giveEggs(e.model, e.type, n); syncEggs(); Snd.play('egg'); UI.float(e.x, 2.4, e.z, n > 1 ? `Roubou ${n} ovos!` : 'Roubou um ovo!', '#ff9a8a');
    }
  }
  grab(e);
  if (e.dir < 0 && e.d <= OUT) { if (e.carry) { S.lost += e.carry; UI.lostEgg(); Snd.play('egg', null, { rate: .8 }); } removeFoe(e); return; }
  const out = e.d > OUT; if (out !== e.out) { // cruza a boca da toca: poeira ao sair
    if (out && e.dir > 0) { const m = world.at(CAVE); for (let i = 0; i < (e.def.boss ? 16 : 5); i++) FX.emit({ x: m.x + FX.r(.7), y: .15, z: m.z + FX.r(.7) }, { x: .5 + FX.r(.6), y: .5, z: FX.r(.6) }, 1.1, .3, 1.1, 0xc8b8a0, 0x9a8a78, 0); if (e.def.boss) Snd.play('stomp', e, { vol: 1.6, rate: .8 }); }
    e.out = e.model.root.visible = out;
  }
  if (e.def.boss && !e.shown && e.dir > 0 && e.d > CAVE - 1) { e.shown = true; bossScene(e); }
  if (e.def.fly) { const up = e.freezeT > 0 || e.land > 0 ? .1 : e.def.fly * smooth(OUT, OUT + 5, e.d) * (1 - .5 * smooth(end - 4, end, e.d)) + Math.sin(S.time * 1.7 + e.lane * 9) * .12; e.y += (Math.max(.1, up) - e.y) * Math.min(1, dt * (e.freezeT > 0 ? 7 : 2.5)); e.air = e.y > .8; }
  placeFoe(e, dt);
  e.walk += e.def.fly ? (e.freezeT > 0 ? 0 : dt * (e.type === 'harpy' ? 9 : 7) * (e.slowT > 0 ? .7 : 1)) : e.v * dt * 4.2 / Math.sqrt(e.model.height); const foot = Math.floor(e.walk / Math.PI); if (foot !== e.foot) { e.foot = foot; Snd.play(STEP[e.type], e, { rate: 1.15 - .1 * e.def.hp ** .2 / 2.4, vol: e.def.fly ? .22 : e.type === 'yeti' ? .4 : e.def.boss ? 1.3 : 1 }); }
  // Gelo estalando no corpo e armas batendo durante a marcha
  if (e.slowT > 0 || e.freezeT > 0) { if ((e.crackT -= dt) < 0) { e.crackT = e.freezeT > 0 ? .22 + Math.random() * .3 : .8 + Math.random() * 1.2; Snd.play('trec', e, { vol: e.freezeT > 0 ? 1 : .45 }); if (e.freezeT > 0) FX.burst(V(e.x, e.y + .8, e.z), 0xffffff, 0x8fdcff, 3, 1.2, .3, .16); } } else e.crackT = 9;
  if (e.hitT > 0) e.hitT -= dt;
  if (TOOL[e.type] && e.freezeT <= 0 && (e.toolT -= dt) < 0) { e.toolT = 2.5 + Math.random() * 5; e.hitT = .5; } if (e.hitT > 0 && e.hitT < .27 && !e.rang) { e.rang = true; Snd.play(TOOL[e.type], e, { vol: e.def.boss ? 1.5 : 1, rate: e.def.boss ? .7 : 1 }); } if (e.hitT <= 0) e.rang = false;
  if (e.ring) e.ring.rotation.y += dt * 1.6;
  suffer(e, dt, pois); e.model.walk(e.walk, e.hitT > 0 ? Math.sin(e.hitT / .5 * Math.PI) : 0, e.pain, e.shockT > 0 ? 1.6 : e.slowT > 0 && e.freezeT <= 0 && !e.imm.includes('ice') ? .7 : 0, S.time); 
  if (e.shockT > 0) e.shockT -= dt;
  e.model.setMat(e.shockT > 0 ? (Math.sin(S.time * 60) > -.3 ? MAT.shock : MAT.base) : e.freezeT > 0 || (e.slowT > 0 && !pois && e.burnT <= 0) ? MAT.frozen : e.burnT > 0 ? MAT.burn : pois ? MAT.poison : MAT.base);
  e.vida = Math.max(.001, e.hp / e.max);
}

// ---------- ondas ----------
function startWave() {
  if (S.running || S.over || S.screen !== 'game') return;
  S.before = snapshot(); S.wave++; S.running = true; S.moving = null; S.waveT = 0; S.queue = []; S.spotted = []; cam.free = false; Snd.play('horn');
  for (const [t, n, g, d] of waveNow(S.wave)) for (let i = 0; i < n; i++) S.queue.push({ t, at: d + i * g });
  S.queue.sort((a, b) => a.at - b.at); UI.waveStart(); Regra.onda();
}
function step(dt) {
  S.time += dt;
  if (S.running) { S.waveT += dt; while (S.queue.length && S.queue[0].at <= S.waveT) spawn(S.queue.shift().t); }
  for (const d of S.dragons) tickDragon(d, dt);
  tickNew(dt); tickHero(dt); tickShots(dt); tickCoins(dt); tickFx(dt); tickDead(dt); tickGround(dt); tickQueen(dt); Regra.tick(dt);
  for (const e of S.foes.slice()) tickFoe(e, dt);
  if (S.over) return;
  if (S.lost >= 10) { S.over = true; S.running = false; UI.end(false); return; }
  if (S.running && !S.queue.length && !S.foes.length) {
    S.running = false; S.rescued = false; cam.free = false; if (S.wave === waveTotal() && !S.endless) { S.nest += S.ground.length; for (const o of [...S.ground]) dropGround(o); syncEggs(); } S.won = earn(ECON.wave(S.wave) * (1 + Camp.nest('serra')));
    if (S.wave === waveTotal() && !S.endless) { S.over = true; const w = world; if (S.dead.some(o => o.free)) setTimeout(() => { if (world === w && S.over && S.screen === 'game') UI.end(true); }, 2800); else UI.end(true); } else UI.waveEnd();
  }
}

// ---------- câmera e toque ----------
const cam = { x: 0, z: 0, dist: 40, yaw: 0, pitch: .95, base: 0, yaw0: 0 };
function resetCamera() {
  const a = camera.aspect, tall = a < .95, t = 2 * Math.tan(20 * Math.PI / 180), w = tall ? 28 : 45, h = tall ? 43 : 25;
  cam.yaw = cam.yaw0 = tall ? Math.PI / 2 : 0; cam.pitch = tall ? .98 : .92;
  cam.base = cam.dist = Math.max(w / (t * a), h * Math.sin(cam.pitch) / t + 4); cam.x = tall ? 1.5 : -.5; cam.z = tall ? 0 : .5; cam.home = null; cam.free = false; if (tall && world && S.screen === 'game') fitTall(); else if (!tall && cel.matches && world && S.screen === 'game') Toque.cabe(); else cam.home = { x: cam.x, z: cam.z };
}
function placeCamera(now) {
  if (S.tale) return taleCamera(); if (S.fest) return festCamera(now);
  if (S.screen === 'menu') {
    const n = world.nest, tall = camera.aspect < .95, y = .2 + (calm ? 0 : Math.sin(now * .25) * .22) + (S.show ? .35 : 0), d = (tall ? 14 : 10.5) - (S.show ? 1 : 0), right = tall || S.show ? 0 : 2.6;
    camera.position.set(n.x + Math.sin(y) * d - right, 4.7, n.z + Math.cos(y) * d); camera.lookAt(n.x - right, tall ? 3.4 : 2.1, n.z - 1.5); return;
  }
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  cam.x = lim(cam.x, -20, 20); cam.z = lim(cam.z, -12, 12); cam.dist = lim(cam.dist, 13, cam.base * 1.1); cam.yaw = lim(cam.yaw, cam.yaw0 - 1, cam.yaw0 + 1);
  lookGame(); if (S.cine) sceneCamera();
}
function lookGame() {
  const c = Math.cos(cam.pitch) * cam.dist; camera.position.set(cam.x + Math.sin(cam.yaw) * c, Math.sin(cam.pitch) * cam.dist, cam.z + Math.cos(cam.yaw) * c); camera.lookAt(cam.x, 0, cam.z);
}
function pan(dx, dy) { const k = cam.dist * .73 / canvas.clientHeight, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw); cam.x -= (dx * c + dy * s * 1.2) * k; cam.z -= (-dx * s + dy * c * 1.2) * k; }
const ptr = new Map(); let moved = 0, pinch = null;
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptr.size === 1) moved = 0; pinch = null; if (S.screen === 'vila') Vila.down(e); });
canvas.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p || (S.screen !== 'game' && S.screen !== 'vila') || S.cine) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (S.screen === 'vila' && ptr.size === 1 && Vila.drag(e)) return;
  if (ptr.size === 2) {
    const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), g = Math.atan2(b.y - a.y, b.x - a.x);
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (pinch) { cam.dist *= pinch.d / d; cam.yaw += wrap(g - pinch.g); if (S.screen === 'vila') pan(mx - pinch.mx, my - pinch.my); } pinch = { d, g, mx, my }; moved = 99; cam.free = true;
  } else if (moved > 8) { cam.free = true; if (e.buttons === 2) cam.yaw -= dx * .005; else pan(dx, dy); }
});
const release = e => { if (!ptr.delete(e.pointerId)) return; pinch = null; if (e.type === 'pointerup' && moved <= 8) { if (S.screen === 'game') tap(e); else if (S.screen === 'vila') Vila.tap(e); } if (S.screen === 'vila') Vila.up(e); };
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); if (S.screen === 'game' || S.screen === 'vila') { cam.free = true; cam.dist *= Math.exp(e.deltaY * .001); } }, { passive: false });
const scr = V(0, 0, 0);
function project(x, y, z) { scr.set(x, y, z).project(camera); return { x: (scr.x + 1) / 2 * canvas.clientWidth, y: (1 - scr.y) / 2 * canvas.clientHeight }; }
function perchAt(e) {
  const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 44;
  for (const p of world.perches) { const q = project(p.x, p.y + (p.dragon ? .8 : 0), p.z), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = p; } }
  return best;
}
function tap(e) {
  if (S.cine) return endScene();
  const best = perchAt(e);
  if (S.moving) return UI.moveTo(best);
  UI.select(best);
}
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || S.screen !== 'game') return; const p = perchAt(e); S.hover = p; canvas.style.cursor = p ? 'pointer' : ''; });
function resize() {
  const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight; if (!w || !h) return;
  const pr = Gfx.nitidez(), tall = camera.aspect < .95, keep = { ...cam };
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); if (Gfx.level) Post.size(Math.round(w * pr), Math.round(h * pr)); camera.aspect = w / h; camera.updateProjectionMatrix(); FX.scale(h * pr / (2 * Math.tan(20 * Math.PI / 180)));
  if (S.screen === 'vila') return Vila.enquadra(tall === (camera.aspect < .95)); if (S.screen !== 'game') return; resetCamera();
  if (tall === (camera.aspect < .95) && keep.base) { const z = keep.dist / keep.base; cam.dist = cam.base * z; cam.yaw = keep.yaw; cam.free = keep.free; if (z < .97 || S.running) { cam.x = keep.x; cam.z = keep.z; } } // a barra do navegador que aparece ou some não pode mexer na câmera
}

let vezSombra = 0;
function draw() { // sombra quadro sim, quadro não: metade do trabalho, e o olho não percebe. No máximo, sempre
  const m = renderer.shadowMap; m.autoUpdate = Gfx.level > 2; if (!m.autoUpdate && (++vezSombra & 1 || !sun.shadow.map)) m.needsUpdate = true;
  if (Gfx.level) Post.render(renderer, scene, camera); else { renderer.setRenderTarget(null); renderer.render(scene, camera); } }
function tickKids(dt) { // passeiam aos pulinhos
  const n = world.nest; for (const k of S.kids) { k.t += dt; if (k.go > 0) { k.go -= dt; k.a += k.dir * dt * .38; } else if ((k.wait -= dt) < 0) { k.go = 1.2 + Math.random() * 1.6; k.wait = 2 + Math.random() * 4; if (Math.random() < .4) k.dir *= -1; } const x = n.x + Math.sin(k.a) * k.r, z = n.z + Math.cos(k.a) * k.r * .8, hop = k.go > 0 ? Math.abs(Math.sin(k.t * 8)) * .16 : 0, want = k.go > 0 ? k.a + k.dir * 1.57 : Math.atan2(camera.position.x - x, camera.position.z - z); k.m.root.position.set(x, Math.max(.05, world.height(x, z)) + hop, z); k.m.root.rotation.y += wrap(want - k.m.root.rotation.y) * Math.min(1, dt * 5); k.m.animate(k.t, 0, .1, k.go > 0 ? .55 : 0); }
  const g = S.egg; if (g) { g.t += dt; const a = Math.min(1, g.t / 2); g.m.rotation.z = Math.sin(g.t * (14 + a * 26)) * .16 * a; g.m.scale.setScalar(2.6 + a * .3); if (Math.random() < dt * 24 * a) FX.burst(g.m.position, 0xffffff, ELEM[g.type].color, 2, 2.4, 1.2, .3); if (g.t > 2.1) { const t = g.type; S.egg = null; scene.remove(g.m); g.done(t); } }
}
// Vida no ar de cada região: pólen, neve, fagulhas, vaga-lumes e cinza
const AIR = { serra: [9, 0xfff6c0, 0xffe27a, .5, .07, .1], pico: [70, 0xffffff, 0xe4f4ff, .1, .11, -1.5], cratera: [22, 0xffc04a, 0xff4a12, 1.4, .1, .9], pantano: [10, 0xe8ff8a, 0x9ae04a, 1.5, .12, .12], fortaleza: [16, 0xd8ccd8, 0x8a7a8a, 0, .09, -.5], cume: [26, 0xf0e4ff, 0xa884ff, .7, .08, .35], gruta: [24, 0xe8ffff, 0x6ad8ff, 1.4, .09, .25], covil: [22, 0xff9a7a, 0x8a1a20, .9, .08, .5], floresta: [16, 0xd8ff8a, 0x5aca4a, 1.5, .1, .15], costa: [12, 0xffffff, 0xbfe4f0, .2, .09, .2], dunas: [46, 0xf4dca8, 0xc89a5a, .1, .1, .1], ruinas: [18, 0xffffff, 0xffe0a0, .7, .08, .3], salao: [34, 0xe8f4ff, 0x9ab8ff, .8, .08, -.4], canion: [20, 0xffe0b8, 0xe0a070, .2, .09, .1], vulcao: [30, 0xffc04a, 0xff4a12, 1.4, .1, .9], banquisa: [60, 0xffffff, 0xd8ecff, .15, .1, -1], fundo: [40, 0xb8fff0, 0x4ac8ff, 1.5, .1, .25], origem: [44, 0xffffff, 0xffd890, 1.5, .09, .3], espelhos: [30, 0xffffff, 0xd8e4ff, 1.3, .08, .15], nuvens: [34, 0xffffff, 0xe8f4ff, .1, .14, .1], relogio: [38, 0xffb04a, 0xd8662a, .2, .13, -.5], meianoite: [30, 0xe0d8ff, 0x7a8aff, 1.4, .08, .25], alvorada: [46, 0xffffff, 0xffc050, 1.6, .1, .45] };
function drift(dt) {
  if (S.screen === 'game') for (const q of world.torches) if (Math.random() < dt * 16) FX.emit({ x: q.x + FX.r(.05), y: q.y, z: q.z + FX.r(.05) }, { x: FX.r(.12), y: 1.3, z: FX.r(.12) }, .55, .34, .04, 0xffd65a, 0xe0380a, 1);
  if (S.map.id === 'cume' && S.screen === 'game' && !calm && Math.random() < dt * .16) { const x = -30 + Math.random() * 50, z = -24 - Math.random() * 6; lightning(V(x + FX.r(3), 22, z), V(x, 6, z), .2, .16); Snd.play('zap', null, { vol: .25, rate: .5 }); } // raios ao longe
  const [n, a, b, gl, s, vy] = AIR[S.map.id] || AIR.serra, menu = S.screen === 'menu', c = menu ? world.nest : { x: cam.x, z: cam.z }, R = menu ? 9 : Math.min(26, cam.dist * .6);
  for (let k = dt * n * (calm ? .3 : 1); k > 0; k--) if (Math.random() < k) FX.emit({ x: c.x + FX.r(R), y: vy < 0 ? 4 + Math.random() * 5 : .4 + Math.random() * 2.5, z: c.z + FX.r(R * .75) }, { x: .25 + FX.r(.4), y: vy, z: FX.r(.3) }, 3.2 + Math.random() * 2, s, s * .7, a, b, gl);
}
// Nada acontecendo (menu, pausa, janela aberta, ou esperando entre as ondas sem ninguém tocar na tela): metade dos quadros, para poupar bateria e calor
let dedoEm = 0; for (const k of ['pointerdown', 'pointermove', 'pointerup']) addEventListener(k, () => { dedoEm = performance.now(); }, { passive: true, capture: true });
const calmaria = () => { if (S.cine || S.tale || S.fest || Filma.on || ptr.size || performance.now() - dedoEm < 1500) return false; return S.paused || S.screen === 'menu' || S.over || S.screen === 'game' && !S.running && !S.dragons.some(d => d.fly || d.dive || d.got) || !!document.querySelector('dialog[open]'); };
let last = performance.now();
function frame(t) {
  requestAnimationFrame(frame); const manso = TOQUE && calmaria(); if (TOQUE && t - last < (manso ? 28 : 10)) return; /* tela de 120 Hz: 60 quadros por segundo bastam, e o celular esquenta menos; parado, 30 */ if (manso) Gfx.t = Gfx.n = Gfx.r = 0; else Gfx.tick(t - last); Lod.tick(); const real = Math.max(0, Math.min(.05, (t - last) / 1000)), now = t / 1000; last = t; if (document.hidden) return;
  if (S.cine && !S.paused) tickScene(real); else if (S.screen === 'game' && !S.paused && !S.over) for (let i = 0; i < S.speed; i++) step(real);
  if (S.tale) tickTale(real); else if (S.screen === 'menu') tickKids(real); if (S.fest) tickFest(real); if (S.over && !S.paused) tickQueen(real); if (world.queen && !queenOut()) world.queen.animate(now, now % 9 > 7.6 ? 1 : 0, .1);
  tickMates(now);
  if (hero) hero.animate(now, S.show && now % 7 > 5.6 ? 1 : 0, .15, S.show && now % 7 > 2 && now % 7 < 3.6 ? Math.sin((now % 7 - 2) / 1.6 * Math.PI) * .6 : 0);
  if (!S.paused) FX.update(real * (S.screen === 'game' ? S.speed : 1));
  if (!S.cine && !S.paused) followFight(real); placeCamera(now); if (S.shake > 0 && !calm && S.screen === 'game' && !S.paused) { camera.position.x += FX.r(S.shake * .5); camera.position.y += FX.r(S.shake * .5); }
  desenhaBarras();
  const sel = S.moving && S.hover && !S.hover.dragon ? S.hover : S.sel;
  if (S.screen === 'game') for (const p of world.perches) if (!p.dragon) { p.ring.visible = !S.cine; const on = p === sel; const w = calm ? .5 : .5 + .5 * Math.sin(now * (S.moving ? 6 : 3) + p.x), t = S.running && !S.moving ? .55 : 1; p.ring.scale.setScalar(on ? 1.07 : 1 + w * .025); p.ring.material.color.set(on ? 0xffffff : 0x4ff0d4).multiplyScalar(on ? 1.5 : 1 + w * .7); p.glow.material.opacity = (on ? .5 : .05 + w * .1) * t; const k = .058 * (on ? 1.25 : 1) * (S.moving ? 1.15 : 1); p.mark.scale.set(k, k, 1); p.mark.position.y = .95 + (calm ? 0 : Math.sin(now * 2.4 + p.x) * .09); p.mark.material.opacity = t; }
  const rr = sel && (S.moving ? S.moving.st.range : sel.dragon ? !sel.dragon.fly && sel.dragon.st.range : UI.hoverRange); rangeRing.visible = rangeFill.visible = !!rr;
  if (rr) for (const m of [rangeRing, rangeFill]) { m.position.set(sel.x, .6, sel.z); m.scale.setScalar(rr); }
  if (S.screen === 'vila') Vila.frame(real, now);
  U.time.value = now; sky.position.copy(camera.position); UI.frame(real); Tut.tick(real); Snd.frame(real); if (Gfx.level && !S.paused) drift(real); if (S.view !== 'camp' || S.screen !== 'menu') { draw(); if (Filma.on) Filma.quadro(); }
}
