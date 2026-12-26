// Invasores: rosto, armadura, roupa e armas por espécie. Cada um é fundido em 5 malhas (corpo, 2 pernas, 2 braços).
const geoCache = {};
const METAL = [0x9aa3ad, 0xc08a4a, 0x3c4152], TRIM = [0x7a4a32, 0x2f6f8f, 0xe2b13c];
const TUFT = new THREE.LatheGeometry([[.001, 0], [1, .25], [.55, .7], [.001, 1]].map(p => new THREE.Vector2(...p)), 5).rotateX(Math.PI / 2);
const BLADE = (() => { const g = new THREE.LatheGeometry([[.001, 0], [1, .01], [.86, .82], [.001, 1]].map(p => new THREE.Vector2(...p)), 4).rotateX(Math.PI / 2).toNonIndexed(); g.computeVertexNormals(); return g; })();
const DOME = new THREE.SphereGeometry(1, 20, 9, 0, Math.PI * 2, 0, Math.PI * .5);
// Volume torneado: perfil [raio, altura], achatado na frente; pleat = pregas de tecido
function turn(prof, depth, color, pleat = 0, surf, seg = 22) {
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(prof.map(p => new THREE.Vector2(...p))).getPoints(prof.length * 3).map(p => (p.x = Math.max(.001, p.x), p)), seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = pleat ? 1 + Math.sin(Math.atan2(z, x) * 11) * pleat * smooth(prof[prof.length - 1][1], prof[0][1], p.getY(i)) : 1; p.setX(i, x * k); p.setZ(i, z * k * depth); }
  return P(weld(g), color, null, null, null, surf);
}
// Capa com curva e dobras: largura em cima e embaixo, altura do topo e da barra
function cloak(w0, w1, y0, y1, z0, z1, color, lining) {
  const n = 16, m = 10, pos = [], uv = [], idx = [], c = C3(color), t = C3(0), col = [];
  for (let f = 0; f < 2; f++) for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / m, w = w0 + (w1 - w0) * v; pos.push(u * w, y0 + (y1 - y0) * v + (v > .95 ? Math.sin(u * 9) * .015 : 0), z0 + (z1 - z0) * v * v + (u * u) * w * .45 * (1 - v * .5) + Math.sin(u * 8) * .028 * v + f * .012); uv.push(0, 0); t.set(f ? lining ?? color : color).multiplyScalar((f ? .6 : 1) * (.8 + .3 * Math.sin(u * 8 + 1.57) * v + (j > m - 2 ? .35 : 0))).toArray(col, col.length); }
  for (let f = 0; f < 2; f++) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = f * (n + 1) * (m + 1) + j * (n + 1) + i, b = a + n + 1; f ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['uv', uv, 2], ['color', col, 3], ['surf', new Array(pos.length / 3).fill(0), 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const shade = (g, low) => { const c = g.attributes.color, n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < c.count; i++) { if (g.attributes.surf.getX(i) > 1.5) continue; const k = (.76 + .24 * smooth(-.9, .5, n.getY(i))) * (low ? .78 + .22 * smooth(.2, .75, p.getY(i)) : 1); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g; }; // sombra suave de contato

function enemyParts(type, tier) {
  const key = type + tier; if (geoCache[key]) return geoCache[key]; const king = BOSS_BASE[type] ? type : null; if (king) { type = BOSS_BASE[king]; tier = 2; }
  const m = METAL[tier], tr = TRIM[tier], steel = 0xdfe6ea, O = G_.ball, O2 = G_.ball2, LE = 0x5a3a26, DK = 0x1a1216, two = f => [-1, 1].flatMap(f), R = rng(type.length * 31 + tier);
  const o = { h: 1, leg: .38, legCol: 0x5a4030, armCol: 0x8a5a40, hand: 0xe0a883, legR: .1, armR: .08, armL: .36, sx: .26, sy: .68, boot: 0x33262a }, T = [], arm = [], larm = [];
  // Olho com globo, pupila, brilho e pálpebra; lit = olho aceso
  const eyes = (x, y, z, r, c, lid, lit) => two(s => [P(O2, c, V(x * s, y, z), V(r, r, r * .8), null, lit ? 2 : 0), P(O, DK, V(x * s * .96, y - r * .05, z + r * .62), V(r * .46, r * .52, r * .34)), P(O, 0xffffff, V(x * s * .96 - r * .2, y + r * .3, z + r * .84), r * .16, null, 2), P(DOME, lid, V(x * s, y + r * .06, z - r * .05), V(r * 1.18, r * 1.1, r * 1.02), [.12, 0, s * .22])]);
  const brow = (x, y, z, w, c, tilt = .3) => two(s => [P(O2, c, V(x * s, y, z), V(w, w * .32, w * .5), [0, s * .3, s * tilt])]);
  const nail = (x, y, z, r = .014, c = 0xe2b13c) => P(O, c, V(x, y, z), r);
  const sword = (l = .6, c = steel, w = .045) => [blade(BLADE, V(0, -.36, .14), V(0, -.36, .16 + l), w * .34, w, c, V(0, 1, 0), 1), rod(V(-.12, -.36, .13), V(.12, -.36, .13), .021, .021, tr), rod(V(0, -.36, -.06), V(0, -.36, .13), .021, .021, LE), P(O, tr, V(0, -.36, -.08), .034), ...two(s => [P(O, tr, V(.12 * s, -.36, .13), .03)])];
  const shield = (c, c2 = c, r = .27) => [P(DOME, (x, y, z) => (x * (y + .22) > 0 ? C3(c) : C3(c2)), V(-.1, -.22, .13), V(r, .09, r), [Math.PI / 2, 0, 0], 0), P(new THREE.TorusGeometry(r, .022, 8, 30), m, V(-.1, -.22, .135)), P(DOME, tr, V(-.1, -.22, .2), V(.075, .07, .075), [Math.PI / 2, 0, 0]), ...Array.from({ length: 8 }, (_, i) => nail(-.1 + Math.cos(i * .785) * r * .86, -.22 + Math.sin(i * .785) * r * .86, .165, .014, steel))];
  const paul = (x = .26, y = .74, k = 1) => tier > 0 ? two(s => [P(DOME, m, V(x * s, y - .02, 0), V(.135 * k, .13 * k, .145 * k), [0, 0, -s * .45]), P(DOME, m, V((x + .035) * s, y - .075 * k, 0), V(.115 * k, .09 * k, .13 * k), [0, 0, -s * .75]), P(new THREE.TorusGeometry(.128 * k, .012, 6, 20).rotateX(Math.PI / 2), tr, V(x * s, y - .02, 0), V(1, 1, 1.07), [0, 0, -s * .45])]) : [];
  const belt = (y, r, d, buckle = 0xe2b13c) => [P(new THREE.TorusGeometry(r, .032, 8, 28).rotateX(Math.PI / 2), LE, V(0, y, 0), V(1, 1.1, d)), P(new THREE.TorusGeometry(.036, .012, 6, 14), buckle, V(0, y, r * d + .028)), ...two(s => [P(O2, LE, V(r * .8 * s, y - .05, r * d * .62), V(.045, .055, .035))])];
  const teeth = (y, z, w, n, h, c = 0xfff2d8, up) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; return P(G_.cone, c, V(u * w, y, z - u * u * w * .5), V(.013, h, .012), up ? null : [Math.PI, 0, 0]); });
  const fur = (n, f, len, w, c) => Array.from({ length: n }, (_, i) => { const [p, d] = f(i, R); return blade(TUFT, p, p.clone().addScaledVector(d.normalize(), len * (.75 + R() * .5)), w, w * .5, Array.isArray(c) ? c : [c, c], V(.1, .2, 1), 0); });
  const ball = (cx, cy, cz, rx, ry, rz, droop) => (i, q) => { const a = i * 2.39996, y = 1 - 2 * ((i + .5) / 90) % 2, h = Math.sqrt(Math.max(0, 1 - y * y)), n = V(Math.cos(a) * h, y, Math.sin(a) * h); return [V(cx + n.x * rx, cy + n.y * ry, cz + n.z * rz), V(n.x, n.y * .4 - droop, n.z)]; };

  if (type === 'goblin' || type === 'shaman') {
    const sh = type === 'shaman', sk = sh ? 0x5fae8a : 0x7fb53c, dk = sh ? 0x3f8068 : 0x5a8a28, lt = sh ? 0x9ad8b8 : 0xb4d878; Object.assign(o, { leg: .26, legCol: sk, armCol: sk, hand: sk, sy: .54, armL: .34, boot: 0x4a3222 });
    if (sh) T.push(turn([[.3, .1], [.25, .24], [.2, .4], [.21, .52], [.15, .63], [.08, .68]], .85, 0x7a3560, .1), P(new THREE.TorusGeometry(.275, .018, 6, 28).rotateX(Math.PI / 2), 0xe2b13c, V(0, .15, 0), V(1, 1, .87)), ...Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - .5) * 2.4; return P(O, i % 2 ? 0xe8dcb8 : 0x4fe0c0, V(Math.sin(a) * .16, .6 - Math.cos(a) * .07, .06 + Math.cos(a) * .115), .024, null, i % 2 ? 0 : 2); }));
    else T.push(P(O2, sk, V(0, .4, .02), V(.17, .18, .14)), turn([[.215, .25], [.225, .36], [.222, .48], [.17, .6], [.09, .645]], .86, tier ? m : 0x7a4a2c, 0, tier ? 1 : 0), turn([[.27, .14], [.235, .22], [.21, .29]], .86, tier > 1 ? 0x7a1f2f : 0x8a6238, .09), ...belt(.29, .205, .86, tier ? 0xe2b13c : 0x9aa3ad), tube([V(-.16, .6, .08), V(-.02, .46, .205), V(.17, .32, .13)], [.022, .024, .022], LE, 12, 6), ...paul(.22, .6, .82));
    // cabeça larga, orelhas compridas, nariz adunco e sorriso cheio de dentes
    T.push(P(O2, sk, V(0, .8, .02), V(.25, .2, .215)), P(O2, sk, V(0, .69, .09), V(.17, .095, .14)), P(O2, lt, V(0, .64, .15), V(.075, .05, .06)), ...two(s => [P(O2, sk, V(.13 * s, .735, .145), V(.075, .06, .07))]));
    T.push(tube([V(0, .81, .19), V(0, .79, .3), V(0, .715, .335)], [.032, .046, .014], dk, 10, 10), ...two(s => [P(O2, dk, V(.03 * s, .755, .265), V(.026, .022, .034))]), ...eyes(.092, .84, .178, .052, 0xffe25a, dk, true), ...brow(.09, .905, .195, .075, dk, .42));
    T.push(P(O2, 0x2a0c12, V(0, .69, .2), V(.105, .03, .045)), ...teeth(.7, .238, .08, 6, .034), ...teeth(.678, .232, .06, 4, .03, 0xfff2d8, true));
    for (const s of [-1, 1]) T.push(blade(LEAF, V(.19 * s, .8, -.01), V(.56 * s, .95, -.08), .028, .1, [sk, dk], V(0, .3, 1), 0), blade(LEAF, V(.22 * s, .808, .012), V(.49 * s, .92, -.05), .018, .058, 0xd88a7a, V(0, .3, 1), 0), P(new THREE.TorusGeometry(.028, .008, 6, 14), 0xe2b13c, V(.35 * s, .8, -.02)));
    if (sh) { // máscara de osso, penas e cajado com cristal
      T.push(P(DOME, 0xe8dcb8, V(0, .9, -.01), V(.235, .16, .22)), ...two(s => horn(V(.17 * s, .98, 0), V(s, .5, 0).normalize(), .2, .038, 0xe8dcb8, V(0, 1.2, 0))), ...[-2, -1, 0, 1, 2].map(k => blade(LEAF, V(.06 * k, .98, -.08), V(.17 * k, 1.42 - Math.abs(k) * .08, -.2), .04, .012, k % 2 ? [0x2f8fa0, 0x8af0e0] : [0xa82a2a, 0xffb04a], V(0, 0, 1), 0)));
      arm.push(tube([V(0, -.72, .1), V(.015, -.2, .12), V(-.01, .2, .09), V(0, .48, .1)], [.026, .032, .03, .036], 0x6b4226, 12, 8), P(O2, 0xeee6d2, V(0, .5, .1), V(.075, .08, .08)), ...two(s => [P(O, DK, V(.03 * s, .51, .165), .021), ...horn(V(.05 * s, .55, .1), V(s, .5, 0).normalize(), .16, .025, 0xe8dcb8, V(0, 1.3, 0))]), blade(CRYSTAL, V(0, .55, .1), V(0, .86, .1), .062, .062, 0x7dffb0, V(0, 0, 1), 2), ...[-1, 1].map(k => blade(LEAF, V(0, .42, .1), V(.09 * k, .16, .1), .03, .01, [0xa82a2a, 0xffb04a], V(0, 0, 1), 0)));
    } else {
      if (tier) T.push(P(DOME, m, V(0, .87, -.005), V(.256, .165, .232)), P(new THREE.TorusGeometry(.243, .02, 8, 28).rotateX(Math.PI / 2), tr, V(0, .885, 0), V(1, 1, .9)), blade(LEAF, V(0, .9, .19), V(0, .77, .25), .022, .016, m, V(0, 0, 1), 1)); else T.push(...fur(7, i => [V((i - 3) * .018, .98, -.02 - i % 2 * .04), V((i - 3) * .2, 1, -.5)], .16, .022, 0x3a2a22));
      if (tier > 1) for (const s of [-1, 1]) T.push(...horn(V(.17 * s, .97, 0), V(.8 * s, .6, 0).normalize(), .22, .045, 0xf0e6d0, V(0, 1.2, 0)));
      const ax = tier > 1 ? 0xe2b13c : 0xb4bcc4; arm.push(rod(V(0, -.32, -.16), V(0, -.32, .48), .021, .025, 0x6b4226), P(O, m, V(0, -.32, -.17), .032), rod(V(0, -.32, .33), V(0, -.32, .44), .034, .034, 0x4a2e1c)); // machado de lua
      { const g = new THREE.CylinderGeometry(.17, .17, .03, 22, 1, false, -1.05, 2.1).rotateZ(Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getY(i), p.getZ(i)); p.setX(i, p.getX(i) * (1 - d / .2)); } arm.push(P(weld(g), ax, V(0, -.33, .385), 1, [-Math.PI / 2 + Math.PI, 0, 0], 1)); }
    }
  } else if (type === 'skeleton') {
    const b = 0xeee6d2, bd = 0xc4b794; Object.assign(o, { legCol: b, armCol: b, hand: b, legR: .05, armR: .042, bone: 1, boot: 0x4a3a30 });
    T.push(...Array.from({ length: 7 }, (_, i) => P(O2, bd, V(0, .4 + i * .075, -.03), V(.045, .032, .045))), P(O2, b, V(0, .38, 0), V(.13, .055, .085)), ...two(s => [P(O2, b, V(.1 * s, .41, 0), V(.065, .075, .05), [0, 0, s * .5]), tube([V(0, .8, .08), V(.12 * s, .82, .05), V(.23 * s, .8, -.03)], [.018, .02, .026], b, 8, 8)]), P(O2, b, V(0, .69, .12), V(.03, .1, .018)));
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = .77 - i * .075, w = .175 - Math.abs(i - 1) * .015; T.push(tube([V(0, y + .02, -.05), V(w * .85 * s, y + .015, -.06), V(w * s, y - .015, .04), V(w * .55 * s, y - .03, .12), V(.02 * s, y - .02, .13)], [.014, .018, .018, .016, .012], b, 14, 7)); }
    // crânio
    T.push(P(O2, b, V(0, 1.05, -.01), V(.175, .165, .19)), P(O2, b, V(0, .955, .08), V(.115, .075, .1)), ...two(s => [P(O2, b, V(.115 * s, .985, .1), V(.05, .032, .06), [0, 0, s * .3]), P(O2, 0x150a14, V(.068 * s, 1.03, .145), V(.05, .052, .045)), P(O, 0x8affd0, V(.068 * s, 1.03, .178), .02, null, 2), P(O2, b, V(.07 * s, 1.092, .155), V(.058, .017, .03), [0, 0, s * .25])]), P(G_.cone, 0x150a14, V(0, .975, .178), V(.02, .045, .015)), ...Array.from({ length: 7 }, (_, i) => P(O2, 0xfff8e4, V((i - 3) * .023, .912, .168 - Math.abs(i - 3) * .008), V(.0105, .02, .012))));
    T.push(tube([V(-.105, .96, .03), V(-.075, .868, .12), V(0, .85, .16), V(.075, .868, .12), V(.105, .96, .03)], [.02, .025, .028, .025, .02], b, 16, 8), ...Array.from({ length: 6 }, (_, i) => P(O2, 0xfff8e4, V((i - 2.5) * .023, .884, .16 - Math.abs(i - 2.5) * .008), V(.0105, .017, .011))));
    T.push(turn([[.2, .2], [.165, .3], [.14, .39]], .8, 0x4a3a4a, .16), cloak(.17, .26, .82, .28, -.07, -.2, tier > 1 ? 0x4a1a2a : 0x4a4250, 0x2a2430)); if (tier) T.push(P(DOME, m, V(0, 1.08, -.01), V(.19, .155, .205)), P(new THREE.TorusGeometry(.188, .018, 8, 26).rotateX(Math.PI / 2), tr, V(0, 1.085, -.005), V(1, 1, 1.07)), ...(tier > 1 ? [blade(LEAF, V(0, 1.19, .05), V(0, 1.5, -.12), .03, .03, m, V(0, 0, 1), 1)] : [])); T.push(...paul(.235, .8, .85)); arm.push(...sword(.55, 0xb8a890)); larm.push(...shield(0x5b4638, 0x6f5644));
  } else if (type === 'yeti') {
    const f = 0xf4f8fb, fd = 0xb4cbdc, s2 = 0x6f9fc4; Object.assign(o, { legCol: f, armCol: f, hand: s2, legR: .15, armR: .125, armL: .55, sx: .4, sy: .87, leg: .32, h: 1.2, fur: [0xffffff, fd], boot: s2, bare: 1 });
    T.push(P(O2, f, V(0, .6, 0), V(.38, .38, .3)), P(O2, f, V(0, .84, .01), V(.36, .22, .27)), P(O2, 0x9cc0d8, V(0, .62, .17), V(.2, .22, .14)), ...fur(170, ball(0, .68, 0, .38, .38, .29, .9), .17, .045, [f, fd]), P(O2, f, V(0, 1.06, .07), V(.23, .22, .21)), ...fur(64, (i, q) => { const a = (i / 64 - .5) * 5, y = (i % 4) * .09; return [V(Math.sin(a) * .22, .98 + y, .04 - Math.cos(a) * .18), V(Math.sin(a), y * 2 - .5, -Math.cos(a) * .8)]; }, .16, .04, [f, fd]));
    T.push(P(O2, s2, V(0, 1.03, .2), V(.165, .15, .11)), P(O2, 0x5a88ac, V(0, .985, .285), V(.1, .06, .06)), P(O2, 0x2a3f58, V(0, 1.02, .34), V(.036, .024, .02)), P(O2, 0x2a1420, V(0, .958, .318), V(.075, .022, .03)), ...eyes(.07, 1.09, .27, .036, 0xfff6d0, 0x5a88ac), ...brow(.072, 1.135, .285, .066, f, .3), ...two(s => [P(G_.cone, 0xffffff, V(.05 * s, .985, .345), V(.017, .075, .017)), ...horn(V(.17 * s, 1.2, .03), V(s, .35, .1).normalize(), .27 + tier * .07, .058, 0x54627a, V(0, 1.6, .2))]));
    if (tier) T.push(...belt(.5, .37, .82), P(DOME, m, V(0, .5, .32), V(.09, .05, .09), [Math.PI / 2, 0, 0])); if (tier > 1) T.push(...paul(.38, .96, 1.25));
  } else if (type === 'ogre') {
    const sk = 0xc08a5c, sd = 0x94643e; Object.assign(o, { legCol: sk, armCol: sk, hand: sk, legR: .165, armR: .145, armL: .6, sx: .5, sy: 1, leg: .36, h: 1.55, boot: 0x4a3222, bare: 1 });
    T.push(turn([[.2, .3], [.42, .4], [.5, .6], [.47, .82], [.38, 1], [.2, 1.12]], .88, (x, y, z) => C3(sk).lerp(C3(0xe0b48a), smooth(.2, .42, z) * smooth(.95, .6, y) * .7)), P(O2, sd, V(0, .56, .435), V(.022, .026, .02)), ...two(s => [P(O2, sk, V(.17 * s, .92, .27), V(.17, .11, .11)), P(O2, sd, V(.18 * s, .89, .375), V(.022, .02, .012)), P(O2, sk, V(.4 * s, 1.02, 0), V(.19, .17, .19))]));
    T.push(turn([[.5, .2], [.47, .32], [.44, .42]], .9, 0x6a3f2a, .07), ...fur(26, i => { const a = i / 26 * 6.283; return [V(Math.sin(a) * .46, .38, Math.cos(a) * .41), V(Math.sin(a) * .3, -1, Math.cos(a) * .3)]; }, .2, .06, [0x7a5236, 0x4a2e1e]), ...belt(.43, .45, .9), P(O2, 0xeee6d2, V(0, .42, .45), V(.07, .075, .05)), ...two(s => [P(O, DK, V(.028 * s, .43, .49), .02)]), tube([V(-.36, 1.08, .1), V(-.05, .82, .42), V(.4, .5, .26)], [.045, .05, .045], LE, 14, 8));
    // rosto bruto, mandíbula para a frente com presas
    T.push(P(O2, sk, V(0, 1.27, .1), V(.2, .19, .19)), P(O2, sk, V(0, 1.16, .19), V(.19, .11, .15)), P(O2, sd, V(0, 1.24, .305), V(.06, .048, .055)), ...two(s => [P(O2, DK, V(.026 * s, 1.222, .345), V(.013, .01, .012)), P(O2, sk, V(.2 * s, 1.26, .06), V(.045, .07, .035), [0, 0, -s * .4]), ...horn(V(.095 * s, 1.17, .315), V(s * .25, 1, .15).normalize(), .13, .028, 0xfff6e0, V(0, .5, -.2))]), P(O2, 0x3a1614, V(0, 1.175, .325), V(.115, .018, .03)), ...eyes(.08, 1.315, .262, .036, 0xfff2a0, sd), P(O2, sd, V(0, 1.365, .25), V(.155, .034, .06)));
    if (tier) T.push(P(DOME, m, V(0, 1.35, .08), V(.215, .16, .21)), P(new THREE.TorusGeometry(.212, .02, 8, 26).rotateX(Math.PI / 2), tr, V(0, 1.36, .08)), P(DOME, m, V(.44, 1.06, 0), V(.24, .2, .25), [0, 0, -.5]), ...[0, 1, 2].map(k => P(G_.cone, steel, V(.4 + k * .09, 1.29 - k * .07, 0), V(.035, .13, .035), [0, 0, -.4 - k * .25]))); else T.push(...fur(12, i => [V((i % 4 - 1.5) * .05, 1.45, .06 - (i / 4 | 0) * .06), V((i % 4 - 1.5) * .2, 1, -.5)], .13, .024, 0x2a1c16));
    arm.push(P(lumpy(new THREE.CylinderGeometry(.175, .06, 1, 16, 10), .05, 6, 2).rotateX(Math.PI / 2), (x, y, z) => C3(0x6b4226).multiplyScalar(.8 + .3 * Math.sin(z * 26)), V(0, -.55, .5)), P(new THREE.TorusGeometry(.165, .028, 8, 22), m, V(0, -.55, .82)), P(new THREE.TorusGeometry(.14, .024, 8, 22), m, V(0, -.55, .6)), ...Array.from({ length: 9 }, (_, i) => { const a = i * 2.094 + (i / 3 | 0) * .5, z = .66 + (i / 3 | 0) * .14, r = .15; return P(G_.cone, steel, V(Math.cos(a) * r, -.55 + Math.sin(a) * r, z), V(.032, .13, .032), [0, 0, a - Math.PI / 2]); }));
  } else if (type === 'golem') {
    const r = 0x8a8078, k = 0x6d655f, gl = 0x4fe0c0, ms = 0x6f9b4f, stone = (x, y) => C3(r).lerp(C3(k), .5 + .5 * Math.sin(y * 9 + x * 4)), mossy = (x, y, z) => stone(x, y).lerp(C3(ms), smooth(1.12, 1.34, y) * .85); Object.assign(o, { legCol: k, armCol: k, legR: .22, armR: .19, armL: .75, sx: .62, sy: 1.12, leg: .4, h: 1.7, rock: 1 });
    T.push(P(G_.rock, mossy, V(0, 1, 0), V(.56, .4, .42)), P(G_.rock, stone, V(0, .62, .02), V(.4, .3, .33), [0, 1, 0]), P(G_.rock, stone, V(.2, .84, .22), V(.26, .22, .2), [0, 2, 1]), P(G_.rock, stone, V(-.22, .8, .22), V(.24, .24, .2), [1, 2, 0]), P(G_.rock, mossy, V(0, 1.45, .1), V(.23, .2, .23)), P(G_.rock, k, V(0, 1.36, .22), V(.18, .09, .14)), P(G_.rock, k, V(0, 1.53, .23), V(.21, .055, .12)), ...two(s => [P(O2, gl, V(.085 * s, 1.465, .31), V(.045, .032, .03), null, 2)]));
    T.push(blade(CRYSTAL, V(0, .76, .36), V(0, 1.14, .42), .095, .06, gl, V(0, 0, 1), 2), ...two(s => [blade(CRYSTAL, V(.07 * s, .8, .36), V(.17 * s, 1.02, .42), .045, .035, gl, V(0, 0, 1), 2), P(G_.rock, mossy, V(.56 * s, 1.22, 0), V(.29, .25, .28), [0, s, 0]), blade(CRYSTAL, V(.56 * s, 1.38, -.05), V(.72 * s, 1.68, -.12), .07, .07, [0x3f9a88, gl]), blade(CRYSTAL, V(.48 * s, 1.38, -.08), V(.5 * s, 1.6, -.18), .05, .05, [0x3f9a88, gl])]), ...fur(34, i => { const a = i * 2.4, q = Math.sqrt(i / 34) * .4; return [V(Math.cos(a) * q * 1.6, 1.36 - q * .3, Math.sin(a) * q * .8 - .05), V(Math.cos(a) * .5, 1, Math.sin(a) * .5)]; }, .1, .02, [0x4a7038, 0x9ac46a]));
    if (tier) T.push(P(new THREE.TorusGeometry(.4, .04, 8, 30).rotateX(Math.PI / 2), m, V(0, .62, .02), V(1, 1, .84)));
    for (const L of [arm, larm]) L.push(P(G_.rock, stone, V(0, -.44, .02), V(.23, .2, .22), [0, 1, 0]), P(G_.rock, stone, V(0, -.78, .06), V(.29, .26, .3)), ...[-1, 0, 1].map(q => P(G_.rock, k, V(.12 * q, -.95, .16), V(.075, .11, .1))), P(new THREE.TorusGeometry(.2, .018, 6, 22).rotateX(Math.PI / 2), gl, V(0, -.6, .03), 1, null, 2));
  } else if (type === 'harpy') { // ave de rapina com rosto: gola de penas, bico em gancho e crista
    const f = [0x6a4a72, 0x5a3a5a, 0x3c3450][tier], fd = 0x2e2038, rust = [0xb0562f, 0xc87a2a, 0xe0a83a][tier], sk = 0xc48a66, bk = 0xe8b04a; Object.assign(o, { h: 1, leg: .3, sx: .13, sy: .7, wing: [f, fd, rust], claw: bk });
    T.push(P(O2, f, V(0, .56, 0), V(.17, .24, .165)), P(O2, 0xcdb49a, V(0, .59, .075), V(.12, .18, .11)), P(O2, fd, V(0, .36, -.05), V(.13, .14, .15)), ...fur(90, ball(0, .56, 0, .165, .235, .16, .9), .13, .042, [f, fd]), ...fur(26, i => [V(((i % 5) - 2) * .04, .72 - (i / 5 | 0) * .06, .17), V(((i % 5) - 2) * .1, -1, .35)], .09, .036, [0xe8d4b8, 0xb89474]));
    T.push(...Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * .2; return blade(LEAF, V(0, .36, -.12), V(Math.sin(a) * .56, .22, -.12 - Math.cos(a) * .56), .07, .014, [f, i % 2 ? fd : rust], V(0, 1, 0), 0); }), ...fur(38, i => { const a = i / 38 * 6.283; return [V(Math.sin(a) * .09, .79 + (i % 2) * .03, Math.cos(a) * .09), V(Math.sin(a), -.25 + (i % 2) * .3, Math.cos(a))]; }, .16, .05, [0xf4e8d4, 0xb89878]));
    T.push(P(O2, sk, V(0, .95, .03), V(.12, .125, .13)), ...eyes(.056, .975, .115, .031, 0xffd23c, 0x7a4636, true), ...brow(.058, 1.03, .118, .046, fd, .45), tube([V(0, .955, .13), V(0, .95, .25), V(0, .87, .3)], [.055, .042, .006], bk, 12, 12), tube([V(0, .9, .12), V(0, .88, .22)], [.034, .008], 0xb87a2a, 6, 8));
    T.push(...Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * .2; return blade(LEAF, V(Math.sin(a) * .06, 1.05, -.02), V(Math.sin(a) * .26, 1.32 - Math.abs(i - 4) * .025, -.24), .032, .012, [rust, 0xffd27a], V(0, 0, 1), 0); })); if (tier) T.push(P(DOME, m, V(0, 1, .015), V(.13, .1, .135)), P(new THREE.TorusGeometry(.128, .012, 6, 24).rotateX(Math.PI / 2), tr, V(0, 1.005, .015)), turn([[.18, .44], [.2, .58], [.165, .72]], .95, m, 0, 1));
  } else if (type === 'gargoyle') { // estátua viva: asas de couro de pedra, chifres e brasa nos olhos
    const st = (x, y, z) => C3(0x8c8a98).lerp(C3(0x5a5866), .5 + .5 * Math.sin(y * 11 + x * 6 + z * 5)), dk = 0x4c4a58; Object.assign(o, { h: 1.3, leg: .32, sx: .2, sy: .74, stone: [0x6a6878, 0x4a4856], claw: 0x34323e, legCol: 0x6f6d7b });
    T.push(P(O2, st, V(0, .62, 0), V(.23, .23, .19)), P(O2, st, V(0, .4, -.01), V(.15, .17, .14)), ...two(s => [P(O2, st, V(.095 * s, .7, .125), V(.115, .055, .055), [0, 0, s * .18]), P(O2, st, V(.21 * s, .74, 0), V(.11, .1, .11)), tube([V(.22 * s, .7, .04), V(.3 * s, .52, .12), V(.18 * s, .42, .26)], [.07, .06, .045], st, 10, 10), ...[-1, 0, 1].map(k => P(G_.cone, 0x34323e, V(.18 * s + k * .03, .4, .31), V(.014, .07, .014), [1.9, 0, 0]))]), ...[0, 1, 2].map(k => P(O2, dk, V(0, .5 - k * .075, .135), V(.09, .008, .02))));
    T.push(tube([V(0, .36, -.1), V(.02, .22, -.34), V(-.03, .16, -.62), V(.02, .28, -.84)], [.07, .05, .03, .02], st, 18, 9), blade(LEAF, V(.02, .27, -.82), V(.03, .42, -.98), .07, .02, dk, V(1, 0, 0), 0), ...[0, 1, 2, 3].map(k => P(G_.cone, dk, V(0, .8 - k * .11, -.17 - k * .008), V(.025, .1, .025), [-1.2, 0, 0])));
    T.push(P(O2, st, V(0, .94, .06), V(.15, .14, .15)), P(O2, st, V(0, .905, .17), V(.075, .05, .1)), P(O2, st, V(0, .83, .14), V(.085, .035, .1)), P(O2, 0x1c0c0c, V(0, .862, .19), V(.082, .024, .06)), ...teeth(.878, .245, .06, 6, .045), ...teeth(.848, .225, .055, 5, .04, 0xfff2d8, true), ...two(s => [P(O2, dk, V(.022 * s, .93, .25), V(.012, .01, .012))]), ...eyes(.07, .985, .165, .036, 0xff7a2a, dk, true), ...brow(.072, 1.045, .165, .055, dk, .55), ...two(s => [...horn(V(.09 * s, 1.03, .02), V(s * .7, .7, -.2).normalize(), .3, .05, 0xb8b4c4, V(0, .9, -.9)), blade(LEAF, V(.14 * s, .95, .02), V(.32 * s, 1.04, -.08), .05, .02, st, V(0, .4, 1), 0)]));
    if (tier) T.push(P(new THREE.TorusGeometry(.13, .028, 8, 26).rotateX(Math.PI / 2), m, V(0, .82, .02)), ...belt(.4, .16, .95)); if (tier > 1) T.push(...paul(.23, .8, .95));
  } else { // soldado, salamandra, caçador
    const sal = type === 'salaman', hun = type === 'hunter', a = sal ? 0x9a2a1a : hun ? 0x2b2430 : m, skn = 0xe0a883, sd = 0xb87a58, cloth = sal ? 0x3a1c18 : hun ? 0x4a1522 : [0x7a3a2c, 0x2a5a78, 0x6a1a2a][tier], pl = 1;
    Object.assign(o, { legCol: sal ? 0x3a1c18 : 0x4a4048, armCol: sal || hun ? a : cloth, hand: sal ? 0xc4502a : hun ? 0x2b2430 : skn, h: hun ? 1.9 : sal ? 1.12 : 1, plate: sal ? 0x8a2a1a : hun ? 0x3c4152 : m, trim: tr });
    T.push(turn([[.265, .2], [.235, .3], [.2, .42]], .8, cloth, .1), turn([[.175, .38], [.195, .47], [.225, .6], [.235, .68], [.2, .79], [.1, .865]], .76, a, 0, pl), ...belt(.42, .19, .8), P(new THREE.TorusGeometry(.1, .024, 8, 22).rotateX(Math.PI / 2), tr, V(0, .85, 0), V(1, 1, .85)), ...two(s => [P(O2, a, V(.09 * s, .69, .1), V(.1, .085, .085), null, pl), nail(.15 * s, .77, .115), nail(.13 * s, .52, .115)]), rod(V(0, .5, .155), V(0, .74, .178), .008, .008, tr), ...[-1, 0, 1].map(k => P(DOME, a, V(k * .13, .33, .165 - Math.abs(k) * .02), V(.065, .03, .1), [1.45, 0, 0], pl)));
    T.push(...(tier || hun || sal ? paul(.265, .755, hun ? 1.2 : 1) : []));
    if (sal) { // homem-salamandra: focinho, olhos dourados, crista de fogo e cauda
      const sc = (x, y, z) => C3(0xc4502a).lerp(C3(0xffc27a), smooth(.96, .88, y) * .8).lerp(C3(0x5a1a14), smooth(1.06, 1.16, y) * .7);
      T.push(P(O2, sc, V(0, 1, .02), V(.165, .155, .18)), P(O2, sc, V(0, .955, .19), V(.115, .075, .15)), P(O2, sc, V(0, .905, .15), V(.1, .04, .14)), P(O2, 0x3a0c0c, V(0, .925, .2), V(.108, .012, .13)), ...two(s => [P(O, DK, V(.04 * s, .985, .325), .013), ...teeth(.925, .3, .07, 3, .03).map(g => g)]), ...eyes(.105, 1.045, .125, .045, 0xffd23c, 0x7a2418, true));
      T.push(P(DOME, a, V(0, 1.06, -.03), V(.18, .14, .185), null, 1), P(new THREE.TorusGeometry(.178, .016, 8, 26).rotateX(Math.PI / 2), tr, V(0, 1.065, -.03), V(1, 1, 1.03)), ...[0, 1, 2, 3, 4].map(i => blade(LEAF, V(0, 1.17 - i * .085, -.05 - i * .035), V(0, 1.42 - i * .13, -.24 - i * .055), .022, .055, [0xff5a1a, 0xffd25a], V(0, 1, .5), i < 3 ? 2 : 0)), tube([V(0, .4, -.12), V(.02, .22, -.34), V(-.04, .12, -.58), V(.08, .2, -.8)], [.095, .075, .045, .008], (x, y, z) => C3(0xb8401f).lerp(C3(0x5a1a14), .5 + .5 * Math.sin(z * 34)), 20, 10));
      arm.push(rod(V(0, -.36, -.5), V(0, -.36, .84), .02, .022, 0x3a2420), rod(V(0, -.36, .74), V(0, -.36, .86), .038, .03, 0xe2b13c), blade(CRYSTAL, V(0, -.36, .82), V(0, -.36, 1.22), .026, .062, 0xffb03c, V(0, 1, 0), 2), ...two(s => [blade(LEAF, V(0, -.36, .86), V(.12 * s, -.36, 1.02), .02, .012, 0xe2b13c, V(0, 1, 0), 1)])); larm.push(...shield(0x8a2416, 0xc4501f));
    } else {
      T.push(rod(V(0, .82, 0), V(0, .9, .01), .07, .065, skn), P(O2, skn, V(0, 1.01, .015), V(.15, .165, .16)), P(O2, skn, V(0, .925, .06), V(.095, .065, .09)), P(O2, sd, V(0, .985, .175), V(.026, .036, .034)), P(O2, 0x7a3a34, V(0, .925, .147), V(.042, .01, .015)), ...eyes(.058, 1.02, .138, .027, hun ? 0xff7a2a : 0xf8f4ec, sd, hun), ...two(s => [P(O2, skn, V(.15 * s, .99, .01), V(.024, .042, .03))]), ...brow(.058, 1.062, .152, .042, hun ? 0x1a1216 : [0x5a3a20, 0x3a2418, 0x2a1a14][tier], .16));
      if (hun) { // capacete de chifres, gola de pele, barba, capa e presas de dragão nos ombros
        T.push(P(DOME, 0x3c4152, V(0, 1.05, -.01), V(.18, .16, .19)), P(new THREE.TorusGeometry(.18, .022, 8, 28).rotateX(Math.PI / 2), 0xe2b13c, V(0, 1.06, -.005), V(1, 1, 1.05)), blade(LEAF, V(0, 1.1, .165), V(0, .93, .19), .024, .014, 0xe2b13c, V(0, 0, 1), 1), ...fur(22, i => { const q = (i / 21 - .5) * 2; return [V(q * .1, .93 - Math.abs(q) * -.03, .1 + .04 * (1 - q * q)), V(q * .3, -1, .35)]; }, .17, .024, [0x2a1a16, 0x5a3426]), ...fur(46, i => { const a2 = i / 46 * 6.283 * 2; return [V(Math.sin(a2) * .2, .83 + (i % 3) * .02, Math.cos(a2) * .15 - .02), V(Math.sin(a2), -.25, Math.cos(a2))]; }, .15, .04, [0x5a4436, 0x9a7a5a]), cloak(.24, .42, .84, .1, -.13, -.38, 0x9c1f33, 0x3a0c16));
        for (const s of [-1, 1]) T.push(...horn(V(.16 * s, 1.13, 0), V(s, .35, 0).normalize(), .42, .062, 0xf0e6d0, V(0, 1.7, 0)), ...[0, 1, 2].map(k => P(G_.cone, 0xf0e6d0, V((.3 + k * .055) * s, .9 - k * .055, .05 - k * .05), V(.028, .2 - k * .03, .028), [0, 0, -s * (.35 + k * .3)])));
        T.push(...Array.from({ length: 11 }, (_, i) => P(new THREE.TorusGeometry(.028, .009, 6, 12), 0x9aa3ad, V(-.2 + i * .04, .74 - i * .032, .19 - Math.abs(i - 5) * .008), 1, [i % 2 * 1.4, .3, .7])));
        arm.push(...sword(1.05, 0xffe08a, .075), ...[0, 1, 2].map(k => P(G_.octa, 0xff7a2a, V(0, -.325, .34 + k * .2), V(.014, .02, .04), null, 2))); larm.push(...shield(0xc92f1c, 0x7a1418, .31));
      } else {
        T.push(P(DOME, m, V(0, 1.05, -.01), V(.178, .16, .188)), P(new THREE.TorusGeometry(.178, .02, 8, 28).rotateX(Math.PI / 2), tr, V(0, 1.06, -.005), V(1, 1, 1.05)), blade(LEAF, V(0, 1.1, .165), V(0, .955, .195), .02, .012, m, V(0, 0, 1), 1), ...two(s => [P(O2, m, V(.135 * s, .955, .07), V(.03, .075, .055), [0, s * .5, 0])]), P(new THREE.TorusGeometry(.17, .014, 6, 22, Math.PI).rotateY(Math.PI / 2), tr, V(0, 1.06, -.01), V(1, 1, 1.08)));
        if (tier < 2) T.push(...fur(10, i => [V((i - 4.5) * .018, .9, .125 - Math.abs(i - 4.5) * .008), V((i - 4.5) * .06, -1, .3)], .07 + tier * .03, .017, [0x5a3a20, 0x7a5230])); else T.push(...Array.from({ length: 9 }, (_, i) => blade(LEAF, V(0, 1.2 - Math.abs(i - 3) * .008, .12 - i * .04), V(0, 1.4 - Math.max(0, i - 3) * .03, .06 - i * .06), .022, .032, [0x8a1424, 0xe8384a], V(0, 1, .6), 0)), cloak(.18, .28, .82, .22, -.12, -.24, 0x7a1f2f, 0x3a0c16));
        arm.push(...sword(.6)); larm.push(...shield([0x9c3b2c, 0x2f6f8f, 0x7a1f2f][tier], [0xe0c8a0, 0xd8e0e4, 0x2a2430][tier]));
      }
    }
  }
  // Asa de penas (harpia) ou de couro (gárgula), aberta para o lado s
  const feathers = s => {
    const [f, fd, ru] = o.wing, J = [V(0, 0, 0), V(.26 * s, .13, .02), V(.56 * s, .12, -.02), V(.8 * s, .04, -.1)], c = new THREE.CatmullRomCurve3(J), L = [tube(J, [.065, .05, .036, .016], f, 16, 9)];
    for (let i = 0; i < 9; i++) { const a = c.getPoint(.62 + i * .042), q = i / 8; L.push(blade(LEAF, a, a.clone().add(V((.18 + q * .42) * s, -.05 - q * .03, -.56 + q * .3)), .062, .012, [f, i % 2 ? fd : ru], V(0, 1, 0), 0)); }
    for (let i = 0; i < 11; i++) { const a = c.getPoint(.04 + i * .056); L.push(blade(LEAF, a, a.clone().add(V((.03 + i * .012) * s, -.05, -.42 - i * .012)), .07, .012, [f, fd], V(0, 1, 0), 0)); }
    for (let i = 0; i < 16; i++) { const a = c.getPoint(.03 + i * .06); a.y += .02; L.push(blade(LEAF, a, a.clone().add(V((.03 + (i % 3) * .02) * s, .005, -.2)), .05, .012, [ru, f], V(0, 1, 0), 0)); } return shade(merge(L));
  };
  const leather = s => {
    const [a, b] = o.stone, S0 = V(0, 0, 0), E = V(.34 * s, .24, 0), T3 = [V(1 * s, .16, -.16), V(.82 * s, -.02, -.52), V(.46 * s, -.08, -.66), V(.08 * s, -.06, -.5)], L = [tube([S0, V(.17 * s, .15, .02), E], [.07, .06, .05], a, 10, 9), blade(LEAF, E, E.clone().add(V(.02 * s, .16, .04)), .03, .02, 0x34323e, V(0, 0, 1), 0)], pos = [], idx = [];
    for (const t of T3) L.push(tube([E, E.clone().lerp(t, .5).add(V(0, .05, 0)), t], [.036, .026, .008], a, 10, 7)); const n = 8;
    const edge = [V(1 * s, .16, -.16)]; for (let i = 0; i < 3; i++) for (let k = 1; k <= n; k++) { const u = k / n; edge.push(T3[i].clone().lerp(T3[i + 1], u).lerp(E, Math.sin(u * Math.PI) * .2)); } edge.push(S0.clone().add(V(0, -.02, -.1)));
    const m = 5; edge.forEach(p => { for (let k = 0; k <= m; k++) { const q = E.clone().lerp(p, k / m); q.y += Math.sin(k / m * Math.PI) * .03; pos.push(q.x, q.y, q.z); } }); for (let i = 0; i < edge.length - 1; i++) for (let k = 0; k < m; k++) { const p = i * (m + 1) + k, q = p + m + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    for (const flip of [0, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(flip ? idx.slice().reverse() : idx); weld(g); L.push(paint(g, (x, y, z) => C3(b).lerp(C3(a), smooth(-.1, -.5, z) * .5))); } return merge(L);
  };
  const talon = () => { const c = o.stone ? o.legCol : o.wing[0], r = o.stone ? .075 : .06, L = [P(O2, c, V(0, -.03, 0), V(r * 1.3, r * 1.6, r * 1.3)), tube([V(0, 0, 0), V(0, -.13, -.05), V(0, -.27, .02)], [r, r * .7, r * .45], o.stone ? c : 0xc8963c, 10, 9)]; for (const k of [-1, 0, 1, 2]) { const a = k === 2 ? Math.PI : k * .55, d = V(Math.sin(a), 0, Math.cos(a)); L.push(tube([V(0, -.27, .02), V(d.x * .07, -.27, .02 + d.z * .07), V(d.x * .12, -.35, .02 + d.z * .12)], [.026, .024, .003], k === 9 ? c : o.claw, 8, 7)); } return shade(merge(L)); };
  // Membros: músculo, junta, manga ou osso, mão com dedos e bota
  const limb = (r, l, col, extra, foot) => {
    const L = []; if (o.rock) L.push(P(G_.rock, col, V(0, -l * .22, 0), V(r, l * .3, r)), P(G_.rock, col, V(0, -l * .62, .01), V(r * .95, l * .32, r * .95), [0, 1, 0]));
    else if (o.bone) L.push(tube([V(0, 0, 0), V(0, -l * .25, .008), V(0, -l * .5, .015)], [r * .95, r * .5, r * .8], col, 8, 9), tube([V(0, -l * .5, .015), V(0, -l * .75, .005), V(0, -l + r * .4, 0)], [r * .8, r * .42, r * .7], col, 8, 9), P(O2, col, V(0, -l * .5, .018), r * .95), P(O2, col, V(0, 0, 0), r * 1.1));
    else L.push(P(O2, col, V(0, -.01, 0), r * 1.1), tube([V(0, 0, 0), V(0, -l * .28, .006), V(0, -l * .52, .014), V(0, -l * .74, .004), V(0, -l + r * .5, 0)], [r * 1.02, r * 1.12, r * .84, r * .98, r * .7], (x, y) => C3(!foot && o.hand !== col && y < -l * .56 && !o.plate ? o.hand : col), 14, 12));
    if (o.plate) L.push(turn([[r * .92, -l + (foot ? .1 : .07)], [r * 1.16, -l * .72], [r * 1.02, -l * .54]], 1, o.plate, 0, 1, 14), P(DOME, o.plate, V(0, -l * .5, r * .55), V(r * .75, r * .5, r * .75), [Math.PI / 2, 0, 0], 1));
    if (o.fur) L.push(...fur(foot ? 30 : 52, i => { const a = i * 2.4, y = -l * (.02 + .8 * (i / (foot ? 30 : 52))); return [V(Math.cos(a) * r * .9, y, Math.sin(a) * r * .9), V(Math.cos(a) * .55, -1, Math.sin(a) * .55)]; }, .14, .036, o.fur));
    if (foot) { const w = r * 1.05, b = o.boot; if (!o.rock) L.push(P(O2, b, V(0, -l + .05, r * .55), V(w, .06, w * 1.75)), P(O2, b, V(0, -l + .07, 0), V(w * .95, .085, w)), ...(o.bare ? [-1, 0, 1].map(k => P(O2, b, V(k * w * .55, -l + .035, r * 2.05 - Math.abs(k) * .025), V(w * .32, .036, w * .42))) : [P(O2, 0x1c1418, V(0, -l + .014, r * .5), V(w * 1.06, .018, w * 1.82))])); else L.push(P(G_.rock, col, V(0, -l + .08, .07), V(r * 1.15, .12, r * 1.35))); }
    else if (!o.rock) { const y = -l + r * .35, h = r * (o.bone ? 1 : .92); L.push(P(O2, o.hand, V(0, y, .01), V(h * .95, h, h * .85)), ...[-1.1, -.37, .37, 1.1].map(k => tube([V(k * h * .5, y - h * .35, h * .45), V(k * h * .52, y - h * .95, h * .75), V(k * h * .42, y - h * .95, h * .15)], [h * .28, h * .27, h * .2], o.hand, 6, 7)), tube([V(h * .7, y + h * .1, h * .3), V(h * .8, y - h * .45, h * .85), V(h * .2, y - h * .6, h * 1.1)], [h * .3, h * .27, h * .2], o.hand, 6, 7)); }
    return shade(merge([...L, ...extra]));
  };
  if (king) { // chefes: coroa, manto e brilho próprios
    const [cy, k, gc, cape, cr] = { gking: [.98, 2.5, 0xffa02c, 0x7a1f5a, .2], icegiant: [1.24, 1.75, 0x4fe0c0, 0x2f5a8f, .19], lich: [1.16, 2.05, 0x8affd0, 0x2a1a44, .18], salalord: [1.16, 1.75, 0xffb03c, 0x3a1010, .17], warden: [1.42, 1.42, 0xb88aff, 0x2c2436, .2] }[king]; o.h *= k;
    T.push(P(new THREE.CylinderGeometry(cr * 1.06, cr * .98, .07, 30, 1, true), 0xffe08a, V(0, cy, 0)), P(new THREE.TorusGeometry(cr, .02, 8, 30).rotateX(Math.PI / 2), 0xffe08a, V(0, cy - .035, 0)), P(new THREE.TorusGeometry(cr * 1.06, .014, 8, 30).rotateX(Math.PI / 2), 0xffe08a, V(0, cy + .035, 0))); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, hi = i % 2 ? .1 : .17, q = V(Math.sin(a) * cr * 1.06, cy + .02, Math.cos(a) * cr * 1.06); T.push(blade(LEAF, q, q.clone().add(V(Math.sin(a) * .035, hi, Math.cos(a) * .035)), .04, .016, 0xffe08a, V(Math.sin(a), 0, Math.cos(a)), 1), P(O2, gc, q.clone().add(V(Math.sin(a) * .012, -.018, Math.cos(a) * .012)), .017, null, 2)); }
    T.push(cloak(o.sx * .95, o.sx * 1.6, o.sy * 1.14, .06, -o.sx * .5, -o.sx * 1.25, cape, 0x1a0c18), P(O2, 0xe2b13c, V(0, o.sy * .98, o.sx * .72), .058), P(O2, gc, V(0, o.sy * .98, o.sx * .72 + .035), .038, null, 2), ...fur(40, i => { const a = (i / 39 - .5) * 5.2; return [V(Math.sin(a + 3.14) * o.sx * .92, o.sy * 1.14 + (i % 2) * .02, Math.cos(a + 3.14) * o.sx * .62), V(Math.sin(a + 3.14), -.15, Math.cos(a + 3.14))]; }, .15, .045, [0xf4ead8, 0xb09a80]));
    for (const s of [-1, 1]) T.push(P(DOME, 0xe2b13c, V(o.sx * 1.05 * s, o.sy * 1.06, 0), V(.15, .13, .16), [0, 0, -s * .5]), ...horn(V(o.sx * 1.1 * s, o.sy * 1.12, 0), V(s * .6, .8, 0).normalize(), .2, .042, 0xffe08a));
    if (king === 'lich') { arm.length = 0; arm.push(tube([V(0, -.8, .1), V(.012, -.2, .12), V(0, .5, .1)], [.02, .026, .024], 0x3a2a20, 12, 8), ...two(s => horn(V(.02 * s, .48, .1), V(s, .5, 0).normalize(), .2, .026, 0xeee6d2, V(-s * 1.2, 1.4, 0))), blade(CRYSTAL, V(0, .52, .1), V(0, .92, .1), .075, .075, 0x8affd0, V(0, 0, 1), 2)); }
  }
  if (king === 'warden') { // sino numa mão e molho de chaves na cintura
    const y = -o.armL - .12, br = 0xd9a441, bell = new THREE.LatheGeometry([[.02, .3], [.09, .28], [.13, .2], [.15, .08], [.21, -.02], [.23, -.06], [.19, -.05]].map(p => new THREE.Vector2(...p)).reverse(), 28);
    larm.push(P(bell, br, V(0, y - .22, .06), 1, null, 1), P(new THREE.TorusGeometry(.21, .02, 8, 30).rotateX(Math.PI / 2), 0xffe08a, V(0, y - .25, .06)), P(new THREE.TorusGeometry(.055, .018, 8, 18), br, V(0, y + .1, .06)), P(O2, 0x4a3a2a, V(0, y - .29, .06), .055));
    const kx = o.sx * .72, ky = o.leg + .16, kz = o.sx * .8; T.push(P(new THREE.TorusGeometry(.1, .014, 8, 24), 0xc8ccd6, V(kx, ky, kz))); for (let i = 0; i < 5; i++) { const a = -2.3 + i * .35, q = V(kx + Math.cos(a) * .1, ky + Math.sin(a) * .1, kz + .01 * i), z = q.clone().add(V(Math.cos(a) * .15, Math.sin(a) * .15 - .03, .02)); T.push(rod(q, z, .011, .011, i % 2 ? 0xe2b13c : 0x9aa3ad), P(G_.box, i % 2 ? 0xe2b13c : 0x9aa3ad, z.clone().add(V(.02, .01, 0)), V(.05, .035, .014))); }
  }
  o.body = shade(merge(T), true); { // cabeça maior: o rosto precisa ser lido de longe
    const y0 = { goblin: .66, shaman: .66, harpy: .84, gargoyle: .82, yeti: .97, ogre: 1.12, golem: 1.36 }[type] ?? .87, k = { golem: 1.05, yeti: 1.08, ogre: 1.14, goblin: 1.08, shaman: 1.08 }[type] ?? 1.12, p = o.body.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > y0 - .04 && Math.abs(p.getX(i)) < .62 && p.getZ(i) > -.3) { const q = 1 + (k - 1) * smooth(y0 - .04, y0 + .06, y); p.setXYZ(i, p.getX(i) * q, y0 + (y - y0) * q, p.getZ(i) * q); } }
  }
  o.fly = !!(o.wing || o.stone); if (o.fly) { const w = o.wing ? feathers : leather; o.legG = talon(); o.armG = w(1); o.larmG = w(-1); }
  else { o.legG = limb(o.legR, o.leg, o.legCol, [], true); o.armG = limb(o.armR, o.armL, o.armCol, arm); o.larmG = limb(o.armR, o.armL, o.armCol, larm); }
  return geoCache[key] = o;
}
// Porte em campo: uma escala só para todos (goblin < soldado < yeti < ogro < golem), um pouco acima do real para aparecer bem
const BIG = { harpy: 1.3, gargoyle: 1.25, goblin: 1.2, shaman: 1.24, soldier: 1.3, skeleton: 1.28, salaman: 1.3, yeti: 1.3, ogre: 1.26, golem: 1.2, hunter: 1.2, warden: 1.2 };
const INK = new THREE.MeshBasicMaterial({ color: 0x140a10, side: THREE.BackSide }); // contorno escuro que destaca o personagem do chão
INK.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normalize(normal)*.017;').replace('#include <common>', '#include <common>\n#ifndef USE_ENVMAP\n#endif'); };
// Como cada invasor carrega os ovos roubados
const HOLD = { goblin: 'sack', shaman: 'sack', gking: 'sack', soldier: 'arm', salaman: 'arm', rune: 'arm', salalord: 'net', hunter: 'net', skeleton: 'ribs', lich: 'float', yeti: 'hug', icegiant: 'hug', ogre: 'basket', warden: 'cage', golem: 'palms', harpy: 'claws', gargoyle: 'claws', iron: 'feet' };
const CARRYM = [0xff7a4a, 0x9cd850, 0x7fd8ee, 0xffd25a, 0x9a80e8].map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .3, roughness: .35 }));
let eggNo = 0; const eggMesh = () => { const m = new THREE.Mesh(EGG, CARRYM[eggNo++ % 5]); m.castShadow = true; return m; };
const holdGeo = {};
function holdProp(kind, sx, sy) { // saco, rede, cesto ou gaiola, nas costas; a boca fica na altura do ombro
  const T = [], z = -(sx * .62 + .2), y = sy * .72, r = sx * .62 + .07, br = 0x8a5a34;
  const strap = c => { for (const s of [-1, 1]) T.push(tube([V(sx * .5 * s, sy * .55, z + r * .5), V(sx * .62 * s, sy * 1.06, -.02), V(sx * .55 * s, sy * .8, sx * .72), V(sx * .5 * s, sy * .5, sx * .45)], [.022, .026, .026, .02], c, 16, 6)); };
  if (kind === 'sack') { const c = 0xa8824e; T.push(paint(lumpy(new THREE.SphereGeometry(r, 26, 20), .09, 5, 3).scale(1.05, 1.1, .95).translate(0, y - r * .25, z), (X, Y) => C3(c).multiplyScalar(.72 + .4 * smooth(y - r, y + r, Y))), turn([[r * .5, y + r * .55], [r * .56, y + r * .72], [r * .8, y + r * .95], [r * .72, y + r * .9]], 1, 0xc49a60, .09).translate(0, 0, z), P(new THREE.TorusGeometry(r * .55, .02, 8, 26).rotateX(Math.PI / 2), 0x5a3a22, V(0, y + r * .66, z)), P(G_.box, 0x7a5a78, V(r * .4, y - r * .2, z - r * .86), V(.09, .08, .012), [0, .4, .2])); strap(0x5a3a22); }
  else if (kind === 'net') { for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI; T.push(P(new THREE.TorusGeometry(r * 1.08, .014, 6, 30), 0x9aa3ad, V(0, y, z), 1, [0, a, 0])); } for (const q of [-.6, 0, .55]) T.push(P(new THREE.TorusGeometry(r * 1.08 * Math.sqrt(1 - q * q), .014, 6, 30).rotateX(Math.PI / 2), 0x9aa3ad, V(0, y + q * r, z))); strap(0x3a2a26); }
  else if (kind === 'basket') { for (let k = 0; k < 9; k++) { const q = k / 8; T.push(P(new THREE.TorusGeometry(r * (.78 + q * .3), .036, 7, 34).rotateX(Math.PI / 2), k % 2 ? br : 0xb98a50, V(0, y - r + q * r * 1.35, z))); } for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, f = u => V(Math.sin(a) * u, 0, Math.cos(a) * u); T.push(rod(f(r * .8).add(V(0, y - r, z)), f(r * 1.1).add(V(0, y + r * .38, z)), .022, .022, 0x6b4226)); } T.push(P(G_.cyl, 0x5a3a22, V(0, y - r, z), V(r * .8, .05, r * .8)), P(new THREE.TorusGeometry(r * 1.1, .05, 8, 34).rotateX(Math.PI / 2), 0xd0a060, V(0, y + r * .4, z))); strap(0x5a3a22); }
  else if (kind === 'cage') { for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, X = Math.sin(a) * r, Z = z + Math.cos(a) * r; T.push(tube([V(X, y - r, Z), V(X, y + r * .5, Z), V(X * .5, y + r * 1.05, z + (Z - z) * .5), V(0, y + r * 1.2, z)], [.02, .02, .02, .02], 0x5c6270, 12, 6)); } for (const q of [-1, -.1, .5]) T.push(P(new THREE.TorusGeometry(r, .026, 7, 32).rotateX(Math.PI / 2), 0x3c4152, V(0, y + q * r, z))); T.push(P(G_.cyl, 0x3c4152, V(0, y - r, z), V(r, .05, r)), P(new THREE.TorusGeometry(.06, .016, 6, 16), 0xe2b13c, V(0, y + r * 1.28, z))); strap(0x2a2430); }
  return merge(T);
}
function giveEggs(M, type, n) { // entrega n ovos ao invasor; chamada de novo se ele pegar mais
  takeEggs(M); const kind = M.hold = HOLD[type], o = M.o, L = M.load = [], on = (p, x, y, z, k, rx = 0, rz = 0) => { const m = eggMesh(); m.scale.setScalar(k); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); p.add(m); L.push(m); };
  if (kind === 'feet') { for (let i = 0; i < n; i++) on(M.dragon.root, [-.34, .34, 0][i], [-.02, -.02, .02][i], [.42, .42, -.42][i], .62, .5); return; }
  const g = M.g, gs = g.scale.x, k = Math.min(.66, Math.max(.44, .88 / gs)), sx = o.sx, sy = o.sy, z = -(sx * .62 + .2), y = sy * .72, r = sx * .62 + .07;
  if (['sack', 'net', 'basket', 'cage'].includes(kind)) {
    const p = mesh(holdGeo[type] ??= holdProp(kind, sx, sy), MAT.base); g.add(p); L.push(p); const top = kind === 'sack' ? y + r * .92 : kind === 'basket' ? y + r * .42 : y - r * .25;
    for (let i = 0; i < n; i++) { const a = i * 2.1 + .6, q = n > 1 ? .3 * k : 0; on(g, Math.sin(a) * q, top + (i > 1 ? .2 * k : 0), z + Math.cos(a) * q * .8, k, -.2 + i * .15, n > 1 ? -Math.sin(a) * .35 : .15); }
  } else if (kind === 'arm') on(g, -sx - .17, sy * .74, .06, k, 1.15, .25);
  else if (kind === 'ribs') on(g, 0, sy * .92, .07, .56);
  else if (kind === 'hug') for (let i = 0; i < n; i++) on(g, n > 1 ? (i - .5) * .34 : 0, sy * .74, sx + .13, k, .25, n > 1 ? (.5 - i) * .3 : 0);
  else if (kind === 'palms') for (let i = 0; i < n; i++) on(M.parts[3 + i], 0, -.84, .38, k, Math.PI / 2);
  else if (kind === 'claws') on(g, 0, -.13, .02, k, .2);
  else if (kind === 'float') for (let i = 0; i < n; i++) on(g, (i ? -1 : 1) * .46, 1.02, .1, k);
}
function takeEggs(M) { if (M.load) for (const m of M.load) m.parent && m.parent.remove(m); M.load = null; M.hold = null; }
function holdPose(M, p, beat, t) { // postura de quem está carregando
  const [, l1, l2, a1, a2] = M.parts, s = Math.sin(p), k = M.hold;
  if (k === 'arm') { a2.rotation.set(-.35 + s * .05, 0, -.62); }
  else if (k === 'hug') { a1.rotation.set(-1.12 + s * .05, 0, -.5); a2.rotation.set(-1.12 - s * .05, 0, .5); M.g.rotation.x -= .06; }
  else if (k === 'palms') { a1.rotation.set(-1.25 + s * .05, 0, -.12); a2.rotation.set(-1.25 - s * .05, 0, .12); }
  else if (k === 'claws') { l1.rotation.x = .12; l2.rotation.x = -.05; M.load[0].rotation.z = Math.sin(p * .5) * .12; }
  else if (k === 'sack' || k === 'net' || k === 'basket' || k === 'cage') { M.g.rotation.x += .13; if (k === 'sack' && beat < .1) a2.rotation.set(-2.5 + s * .06, 0, .45); }
  else if (k === 'float') M.load.forEach((m, i) => { m.position.y = 1.02 + Math.sin(t * 2.2 + i * 2) * .07; m.rotation.y = t * 1.4; });
}
// O Caçador montado no Dragão de Ferro. up = 0 pousado, 1 voando
function ironModel() {
  const D = ironDragon(), root = new THREE.Group(), g = new THREE.Group(), K = 1.75, parts = [], h = enemyModel('hunter', 2), T = []; g.add(D.root); g.scale.setScalar(K); root.add(g);
  D.root.traverse(m => { if (m.isMesh) parts.push(m); });
  h.root.scale.setScalar(.36); h.root.position.set(0, 1.42, .02); h.walk(0); h.parts[1].rotation.set(-1.1, 0, -.75); h.parts[2].rotation.set(-1.1, 0, .75); D.root.add(h.root);
  const st = 0x8f96a4, dk = 0x3a3e4a, br = 0xc08a3a; // placas rebitadas da armadura
  for (let i = 0; i < 4; i++) { // cada placa: casca, duas bordas grossas e rebites
    const z = .44 - i * .31, w = [.8, .8, .69, .56][i], h = [.85, .82, .71, .57][i], y = [.94, .9, .87, .84][i], arc = (dz, k) => Array.from({ length: 13 }, (_, n) => { const a = (n / 12 - .5) * 3.3; return V(Math.sin(a) * w * k, y + Math.cos(a) * h * k, z + dz); });
    T.push(P(new THREE.CylinderGeometry(1, 1.05, 1, 36, 1, true, -1.65, 3.3).rotateX(-Math.PI / 2), i % 2 ? dk : st, V(0, y, z), V(w, h, .3), null, 1), tube(arc(.15, 1.03), [.03, .034, .03], br, 40, 8), tube(arc(-.15, 1.06), [.022, .026, .022], dk, 40, 8));
    for (let k = -3; k <= 3; k++) if (k) { const a = k * .46; T.push(P(G_.ball, br, V(Math.sin(a) * w * 1.04, y + Math.cos(a) * h * 1.04, z + .03), .03, null, 1)); }
  }
  T.push(P(roundBox, 0x4a1a22, V(0, 1.6, .02), V(.34, .08, .42)));
  const arm = mesh(merge(T), MAT.base); D.root.add(arm); parts.push(arm); let up = 1;
  const M = { root, g, parts, rider: h.root, armor: arm, dragon: D, air: 1, height: 4.1,
    setMat(m) { arm.material = m; }, // só a armadura muda com gelo, raio e veneno
    walk(p, beat = 0, pain = 0, shiver = 0, t = 0) { up += (M.air - up) * .06; D.animate(t, beat, .3, up); g.position.set(shiver ? Math.sin(t * 71) * .03 * shiver : 0, up * Math.sin(t * 10) * -.06, 0); g.rotation.set(up * .08, 0, pain * .06 * Math.sin(t * 15)); } };
  return M;
}
function enemyModel(type, tier) {
  if (type === 'iron') return ironModel(); if (type === 'rune') { type = 'soldier'; tier = 2; }
  const o = enemyParts(type, tier), V0 = BIG[type] || 1, root = new THREE.Group(), g = new THREE.Group(), ms = [];
  g.scale.setScalar(o.h * (1 + tier * .06) * 1.15 * V0); root.add(g);
  const add = (geo, x, y) => { const m = mesh(geo); m.position.set(x, y, 0); g.add(m); ms.push(m); const k = new THREE.Mesh(geo, INK); m.add(k); return m; };
  const body = add(o.body, 0, 0), l1 = add(o.legG, -o.sx * .45, o.leg), l2 = add(o.legG, o.sx * .45, o.leg), a1 = add(o.armG, o.sx, o.sy), a2 = add(o.larmG, -o.sx, o.sy);
  const M = {
    root, g, o, parts: ms, height: o.h * 1.9 * V0 + .1,
    setMat(m) { if (body.material !== m) for (const x of ms) x.material = m; },
    // beat 0..1 = ergue a arma e bate no escudo; pain 0..1 = se contorce de dor; shiver = tremor rápido
    walk(p, beat = 0, pain = 0, shiver = 0, t = 0) {
      if (o.fly) { // bate as asas, corpo inclinado e garras penduradas
        const w = Math.sin(p), v = Math.sin(p - .7); a1.rotation.set(0, -.12 * v, .18 + w * .72 + beat * .4); a2.rotation.set(0, .12 * v, -.18 - w * .72 - beat * .4); l1.rotation.x = .75 + v * .14 - beat * 1.2; l2.rotation.x = .85 - v * .14 - beat * 1.2; g.rotation.set(.3 - beat * .5 + pain * .2 * Math.sin(t * 13), 0, pain * .25 * Math.sin(t * 17)); g.position.set(shiver ? Math.sin(t * 71) * .02 * shiver : 0, -w * .07, 0); if (M.hold) holdPose(M, p, beat, t); return;
      }
      const s = Math.sin(p); l1.rotation.x = s * .7; l2.rotation.x = -s * .7; a1.rotation.x = (-s * .45 - .15) * (1 - beat) - beat * 1.35; a1.rotation.z = -beat * .75; a2.rotation.x = (s * .35 - .1) * (1 - beat) - beat * 1.1; a2.rotation.z = beat * .55; g.position.y = Math.abs(Math.cos(p)) * .06; body.rotation.z = s * .04; body.rotation.x = 0; g.rotation.set(0, 0, 0); g.position.x = 0;
      if (pain) { const w = Math.sin(t * 11), q = Math.sin(t * 17); a1.rotation.x -= pain * (.9 + q * .4); a2.rotation.x -= pain * (.9 - q * .4); a1.rotation.z += pain * .3 * w; a2.rotation.z -= pain * .3 * w; g.rotation.x = pain * (.14 + w * .06); g.rotation.z = pain * q * .07; }
      if (shiver) { g.position.x = Math.sin(t * 71) * .02 * shiver; g.rotation.z += Math.sin(t * 83) * .03 * shiver; }
      if (M.hold) holdPose(M, p, beat, t);
    },
  };
  return M;
}
