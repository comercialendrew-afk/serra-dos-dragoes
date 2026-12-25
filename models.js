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

const EGG = (() => { const g = new THREE.SphereGeometry(.3, 40, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const y = p.getY(i) / .3; p.setY(i, p.getY(i) * 1.45); const k = 1 - .1 * y * y; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } return paint(weld(g), 0xffffff); })();
// Casca com escamas em relevo, base escura, pintas douradas, verniz e um calor que pulsa por dentro
const EGGMAT = [[0xff7a4a, 0x8a2414], [0x9cd850, 0x3a5a2a], [0x7fd8ee, 0x2a5a9a], [0xffd25a, 0x2a4aa0], [0x9a80e8, 0x2a1a5a]].map(([c, d]) => patch(new THREE.MeshPhysicalMaterial({ color: c, roughness: .42, clearcoat: .45, clearcoatRoughness: .25, bumpMap: SCALES, bumpScale: 2.2, envMapIntensity: .45 }), 'egg', s => {
  s.uniforms.uD = { value: C3(d) }; add(s, 'vertexShader', 'common', 'varying vec3 vO;'); add(s, 'vertexShader', 'begin_vertex', 'vO=position;'); add(s, 'fragmentShader', 'common', 'varying vec3 vO;uniform sampler2D uN;uniform vec3 uD;uniform float uT;');
  add(s, 'fragmentShader', 'color_fragment', 'float h=smoothstep(-.3,.42,vO.y),sp=texture2D(uN,vO.xy*.9+vO.z*.7).a,mo=texture2D(uN,vO.zy*.8+vO.x*.6).r;vec3 bc=diffuseColor.rgb;diffuseColor.rgb=mix(mix(uD,bc,.35),mix(bc,vec3(1.,.95,.85),.05),h)*(.72+.4*mo);float dot1=smoothstep(.17,.1,sp);diffuseColor.rgb=mix(diffuseColor.rgb,mix(uD,vec3(1.,.82,.42),.55),dot1*.8);');
  add(s, 'fragmentShader', 'emissivemap_fragment', 'totalEmissiveRadiance+=bc*(.06+.09*sin(uT*1.6+vO.x*3.))*(1.-h*.5);');
}));
