// Cenário: relevo da serra, caminho, rochedos, ninho, vegetação.
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1, y * 2.1) * .3 + noise(x * 4.3, y * 4.3) * .15;

function buildWorld(map) {
  const root = new THREE.Group(), R = rng(map.id.length * 977 + map.pts.length * 31), seed = map.id.charCodeAt(0);
  const curve = new THREE.CatmullRomCurve3(map.pts.map(p => V(p[0], 0, p[1])), false, 'catmullrom', .6);
  const N = 400, pts = curve.getSpacedPoints(N), len = curve.getLength(), nest = pts[N];
  const near = pts.filter((_, i) => i % 3 === 0);
  const dist = (x, z) => { let m = 1e9; for (const p of near) { const a = p.x - x, b = p.z - z, d = a * a + b * b; if (d < m) m = d; } return Math.min(Math.sqrt(m), Math.max(0, Math.hypot(x - nest.x, z - nest.z) - 1.6)); };
  const at = d => { const f = Math.min(N - .001, Math.max(0, d / len * N)), i = f | 0; return V(0, 0, 0).lerpVectors(pts[i], pts[i + 1], f - i); };

  // Rochedos: os pontos ao lado do caminho que cobrem mais trilha, sem se amontoar
  const cand = [];
  for (let i = 30; i < N - 8; i += 5) for (const s of [-1, 1]) {
    const a = pts[i - 2], b = pts[i + 2], l = a.distanceTo(b), x = pts[i].x - (b.z - a.z) / l * 2.9 * s, z = pts[i].z + (b.x - a.x) / l * 2.9 * s;
    if (Math.abs(x) > 21 || Math.abs(z) > 12.5 || dist(x, z) < 2.3 || Math.hypot(x - nest.x, z - nest.z) < 4.2) continue;
    cand.push({ x, z, cover: pts.filter(p => Math.hypot(p.x - x, p.z - z) < 6).length });
  }
  cand.sort((a, b) => b.cover - a.cover);
  const perches = [];
  for (const c of cand) if (perches.length < 11 && perches.every(p => Math.hypot(p.x - c.x, p.z - c.z) > 4.7)) perches.push(c);

  const pools = [];
  for (let k = 0; k < 900 && pools.length < 7; k++) {
    const x = R() * 46 - 23, z = R() * 30 - 14, r = 1.3 + R() * 1.8;
    if (dist(x, z) > r + 1.9 && perches.every(p => Math.hypot(p.x - x, p.z - z) > r + 1.8) && pools.every(p => Math.hypot(p.x - x, p.z - z) > r + p.r + .5)) pools.push({ x, z, r });
  }
  const height = (x, z) => {
    const d = dist(x, z), n = fbm(x * .16 + seed, z * .16);
    let h = smooth(1.5, 4.2, d) * (.7 + n * 2.2) + noise(x * 1.3, z * 1.3) * .12;
    const e = Math.max(smooth(20, 34, -x), smooth(12.5, 24, -z)), low = Math.max(smooth(22, 40, x), smooth(15, 32, z));
    h += smooth(2, 7, d) * (e * (4 + 13 * Math.abs(fbm(x * .11 + 9, z * .11 + seed) - .25) * 1.6) + low * 1.5);
    for (const p of pools) { const q = Math.hypot(x - p.x, z - p.z); h += (.05 - h) * (1 - smooth(p.r * .75, p.r * 1.5, q)); }
    return h;
  };

  // Relevo: malha lisa; o desenho do chão é feito por pixel no material
  const nx = 250, nz = 190, geo = new THREE.PlaneGeometry(2, 2, nx, nz), pa = geo.attributes.position, warp = u => .52 * u + .48 * u * u * u;
  for (let i = 0; i < pa.count; i++) { const x = warp(pa.getX(i)) * 58, z = -warp(pa.getY(i)) * 46; pa.setXYZ(i, x, height(x, z), z); }
  geo.computeVertexNormals();
  const MW = 512, MH = 384, mk = new Uint8Array(MW * MH * 4); // máscara: distância ao caminho, às poças e aos rochedos
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const x = (i + .5) / MW * 64 - 32, z = (j + .5) / MH * 48 - 24, o = (j * MW + i) * 4; let a = 9, b = 9;
    for (const p of pools) a = Math.min(a, Math.hypot(p.x - x, p.z - z) - p.r); for (const p of perches) b = Math.min(b, Math.hypot(p.x - x, p.z - z));
    mk[o] = Math.min(255, dist(x, z) / 6 * 255); mk[o + 1] = Math.max(0, Math.min(255, (a + 3) / 6 * 255)); mk[o + 2] = Math.min(255, b / 4 * 255); mk[o + 3] = 255;
  }
  const mask = new THREE.DataTexture(mk, MW, MH); mask.magFilter = mask.minFilter = THREE.LinearFilter; mask.needsUpdate = true;
  const K = {}; for (const k of ['path', 'low', 'high', 'rock', 'top']) K['c_' + k] = { value: C3(map.col[k]) }; K.uM = { value: mask }; K.uHot = { value: map.hotPool ? 1 : 0 }; K.uSnow = { value: map.id === 'pico' ? 1 : 0 };
  const groundMat = patch(new THREE.MeshStandardMaterial({ roughness: .95, envMapIntensity: .4 }), 'ground', s => {
    add(s, 'vertexShader', 'common', 'varying vec3 vW,vWN;'); add(s, 'vertexShader', 'begin_vertex', 'vW=position;vWN=objectNormal;');
    add(s, 'fragmentShader', 'common', 'varying vec3 vW,vWN;uniform sampler2D uN,uM;uniform float uT,uHot,uSnow;uniform vec3 c_path,c_low,c_high,c_rock,c_top;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', GLSL.bump + '\nvoid main() {');
    add(s, 'fragmentShader', 'color_fragment', `
      vec3 wn=normalize(vWN),bw=pow(abs(wn),vec3(4.));bw/=bw.x+bw.y+bw.z;vec2 p=vW.xz;
      vec4 n1=texture2D(uN,p*.021),n2=texture2D(uN,p*.09),n3=texture2D(uN,p*.33),m=texture2D(uM,p/vec2(64.,48.)+.5);
      float dP=m.r*6.,dQ=m.g*6.-3.,dR=m.b*4.;
      vec4 rk=texture2D(uN,vW.zy*vec2(.1,.13))*bw.x+n2*bw.y+texture2D(uN,vW.xy*vec2(.1,.13))*bw.z;
      vec3 gr=mix(c_low,c_high,smoothstep(.3,.7,n1.r*.6+n2.r*.4))*(.72+.56*n3.g);gr=mix(gr,gr*mix(vec3(1.25,1.05,.6),vec3(.93,.98,1.08),uSnow),smoothstep(.55,.8,n2.r)*.55);
      vec3 ro=c_rock*(.58+.75*rk.r)*(.93+.1*rk.g)*(.93+.1*sin(vW.y*3.2+rk.r*8.));
      float sl=1.-wn.y,kR=smoothstep(.16,.34,sl+(n2.r-.5)*.22);
      float kT=smoothstep(6.,9.,vW.y+n2.r*2.5)*smoothstep(.62,.3,sl+(rk.r-.5)*.3);
      vec3 al=mix(gr,ro,kR);al=mix(al,c_top*(.85+.25*n3.g),kT);
      float e=dP+(n2.r-.5)*.8+(n3.r-.5)*.45,kP=1.-smoothstep(1.2,1.62,e),peb=1.-smoothstep(.1,.3,n3.a);
      vec3 pa=c_path*(.62+.5*n2.r)*(.82+.36*n3.g);pa=mix(pa,c_path*1.1,peb*.4*smoothstep(.45,.6,n2.r));pa*=1.-.16*smoothstep(.22,.0,abs(dP-.55+(n1.g-.5)*.3));
      al*=1.-.38*smoothstep(2.1,1.45,e)*(1.-kP);al=mix(al,pa,kP);
      al*=1.-.4*smoothstep(1.7,1.,dR);
      float wet=smoothstep(.75,.0,dQ+(n3.r-.5)*.5);al*=1.-wet*.42;
      al*=mix(.7,1.06,smoothstep(.36,.6,texture2D(uN,p*.011+uT*vec2(.0035,.0012)).r));
      diffuseColor.rgb=al;
      vec2 g2=texture2D(uG,p*.09).rg-.5,g3=texture2D(uG,p*.33).ba-.5;vec3 gG=vec3(g2.x,0.,g2.y)*.5+vec3(g3.x,0.,g3.y)*.45;vec3 gR=tri(vW,bw,.11)*1.2+tri(vW,bw,.34)*.5;vec3 gA=mix(mix(gG,gR,kR),gG*.8,kP);`);
    add(s, 'fragmentShader', 'roughnessmap_fragment', 'roughnessFactor=mix(mix(.95,.62,uSnow*(1.-kR)),.35,wet*(1.-uHot));');
    add(s, 'fragmentShader', 'normal_fragment_maps', 'tilt(normal,wn,gA);');
    add(s, 'fragmentShader', 'emissivemap_fragment', 'totalEmissiveRadiance+=uHot*(vec3(1.,.28,.05)*(smoothstep(.9,-.1,dQ)*.55+smoothstep(.07,.0,rk.b)*smoothstep(.6,.75,n1.r)*1.6*(1.-kP)*(.7+.3*sin(uT+p.x))));');
  }, K);
  const ground = new THREE.Mesh(geo, groundMat); ground.receiveShadow = ground.castShadow = true; root.add(ground);

  // Água, gelo, brejo ou lava
  const kind = map.hotPool ? 1 : map.id === 'pico' ? 2 : map.id === 'pantano' ? 3 : 0;
  const pm = patch(new THREE.MeshStandardMaterial({ color: map.col.pool, roughness: [.06, .8, .12, .16][kind], transparent: !map.hotPool, envMapIntensity: 1.3 }), 'liquid' + kind, s => {
    add(s, 'vertexShader', 'common', 'varying vec3 vW;'); add(s, 'vertexShader', 'begin_vertex', 'vW=(modelMatrix*vec4(position,1.)).xyz;'); add(s, 'fragmentShader', 'common', 'varying vec3 vW;uniform sampler2D uN,uM;uniform float uT;');
    add(s, 'fragmentShader', 'color_fragment', `vec2 p=vW.xz;float dQ=texture2D(uM,p/vec2(64.,48.)+.5).g*6.-3.;vec4 a=texture2D(uN,p*.11+uT*vec2(.012,.007)),b=texture2D(uN,p*.17-uT*vec2(.009,.013));vec3 glow=vec3(0.);if(dQ>.42)discard;
      ${kind === 1 ? 'float cr=smoothstep(.42,.62,a.r*.6+b.r*.4+.1*b.g);float v=smoothstep(.16,.0,texture2D(uN,p*.13+a.rg*.12+uT*.004).b);glow=mix(vec3(2.6,.62,.06),vec3(.22,.03,.01),cr*.85)+vec3(3.,1.1,.2)*v*(1.-cr*.5);diffuseColor.rgb=vec3(.06,.02,.02);'
      : kind === 2 ? 'float v=smoothstep(.1,.0,texture2D(uN,p*.09).b);diffuseColor.rgb=mix(diffuseColor.rgb*(.65+.5*texture2D(uN,p*.06).r),vec3(1.),v*.55+smoothstep(-.3,.3,dQ)*.5);'
      : `diffuseColor.rgb*=mix(.45,1.15,smoothstep(-1.9,.1,dQ));float fo=smoothstep(.1,.0,abs(dQ-.02+sin(uT*.8+p.x)*.04+(a.r-.5)*.3)-.02);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),fo*.4);diffuseColor.a=mix(.93,.6,smoothstep(-.6,.2,dQ));${kind === 3 ? 'float al=smoothstep(.55,.66,texture2D(uN,p*.08+uT*.001).r);diffuseColor.rgb=mix(diffuseColor.rgb*.75,vec3(.2,.36,.06),al);' : ''}`}`);
    add(s, 'fragmentShader', 'normal_fragment_maps', kind === 2 ? '' : 'normal=normalize((viewMatrix*vec4(normalize(vec3((a.r-b.r)*.35,1.,(a.g-b.g)*.22)),0.)).xyz);');
    add(s, 'fragmentShader', 'emissivemap_fragment', 'totalEmissiveRadiance+=glow;');
  }, { uM: K.uM });
  for (const q of pools) { const m = new THREE.Mesh(new THREE.CircleGeometry(q.r * 1.45, 40), pm); m.rotation.x = -Math.PI / 2; m.position.set(q.x, .32, q.z); m.receiveShadow = true; root.add(m); }

  // Rochedos
  const rockCol = map.col.rock, ringG = new THREE.TorusGeometry(.95, .05, 8, 48).rotateX(Math.PI / 2);
  const RC = C3(rockCol), moss = C3(map.col.low), tc = C3(0), rockTone = (x, y) => tc.copy(RC).multiplyScalar(.75 + .35 * smooth(-1.4, .4, y)).lerp(moss, map.hotPool ? 0 : smooth(.1, .4, y) * .35);
  const bg = new THREE.CylinderGeometry(1.06, 1.42, 2.1, 36, 10), bp = bg.attributes.position;
  for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), a = Math.atan2(z, x), k = Math.hypot(x, z) < .01 ? 1 : 1 + (Math.sin(a * 3 + 1 + y) * .07 + Math.sin(a * 7 + y * 3) * .04 + Math.sin(y * 5 + a) * .03) * smooth(1.05, .7, y); bp.setXYZ(i, x * k, y - .62 + (y > 1 ? noise(x * 3 + 9, z * 3) * .05 : 0), z * k); }
  const baseG = merge([paint(weld(bg), rockTone), P(G_.rock, rockTone, V(1.05, -.45, .55), V(.5, .42, .45)), P(G_.rock, rockTone, V(-.95, -.5, -.65), V(.6, .5, .55), [0, 1, 0]), P(G_.rock, rockTone, V(-.7, -.55, 1), .42)]);
  for (const q of perches) {
    q.y = height(q.x, q.z) + .55;
    const g = new THREE.Group(); g.position.set(q.x, q.y, q.z);
    const b = mesh(baseG, MAT.stone); b.receiveShadow = true; b.rotation.y = R() * 6; b.position.y = -.43; g.add(b);
    q.ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0x4ff0d4, transparent: true })); q.ring.position.y = .14; g.add(q.ring);
    root.add(g); q.group = g; q.dragon = null;
  }

  // Vegetação
  const snow = map.id === 'pico', leaf = C3(map.propCol), tint = C3(0);
  const pine = () => {
    const L = [tube([V(0, -.1, 0), V(.02, .5, 0), V(0, 1.7, 0)], [.1, .07, .015], 0x5d4030, 5, 8)], n = 18;
    for (let k = 0; k < 6; k++) { // saias de galhos com pontas caídas
      const y0 = .32 + k * .24, R0 = .6 * (1 - k / 7), pos = [], idx = [], col = [], uv = [], nor = [];
      for (let r = 0; r <= 3; r++) for (let j = 0; j <= n; j++) { const a = (j + k * .37) / n * Math.PI * 2, t = r / 3, jag = j % 2 ? 1 : .84, rr = R0 * t * (1 + (jag - 1) * t), y = y0 + .4 - t * .36 - t * t * (j % 2 ? .08 : .02); pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr); uv.push(0, 0); const N = V(Math.cos(a), .75, Math.sin(a)).normalize(); nor.push(N.x, N.y, N.z);
        tint.copy(leaf).multiplyScalar(.45 + t * .85 + k * .05); if (snow) tint.lerp(C3(0xf4f9fd), smooth(.15, .75, t) * (.55 + k * .08)); else if (t > .9) tint.lerp(C3(0xb9cf6a), .25); tint.toArray(col, col.length); }
      for (let r = 0; r < 3; r++) for (let j = 0; j < n; j++) { const p = r * (n + 1) + j, q = p + n + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
      const g = new THREE.BufferGeometry(); for (const [nm, ar, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2], ['surf', new Array(pos.length / 3).fill(0), 1]]) g.setAttribute(nm, new THREE.Float32BufferAttribute(ar, s)); g.setIndex(idx); L.push(g);
    }
    return merge(L);
  };
  const oak = () => merge([tube([V(0, -.1, 0), V(.04, .4, .02), V(-.02, .9, 0)], [.13, .08, .05], 0x6b4a34, 6, 9), ...[[0, 1.15, 0, .5], [.36, .95, .1, .34], [-.34, 1, .14, .36], [.05, .95, -.36, .34], [-.05, .92, .38, .32], [.12, 1.5, .02, .3]].map(([x, y, z, r], i) => paint(lumpy(new THREE.SphereGeometry(r, 16, 12), .13, 9 / r * .5, i * 3).translate(x, y, z), (X, Y) => tint.set(i % 2 ? 0x7fa63c : 0x6a9638).multiplyScalar(.5 + .75 * smooth(.6, 1.7, Y))))]);
  const mushroom = () => { const M = []; for (const [x, z, h, r] of [[0, 0, .85, .52], [.5, .22, .4, .26], [-.32, .36, .3, .19]]) {
    const prof = [[.02, .42], [.35, .38], [.68, .24], [.93, .04], [1, -.1], [.9, -.13], [.5, -.04], [.12, .02]].map(q => new THREE.Vector2(q[0] * r, q[1] * r * 1.35));
    M.push(tube([V(x, -.1, z), V(x + .03, h * .5, z), V(x, h, z)], [r * .3, r * .2, r * .22], 0xeadfc2, 6, 10), paint(weld(new THREE.LatheGeometry(prof.reverse(), 24)).translate(x, h, z), (X, Y) => Y < h - .02 ? tint.set(0xf2dfb8) : tint.copy(leaf).multiplyScalar(.75 + .6 * smooth(h, h + r * .55, Y))));
    for (let i = 0; i < 6; i++) { const a = i * 2.4, q = i ? .3 + (i % 3) * .2 : 0; M.push(P(G_.ball, 0xfff1d4, V(x + Math.cos(a) * q * r, h + r * 1.35 * (.42 - q * q * .4), z + Math.sin(a) * q * r), V(r * .12, r * .06, r * .12))); } } return merge(M); };
  const spire = () => merge([[0, 0, 1.5, .34, 0], [.32, .1, .85, .22, -.35], [-.24, .22, .65, .2, .4]].map(([x, z, h, r, k], i) => { const g = new THREE.ConeGeometry(r, h, 14, 9), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j), a = Math.atan2(p.getZ(j), p.getX(j)), s = 1 + Math.sin(a * 3 + y * 4 + i) * .16; p.setXYZ(j, p.getX(j) * s + Math.sin(y * 3) * .05, y, p.getZ(j) * s); } g.rotateZ(k).translate(x, h / 2 - .15, z); return paint(weld(g), (X, Y) => tint.copy(leaf).lerp(C3(0xff5a1a), smooth(.35, -.05, Y) * .5)); }).concat([P(G_.octa, 0xff7a2a, V(-.24, .1, -.22), V(.07, .17, .07)), P(G_.octa, 0xff7a2a, V(.2, .08, .32), V(.06, .13, .06))]));
  const scatter = (g, count, minD, s0, s1, mat) => {
    const im = new THREE.InstancedMesh(g, mat, count), m = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
    for (let t = 0; t < count * 12 && k < count; t++) {
      const x = R() * 72 - 38, z = R() * 50 - 28, y = height(x, z);
      if (s1 > .8 && Math.abs(x - nest.x) < 6 && z > nest.z - 2.5 && z < nest.z + 15) continue; // deixa o ninho à vista
      if (y > 7.5 || dist(x, z) < minD || (s1 > .8 && fbm(x * .2, z * .2 + 5) < .4) || perches.some(p => Math.hypot(p.x - x, p.z - z) < 1.9) || pools.some(p => Math.hypot(p.x - x, p.z - z) < p.r * 1.4)) continue;
      const s = s0 + R() * (s1 - s0); q.setFromEuler(new THREE.Euler(0, R() * 6, 0)); im.setMatrixAt(k++, m.compose(V(x, y - .05, z), q, V(s, s * (.85 + R() * .4), s)));
    }
    im.count = k; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im);
  };
  if (map.prop === 'pine') scatter(pine(), snow ? 260 : 210, 2.4, .8, 1.5, MAT.tree);
  if (map.id === 'serra') scatter(oak(), 80, 2.6, .8, 1.35, MAT.tree);
  if (map.prop === 'mushroom') scatter(mushroom(), 150, 2.5, .6, 1.5, MAT.base);
  if (map.prop === 'spike') scatter(spire(), 230, 2.4, .7, 1.7, MAT.stone);
  scatter(merge([P(G_.rock, rockTone, V(0, .1, 0), V(.5, .36, .42)), P(G_.rock, rockTone, V(.42, .04, .2), V(.25, .2, .24), [0, 2, 0])]), 150, 1.75, .25, .78, MAT.stone);

  // Capim (e flores): milhares de tufos instanciados que balançam ao vento
  const tuft = (n, h, w, tipC) => { const pos = [], nor = [], col = [], uv = [], sf = [], idx = []; for (let i = 0; i < n; i++) { const a = i * 2.4, r = .1 + (i % 3) * .06, x = Math.cos(a) * r, z = Math.sin(a) * r, dx = Math.cos(a + 1.5) * w, dz = Math.sin(a + 1.5) * w, H = h * (.7 + (i % 4) * .13), ox = Math.cos(a) * H * .4, oz = Math.sin(a) * H * .4, b = pos.length / 3;
    pos.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x - dx * .7 + ox * .35, H * .55, z - dz * .7 + oz * .35, x + dx * .7 + ox * .35, H * .55, z + dz * .7 + oz * .35, x + ox, H, z + oz); idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    for (let k = 0; k < 5; k++) { nor.push(0, 1, 0); uv.push(0, 0); sf.push(0); tint.setScalar([.5, .5, .85, .85, 1.25][k]); if (k === 4 && tipC) tint.multiply(C3(tipC)); tint.toArray(col, col.length); } }
    const g = new THREE.BufferGeometry(); for (const [nm, ar, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2], ['surf', sf, 1]]) g.setAttribute(nm, new THREE.Float32BufferAttribute(ar, s)); g.setIndex(idx); return g; };
  const cfg = { serra: [15000, .34, 1.1, null], pico: [3500, .24, .9, 0xffffff], cratera: [3000, .26, 1.1, 0xffa060], pantano: [13000, .42, 1.15, null], fortaleza: [5000, .26, 1, null] }[map.id], grass = [];
  const sow = (g, count, ok, colour) => {
    const im = new THREE.InstancedMesh(g, GRASS, count), m = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(); let k = 0;
    for (let t = 0; t < count * 4 && k < count; t++) {
      const x = R() * 60 - 32, z = R() * 42 - 21; if (!ok(x, z) || Math.hypot(x - nest.x, z - nest.z) < 2.7 || dist(x, z) < 1.75 + R() * .5) continue; const y = height(x, z); if (y > 5 || pools.some(p => Math.hypot(p.x - x, p.z - z) < p.r * 1.12) || perches.some(p => Math.hypot(p.x - x, p.z - z) < 1.3) || Math.abs(height(x + .3, z) - y) + Math.abs(height(x, z + .3) - y) > .28) continue;
      const s = .7 + R() * .8; q.setFromEuler(E.set(0, R() * 6.3, 0)); im.setMatrixAt(k, m.compose(V(x, y - .03, z), q, V(s, s, s))); im.setColorAt(k++, colour(x, z));
    }
    im.userData.full = im.count = k; im.receiveShadow = true; im.frustumCulled = false; root.add(im); grass.push(im);
  };
  const lo = C3(map.col.low), hi = C3(map.col.high), gc = C3(0);
  sow(tuft(6, cfg[1], .035, cfg[3]), cfg[0], (x, z) => fbm(x * .35 + 3, z * .35) > (map.id === 'cratera' || snow ? .5 : .34), () => gc.copy(lo).lerp(hi, R()).multiplyScalar(cfg[2] * (.85 + R() * .45)));
  if (map.id === 'serra') sow(merge([tuft(3, .24, .02), ...[0, 1, 2].map(i => P(G_.ball, i ? 0xffe9a0 : 0xffffff, V(Math.cos(i * 2.1) * .14, .3 + i * .03, Math.sin(i * 2.1) * .14), V(.04, .025, .04)))]), 420, (x, z) => fbm(x * .5 + 40, z * .5) > .52, () => gc.set([0xffffff, 0xffb0c4, 0xffe27a, 0xb9a4ff][R() * 4 | 0]));

  // Ninho
  const ng = new THREE.Group(), tw = []; ng.position.set(nest.x, .05, nest.z);
  for (let i = 0; i < 110; i++) { const a = R() * 6.3, l = i % 5, y = .06 + l * .1, r = 1.42 + l * .07 + R() * .1, d = .45 + R() * .5, q = (b, k) => V(Math.cos(b) * r * k, y + (R() - .3) * .14, Math.sin(b) * r * k); tw.push(tube([q(a, 1), q(a + d * .5, 1.04), q(a + d, 1 + R() * .1)], [.05, .045, .02], [0x7a5232, 0x94683f, 0x5f3d26, 0xa87c4c][i % 4], 6, 6)); }
  for (let i = 0; i < 90; i++) { const a = R() * 6.3, r = Math.sqrt(R()) * 1.35, b = R() * 6.3; tw.push(rod(V(Math.cos(a) * r, .14 + R() * .05, Math.sin(a) * r), V(Math.cos(a) * r + Math.cos(b) * .4, .16 + R() * .08, Math.sin(a) * r + Math.sin(b) * .4), .016, .01, i % 2 ? 0xe0bd6c : 0xc99f50)); }
  tw.push(P(G_.cyl, 0xb08a48, V(0, .05, 0), V(1.45, .16, 1.45)));
  const nm = mesh(merge(tw)); nm.receiveShadow = true; ng.add(nm); root.add(ng);
  const eggs = [];
  for (let i = 0; i < 10; i++) { const e = mesh(EGG, EGGMAT[i % 3]), a = i * 2.4, r = i ? .38 + (i % 3) * .28 : 0; e.position.set(Math.cos(a) * r, .38, Math.sin(a) * r); e.rotation.set(R() * .4 - .2, 0, R() * .4 - .2); ng.add(e); eggs.push(e); }

  // Portal por onde os inimigos entram
  const s0 = at(6.2), s1 = at(6.8), gate = mesh(merge([
    ...[-1, 1].flatMap(s => [rod(V(1.75 * s, -.3, 0), V(1.6 * s, 2.7, 0), .24, .17, 0x5b3d2a), P(G_.cone, 0x3a2620, V(1.6 * s, 2.95, 0), V(.22, .6, .22)), P(G_.box, 0x9c1f33, V(1.62 * s, 1.5, .2), V(.5, 1.1, .05))]),
    rod(V(-2, 2.25, 0), V(2, 2.25, 0), .14, .14, 0x5b3d2a), P(G_.ball, 0xeee6d2, V(0, 2.4, .1), V(.3, .32, .3)), ...[-1, 1].map(s => P(G_.ball, 0x1c1014, V(.11 * s, 2.42, .36), .08)), ...horn(V(.2, 2.6, 0), V(1, .3, 0).normalize(), .5, .09, 0xeee6d2), ...horn(V(-.2, 2.6, 0), V(-1, .3, 0).normalize(), .5, .09, 0xeee6d2)]));
  gate.position.copy(s0); gate.lookAt(s1.x, 0, s1.z); root.add(gate);
  let queen = null;
  if (map.id === 'fortaleza') { // muralhas e a Rainha acorrentada
    const st = 0x6a6d78, dk = 0x4a4c58, T = [], tower = (x, z, r, h) => { T.push(P(G_.cyl, st, V(x, h / 2 - 1, z), V(r, h + 2, r)), P(G_.cyl, dk, V(x, h + .1, z), V(r * 1.18, .5, r * 1.18)), P(new THREE.ConeGeometry(1, 1, 20), 0x5a1f2c, V(x, h + 1.9, z), V(r * 1.15, 2.4, r * 1.15))); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; T.push(P(roundBox, st, V(x + Math.sin(a) * r * 1.1, h + .55, z + Math.cos(a) * r * 1.1), V(.34, .5, .34))); } for (let i = 0; i < 3; i++) T.push(P(roundBox, 0xff7a2a, V(x + (i - 1) * r * .45, h * .6 + (i % 2) * .7, z + r * .93), V(.16, .42, .1), null, 2)); T.push(P(roundBox, 0x9c1f33, V(x, h * .35, z + r * 1.0), V(.6, 1.7, .06))); };
    tower(-3.6, -1, 1.35, 6.4); tower(3.6, -1, 1.35, 6.4); tower(-9.5, -2, 1.6, 8); tower(9.5, -2, 1.6, 8);
    for (const s of [-1, 1]) { T.push(P(roundBox, st, V(s * 6.5, 1.6, -1.4), V(5.4, 5.4, 1.3))); for (let i = 0; i < 6; i++) T.push(P(roundBox, dk, V(s * (4.6 + i * .8), 4.6, -.9), V(.42, .6, .4))); }
    const cs = mesh(merge(T), MAT.stone); cs.position.copy(at(3.4)); cs.position.y = 0; cs.rotation.copy(gate.rotation); root.add(cs);
    queen = dragonModel('queen', 4); const qx = -15.5, qz = -12.6, qy = height(qx, qz) + .6; queen.root.position.set(qx, qy, qz); queen.root.rotation.y = .7; queen.root.scale.setScalar(1.35); root.add(queen.root);
    const R0 = [P(G_.cyl, dk, V(0, -.6, 0), V(2.1, 1.3, 2.1))]; for (const [x, z] of [[-1.9, 1.3], [1.9, 1.3], [-1.9, -1.5], [1.9, -1.5]]) { R0.push(P(G_.cyl, 0x3c4152, V(x, .8, z), V(.12, 2.8, .12))); for (let i = 0; i < 9; i++) { const k = i / 8, p = V(x, 2, z).lerp(V(x * .28, .9, z * .3), k); p.y -= Math.sin(k * Math.PI) * .35; R0.push(P(new THREE.TorusGeometry(.12, .035, 6, 12), 0x9aa3ad, p, 1, [i % 2 * 1.57, .5, 0])); } }
    const rm = mesh(merge(R0)); rm.position.set(qx, qy, qz); root.add(rm);
  }

  return { root, map, len, grass, mask, queen, at, height, perches, pools, nest, eggs,
    dispose() { root.traverse(o => { if (o.geometry && o.geometry !== EGG) o.geometry.dispose(); }); mask.dispose(); groundMat.dispose(); pm.dispose(); } };
}
const GRASS = objectMaterial({ side: THREE.DoubleSide, roughness: .9, envMapIntensity: .3 }, '.28');
{ const old = GRASS.onBeforeCompile; GRASS.onBeforeCompile = s => { old(s); s.fragmentShader = s.fragmentShader.replace(GLSL.rim, ''); add(s, 'fragmentShader', 'normal_fragment_begin', 'normal=normalize(vNormal);'); }; GRASS.customProgramCacheKey = () => 'grass'; }
