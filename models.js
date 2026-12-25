// Modelos 3D feitos por código: superfícies lisas, pintadas por vértice e fundidas em poucas malhas.
const V = (x, y, z) => new THREE.Vector3(x, y, z), C3 = c => new THREE.Color(c);
const MAT = {};
for (const [k, o] of Object.entries({ base: {}, frozen: { color: 0x9fe4ff, emissive: 0x2a7fae, roughness: .25 }, poison: { color: 0xc8ff8a, emissive: 0x2c5a08 }, burn: { color: 0xffc09a, emissive: 0x9a3200 }, shock: { color: 0xfffbd0, emissive: 0x9a8a20 } })) MAT[k] = objectMaterial(o);
MAT.stone = stoneMaterial({}); MAT.tree = objectMaterial({ roughness: .88, side: THREE.DoubleSide }, '.022');

const METALS = new Set([0x9aa3ad, 0xc08a4a, 0x3c4152, 0xdfe6ea, 0xffe08a, 0xe2b13c]), GLOWS = new Set([0x4fe0c0, 0x7dffb0, 0xffb03c, 0xffa02c, 0xff7a2a, 0xffd23c, 0x8affd0]);
function P(geo, color, p, s, r, surf) {
  const g = geo.clone(), m = new THREE.Matrix4().compose(p || V(0, 0, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), typeof s === 'number' ? V(s, s, s) : s || V(1, 1, 1));
  g.applyMatrix4(m); return paint(g, color, surf ?? (METALS.has(color) ? 1 : GLOWS.has(color) ? 2 : 0));
}
function paint(g, color, surf = 0) { // color pode ser função (x,y,z) => Color
  const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3), f = typeof color === 'function' ? color : null, c = f ? null : C3(color);
  for (let i = 0; i < n; i++) (f ? f(p.getX(i), p.getY(i), p.getZ(i)) : c).toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('surf', new THREE.BufferAttribute(new Float32Array(n).fill(surf), 1)); return g;
}
function merge(list) {
  let n = 0, ni = 0; for (const g of list) { n += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const A = { position: 3, normal: 3, color: 3, uv: 2, surf: 1 }, r = new THREE.BufferGeometry(), idx = new Uint32Array(ni), out = {}; for (const k in A) out[k] = new Float32Array(n * A[k]);
  let o = 0, q = 0;
  for (const g of list) {
    for (const k in A) if (g.attributes[k]) out[k].set(g.attributes[k].array, o * A[k]);
    const c = g.attributes.position.count; if (g.index) for (let i = 0; i < g.index.count; i++) idx[q++] = g.index.array[i] + o; else for (let i = 0; i < c; i++) idx[q++] = i + o;
    o += c; g.dispose();
  }
  for (const k in A) r.setAttribute(k, new THREE.BufferAttribute(out[k], A[k])); r.setIndex(new THREE.BufferAttribute(idx, 1)); return r;
}
function weld(g) { // normais lisas inclusive nas emendas
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = i => `${Math.round(p.getX(i) * 2000)},${Math.round(p.getY(i) * 2000)},${Math.round(p.getZ(i) * 2000)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), v = m.get(k) || V(0, 0, 0); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); m.set(k, v); }
  for (const v of m.values()) v.normalize(); for (let i = 0; i < p.count; i++) { const v = m.get(key(i)); n.setXYZ(i, v.x, v.y, v.z); } return g;
}
function lumpy(g, amt, freq, seed = 0) { // deforma como pedra ou folhagem
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + amt * (Math.sin(x * freq + seed) * Math.cos(y * freq * 1.3 + seed * 2) + Math.sin(z * freq * 1.7 + x * freq * .8 + seed) * .6 + Math.sin((y + z) * freq * 2.7 + seed) * .3); p.setXYZ(i, x * k, y * k, z * k); } return weld(g);
}
const roundBox = (() => { const g = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4), p = g.attributes.position, n = g.attributes.normal, v = V(0, 0, 0), c = V(0, 0, 0), l = V(.25, .25, .25), m = V(-.25, -.25, -.25); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.copy(v).clamp(m, l); v.sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z); c.addScaledVector(v, .25); p.setXYZ(i, c.x, c.y, c.z); } return g; })();
const G_ = {
  ball: new THREE.SphereGeometry(1, 14, 10), ball2: new THREE.SphereGeometry(1, 28, 18), rock: lumpy(new THREE.SphereGeometry(1, 18, 13), .09, 2.6, 1), box: roundBox,
  cone: new THREE.ConeGeometry(1, 1, 12, 2), cyl: new THREE.CylinderGeometry(1, 1, 1, 22), octa: new THREE.OctahedronGeometry(1, 0),
};
// Tubo liso por uma curva; raios interpolados do começo ao fim
function tube(pts, rad, color, seg = 10, sides = 10, surf) {
  const c = new THREE.CatmullRomCurve3(pts), f = c.computeFrenetFrames(seg, false), pos = [], uv = [], idx = [], p = V(0, 0, 0), L = c.getLength();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, k = t * (rad.length - 1), a = Math.min(rad.length - 2, k | 0), e = k - a, r = rad[a] + (rad[a + 1] - rad[a]) * (e * e * (3 - 2 * e)); c.getPoint(t, p);
    for (let j = 0; j <= sides; j++) { const q = j / sides * Math.PI * 2, x = Math.cos(q) * r, y = Math.sin(q) * r, N = f.normals[i], B = f.binormals[i]; pos.push(p.x + N.x * x + B.x * y, p.y + N.y * x + B.y * y, p.z + N.z * x + B.z * y); uv.push(j / sides * 3, t * L * 3); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); weld(g);
  return paint(g, color, surf ?? (METALS.has(color) ? 1 : 0));
}
function rod(a, b, r1, r2, color) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r1, d.length(), 12, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); const m = a.clone().add(b).multiplyScalar(.5); g.translate(m.x, m.y, m.z); return P(g, color);
}
function horn(p, dir, len, r, color, bend) {
  const d2 = dir.clone().add(bend || V(0, .4, 0)).normalize(), m = p.clone().addScaledVector(dir, len * .5), e = m.clone().addScaledVector(d2, len * .6);
  return [tube([p, m, e], [r, r * .72, r * .4, .003], color, 8, 9)];
}
// Corpo por seções: chaves [z, y, meia-largura, meia-altura]
function loft(keys, color, rings, sides, uvR = 6, uvL = 5) {
  const cu = new THREE.CatmullRomCurve3(keys.map(k => V(k[1], k[2], k[3])), false, 'catmullrom', .5), cz = new THREE.CatmullRomCurve3(keys.map(k => V(k[0], 0, 0)), false, 'catmullrom', .5), pos = [], uv = [], idx = [], col = [], a = V(0, 0, 0), b = V(0, 0, 0);
  for (let i = 0; i <= rings; i++) {
    cu.getPoint(i / rings, a); cz.getPoint(i / rings, b); const rx = Math.max(.001, a.y), ry = Math.max(.001, a.z);
    for (let j = 0; j <= sides; j++) { const q = j / sides * Math.PI * 2 - Math.PI / 2, s = Math.sin(q); pos.push(Math.cos(q) * rx, a.x + s * ry, b.x); uv.push(j / sides * uvR, b.x * uvL); color(s, b.x, Math.cos(q)).toArray(col, col.length); }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const p = i * (sides + 1) + j, q = p + sides + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('surf', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(idx); return weld(g);
}
const mesh = (geo, mat = MAT.base, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = shadow; return m; };

// Aparência por espécie. forms = as cinco formas, do filhote ao lendário: [corpo, costas, barriga, asa, base da asa]
const SKIN = {
  fire: { horn: 0x33201f, eye: 0xffd23c, glow: 0xff7a1c, rough: .5, kind: 0, forms: [[0xe39a62, 0xa8644a, 0xffe6c0, 0xf0b088, 0xb06a50], [0xe2602e, 0x96301c, 0xffd08a, 0xf08a48, 0x9a3a22], [0xd2301a, 0x74100f, 0xffb84f, 0xf2662a, 0x8a1c14], [0xaa1018, 0x3a0a10, 0xffa02e, 0xe23a16, 0x5a0c12], [0x5e0a12, 0x180609, 0xff8a1e, 0xff4a12, 0x2e060a]] },
  poison: { horn: 0xe8dcb8, eye: 0xff4fa0, glow: 0xa8ff2a, rough: .42, kind: 1, forms: [[0xa6cc84, 0x7a8f60, 0xf4f2c8, 0xc6b0d2, 0x8a7a9a], [0x74b04a, 0x5a5a80, 0xe6e39a, 0xac80c8, 0x5f4a80], [0x4f9c34, 0x4b2f78, 0xdcd970, 0x9a56c4, 0x3f2468], [0x1f8a4a, 0x3a1668, 0xc8f04a, 0x8a2fd0, 0x2a1050], [0x33186a, 0x100822, 0xa8ff3a, 0x6a1fc0, 0x160830]] },
  ice: { horn: 0xeefcff, eye: 0x2bffe6, glow: 0x6fe8ff, rough: .26, kind: 0, forms: [[0xbcdce8, 0x8aacc6, 0xffffff, 0xdaf0f6, 0x9cc4dc], [0x86c8e4, 0x5688bc, 0xf6fcff, 0xc0ecf8, 0x6aaad8], [0x5fb8e2, 0x2458a4, 0xf0fbff, 0xaeeaf9, 0x3f8fd0], [0x2a86d8, 0x10307e, 0xe8faff, 0x7adcff, 0x1c5ab4], [0x1a48c0, 0x0a1450, 0xd8f8ff, 0x4ac8ff, 0x0e2a88]] },
  twin: { horn: 0x3a2a3a, eye: 0xffe27a, glow: 0xd08aff, rough: .42, kind: 0, forms: null },
  thunder: { horn: 0xf4efe0, eye: 0x7ae0ff, glow: 0xffe25a, rough: .34, kind: 0, forms: [[0xdcc692, 0x9a8a70, 0xfff4d0, 0xbcc8da, 0x8a94a8], [0xd8ac4a, 0x6a6a80, 0xfff0b8, 0x8aa4d4, 0x56688e], [0xe0a020, 0x2a3a74, 0xfff0a0, 0x4a7ae0, 0x22346e], [0xf0a800, 0x18225c, 0xfff6b0, 0x2a5af0, 0x141c54], [0xffb200, 0x0c1038, 0xffffff, 0x2a6aff, 0x0a0e34]] },
  night: { horn: 0x1a1a2a, eye: 0x48b4d8, glow: 0xa078ff, rough: .3, kind: 1, forms: [[0x66668a, 0x45456a, 0x9a98b8, 0x7a78a0, 0x4c4a6a], [0x42425f, 0x2a2a46, 0x6a6892, 0x585684, 0x302e4c], [0x2a2a44, 0x16162a, 0x4c4a72, 0x403e68, 0x1e1e34], [0x1c1c38, 0x0c0c1c, 0x443a7c, 0x342a68, 0x121024], [0x121228, 0x07070f, 0x4a2ea0, 0x34227a, 0x0c0a1c]] },
};
SKIN.queen = { horn: 0xffe08a, eye: 0x7af0ff, glow: 0xffd890, rough: .3, kind: 0, forms: Array(5).fill([0xf4ecdc, 0xd0a040, 0xffffff, 0xffe2a0, 0xc88a30]) };
SKIN.twin.forms = SKIN.fire.forms.map((f, i) => f.map((c, k) => C3(c).lerp(C3(SKIN.ice.forms[i][k]), .5).getHex()));
// Traços que mudam a cada forma: quanto maior, mais imponente
const FORM = {
  head: [1.38, 1.16, 1.04, 1.02, 1.05], eye: [1.75, 1.35, 1.05, .95, .95], neck: [.72, .9, 1, 1.08, 1.14], bulk: [.98, .97, 1.02, 1.08, 1.15], wing: [.62, .84, 1.06, 1.24, 1.42],
  teeth: [1, 2, 4, 6, 7], horn: [.14, .32, .5, .68, .82], spine: [.09, .17, .27, .35, .42], glow: [0, 0, .22, .75, 1.5],
};
const matCache = {};
function skinMats(type, stage) {
  return matCache[type + stage] ??= (() => {
    const c = SKIN[type], u = { uGl: { value: C3(c.glow).multiplyScalar(FORM.glow[stage]) }, uKind: { value: c.kind } };
    const hide = patch(new THREE.MeshStandardMaterial({ vertexColors: true, map: SCALES, bumpMap: SCALES, bumpScale: 1 + stage * .25, roughness: c.rough * (1.25 - stage * .11), envMapIntensity: .55 + stage * .16 }), 'hide', s => {
      add(s, 'vertexShader', 'common', 'attribute float surf;varying float vS;varying vec3 vO;'); add(s, 'vertexShader', 'begin_vertex', 'vS=surf;vO=position;'); add(s, 'fragmentShader', 'common', 'varying float vS;varying vec3 vO;uniform sampler2D uN;uniform vec3 uGl;uniform float uKind,uT;');
      // surf: 0 escama, 1 placa metálica, 2 aceso, 3 liso (chifre, garra, dente)
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if(vS<.5){\n#include <map_fragment>\n}');
      add(s, 'fragmentShader', 'metalnessmap_fragment', 'float pl=step(.5,vS)*(1.-step(1.5,vS));metalnessFactor=pl*.85;roughnessFactor=mix(roughnessFactor,.28,pl);');
      add(s, 'fragmentShader', 'emissivemap_fragment', GLSL.rim + `totalEmissiveRadiance+=diffuseColor.rgb*step(1.5,vS)*(1.-step(2.5,vS))*1.3;
        if(vS<.5){vec4 q=texture2D(uN,vO.zy*vec2(.42,.5)+vO.x*.21);float v=uKind<.5?smoothstep(.075,.01,q.b):smoothstep(.17,.08,q.a);totalEmissiveRadiance+=uGl*v*(.75+.35*sin(uT*2.2+vO.z*5.));}`);
    }, u);
    const wing = patch(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6 - stage * .06, envMapIntensity: .5 }), 'wing', s => {
      add(s, 'fragmentShader', 'common', 'uniform sampler2D uN;uniform vec3 uGl;uniform float uT;varying vec2 vMU;'); add(s, 'vertexShader', 'common', 'varying vec2 vMU;'); add(s, 'vertexShader', 'begin_vertex', 'vMU=uv;');
      add(s, 'fragmentShader', 'color_fragment', 'float q=texture2D(uN,vMU*vec2(.5,.12)).r;diffuseColor.rgb*=(.78+.4*q)*(.95+.07*sin(vMU.x*34.+q*7.));');
      add(s, 'fragmentShader', 'emissivemap_fragment', `totalEmissiveRadiance+=diffuseColor.rgb*.18;float wv=smoothstep(.05,.0,texture2D(uN,vMU*vec2(.16,.3)).b)+smoothstep(1.35,2.,vMU.y)*.35;totalEmissiveRadiance+=uGl*wv*.5*(.8+.3*sin(uT*1.8+vMU.x*4.));` + GLSL.rim);
    }, u);
    return { hide, wing };
  })();
}
const G_PLATE = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI * .5);

function dragonModel(type, stage) {
  const c = SKIN[type], M = skinMats(type, stage), skin = M.hide, root = new THREE.Group(), body = new THREE.Bone(); root.add(body);
  const twin = type === 'twin', night = type === 'night', storm = type === 'thunder', crystal = type === 'ice', slim = type === 'poison' ? .84 : night ? .9 : 1, F = k => FORM[k][stage];
  const len = (type === 'poison' ? .34 : night ? .24 : .29) * F('neck'), NN = 5, NT = 7, bulk = F('bulk'), tmp = C3(0), tm2 = C3(0);
  const pal = f => f.map(C3), PAL = pal(c.forms[stage]), PL = twin ? pal(SKIN.fire.forms[stage]) : PAL, PR = twin ? pal(SKIN.ice.forms[stage]) : PAL;
  const hornC = night ? c.forms[stage][1] : c.horn;
  const tone = (k, x, out) => twin ? out.copy(PL[k]).lerp(PR[k], smooth(-.16, .16, x)) : out.copy(PAL[k]); // o de duas cabeças é metade fogo, metade gelo
  const hide = P0 => (s, z, cx) => { // costas escuras, flancos vivos, barriga clara em placas
    const get = (k, o) => P0 ? o.copy(P0[k]) : tone(k, cx, o); get(0, tmp).lerp(get(1, tm2), Math.max(0, s - .35) * 1.25);
    const st = Math.sin(z * (type === 'fire' ? 9 : 7) + s * 2.2); if (s > -.35) tmp.lerp(get(1, tm2), smooth(.45, .95, st) * (.15 + stage * .14) * (night ? .3 : 1) * smooth(-.35, .1, s));
    const k = smooth(-.42, -.62, s); if (k > 0) tmp.lerp(get(2, tm2), k * (night ? .7 : 1)).multiplyScalar(1 - k * .3 * smooth(.75, 1, Math.abs(Math.sin(z * 20)))); return tmp;
  };
  const smth = g => { g.attributes.surf.array.fill(3); return g; }, lit = g => { g.attributes.surf.array.fill(2); return g; }, HP = (...a) => smth(P(...a)), HN = (...a) => horn(...a).map(smth), fl = (g, k = 4) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k); return g; };
  const spk = (x, y, z, h, tilt) => { // espinho do dorso, no feitio da espécie
    h *= F('spine') / .27; if (night) return fl(P(G_.ball, c.forms[stage][1], V(x, y - .02, z), V(.035, h * .3, h * .5)), 2);
    if (crystal && stage > 0) return HP(G_.octa, hornC, V(x, y, z), V(h * .24, h * .85, h * .3), [tilt, 0, 0]);
    if (storm) return smth(tube([V(x, y - h * .2, z), V(x, y + h * .5, z - h * .05), V(x, y + h * .55, z - h * .45), V(x, y + h * 1.15, z - h * .6)], [h * .2, h * .13, h * .1, .004], hornC, 7, 7));
    return smth(tube([V(x, y - h * .2, z), V(x, y + h * .35, z - h * .12), V(x, y + h * .75, z - h * .5)], [h * .27, h * .16, .004], hornC, 6, 8));
  };
  const leg = (x, y) => { tone(0, x, tmp).lerp(tone(1, x, tm2), .15 + .55 * smooth(-.35, -.7, y)); return tmp; };
  const plate = (x, y, z, s, r) => P(G_PLATE, stage > 3 ? 0xffe08a : hornC === 0x33201f ? 0x9a7a5a : 0x9aa3ad, V(x, y, z), s, r, 1);

  // ---- ossos ----
  const tail = [], tb = []; let par = body;
  for (let i = 0; i < NT; i++) { const g = new THREE.Bone(), r = .3 * (1 - i / 8) * bulk; g.position.copy(i ? V(0, 0, -.3) : V(0, -.05, -.7)); par.add(g); par = g; tail.push(g); tb.push(g); g.add(mesh(merge([spk(0, r - .01, -.12, .23 - i * .014, -.6)]), skin)); }
  const skinned = (g, bones, idx) => { // pesos suaves em torno de cada junta
    const p = g.attributes.position, si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const [b, id] = idx(p.getZ(i)), k = Math.floor(b + .5), w = b + .5 - k, e = w * w * (3 - 2 * w); si[i * 4] = id(k - 1); si[i * 4 + 1] = id(k); sw[i * 4] = 1 - e; sw[i * 4 + 1] = e; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(g, skin); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); root.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); return m;
  };
  const S1 = k => [k[0], k[1], k[2] * slim, k[3]], neckKeys = [[.62 + len * .7, .19, .26, .3], [.62 + len * 1.7, .2, .215, .235], [.62 + len * 3, .2, .185, .195], [.62 + len * 4.4, .2, .165, .175], [.67 + len * 5, .2, .15, .16]].map(S1);
  const trunk = [[-2.86, -.05, .005, .005], [-2.5, -.05, .05, .05], [-2, -.05, .1, .1], [-1.5, -.05, .155, .16], [-1.05, -.05, .225, .235], [-.7, -.05, .32 * bulk, .32 * bulk], [-.35, -.02, .46 * bulk, .46 * bulk], [0, 0, .52 * bulk, .54 * bulk], [.32, .02, .5 * bulk, .55 * bulk], [.58, .1, .37, .44]].map(S1);

  // ---- cabeça ----
  const heads = [], buildHead = (P0, k2) => {
    const [a, b, y] = P0, kind = twin ? (k2 ? 'ice' : 'fire') : type, hC = twin ? (k2 ? 0xeefcff : 0x33201f) : hornC, L = F('horn'), glowC = twin ? (k2 ? 0x6fe8ff : 0xff7a1c) : c.glow, eyeC = twin ? (k2 ? 0x2bffe6 : 0xffd23c) : c.eye, ey = F('eye') * (night ? 1.35 : 1);
    const face = (s, z) => { tmp.copy(a).lerp(b, smooth(.3, 1, s) * .55 + smooth(.5, .75, z) * .25); return tmp; }, sn = stage ? 1 : .8; // focinho curto no filhote
    const h = [loft([[-.2, 0, .13, .14], [-.05, .035, .2, .185], [.1, .06, night ? .275 : .235, .2], [.24, .06, night ? .25 : .205, .17], [.36 * sn, .035, night ? .2 : .145, .115], [.5 * sn, .025, night ? .17 : .118, .088], [.62 * sn, .035, night ? .15 : .125, .09], [.7 * sn, .025, .085, .06], [.73 * sn, .015, .01, .01]], face, 34, 22, 6, 5)], hex = b.getHex(), ahex = a.getHex();
    for (const s of [-1, 1]) {
      const X = (x, yy, z) => V(x * s, yy, z), e = .01 * (ey - 1);
      h.push(P(G_.ball2, eyeC, X((night ? .205 : .175) + e, .115 + e, .235), V(.05, .058, .07).multiplyScalar(ey), [0, s * .5, 0], 2), (() => { const f = stage > 1 ? .55 : .8, dx = Math.sqrt(1 - f * f), r = .058 * ey; return HP(G_.ball, 0x0a0405, X((night ? .205 : .175) + e + dx * r * .8, .118 + e, .235 + f * r * 1.02), V(stage > 1 ? .016 : .03, stage > 1 ? .05 : .042, .016).multiplyScalar(ey), [0, s * Math.atan2(dx, f), 0]); })());
      if (!night) h.push(tube([X(.07, .15, .42 * sn), X(.17, .205, .29), X(.235, .2, .12), X(.24, .13, -.06)], [.02, .03 + stage * .006, .028 + stage * .006, .01], hex, 12, 9));
      h.push(tube([X(.2, -.02, -.05), X(.225, -.03, .12), X(.15, -.03, .33 * sn)], [.02, .06, .015], ahex, 10, 9), HP(G_.ball, 0x1c0808, X(.062, .085, .655 * sn), V(.022, .017, .03), [0, 0, s * .5]), fl(P(G_.ball, ahex, X(.065, .075, .625 * sn), V(.045, .035, .05)), 2));
      // chifres e orelhas
      if (night) { const n = 1 + (stage > 1) + (stage > 3); for (let i = 0; i < n; i++) h.push(fl(P(G_.ball2, i % 2 ? ahex : hex, X(.15 + i * .09, .2 - i * .11, -.2 - i * .02), V(.07 - i * .012, .045, .24 + stage * .025 - i * .06), [.55 - i * .2, -s * (.35 + i * .3), 0]), 3)); if (stage > 2) for (let i = 0; i < 4; i++) h.push(P(G_.ball, c.glow, X(.1 + i * .035, .225 - i * .02, .16 - i * .09), .014 + stage * .002, null, 2)); }
      else if (storm) { // galhada
        const r0 = X(.12, .17, -.02), m1 = X(.3, .3 + L * .35, -.2 - L * .2), tp = X(.36 + L * .2, .35 + L * .95, -.3 - L * .25); h.push(smth(tube([r0, m1, tp], [.06, .042, .004], hC, 10, 9)));
        for (let i = 0; i < Math.min(3, stage); i++) { const q = r0.clone().lerp(m1, .45 + i * .3).lerp(tp, i * .3); h.push(smth(tube([q, q.clone().add(X(.08, .12, .1 + i * .03)), q.clone().add(X(.1, .2 + L * .2, .16))], [.034, .024, .003], hC, 6, 7))); }
        if (stage > 2) h.push(P(G_.ball, c.glow, tp, .035, null, 2));
      } else {
        if (stage === 0) h.push(HP(G_.cone, hC, X(.12, .23, -.03), V(.045, .13, .045), [-.5, 0, -s * .25]));
        else h.push(...HN(X(.13, .17, -.02), X(.35, .45, -.8).normalize(), .1 + L, .05 + stage * .012, hC, kind === 'fire' ? V(0, .9, 0) : X(.3, .2, 0)));
        if (stage > 1) h.push(...HN(X(.2, .03, -.06), X(.8, -.05, -.6).normalize(), .14 + L * .32, .052, hC));
        if (stage > 2) h.push(...HN(X(.07, .22, .06), X(.15, .9, -.4).normalize(), .2 + stage * .07, .044, glowC).map(lit));
        if (stage > 3) h.push(...HN(X(.21, -.06, .05), X(.7, -.45, -.3).normalize(), .34, .045, hC), ...HN(X(.16, .2, -.1), X(.75, .55, -.6).normalize(), .6, .05, hC));
      }
      if (stage > 1 && !night) for (let i = 0; i < stage; i++) h.push(HP(G_.cone, hC, X(.2 - i * .012, -.08 - i * .008, .02 + i * .07), V(.02, .1 + stage * .015, .02), [Math.PI - .3, 0, s * .5])); // barba de espinhos
      // dentes: poucos e pequenos no filhote; presas longas no lendário
      const nt = night ? Math.max(0, F('teeth') - 2) : F('teeth'); for (let i = 0; i < nt; i++) { const u = i / Math.max(1, nt - 1), fang = stage > 1 && i === nt - 2; h.push(HP(G_.cone, 0xfff2d8, X((night ? .15 : .118) - u * .03, -.055 - (fang ? .02 : 0), (.34 + u * .31) * sn), V(.012 + stage * .0012, fang ? .08 + stage * .025 : .045 + stage * .008, .013), [Math.PI, 0, 0])); }
      if (type === 'poison') for (let i = 0; i < 1 + stage; i++) h.push(smth(tube([X(.17, .1 - i * .05, -.08), X(.26 + stage * .025, .2 - i * .1, -.2), X(.3 + stage * .06, .28 - i * .15 + stage * .02, -.3 - stage * .025)], [.05, .035, .003], i % 2 ? c.forms[stage][3] : hex, 7, 8)));
      if (kind === 'ice') for (let i = 0; i < 1 + stage; i++) h.push(HP(G_.octa, hC, X(.21, .04 - i * .04, -.1 + i * .06), V(.026, .036, .09 + stage * .025), [.2, -s * .5, 0]));
    }
    if (stage > 2 && !night) h.push(...HN(V(0, .1, .58 * sn), V(0, .8, .3).normalize(), .1 + stage * .035, .035, hC, V(0, .4, -.6))); // chifre do focinho
    if (stage > 3) h.push(P(G_.octa, glowC, V(0, .245, .19), V(.045, .035, .075), [.2, 0, 0], 2)); // joia na testa
    const hd = new THREE.Group(); hd.scale.setScalar(F('head')); hd.add(mesh(merge(h), skin));
    const jaw = new THREE.Group(), jC = s => { tmp.copy(a).lerp(y, smooth(-.1, -.6, s) * .8); return tmp; }, jw = night ? 1.3 : 1; jaw.position.set(0, -.05, .12);
    const nj = Math.max(1, F('teeth') - 1); jaw.add(mesh(merge([loft([[-.18, -.01, .1, .05], [-.05, -.03, .175 * jw, .065], [.12, -.03, .135 * jw, .05], [.3 * sn, -.02, .1 * jw, .036], [.46 * sn, -.012, .088 * jw, .032], [.54 * sn, -.01, .05, .022], [.56 * sn, -.01, .005, .005]], jC, 22, 18, 5, 5), smth(tube([V(0, .012, -.02), V(0, .024, .22 * sn), V(0, .03, .45 * sn)], [.07, .06, .01], 0xe0455c, 8, 10)),
      ...(night && stage < 2 ? [] : [-1, 1].flatMap(s => Array.from({ length: nj }, (_, i) => HP(G_.cone, 0xfff2d8, V((.09 - i * .003) * jw * s, .035, (.2 + i / nj * .27) * sn), V(.012, .045 + stage * .01, .012)))))]), skin));
    hd.add(jaw); const mouth = new THREE.Object3D(); mouth.position.set(0, -.04, .7 * sn); hd.add(mouth); return { hd, jaw, mouth };
  };
  // ---- pescoços (um ou dois) ----
  for (const side of twin ? [-1, 1] : [0]) {
    const P0 = side < 0 ? PL : side > 0 ? PR : PAL, x0 = side * .2, neck = []; let q = body;
    for (let i = 0; i < NN; i++) { const g = new THREE.Bone(); g.position.copy(i ? V(0, 0, len) : V(x0, .2, .62)); q.add(g); q = g; neck.push(g); g.add(mesh(merge([spk(0, (.27 - i * .025) * (twin ? .84 : 1), len * .4, .24 - i * .012, -.5)]), skin)); }
    const H = buildHead(P0, side > 0); H.hd.position.set(0, 0, len); q.add(H.hd);
    if (twin) { const g = loft([[.12, .04, .1, .12], [.35, .08, .27, .36], [.58, .14, .27, .33], ...neckKeys.map(k => [k[0], k[1], k[2] * .86, k[3] * .86])], hide(P0), 46, 20, 7, 2.6); g.translate(x0, 0, 0); skinned(g, [body, ...neck], z => [(z - .62) / len, k => k < 0 ? 0 : 1 + Math.min(NN - 1, k)]); }
    heads.push({ neck, ...H, side });
  }
  if (twin) skinned(loft([...trunk.slice(0, 9), [.56, .08, .4, .42], [.76, .1, .2, .24], [.84, .1, .01, .01]], hide(null), 66, 28, 9, 2.6), [body, ...tb], z => [z > -.55 ? -1 : (-.7 - z) / .3, k => k < 0 ? 0 : 1 + Math.min(NT - 1, k)]);
  else skinned(loft([...trunk, ...neckKeys], hide(null), 92, 26, 9, 2.6), [body, ...heads[0].neck, ...tb], z => z > 0 ? [(z - .62) / len, k => k < 0 ? 0 : 1 + Math.min(NN - 1, k)] : [(-.7 - z) / .3, k => k < 0 ? 0 : 1 + NN + Math.min(NT - 1, k)]);

  // ---- pernas, garras, placas ----
  const t = [], cl = .7 + stage * .16;
  for (const s of [-1, 1]) {
    const X = (x, y, z) => V(x * s, y, z), kb = .86 + stage * .07;
    t.push(fl(P(G_.ball2, leg, X(.37, -.1, -.36), V(.22 * kb, .36, .37 * kb), [.35, 0, 0]), 5), fl(P(G_.ball2, leg, X(.33, .02, .46), V(.17 * kb, .27, .23 * kb), [-.3, 0, 0]), 4));
    t.push(tube([X(.4, -.02, -.4), X(.56, -.28, -.16), X(.54, -.5, -.5), X(.53, -.7, -.42)], [.25 * kb, .19 * kb, .095, .09], leg, 16, 14), tube([X(.33, .06, .47), X(.49, -.26, .36), X(.46, -.55, .58), X(.45, -.7, .62)], [.2 * kb, .13 * kb, .082, .08], leg, 16, 14));
    for (const k of [-1, 0, 1]) for (const [x, z, q] of [[.53, -.42, 1.1], [.45, .62, 1]]) {
      const e = V(s * x + k * .13, -.735, z + .27 * q - Math.abs(k) * .04); t.push(tube([V(s * x, -.7, z - .04), V(s * x + k * .08, -.68, z + .13), e], [.085, .068, .04], leg, 6, 8));
      t.push(smth(tube([e.clone().add(V(0, .01, -.02)), e.clone().add(V(k * .02, .025, .07 * cl)), e.clone().add(V(k * .03, -.03, .14 * cl))], [.036, .026, .002], stage > 3 && !night ? c.glow : hornC === c.forms[stage][1] ? 0xc8c8dc : hornC, 5, 7)));
    }
    if (stage > 1 && !night) t.push(...HN(X(.36, .3, .45), X(.7, .6, -.4).normalize(), .2 + stage * .13, .06 + stage * .01, hornC));
    if (stage > 2 && !night) { t.push(...HN(X(.42, .2, .2), X(.85, .5, -.3).normalize(), .2 + stage * .07, .06, hornC)); }
    if (stage > 3) { for (let i = 0; i < 4; i++) t.push(P(G_.octa, c.glow, X(.45 * slim * bulk, .28, .26 - i * .22), V(.045, .15, .06), [-.3, 0, -s * .7], 2)); }
    if (night && stage > 1) for (let i = 0; i < 3 + stage; i++) t.push(P(G_.ball, c.glow, X(.5 * slim * bulk - i * .014, .17 + (i % 2) * .03, .36 - i * .17), .014 + stage * .005, null, 2)); // luzes nos flancos
  }
  if (stage > 2 && !night) for (let i = 0; i < 3; i++) t.push(plate(0, .12 - i * .16, .73 - i * .07 + (twin ? .04 : 0), V(.2 - i * .015, .07, .13), [1.35 + i * .25, 0, 0])); // peitoral
  for (let i = 0; i < 6; i++) t.push(spk(0, .55 * bulk - Math.abs(i - 2) * .035, .42 - i * .2, .27, -.45));
  body.add(mesh(merge(t), skin));

  // ---- ponta da cauda ----
  const W3 = c.forms[stage][3], W4 = c.forms[stage][4], ts = .7 + stage * .16;
  tail[NT - 1].add(mesh(merge(crystal ? Array.from({ length: 2 + stage }, (_, k) => { const a = k * 6.283 / (2 + stage); return HP(G_.octa, hornC, V(Math.cos(a) * .09, Math.sin(a) * .09, -.34), V(.055, .055, .26).multiplyScalar(ts), [Math.sin(a) * .5, Math.cos(a) * -.5, 0]); })
    : type === 'poison' ? [fl(P(G_.ball2, stage > 2 ? c.glow : W4, V(0, 0, -.32), V(.13, .13, .17).multiplyScalar(ts), null, stage > 2 ? 2 : 0), 3), smth(tube([V(0, .02, -.42), V(0, .06, -.6), V(0, .2 * ts, -.6 - .14 * ts)], [.055, .035, .002], hornC, 6, 8))]
    : night ? [fl(P(G_.ball2, W3, V(0, 0, -.38), V(.3 * ts, .025, .15 * ts)), 2), fl(P(G_.ball2, W4, V(0, .1 * ts, -.36), V(.022, .17 * ts, .12 * ts)), 2)]
    : storm ? [-1, 0, 1].map(k => (stage > 2 ? lit : smth)(tube([V(0, 0, -.2), V(k * .1 * ts, 0, -.34), V(k * .06 * ts, 0, -.42), V(k * .2 * ts, 0, -.45 - .22 * ts)], [.05, .04, .035, .003], stage > 2 ? c.glow : hornC, 7, 7)))
    : [fl(P(G_.ball2, W3, V(0, 0, -.42), V(.17 * ts, .035, .16 * ts)), 2), HP(G_.cone, stage > 3 ? c.glow : W3, V(0, 0, -.45 - .15 * ts), V(.13 * ts, .34 * ts, .035), [-Math.PI / 2, 0, 0]), ...(stage > 2 ? [-1, 1].flatMap(s => HN(V(s * .06, 0, -.2), V(s * .8, .1, -.5).normalize(), .2 * ts, .04, hornC)) : [])]), skin));

  // ---- asas ----
  const wings = [], web = (fa, fb, dir, A, B, notch) => { // membrana abaulada entre dois dedos
    const n = 12, m = 14, pos = [], uv = [], col = [], idx = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const s = i / n, q = Math.sin(Math.PI * s), t = j / m * (1 - notch * Math.pow(q, .8)), a = fa.getPoint(t), b = fb.getPoint(t); a.lerp(b, s); a.y += q * Math.sin(Math.PI * Math.min(1, j / m)) * .1 - q * .03; pos.push(a.x, a.y, a.z); uv.push(s * 1.6 + dir, t * 2); tmp.copy(B).lerp(A, .25 + .75 * smooth(0, .55, t) * (.55 + .45 * q)).toArray(col, col.length); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('surf', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  for (const [wz, wy, wk, rear] of storm ? [[.3, .34, 1, 0], [-.25, .3, .68, 1]] : [[.25, .32, 1, 0]]) for (const s of [-1, 1]) { // o da tempestade tem quatro asas
    const Q = s < 0 ? PL : PR, WA = Q[3], WB = Q[4], ah = Q[0].getHex(), bh = Q[1].getHex(), X = (x, y, z) => V(x * s, y, z), fing = (a, b, bx, bz) => new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, .5).add(X(bx, .1, bz)), b), O = V(0, 0, 0), W = X(1.05, .1, .3), sh = V(0, 0, .1), T1 = X(.95, 0, -1), notch = night ? .1 : .16 + stage * .035;
    const arm = [sh, X(.5, .02, .02), W], inA = fing(W, T1, .12, .02), inB = fing(sh, X(.05, -.05, -.8), .1, 0), FG = [fing(O, X(1.95, .02, -.3), .1, .2), fing(O, X(1.6, -.02, -1), .18, .12), fing(O, X(.85, -.03, -1.38), .16, .02), fing(O, T1.clone().sub(W), .12, .02)];
    const bone = (f, r) => fl(tube([0, .33, .66, 1].map(k => f.getPoint(k)), [r, r * .7, r * .45, .006], bh, 12, 8), 1), claw = (f, r) => stage > 1 && !night ? HN(f.getPoint(.97), f.getPoint(1).sub(f.getPoint(.9)).normalize(), .06 + stage * .035, r, stage > 3 ? c.glow : hornC) : [];
    const inner = new THREE.Group(), outer = new THREE.Group(), k = F('wing') * wk; inner.position.set(.3 * s * slim, wy, wz); inner.scale.setScalar(k);
    inner.add(mesh(web(inA, inB, 5, WA, WB, notch), M.wing), mesh(merge([tube(arm, [.12, .075, .07], ah, 12, 12), bone(inA, .04), ...claw(inA, .025)]), skin));
    outer.position.copy(W); outer.add(mesh(merge([web(FG[0], FG[1], 0, WA, WB, notch), web(FG[1], FG[2], 1.7, WA, WB, notch), web(FG[2], FG[3], 3.4, WA, WB, notch)]), M.wing), mesh(merge([P(G_.ball, ah, O, .075), bone(FG[0], .062), bone(FG[1], .048), bone(FG[2], .044), ...FG.slice(0, 3).flatMap(f => claw(f, .022)), ...(night ? [] : HN(O, V(0, .5, 1).normalize(), .12 + stage * .06, .034 + stage * .006, hornC))]), skin));
    inner.add(outer); body.add(inner); wings.push({ inner, outer, s, rear });
  }
  body.position.y = .78;
  const rest = night ? [-.55, -.2, .1, .3, .25] : twin ? [-.85, -.3, .15, .45, .5] : [-1.0, -.35, .15, .5, .6], op = heads.map(() => 0); let any = 0;
  return {
    root, mouths: heads.map(h => h.mouth), mouth: heads[0].mouth,
    // breath 0..1 = boca aberta; pitch = quanto a cabeça abaixa; fly 0..1 = voando; hd = qual cabeça sopra (-1 = todas)
    animate(time, breath, pitch, fly = 0, hd = -1) {
      any += (breath - any) * .25; const f = Math.sin(time * 1.7); body.position.y = .78 + f * .015;
      heads.forEach((H, n) => {
        const on = hd < 0 || hd === n; op[n] += ((on ? breath : 0) - op[n]) * .25; const o = op[n], T = time + n * 1.9;
        H.neck.forEach((g, i) => { g.rotation.x = rest[i] * (1 - fly * .72) + Math.sin(T * 1.7) * .03 + (i > 2 ? pitch * .4 : 0) + o * [.25, .15, 0, -.1, -.1][i]; g.rotation.y = Math.sin(T * .9 + i * .5) * .05 * (1 - o) + H.side * [.42, .12, -.1, -.16, -.12][i] * (1 - o * .35); });
        H.hd.rotation.x = .1 + pitch * .3 - o * .15; H.jaw.rotation.x = .05 + o * .6 + (n ? .04 * Math.max(0, Math.sin(T * .7)) : 0);
      });
      tail.forEach((g, i) => { g.rotation.y = Math.sin(time * 1.3 - i * .5) * .14 + .05; g.rotation.x = (i < 2 ? -.22 : .1 + (i > 4 ? .06 : 0)) * (1 - fly * .8); });
      const open = any;
      for (const w of wings) {
        const lag = w.rear * 1.1, fl = Math.sin(time * 10 - lag), fl2 = Math.sin(time * 10 - .9 - lag), up = w.rear ? .22 : .62;
        w.inner.rotation.z = w.s * (up + f * .1 + open * .3); w.outer.rotation.z = -w.s * (.45 - f * .12 - open * .3); w.outer.rotation.y = w.s * (.3 - open * .25); w.inner.rotation.y = w.rear ? w.s * .35 : 0;
        if (fly) { const mx = (a, b) => a + (b - a) * fly; w.inner.rotation.z = mx(w.inner.rotation.z, w.s * (.18 + fl * .72)); w.outer.rotation.z = mx(w.outer.rotation.z, w.s * fl2 * .5); w.outer.rotation.y = mx(w.outer.rotation.y, 0); }
      }
    },
  };
}

// ---------- inimigos ----------
const geoCache = {};
const METAL = [0x9aa3ad, 0xc08a4a, 0x3c4152], TRIM = [0x7a4a32, 0x2f6f8f, 0xe2b13c];
function enemyParts(type, tier) {
  const key = type + tier; if (geoCache[key]) return geoCache[key]; const king = BOSS_BASE[type] ? type : null; if (king) { type = BOSS_BASE[king]; tier = 2; }
  const m = METAL[tier], tr = TRIM[tier], steel = 0xdfe6ea, B = G_.box, O = G_.ball;
  const o = { h: 1, leg: .38, legCol: 0x5a4030, armCol: 0x8a5a40, legR: .1, armR: .08, armL: .36, sx: .26, sy: .68 }, T = [], arm = [], larm = [];
  const eye = (y, z, c, d = .08, r = .035) => [-1, 1].map(s => P(O, c, V(d * s, y, z), r));
  const sword = (l = .6, c = steel) => [P(B, c, V(0, -.36, .1 + l / 2), V(.05, .1, l)), P(B, tr, V(0, -.36, .08), V(.2, .06, .05))];
  const shield = c => [P(G_.cyl, c, V(-.1, -.22, .16), V(.25, .06, .29), [Math.PI / 2, 0, 0]), P(O, tr, V(-.1, -.22, .21), .08)];
  const paul = () => tier > 0 ? [-1, 1].map(s => P(O, m, V(.27 * s, .72, 0), V(.13, .11, .14))) : [];
  const plume = () => tier > 1 ? [P(B, 0xc22a3a, V(0, 1.24, -.05), V(.06, .2, .32))] : [];
  if (type === 'goblin' || type === 'shaman') {
    const sk = type === 'shaman' ? 0x5fae8a : 0x7fb53c; Object.assign(o, { leg: .26, legCol: sk, armCol: sk, sy: .5, armL: .32 });
    T.push(P(O, type === 'shaman' ? 0x7a3560 : tier ? m : 0x7a4a2c, V(0, .42, 0), V(.23, .24, .18)), P(O, sk, V(0, .78, .03), V(.25, .21, .22)), P(G_.cone, sk, V(0, .74, .27), V(.05, .2, .05), [1.7, 0, 0]), ...eye(.82, .22, 0xffe25a, .09, .045));
    for (const s of [-1, 1]) T.push(P(G_.cone, sk, V(.36 * s, .84, 0), V(.09, .36, .05), [0, 0, -s * 1.25]));
    if (type === 'shaman') { T.push(P(G_.cone, 0xe8dcb8, V(0, 1.06, 0), V(.2, .3, .2)), ...[-1, 0, 1].map(k => P(G_.cone, 0xd84a3a, V(.13 * k, 1.16, -.05), V(.04, .36, .04), [0, 0, -k * .5]))); arm.push(rod(V(0, -.7, .1), V(0, .5, .1), .035, .035, 0x6b4226), P(G_.octa, 0x7dffb0, V(0, .6, .1), .13)); }
    else { if (tier) T.push(P(O, m, V(0, .88, -.01), V(.26, .15, .24))); if (tier > 1) T.push(...horn(V(.15, .95, 0), V(.6, .8, 0).normalize(), .25, .05, 0xf0e6d0), ...horn(V(-.15, .95, 0), V(-.6, .8, 0).normalize(), .25, .05, 0xf0e6d0)); arm.push(rod(V(0, -.3, -.12), V(0, -.3, .5), .028, .024, 0x6b4226), P(B, tier > 1 ? 0xe2b13c : 0x9aa3ad, V(0, -.22, .42), V(.05, .26, .2)), P(B, 0xdfe6ea, V(0, -.09, .42), V(.03, .07, .27))); }
  } else if (type === 'skeleton') {
    const b = 0xeee6d2; Object.assign(o, { legCol: b, armCol: b, legR: .05, armR: .045 });
    T.push(rod(V(0, .36, 0), V(0, .85, 0), .05, .05, b), P(B, b, V(0, .38, 0), V(.26, .1, .14)), ...[.52, .62, .72].map(y => P(B, b, V(0, y, .02), V(.36, .055, .22))), P(O, b, V(0, 1, .02), V(.19, .2, .2)), P(B, b, V(0, .86, .07), V(.18, .09, .16)), ...eye(1.01, .18, 0x2a1030, .075, .06), ...eye(1.01, .23, 0x8affd0, .075, .022));
    if (tier) T.push(P(O, m, V(0, 1.1, 0), V(.21, .13, .22))); T.push(...paul()); arm.push(...sword(.55, 0xb8a890)); larm.push(...shield(0x5b4638));
  } else if (type === 'yeti') {
    const f = 0xf4f8fb, s2 = 0x6f9fc4; Object.assign(o, { legCol: f, armCol: f, legR: .15, armR: .13, armL: .55, sx: .4, sy: .85, leg: .32, h: 1.2 });
    T.push(P(O, f, V(0, .62, 0), V(.42, .42, .32)), P(O, f, V(0, 1.05, .08), V(.27, .26, .25)), P(O, s2, V(0, 1.02, .24), V(.18, .17, .1)), ...eye(1.07, .33, 0x14283a), ...[-1, 1].map(s => P(G_.cone, 0xffffff, V(.07 * s, .92, .33), V(.025, .1, .025))));
    for (const s of [-1, 1]) T.push(...horn(V(.17 * s, 1.22, .05), V(s, .5, 0).normalize(), .26 + tier * .07, .06, 0x54627a)); if (tier) T.push(P(B, m, V(0, .55, .03), V(.7, .14, .66)));
  } else if (type === 'ogre') {
    const sk = 0xc08a5c; Object.assign(o, { legCol: sk, armCol: sk, legR: .17, armR: .15, armL: .6, sx: .5, sy: 1, leg: .36, h: 1.55 });
    T.push(P(O, sk, V(0, .68, .02), V(.52, .5, .44)), P(B, 0x6a3f2a, V(0, .4, 0), V(.8, .2, .72)), P(O, sk, V(0, 1.24, .12), V(.24, .23, .22)), P(B, sk, V(0, 1.14, .26), V(.34, .13, .2)), ...eye(1.29, .32, 0xfff2a0, .09), ...[-1, 1].map(s => P(G_.cone, 0xfff6e0, V(.12 * s, 1.25, .35), V(.035, .16, .035))));
    if (tier) T.push(P(O, m, V(.45, 1.02, 0), V(.24, .2, .26)), P(O, m, V(0, 1.38, .08), V(.25, .14, .23))); arm.push(rod(V(0, -.55, 0), V(0, -.55, .95), .08, .2, 0x6b4226), ...[0, 1, 2].map(k => P(G_.cone, m, V(0, -.32, .5 + k * .18), V(.05, .16, .05))));
  } else if (type === 'golem') {
    const r = 0x8a8078, k = 0x6d655f; Object.assign(o, { legCol: k, armCol: k, legR: .22, armR: .2, armL: .75, sx: .62, sy: 1.12, leg: .4, h: 1.7, rock: 1 });
    T.push(P(G_.rock, r, V(0, .85, 0), V(.58, .52, .44)), P(G_.rock, k, V(0, 1.4, .1), V(.24, .22, .24)), P(G_.octa, 0x4fe0c0, V(0, .9, .42), V(.14, .2, .08)), ...eye(1.42, .3, 0x4fe0c0, .09, .045));
    for (const s of [-1, 1]) T.push(P(G_.rock, r, V(.55 * s, 1.2, 0), .28), P(G_.octa, 0x6f9b4f, V(.5 * s, 1.45, -.05), .1)); arm.push(P(G_.rock, r, V(0, -.75, .05), .29)); larm.push(P(G_.rock, r, V(0, -.75, .05), .29));
  } else { // soldado, salamandra, caçador
    const sal = type === 'salaman', hun = type === 'hunter', a = sal ? 0xb8331c : hun ? 0x2b2430 : m;
    Object.assign(o, { legCol: sal ? 0x3a1c18 : 0x4a4048, armCol: a, h: hun ? 1.9 : sal ? 1.12 : 1 });
    T.push(P(B, a, V(0, .58, 0), V(.42, .46, .27)), P(B, tr, V(0, .4, 0), V(.45, .1, .3)), P(O, 0xe0a883, V(0, .98, .02), V(.17, .18, .17)), P(O, a, V(0, 1.04, -.02), V(.21, .18, .21)), P(B, a, V(0, .97, .18), V(.05, .2, .06)), ...eye(.98, .175, sal ? 0xffd23c : 0x1a1a22, .07, .028), ...paul(), ...plume());
    if (sal) { for (let i = 0; i < 3; i++) T.push(P(G_.cone, 0xffa02c, V(0, 1.24 - i * .16, -.12 - i * .04), V(.06, .24, .12), [-.6, 0, 0])); arm.push(rod(V(0, -.36, -.4), V(0, -.36, .9), .03, .03, 0x3a2420), P(G_.octa, 0xffb03c, V(0, -.36, 1), V(.07, .07, .22))); larm.push(...shield(0x8a2416)); }
    else if (hun) { T.push(P(B, 0x9c1f33, V(0, .5, -.2), V(.5, .85, .05), [.18, 0, 0])); for (const s of [-1, 1]) T.push(...horn(V(.16 * s, 1.14, 0), V(s, .6, 0).normalize(), .4, .07, 0xf0e6d0, V(0, 1.4, 0)), P(G_.cone, 0xf0e6d0, V(.32 * s, .88, 0), V(.07, .3, .07), [0, 0, -s * .5])); arm.push(...sword(1.1, 0xffe08a)); larm.push(...shield(0xc92f1c)); }
    else { arm.push(...sword(.6)); larm.push(...shield([0x9c3b2c, 0x2f6f8f, 0x7a1f2f][tier])); }
  }
  const limb = (r, l, col, extra) => merge([o.rock ? P(G_.rock, col, V(0, -l * .5, 0), V(r, l * .55, r)) : P(new THREE.CapsuleGeometry(r * .95, Math.max(.01, l - r), 5, 12), col, V(0, -l * .5, 0)), P(G_.ball, o.armCol === col ? o.hand || col : col, V(0, -l + r * .5, 0), r * 1.12), ...extra]);
  if (king) { // chefes: coroa, manto e brilho próprios
    const [cy, k, gc, cape] = { gking: [.98, 2.5, 0xffa02c, 0x7a1f5a], icegiant: [1.24, 1.75, 0x4fe0c0, 0x2f5a8f], lich: [1.16, 2.05, 0x8affd0, 0x2a1a44], salalord: [1.2, 1.75, 0xffb03c, 0x3a1010] }[king]; o.h *= k;
    T.push(P(new THREE.TorusGeometry(.2, .035, 8, 22).rotateX(Math.PI / 2), 0xffe08a, V(0, cy, 0))); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; T.push(P(G_.cone, 0xffe08a, V(Math.sin(a) * .2, cy + .1, Math.cos(a) * .2), V(.04, .19, .04)), P(O, gc, V(Math.sin(a) * .2, cy + .2, Math.cos(a) * .2), .026)); }
    T.push(P(B, cape, V(0, o.sy * .72, -.27), V(o.sx * 2.1, o.sy * 1.15, .06), [.2, 0, 0]), P(O, gc, V(0, o.sy * .92, .3), .06));
    for (const s of [-1, 1]) T.push(P(O, 0xe2b13c, V(o.sx * 1.05 * s, o.sy * 1.06, 0), V(.14, .1, .15)), ...horn(V(o.sx * 1.1 * s, o.sy * 1.1, 0), V(s * .6, .8, 0).normalize(), .2, .045, 0xffe08a));
    if (king === 'lich') arm.push(rod(V(0, -.75, .1), V(0, .55, .1), .03, .03, 0x3a2a20), P(G_.octa, 0x8affd0, V(0, .68, .1), .14));
  }
  o.body = merge(T);
  o.legG = limb(o.legR, o.leg, o.legCol, [P(B, 0x33262a, V(0, -o.leg + .03, .05), V(o.legR * 2.1, .08, o.legR * 3))]);
  o.armG = limb(o.armR, o.armL, o.armCol, arm); o.larmG = limb(o.armR, o.armL, o.armCol, larm);
  return geoCache[key] = o;
}
function enemyModel(type, tier) {
  const o = enemyParts(type, tier), root = new THREE.Group(), g = new THREE.Group(), ms = [];
  g.scale.setScalar(o.h * (1 + tier * .06) * 1.15); root.add(g);
  const add = (geo, x, y) => { const m = mesh(geo); m.position.set(x, y, 0); g.add(m); ms.push(m); return m; };
  const body = add(o.body, 0, 0), l1 = add(o.legG, -o.sx * .45, o.leg), l2 = add(o.legG, o.sx * .45, o.leg), a1 = add(o.armG, o.sx, o.sy), a2 = add(o.larmG, -o.sx, o.sy);
  return {
    root, height: o.h * 1.8 + .1,
    setMat(m) { if (body.material !== m) for (const x of ms) x.material = m; },
    // beat 0..1 = ergue a arma e bate no escudo
    walk(p, beat = 0) { const s = Math.sin(p); l1.rotation.x = s * .7; l2.rotation.x = -s * .7; a1.rotation.x = (-s * .45 - .15) * (1 - beat) - beat * 1.35; a1.rotation.z = -beat * .75; a2.rotation.x = (s * .35 - .1) * (1 - beat) - beat * 1.1; a2.rotation.z = beat * .55; g.position.y = Math.abs(Math.cos(p)) * .06; body.rotation.z = s * .04; },
  };
}
const EGG = (() => { const g = new THREE.SphereGeometry(.3, 24, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) * 1.45); return paint(weld(g), 0xffffff); })();
const EGGMAT = [0xff8f6a, 0xa8d85c, 0x7fd8ee].map(c => patch(new THREE.MeshStandardMaterial({ color: c, roughness: .28, emissive: c, emissiveIntensity: .12 }), 'egg', s => {
  add(s, 'vertexShader', 'common', 'varying vec3 vO;'); add(s, 'vertexShader', 'begin_vertex', 'vO=position;'); add(s, 'fragmentShader', 'common', 'varying vec3 vO;uniform sampler2D uN;');
  add(s, 'fragmentShader', 'color_fragment', 'float sp=texture2D(uN,vO.xy*.9+vO.z*.7).a;diffuseColor.rgb*=.5+.5*smoothstep(.12,.24,sp);'); add(s, 'fragmentShader', 'emissivemap_fragment', GLSL.rim);
}));
