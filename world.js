// Cenário: relevo da serra, caminho, rochedos, ninho, vegetação.
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
// Guarda os cantos já sorteados: o relevo pede os mesmos milhares de vezes, e o seno é o que mais pesa num celular
const cantoI = new Int32Array(65536).fill(0x7fffffff), cantoJ = new Int32Array(65536), cantoV = new Float64Array(65536);
const canto = (i, j) => { const k = (i & 255) << 8 | j & 255; if (cantoI[k] === i && cantoJ[k] === j) return cantoV[k]; cantoI[k] = i; cantoJ[k] = j; return cantoV[k] = hash(i, j); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (canto(i, j) * (1 - a) + canto(i + 1, j) * a) * (1 - b) + (canto(i, j + 1) * (1 - a) + canto(i + 1, j + 1) * a) * b;
}
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1, y * 2.1) * .3 + noise(x * 4.3, y * 4.3) * .15;

// Símbolo que flutua sobre a pedra livre: mantém o mesmo tamanho na tela em qualquer zoom
const perchMark = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); x.lineJoin = 'round';
  const q = new Path2D('M80 8C112 6 146 22 150 58C156 96 130 118 104 124L80 152L56 124C28 118 4 94 10 60C14 26 46 10 80 8Z'); x.fillStyle = '#0b3b36'; x.fill(q); x.strokeStyle = '#4ff0d4'; x.lineWidth = 9; x.stroke(q);
  x.save(); x.translate(22, 12); x.scale(4.5, 4.5); x.fillStyle = '#ffffff'; x.fill(new Path2D('M3 18c4 1 6-1 7-4 1-4 3-7 7-8l-1-3 5 4-.5 5-4-.5c-1 5-5 9-10 9z')); x.restore();
  x.strokeStyle = '#ffd15a'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.moveTo(48, 34); x.lineTo(48, 66); x.moveTo(32, 50); x.lineTo(64, 50); x.stroke(); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }; })();

// Cópia do material só para as peças repetidas: o mesmo material em peças repetidas e soltas obriga a trocar de programa a cada desenho
const REPETE = new Map(), repetido = m => { let r = REPETE.get(m); if (!r) { r = m.clone(); r.onBeforeCompile = m.onBeforeCompile; r.customProgramCacheKey = m.customProgramCacheKey; REPETE.set(m, r); } return r; };
const CAVE = 4.6, OUT = CAVE - 3.3; // antes de OUT o invasor ainda está escondido no escuro
const NEVE = m => m.id === 'pico' || m.id === 'banquisa'; // terra coberta de neve
function buildWorld(map) {
  const root = new THREE.Group(), R = rng(map.id.length * 977 + map.pts.length * 31), seed = map.id.charCodeAt(0);
  const curve = new THREE.CatmullRomCurve3(map.pts.map(p => V(p[0], 0, p[1])), false, 'catmullrom', .6);
  const N = 400, pts = curve.getSpacedPoints(N), len = curve.getLength(), nest = pts[N];
  const near = pts.filter((_, i) => i % 3 === 0);
  // Distância ao caminho. O mapa é dividido em quadrados de 2 m, e cada um guarda só os pontos da trilha que podem ser o mais próximo dele: mesmo resultado, com muito menos conta
  const QX = 72, casa = new Array(QX * QX), perto = (cx, cz) => { const x = cx * 2 - 71, z = cz * 2 - 71; let m = 1e9; for (const p of near) { const d = Math.hypot(p.x - x, p.z - z); if (d < m) m = d; } const L = []; for (const p of near) if (Math.hypot(p.x - x, p.z - z) <= m + 2.84) L.push(p.x, p.z); return new Float64Array(L); };
  const dist = (x, z) => {
    let m = 1e9; const cx = Math.floor((x + 72) / 2), cz = Math.floor((z + 72) / 2);
    if (cx >= 0 && cz >= 0 && cx < QX && cz < QX) { const L = casa[cz * QX + cx] ??= perto(cx, cz); for (let i = 0; i < L.length; i += 2) { const a = L[i] - x, b = L[i + 1] - z, d = a * a + b * b; if (d < m) m = d; } }
    else for (const p of near) { const a = p.x - x, b = p.z - z, d = a * a + b * b; if (d < m) m = d; }
    const r = Math.sqrt(m), a = x - nest.x, b = z - nest.z; return Math.sqrt(a * a + b * b) - 1.6 > r + 1e-6 ? r : Math.min(r, Math.max(0, Math.hypot(a, b) - 1.6));
  };
  const at = d => { const f = Math.min(N - .001, Math.max(0, d / len * N)), i = f | 0; return V(0, 0, 0).lerpVectors(pts[i], pts[i + 1], f - i); };

  // Boca da toca, a CAVE metros do começo da trilha; nada nasce em cima dela
  const mouth = at(CAVE), ahead = at(CAVE + .8), fx0 = (ahead.x - mouth.x) / .8, fz0 = (ahead.z - mouth.z) / .8;
  const inCave = (x, z, m = 0) => { const a = (x - mouth.x) * fx0 + (z - mouth.z) * fz0, b = (z - mouth.z) * fx0 - (x - mouth.x) * fz0; return a < 1.6 + m && a > -7 - m && Math.abs(b) < 4.3 + m; };

  // Rochedos: os pontos ao lado do caminho que cobrem mais trilha, sem se amontoar
  const cand = [];
  for (let i = 30; i < N - 8; i += 5) for (const s of [-1, 1]) {
    const a = pts[i - 2], b = pts[i + 2], l = a.distanceTo(b), x = pts[i].x - (b.z - a.z) / l * 2.9 * s, z = pts[i].z + (b.x - a.x) / l * 2.9 * s;
    if (Math.abs(x) > 21 || Math.abs(z) > 12.5 || dist(x, z) < 2.3 || Math.hypot(x - nest.x, z - nest.z) < 4.2) continue;
    cand.push({ x, z, cover: pts.filter(p => Math.hypot(p.x - x, p.z - z) < 6).length });
  }
  cand.sort((a, b) => b.cover - a.cover);
  const was = []; for (const c of cand) if (was.length < 11 && was.every(p => Math.hypot(p.x - c.x, p.z - c.z) > 4.7)) was.push(c); // disposição antiga, para partidas salvas
  // Poucas pedras, proporcionais ao trajeto e bem espalhadas
  const many = Math.max(['serra', 'pico', 'pantano', 'cratera'].includes(map.id) ? 5 : 7, Math.min(8, Math.round(len / 11.5))) * !map.vila, perches = [];
  for (let gap = 7.6; perches.length < many && gap > 4.6; gap -= .4) for (const c of cand) if (perches.length < many && perches.every(p => Math.hypot(p.x - c.x, p.z - c.z) > gap)) perches.push({ ...c });

  const pools = [];
  for (let k = 0; k < 900 && pools.length < 7; k++) {
    const x = map.vila ? R() * 76 - 38 : R() * 46 - 23, z = map.vila ? R() * 50 - 34 : R() * 30 - 14, r = 1.3 + R() * 1.8;
    if (!(map.vila && Math.hypot(x, z) < map.vila + r + 3) && !inCave(x, z, r) && dist(x, z) > r + 1.9 && perches.every(p => Math.hypot(p.x - x, p.z - z) > r + 1.8) && pools.every(p => Math.hypot(p.x - x, p.z - z) > r + p.r + .5)) pools.push({ x, z, r });
  }
  const height = (x, z) => {
    const d = dist(x, z), n = fbm(x * .16 + seed, z * .16);
    let h = smooth(1.5, 4.2, d) * (.7 + n * 2.2) + noise(x * 1.3, z * 1.3) * .12;
    const e = Math.max(smooth(20, 34, -x), smooth(12.5, 24, -z)), low = Math.max(smooth(22, 40, x), smooth(15, 32, z));
    h += smooth(2, 7, d) * (e * (4 + 13 * Math.abs(fbm(x * .11 + 9, z * .11 + seed) - .25) * 1.6) + low * 1.5);
    for (const p of pools) { const X = x - p.x, Y = z - p.z; if (X * X + Y * Y > p.r * p.r * 2.3) continue; const q = Math.hypot(X, Y); h += (.05 - h) * (1 - smooth(p.r * .75, p.r * 1.5, q)); }
    if (map.flat) h = .08 + (h - .08) * smooth(8, 14, Math.hypot((x - nest.x) * .8, z - nest.z - 3)); // cenas da história: chão plano em volta do ninho
    if (map.vila) h = .05 + (h - .05) * smooth(map.vila, map.vila + 5, Math.hypot(x, z)) + noise(x * .9, z * .9) * .04; // vila: terreiro plano para construir
    return h;
  };

  // Relevo: malha lisa; o desenho do chão é feito por pixel no material
  const nx = 250, nz = 190, geo = new THREE.PlaneGeometry(2, 2, nx, nz), pa = geo.attributes.position, warp = u => .52 * u + .48 * u * u * u;
  for (let i = 0; i < pa.count; i++) { const x = warp(pa.getX(i)) * 58, z = -warp(pa.getY(i)) * 46; pa.setXYZ(i, x, height(x, z), z); }
  geo.computeVertexNormals();
  const MW = 512, MH = 384, mk = new Uint8Array(MW * MH * 4); // máscara: distância ao caminho, às poças e aos rochedos
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const x = (i + .5) / MW * 64 - 32, z = (j + .5) / MH * 48 - 24, o = (j * MW + i) * 4; let a = 9, b = 9;
    for (const p of pools) { const X = p.x - x, Y = p.z - z; a = Math.min(a, Math.sqrt(X * X + Y * Y) - p.r); } for (const p of perches) { const X = p.x - x, Y = p.z - z; b = Math.min(b, Math.sqrt(X * X + Y * Y)); }
    mk[o] = Math.min(255, dist(x, z) / 6 * 255); mk[o + 1] = Math.max(0, Math.min(255, (a + 3) / 6 * 255)); mk[o + 2] = Math.min(255, b / 4 * 255); mk[o + 3] = 255;
  }
  const mask = new THREE.DataTexture(mk, MW, MH); mask.magFilter = mask.minFilter = THREE.LinearFilter; mask.needsUpdate = true;
  const K = {}; for (const k of ['path', 'low', 'high', 'rock', 'top']) K['c_' + k] = { value: C3(map.col[k]) }; K.uM = { value: mask }; K.uHot = { value: map.hotPool ? 1 : 0 }; K.uSnow = { value: NEVE(map) ? 1 : 0 };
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
      vec2 g2=texture2D(uG,p*.09).rg-.5,g3=texture2D(uG,p*.33).ba-.5;vec3 gG=vec3(g2.x,0.,g2.y)*.5+vec3(g3.x,0.,g3.y)*.45;vec2 g4=texture2D(uG,p*vec2(1.07,.93)).ba-.5;gG+=vec3(g4.x,0.,g4.y)*.3;vec3 gR=tri(vW,bw,.11)*1.2+tri(vW,bw,.34)*.55+tri(vW.yzx,bw.yzx,.97).zxy*.28;vec3 gA=mix(mix(gG,gR,kR),gG*.8,kP);`);
    add(s, 'fragmentShader', 'roughnessmap_fragment', 'roughnessFactor=mix(mix(.96,.6,uSnow*(1.-kR)),mix(.94,.62,smoothstep(.4,.8,rk.r)),kR);roughnessFactor=mix(roughnessFactor,mix(.93,.6,peb),kP);roughnessFactor=clamp(roughnessFactor+(n3.g-.5)*.2,.05,1.);roughnessFactor=mix(roughnessFactor,.42+.2*n3.r,wet*(1.-uHot));');
    add(s, 'fragmentShader', 'normal_fragment_maps', 'tilt(normal,wn,gA);');
    add(s, 'fragmentShader', 'emissivemap_fragment', 'totalEmissiveRadiance+=uHot*(vec3(1.,.28,.05)*(smoothstep(.9,-.1,dQ)*.55+smoothstep(.07,.0,rk.b)*smoothstep(.6,.75,n1.r)*1.6*(1.-kP)*(.7+.3*sin(uT+p.x))));');
  }, K);
  const ground = new THREE.Mesh(geo, groundMat); ground.receiveShadow = ground.castShadow = true; root.add(ground);

  // Água, gelo, brejo ou lava
  const kind = map.hotPool ? 1 : NEVE(map) ? 2 : map.id === 'pantano' ? 3 : 0;
  const pm = patch(new THREE.MeshStandardMaterial({ color: map.col.pool, roughness: [.06, .8, .12, .16][kind], transparent: !map.hotPool, envMapIntensity: 1.3 }), 'liquid' + kind, s => {
    add(s, 'vertexShader', 'common', 'varying vec3 vW;'); add(s, 'vertexShader', 'begin_vertex', 'vW=(modelMatrix*vec4(position,1.)).xyz;'); add(s, 'fragmentShader', 'common', 'varying vec3 vW;uniform sampler2D uN,uM,uR;uniform mat4 uRM;uniform float uT,uRk;');
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', kind && kind !== 3 ? '#include <opaque_fragment>' : 'if(uRk>.5){vec4 rq=uRM*vec4(vW,1.);vec3 wv=vec3((a.r-b.r)*.6+on.x,0.,(a.g-b.g)*.6+on.y);vec3 rf=textureLod(uR,rq.xy/rq.w+wv.xz*vec2(.05,.09),1.).rgb;float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);rf*=mix(vec3(.86,.96,1.),diffuseColor.rgb*1.7,.4);float rk=clamp('+(kind===3?'.06':'.16')+'+.8*fr,0.,.9)*smoothstep(.25,-.35,dQ);outgoingLight=mix(outgoingLight,rf,rk);diffuseColor.a=mix(diffuseColor.a,1.,rk*.7);}\n#include <opaque_fragment>');
    add(s, 'fragmentShader', 'color_fragment', `vec2 p=vW.xz;float dQ=texture2D(uM,p/vec2(64.,48.)+.5).g*6.-3.;vec4 a=texture2D(uN,p*.11+uT*vec2(.012,.007)),b=texture2D(uN,p*.17-uT*vec2(.009,.013));vec2 on=texture2D(uN,p*.41+uT*vec2(.021,-.013)).rg-texture2D(uN,p*vec2(.33,.47)-uT*vec2(.017,.019)).rg;vec3 glow=vec3(0.);if(dQ>.42)discard;
      ${kind === 1 ? 'float cr=smoothstep(.42,.62,a.r*.6+b.r*.4+.1*b.g);float v=smoothstep(.16,.0,texture2D(uN,p*.13+a.rg*.12+uT*.004).b);glow=mix(vec3(2.6,.62,.06),vec3(.22,.03,.01),cr*.85)+vec3(3.,1.1,.2)*v*(1.-cr*.5);diffuseColor.rgb=vec3(.06,.02,.02);'
      : kind === 2 ? 'float v=smoothstep(.1,.0,texture2D(uN,p*.09).b);diffuseColor.rgb=mix(diffuseColor.rgb*(.65+.5*texture2D(uN,p*.06).r),vec3(1.),v*.55+smoothstep(-.3,.3,dQ)*.5);'
      : `diffuseColor.rgb*=mix(.45,1.15,smoothstep(-1.9,.1,dQ));float fo=smoothstep(.1,.0,abs(dQ-.02+sin(uT*.8+p.x)*.04+(a.r-.5)*.3)-.02);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),fo*.4);diffuseColor.a=mix(.93,.6,smoothstep(-.6,.2,dQ));${kind === 3 ? 'float al=smoothstep(.62,.74,texture2D(uN,p*.08+uT*.001).r);diffuseColor.rgb=mix(diffuseColor.rgb*.75,vec3(.2,.36,.06),al);' : ''}`}`);
    add(s, 'fragmentShader', 'normal_fragment_maps', kind === 2 ? '' : 'normal=normalize((viewMatrix*vec4(normalize(vec3((a.r-b.r)*.3+on.x*.26,1.,(a.g-b.g)*.2+on.y*.26)),0.)).xyz);');
    add(s, 'fragmentShader', 'emissivemap_fragment', 'totalEmissiveRadiance+=glow;');
  }, { uM: K.uM, ...Post.agua });
  const water = []; for (const q of pools) { const m = new THREE.Mesh(new THREE.CircleGeometry(q.r * 1.45, 40), pm); m.rotation.x = -Math.PI / 2; m.position.set(q.x, .32, q.z); m.receiveShadow = true; root.add(m); m.userData.r = q.r * 1.45; if (!kind || kind === 3) water.push(m); }

  // Rochedos
  const rockCol = map.col.rock, MARK = perchMark();
  const RC = C3(rockCol), moss = C3(map.col.low), tc = C3(0), rockTone = (x, y) => tc.copy(RC).multiplyScalar(.75 + .35 * smooth(-1.4, .4, y)).lerp(moss, map.hotPool ? 0 : smooth(.1, .4, y) * .35);
  // Pedra de pouso: laje irregular, de topo plano e claro, com contorno aceso no próprio formato da rocha
  const slabC = C3(rockCol).lerp(C3(NEVE(map) ? 0x3f4d66 : 0xe9dcc2), NEVE(map) ? .62 : .5), cliff = C3(rockCol).multiplyScalar(.72);
  const snow0 = NEVE(map);
  // Oito feitios de rocha. o = contorno [raio, ondas 2, 3, 5]; prof = perfil [raio, altura]; up = quanto sobe; t = tom
  const LIP = [[0, .02], [.45, .03], [.8, .02], [.93, -.01], [1, -.09]], KIND = [
    { o: [1.5, .13, .05, .03], prof: [[1.04, -.26], [.98, -.44], [1.1, -.66], [1.06, -.95], [1.24, -1.4], [1.36, -2.4]], up: 0, t: 1, c: 0x7f9a52, x: 'moss' }, // laje larga
    { o: [1.3, .04, .06, .02], prof: [[1.02, -.3], [.9, -.38], [.92, -.72], [1.06, -.8], [1.08, -1.12], [.95, -1.22], [1, -1.6], [1.2, -1.75], [1.28, -3]], up: .75, t: .88, c: 0xc98f5e, x: 'strata' }, // pilar em camadas
    { o: [1.46, .05, .13, .02], prof: [[1.04, -.2], [.94, -.42], [.68, -.72], [.6, -1], [.7, -1.3], [1, -1.6], [1.2, -2.6]], up: .55, t: 1.1, c: 0xd8c7a0, x: 'roots' }, // cogumelo de pedra
    { o: [1.34, .08, .03, .07], prof: [[1.06, -.24], [1.12, -.6], [1.16, -1], [1.26, -1.5], [1.4, -2.6]], up: .3, t: .72, c: 0x5d6878, x: 'crystal' }, // rocha escura com cristais
    { o: [1.4, .2, .02, .02], prof: [[1.05, -.22], [1.1, -.5], [1.02, -.9], [1.2, -1.4], [1.32, -2.4]], up: .15, t: 1.04, c: 0xb3a58c, x: 'steps' }, // comprida, com degraus
    { o: [1.36, 0, .01, .01], prof: [[1.04, -.12], [1.04, -.26], [.9, -.34], [.88, -.95], [1, -1.05], [1.12, -1.12], [1.14, -1.5], [1.2, -2.6]], up: .5, t: 1.16, c: 0xd9d6cc, x: 'runes' }, // pedestal antigo com runas acesas
    { o: [1.42, .07, .16, .03], prof: [[1.08, -.3], [1.2, -.65], [1.24, -1], [1.2, -1.5], [1.3, -2.4]], up: .05, t: .94, c: 0x94806c, x: 'boulders' }, // amontoado de matacões
    { o: [1.4, .1, .09, .05], prof: [[1.03, -.2], [.92, -.5], [1, -.85], [.9, -1.15], [1.14, -1.6], [1.26, -2.7]], up: .4, t: .82, c: 0x8b8f86, x: 'bones' }, // com ossada antiga
  ];
  const slab = (kd, sd) => {
    const { o, prof: PR, t: tn, x: ex } = KIND[kd], ro = a => o[0] * (1 + o[1] * Math.sin(a * 2 + sd) + o[2] * Math.sin(a * 3 + sd * 2.3) + o[3] * Math.sin(a * 5 + sd * 4)), prof = [...LIP, ...PR], n = 64, pos = [], uv = [], idx = [], rough = ex === 'runes' ? .15 : 1;
    prof.forEach(([r, y], i) => { for (let j = 0; j <= n; j++) { const a = j / n * Math.PI * 2, k = ro(a) * r * (1 + (i > 4 ? rough * (.05 * Math.sin(a * 7 + i * 1.7 + sd) + .07 * (fbm(Math.cos(a) * 1.6 + sd, Math.sin(a) * 1.6 + y * 1.4) - .5)) : 0)); pos.push(Math.cos(a) * k, y + (i > 4 ? rough * .07 * Math.sin(a * 3 + sd + i) : 0), Math.sin(a) * k); uv.push(0, 0); } });
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < n; j++) { const p = i * (n + 1) + j, q = p + n + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); weld(g);
    const cl = C3(cliff).multiplyScalar(tn), topC = C3(slabC).lerp(C3(KIND[kd].c), snow0 ? .5 : .7), veg = snow0 ? C3(0xf4f9fd) : map.hotPool ? C3(0x3a2228) : moss, band = ex === 'strata' ? .34 : .1;
    const wall = (x, y, z) => tc.copy(cl).multiplyScalar(.82 + band * Math.sin(y * (ex === 'strata' ? 13 : 8) + sd + x) + .28 * smooth(-1.5, 0, y)).lerp(veg, (ex === 'moss' || snow0 ? .75 : .25) * smooth(.5, .68, fbm(x * 1.1 + sd, z * 1.1 + y * .8)));
    const parts = [paint(g, (x, y, z) => { const top = smooth(-.2, -.02, y); wall(x, y, z).lerp(topC, top); return top > .9 ? tc.multiplyScalar(.92 + .14 * smooth(.2, 1.1, Math.hypot(x, z))) : tc; })], glow = [];
    const at2 = (a, k, y) => V(Math.cos(a) * ro(a) * k, y, Math.sin(a) * ro(a) * k), rock = (a, k, y, s, sy = 1) => parts.push(P(G_.rock, wall, at2(a, k, y), V(s * 1.15, s * sy, s), [a * 3, a, s * 5]));
    const nB = { boulders: 11, steps: 4, moss: 6, runes: 2, roots: 4 }[ex] ?? 5; for (let i = 0; i < nB; i++) rock(sd * 3 + i * 6.283 / nB + (i % 3) * .2, ex === 'boulders' ? 1.12 + (i % 2) * .22 : 1.22, ex === 'boulders' ? -.5 - (i % 3) * .28 : -.95, (ex === 'boulders' ? .42 : .24) + ((i * 7 + kd) % 4) * .07);
    if (ex === 'steps') for (let i = 0; i < 3; i++) parts.push(P(G_.rock, (x, y, z) => wall(x, y, z).lerp(topC, .3), at2(sd + i * .16, 1.2 + i * .26, -.42 - i * .3), V(.58 - i * .05, .2, .46), [0, -sd - i * .16, 0]));
    if (ex === 'crystal') for (let i = 0; i < 9; i++) { const a = sd + (i % 3) * 2.1 + i * .13, b = at2(a, 1.06, -.75 + (i % 2) * .15), l = .45 + (i * 5 % 4) * .16, c = map.hotPool ? [0xc4380a, 0xffc04a] : snow0 ? [0x5aa8dc, 0xf0fcff] : map.id === 'pantano' ? [0x3f7a2a, 0xc8ff6a] : map.id === 'covil' ? [0x6a1020, 0xff7a6a] : map.id === 'gruta' ? [0x2a6ac0, 0xc8f8ff] : map.id === 'fortaleza' || map.id === 'cume' ? [0x4a2a8a, 0xb89aff] : [0x2f8f9a, 0x9af4e8]; glow.push(blade(CRYSTAL, b, b.clone().add(V(Math.cos(a + i) * .16 + Math.cos(a) * .28, l, Math.sin(a + i) * .16 + Math.sin(a) * .28)), .1, .1, c, V(0, 0, 1), 3)); }
    if (ex === 'runes') for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, f = (y0, y1, d0, d1) => glow.push(rod(at2(a + d0, .915, y0), at2(a + d1, .915, y1), .022, .022, 0x4fe0c0)); f(-.45, -.85, 0, 0); if (i % 3 === 0) { f(-.5, -.62, 0, .12); f(-.62, -.74, .12, 0); } else if (i % 3 === 1) { f(-.45, -.6, 0, .13); f(-.66, -.82, 0, .13); } else { f(-.65, -.48, -.1, 0); f(-.65, -.48, .1, 0); } }
    if (ex === 'roots') for (let i = 0; i < 7; i++) { const a = sd + i * .9; glow.push(tube([at2(a, .98, -.12), at2(a + .1, 1.04, -.4), at2(a + .22, .76, -.85), at2(a + .1, 1.1, -1.55)], [.03, .06, .05, .035], map.hotPool ? 0x2a1a1c : 0x5d4030, 10, 6)); }
    if (ex === 'bones') { const b = 0xe4dcc4; for (let i = 0; i < 5; i++) { const a = sd + .3 + i * .2; glow.push(tube([at2(a, 1.02, -.9), at2(a, 1.42, -.62), at2(a, 1.36, -.2), at2(a, 1.1, .02)].map(p => p), [.05, .05, .04, .008], b, 10, 7)); } glow.push(P(G_.ball2, b, at2(sd - .25, 1.26, -.72), V(.24, .2, .28), [0, -sd, 0]), ...[-1, 1].map(k => P(G_.ball, 0x1c1014, at2(sd - .25 + k * .07, 1.42, -.68), .055)), ...[-1, 1].flatMap(k => horn(at2(sd - .25 + k * .1, 1.26, -.6), V(k * .4, .8, 0).normalize(), .3, .05, b))); }
    if (ex === 'moss' && !snow0 && !map.hotPool) for (let i = 0; i < 26; i++) { const a = i * 2.4, b = at2(a, 1.02, -.2 - (i % 3) * .07); glow.push(blade(TUFT, b, b.clone().add(V(Math.cos(a) * .16, -.2 - (i % 4) * .06, Math.sin(a) * .16)), .04, .012, [0x4a7030, 0xa8cc5a], V(0, 1, 0), 0)); }
    const line = tube(Array.from({ length: 41 }, (_, i) => at2(i / 40 * Math.PI * 2, .93, .05)), [.05, .05], 0xffffff, 120, 7);
    const fp = []; for (let i = 0; i < 48; i++) for (const j of [0, i + 1, i]) { if (j === 0) fp.push(0, 0, 0); else fp.push(...at2(j / 48 * Math.PI * 2, .9, 0).toArray()); } const fill = new THREE.BufferGeometry(); fill.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
    return { rock: merge(parts), line, fill, extra: glow.length ? merge(glow) : null };
  };
  const k0 = seed + map.pts.length; // cada fase começa por um feitio, e nenhuma pedra se repete no mapa
  perches.forEach((q, i) => {
    const kd = (k0 + i * 3) % 8; q.y = KIND[kd].up + Math.max(height(q.x, q.z) + .72, ...Array.from({ length: 12 }, (_, k) => height(q.x + Math.cos(k * .5236) * 1.35, q.z + Math.sin(k * .5236) * 1.35) + .22)); const g = new THREE.Group(), v = slab(kd, 1.3 + i * 1.1); g.position.set(q.x, q.y, q.z); g.rotation.y = R() * 6;
    const b = mesh(v.rock, MAT.stone); g.add(b); if (v.extra) g.add(mesh(v.extra, MAT.base));
    q.ring = new THREE.Mesh(v.line, new THREE.MeshBasicMaterial({ color: 0x4ff0d4 })); q.glow = new THREE.Mesh(v.fill, new THREE.MeshBasicMaterial({ color: 0x4ff0d4, transparent: true, opacity: .2, depthWrite: false })); q.glow.position.y = .075;
    q.mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: MARK, depthTest: false, transparent: true, sizeAttenuation: false, toneMapped: false, fog: false })); q.mark.renderOrder = 6; q.mark.scale.set(.058, .058, 1); q.mark.position.y = .95; q.ring.add(q.glow, q.mark); g.add(q.ring);
    root.add(g); q.group = g; q.dragon = null;
  });

  // Vegetação
  const snow = NEVE(map), leaf = C3(map.propCol), tint = C3(0);
  const pine = () => {
    const L = [tube([V(0, -.1, 0), V(.02, .5, 0), V(0, 1.7, 0)], [.1, .07, .015], 0x5d4030, 5, 8)], n = 24;
    for (let k = 0; k < 9; k++) { // saias de galhos com pontas caídas
      const y0 = .26 + k * .172, R0 = .64 * Math.pow(1 - k / 10, .9) * (k % 2 ? .93 : 1), pos = [], idx = [], col = [], uv = [], nor = [];
      for (let r = 0; r <= 3; r++) for (let j = 0; j <= n; j++) { const a = (j + k * .37) / n * Math.PI * 2, t = r / 3, jag = j % 2 ? 1 + .1 * Math.sin(j * 5.3 + k * 2.1) : .7, rr = R0 * t * (1 + (jag - 1) * t), y = y0 + .4 - t * .36 - t * t * (j % 2 ? .12 + .04 * Math.sin(j * 3 + k) : .0); pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr); uv.push(0, 0); const N = V(Math.cos(a), .75, Math.sin(a)).normalize(); nor.push(N.x, N.y, N.z);
        tint.copy(leaf).multiplyScalar(.36 + t * .85 + k * .045 + (j % 2 ? .1 : -.06) * t); if (snow) tint.lerp(C3(0xf4f9fd), smooth(.15, .75, t) * (.55 + k * .08)); else if (t > .9) tint.lerp(C3(0xb9cf6a), .25); tint.toArray(col, col.length); }
      for (let r = 0; r < 3; r++) for (let j = 0; j < n; j++) { const p = r * (n + 1) + j, q = p + n + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
      const g = new THREE.BufferGeometry(); for (const [nm, ar, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2], ['surf', new Array(pos.length / 3).fill(0), 1]]) g.setAttribute(nm, new THREE.Float32BufferAttribute(ar, s)); g.setIndex(idx); L.push(g);
    }
    return merge(L);
  };
  const leaves = (n, cx, cy, cz, rx, ry, rz, l, c) => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, h = Math.sqrt(1 - y * y), a = i * 2.39996, k = .86 + R() * .24, p = V(cx + Math.cos(a) * h * rx * k, cy + y * ry * k, cz + Math.sin(a) * h * rz * k); return blade(TUFT, p, p.clone().add(V((Math.cos(a) * h * .45 - Math.sin(a) * .7) * l, (y * .4 - .35) * l, (Math.sin(a) * h * .45 + Math.cos(a) * .7) * l)), l * .5, l * .07, c, V(Math.cos(a) * h, y + .2, Math.sin(a) * h), 0); });
  const BC = { serra: [0x5f8a34, 0x9cc452, 0xe04a5a], pico: [0x7f9aa4, 0xf4fafd, 0xd84a5a], cratera: [0x4a2a2a, 0x8a4434, 0xff9a3a], pantano: [0x3f5a2c, 0x7f9a3c, 0xc8ff6a], fortaleza: [0x3f4a44, 0x6f7f6a, 0x8a5ac0], cume: [0x5a5234, 0xb8a45c, 0xb48aff], gruta: [0x2a5a78, 0x6ac8d0, 0xd88aff], covil: [0x3a2c30, 0x7a5a54, 0xc83a3a], floresta: [0x2f5226, 0x7aa844, 0xffa03a], costa: [0x5a7a4c, 0xb4c47a, 0xf4f0e0], dunas: [0x8a7a3c, 0xd0b860, 0xe8604a], ruinas: [0x4f8058, 0xa8d088, 0xff9ac0], salao: [0x34487c, 0x7a98d8, 0xd8e8ff], canion: [0x7a7a3c, 0xc8b45c, 0xff8a5a], vulcao: [0x3a2428, 0x6a3a34, 0xffb040], banquisa: [0x7f9fb4, 0xf4fafd, 0x5ab4e8], fundo: [0x1f5a64, 0x5ad8c0, 0xb0fff0], origem: [0x4a3a7c, 0xa890e0, 0xffe09a], espelhos: [0x6a7a9c, 0xd0dcf0, 0xf0b0e8], nuvens: [0x3f7a44, 0x9ad878, 0xffffff], relogio: [0x9a5a20, 0xf0a83a, 0xd8402a], meianoite: [0x1c2a4c, 0x5068a8, 0xffd870], alvorada: [0xa85a30, 0xffb860, 0xfff0a0] }[map.id].map(C3);
  const oak = () => merge([tube([V(0, -.1, 0), V(.04, .4, .02), V(-.02, .9, 0)], [.13, .08, .05], 0x6b4a34, 6, 9), ...[[0, 1.15, 0, .5], [.36, .95, .1, .34], [-.34, 1, .14, .36], [.05, .95, -.36, .34], [-.05, .92, .38, .32], [.12, 1.5, .02, .3]].map(([x, y, z, r], i) => paint(lumpy(new THREE.SphereGeometry(r, 16, 12), .13, 9 / r * .5, i * 3).translate(x, y, z), (X, Y) => tint.set(i % 2 ? 0x7fa63c : 0x6a9638).multiplyScalar(.45 + .75 * smooth(.6, 1.7, Y)))), ...leaves(170, 0, 1.16, 0, .56, .48, .52, .17, [0x5f8a30, 0xb4d25a])]);
  const bush = () => merge([[0, .16, 0, .3], [.24, .12, .1, .22], [-.2, .13, .14, .24]].map(([x, y, z, r], i) => paint(lumpy(new THREE.SphereGeometry(r, 12, 9), .14, 8, i * 2).translate(x, y, z), (X, Y) => tint.copy(BC[0]).multiplyScalar(.5 + 1.1 * smooth(0, .45, Y)))).concat(leaves(64, 0, .18, .05, .4, .28, .34, .13, BC), [0, 1, 2, 3, 4].map(i => P(G_.ball, BC[2], V(Math.cos(i * 2.4) * .32, .2 + (i % 3) * .08, .05 + Math.sin(i * 2.4) * .28), .035, null, map.hotPool || map.id === 'pantano' ? 2 : 0))));
  const reed = () => merge([...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = .05 + i * .02, h = .7 + (i % 4) * .16; return blade(TUFT, V(Math.cos(a) * r, -.05, Math.sin(a) * r), V(Math.cos(a) * r * 3.4, h, Math.sin(a) * r * 3.4), .024, .01, [0x4a6a2a, 0xa8c05a], V(Math.sin(a), 0, Math.cos(a)), 0); }), ...[0, 1, 2].flatMap(i => { const a = i * 2.1, x = Math.cos(a) * .1, z = Math.sin(a) * .1, h = .85 + i * .12; return [rod(V(x, 0, z), V(x * 1.5, h, z * 1.5), .009, .008, 0x7a8a3a), P(G_.ball, 0x6a3f22, V(x * 1.5, h, z * 1.5), V(.03, .11, .03))]; })]);
  const shard = c => merge([[0, 0, .75, .1, 0, 0], [.14, .06, .5, .075, .2, .05], [-.13, .05, .42, .07, -.2, .08], [.02, -.13, .34, .06, .05, -.16]].map(([x, z, h, w, dx, dz]) => blade(CRYSTAL, V(x, -.06, z), V(x + dx, h, z + dz), w, w, c, V(0, 0, 1), map.hotPool ? 2 : 3)));
  const mushroom = () => { const M = []; for (const [x, z, h, r] of [[0, 0, .85, .52], [.5, .22, .4, .26], [-.32, .36, .3, .19]]) {
    const prof = [[.02, .42], [.35, .38], [.68, .24], [.93, .04], [1, -.1], [.9, -.13], [.5, -.04], [.12, .02]].map(q => new THREE.Vector2(q[0] * r, q[1] * r * 1.35));
    M.push(tube([V(x, -.1, z), V(x + .03, h * .5, z), V(x, h, z)], [r * .3, r * .2, r * .22], 0xeadfc2, 6, 10), paint(weld(new THREE.LatheGeometry(prof.reverse(), 24)).translate(x, h, z), (X, Y) => Y < h - .02 ? tint.set(0xf2dfb8) : tint.copy(leaf).multiplyScalar(.75 + .6 * smooth(h, h + r * .55, Y))));
    for (let i = 0; i < 6; i++) { const a = i * 2.4, q = i ? .3 + (i % 3) * .2 : 0; M.push(P(G_.ball, 0xfff1d4, V(x + Math.cos(a) * q * r, h + r * 1.35 * (.42 - q * q * .4), z + Math.sin(a) * q * r), V(r * .12, r * .06, r * .12))); } } return merge(M); };
  const spire = () => merge([[0, 0, 1.5, .34, 0], [.32, .1, .85, .22, -.35], [-.24, .22, .65, .2, .4]].map(([x, z, h, r, k], i) => { const g = new THREE.ConeGeometry(r, h, 14, 9), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j), a = Math.atan2(p.getZ(j), p.getX(j)), s = 1 + Math.sin(a * 3 + y * 4 + i) * .16; p.setXYZ(j, p.getX(j) * s + Math.sin(y * 3) * .05, y, p.getZ(j) * s); } g.rotateZ(k).translate(x, h / 2 - .15, z); return paint(weld(g), (X, Y) => tint.copy(leaf).lerp(C3(0xff5a1a), smooth(.35, -.05, Y) * .5)); }).concat([P(G_.octa, 0xff7a2a, V(-.24, .1, -.22), V(.07, .17, .07)), P(G_.octa, 0xff7a2a, V(.2, .08, .32), V(.06, .13, .06))]));
  const scatter = (g, count, minD, s0, s1, mat) => {
    const im = new THREE.InstancedMesh(g, repetido(mat), count), m = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
    for (let t = 0; t < count * 12 && k < count; t++) {
      const x = map.vila ? R() * 96 - 48 : R() * 72 - 38, z = map.vila ? R() * 74 - 44 : R() * 50 - 28, y = height(x, z);
      if (map.vila && (Math.hypot(x, z) < map.vila + (s1 > .8 ? 1.8 : -.4) || s1 > .8 && z > map.vila * .66 && Math.abs(x) < map.vila * 1.25)) continue; // vila: terreiro limpo e nada alto na frente da câmera
      if (map.queda && s1 > .8 && Math.abs(x - nest.x + 3.5) < 8.5 && z > nest.z + 2) continue; // cena da queda do chefe: nada alto na frente
      if (s1 > .8 && x > nest.x - 6.5 && x < nest.x + 9 && z > nest.z - 2.5 && z < nest.z + 15) continue; // deixa o ninho à vista
      if (y > 7.5 || map.flat && s1 > .8 && Math.hypot((x - nest.x) * .75, z - nest.z - 4) < 10 || inCave(x, z, s1 > .8 ? .6 : 0) || dist(x, z) < minD || (s1 > .8 && fbm(x * .2, z * .2 + 5) < .4) || perches.some(p => Math.hypot(p.x - x, p.z - z) < (s1 > .8 ? 2.5 : 1.9) || (s1 > .8 && Math.abs(p.x - x) < 1.9 && z > p.z && z - p.z < 4.6)) || pools.some(p => Math.hypot(p.x - x, p.z - z) < p.r * 1.4)) continue;
      const s = s0 + R() * (s1 - s0); q.setFromEuler(new THREE.Euler(0, R() * 6, 0)); im.setMatrixAt(k++, m.compose(V(x, y - .05, z), q, V(s, s * (.85 + R() * .4), s)));
    }
    im.count = k; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im);
  };
  if (map.prop === 'pine') scatter(pine(), snow ? 220 : map.id === 'cume' ? 110 : 175, 2.7, 1.15, 2.05, MAT.tree);
  if (map.id === 'serra') scatter(oak(), 62, 3, 1.2, 1.9, MAT.tree);
  if (map.prop === 'mushroom') scatter(mushroom(), 130, 2.6, .6, 1.6, MAT.base);
  if (map.prop === 'spike') scatter(spire(), 230, 2.4, .7, 1.7, MAT.stone);
  scatter(merge([P(G_.rock, rockTone, V(0, .1, 0), V(.5, .36, .42)), P(G_.rock, rockTone, V(.42, .04, .2), V(.25, .2, .24), [0, 2, 0])]), 150, 1.75, .25, .78, MAT.stone);

  scatter(bush(), 170, 2.1, .7, 1.4 * .55, MAT.tree);
  if (snow || map.hotPool) scatter(shard(snow ? [0x5aa8dc, 0xf0fcff] : [0xc4380a, 0xffc04a]), 60, 2.3, .55, .79, MAT.base);
  if (map.id === 'cume') { scatter(shard([0x4a22a0, 0xe0c4ff]), 46, 2.9, 1.2, 2.5, MAT.base); scatter(shard([0x4a22a0, 0xe0c4ff]), 70, 2.2, .4, .78, MAT.base); }
  if (map.id === 'gruta') { scatter(shard([0x2458b8, 0xbff4ff]), 80, 2.9, 1.3, 3, MAT.base); scatter(shard([0x6a22b8, 0xf0b8ff]), 46, 2.9, 1.1, 2.6, MAT.base); scatter(shard([0x2458b8, 0xbff4ff]), 90, 2.2, .4, .78, MAT.base); }
  if (map.id === 'covil') { // costelas de dragões antigos e crânios meio enterrados
    const bn = 0xd8ccb4, rib = merge([...[0, 1, 2, 3].flatMap(i => [-1, 1].map(s => tube([V(.1 * s, -.1, i * .3 - .45), V(.62 * s, .45, i * .3 - .5), V(.5 * s, 1.05 - i * .1, i * .3 - .42), V(.08 * s, 1.3 - i * .13, i * .3 - .3)], [.07, .075, .055, .01], bn, 16, 8))), tube([V(0, .02, -.75), V(0, .06, 0), V(0, .02, .75)], [.05, .09, .05], 0xb8aa90, 14, 8)]);
    const skull = merge([P(G_.ball2, bn, V(0, .26, 0), V(.34, .27, .4)), P(G_.ball2, bn, V(0, .16, .42), V(.2, .14, .34)), ...[-1, 1].flatMap(s => [P(G_.ball, 0x1c1014, V(.17 * s, .32, .27), V(.09, .08, .09)), P(G_.ball, 0x1c1014, V(.06 * s, .22, .73), .035), ...horn(V(.2 * s, .42, -.1), V(s * .6, .6, -.6).normalize(), .5, .08, 0xb8aa90)])]);
    scatter(rib, 26, 3, 1.2, 2.4, MAT.base); scatter(skull, 34, 2.3, .5, .79, MAT.base);
  }
  if (map.id === 'floresta') { // árvores antigas de tronco torto e cogumelos que brilham
    const old = merge([tube([V(0, -.15, 0), V(.09, .5, .03), V(-.05, 1, -.02), V(.06, 1.5, .04)], [.24, .16, .13, .07], (x, y) => tint.set(0x4a3524).multiplyScalar(.8 + .3 * Math.sin(y * 16 + x * 9)), 14, 10), ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.257; return tube([V(Math.cos(a) * .1, .14, Math.sin(a) * .1), V(Math.cos(a) * .34, .04, Math.sin(a) * .34), V(Math.cos(a) * .55, -.12, Math.sin(a) * .55)], [.1, .06, .015], 0x4a3524, 7, 7); }), ...[[.42, 1.35, .1], [-.45, 1.2, -.12], [.05, 1.4, -.42]].map(([x, y, z]) => tube([V(0, .95, 0), V(x * .6, y - .16, z * .6), V(x, y, z)], [.09, .06, .02], 0x4a3524, 8, 7)), ...[[0, 1.7, 0, .5], [.48, 1.45, .1, .36], [-.5, 1.32, -.12, .38], [.05, 1.5, -.46, .34], [-.1, 1.4, .4, .32]].flatMap(([x, y, z, r], i) => [paint(lumpy(new THREE.SphereGeometry(r, 14, 10), .14, 8, i * 3).translate(x, y, z), (X, Y) => tint.set(i % 2 ? 0x3f6a2c : 0x2f5a30).multiplyScalar(.5 + .7 * smooth(1, 2, Y))), ...leaves(46, x, y, z, r, r * .9, r, .17, [0x2f5a2a, 0x8ab84a])])]);
    scatter(old, 95, 2.9, 1.4, 2.6, MAT.tree); scatter(merge([[0, 0, .3, .16], [.17, .08, .2, .11], [-.13, .11, .16, .09]].flatMap(([x, z, h, r]) => [rod(V(x, -.05, z), V(x, h, z), r * .26, r * .2, 0xd8f0d0), P(DOME, 0x5affb0, V(x, h, z), V(r, r * .75, r), null, 2)])), 80, 2, .6, .79, MAT.base);
  }
  if (map.id === 'costa') { // costelas de navio, mastros com vela rasgada, algas e conchas
    const wd = (x, y, z) => tint.set(0x5c4230).multiplyScalar(.75 + .35 * Math.sin(z * 20 + y * 6)), ship = merge([tube([V(0, .5, -1.5), V(0, .02, -1), V(0, -.06, 0), V(0, .02, 1), V(0, .75, 1.6), V(0, 1.15, 1.5)], [.05, .08, .09, .08, .06, .04], wd, 22, 8), ...[0, 1, 2, 3, 4, 5].flatMap(i => [-1, 1].map(s => { const z = -1 + i * .4, w = .62 * Math.sin((i + 1) / 7 * Math.PI) + .1, h = (i * 5 % 3) * .16 + .35; return tube([V(0, 0, z), V(w * .8 * s, .1, z), V(w * s, h, z)], [.05, .045, .02], wd, 9, 7); })), ...[0, 1, 2].map(i => P(roundBox, wd, V(.5 + i * .03, .14 + i * .15, -.1), V(.05, .12, 1.5 - i * .3), [0, 0, -.25])), tube([V(0, 0, .1), V(.12, 1, .1), V(.3, 1.9, .05)], [.06, .05, .03], wd, 8, 8), rod(V(-.35, 1.42, .1), V(.8, 1.62, .08), .03, .03, 0x5c4230), cloak(.42, .3, 1.5, .8, .12, .3, 0xc8b8a0, 0x8a7a68).translate(.22, 0, 0)]);
    scatter(ship, 17, 3.4, 1.2, 1.9, MAT.base); scatter(merge([rod(V(0, -.1, 0), V(.16, 1.9, .05), .07, .04, 0x5c4230), rod(V(-.4, 1.35, .04), V(.55, 1.5, .06), .03, .025, 0x5c4230)]), 30, 2.9, .9, 1.5, MAT.base);
    scatter(merge([P(DOME, 0xf4d8c4, V(0, 0, 0), V(.2, .11, .16)), ...[-2, -1, 0, 1, 2].map(i => P(G_.ball, 0xe0a890, V(i * .07, .05, .1), V(.02, .05, .07))), P(G_.ball2, 0xffe8d8, V(.3, .03, .12), V(.09, .07, .07))]), 60, 1.9, .5, .79, MAT.base);
  }
  if (map.id === 'dunas') { // colunas de arenito, cactos e ossos
    const pil = merge([[0, 0, 1.7, .34], [.42, .16, 1, .24], [-.34, .2, .7, .2]].map(([x, z, h, r], i) => { const g = new THREE.CylinderGeometry(r * .72, r, h, 13, 12), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j), s = 1 + Math.sin(y * 17 + i) * .1 + (y > h * .4 ? .12 : 0); p.setX(j, p.getX(j) * s); p.setZ(j, p.getZ(j) * s); } return paint(weld(g.translate(x, h / 2 - .12, z)), (X, Y) => tint.set(0xc07a48).lerp(C3(0xf0c888), .5 + .5 * Math.sin(Y * 13))); })), cac = merge([tube([V(0, -.05, 0), V(0, .5, 0), V(0, 1.05, 0)], [.13, .15, .1], 0x5a8a4a, 8, 10), ...[-1, 1].map(s => tube([V(.08 * s, .4 + s * .08, 0), V(.32 * s, .42 + s * .08, 0), V(.34 * s, .8 + s * .08, 0)], [.07, .08, .06], 0x6a9a54, 10, 8)), ...Array.from({ length: 24 }, (_, i) => P(G_.cone, 0xfff0d0, V(Math.cos(i * 2.4) * .15, .1 + i * .038, Math.sin(i * 2.4) * .15), V(.008, .07, .008), [0, 0, Math.cos(i * 2.4) * -1.5])), P(G_.ball2, 0xff6a5a, V(0, 1.12, 0), .06)]);
    scatter(pil, 62, 2.9, 1.1, 2.5, MAT.stone); scatter(cac, 60, 2.5, .7, 1.15, MAT.base); scatter(merge([0, 1, 2, 3].flatMap(i => [-1, 1].map(s => tube([V(.05 * s, -.1, i * .3 - .45), V(.6 * s, .5, i * .3 - .5), V(.2 * s, 1.15 - i * .1, i * .3 - .3)], [.06, .06, .01], 0xf0e4c8, 12, 7)))), 16, 3, 1, 2, MAT.base);
  }
  if (map.id === 'ruinas' || map.id === 'salao') { // colunas inteiras e partidas; nas ruínas, arcos com hera; no salão, velas e espadas fincadas
    const sal = map.id === 'salao', st = C3(map.propCol), sd = st.clone().multiplyScalar(.7), col = h => [P(roundBox, sd, V(0, .05, 0), V(.62, .16, .62)), turn([[.24, .1], [.2, .2], [.18, h * .6], [.19, h]], 1, (x, y, z) => tint.copy(st).multiplyScalar(.84 + .16 * Math.sin(Math.atan2(z, x) * 12)), 0)], full = merge([...col(1.9), P(roundBox, sd, V(0, 1.96, 0), V(.56, .16, .56)), P(roundBox, st, V(0, 2.06, 0), V(.68, .08, .68))]), brk = merge([...col(.95), P(G_.rock, st, V(0, .97, 0), V(.17, .1, .17)), turn([[.18, 0], [.19, .8]], 1, st).rotateZ(1.45).translate(.9, .1, .3)]);
    scatter(full, 42, 2.9, 1, 1.9, MAT.stone); scatter(brk, 40, 2.6, .85, 1.5, MAT.stone);
    if (sal) { scatter(merge([[0, 0, .34], [.13, .06, .22], [-.1, .1, .27], [.02, -.13, .18]].flatMap(([x, z, h]) => [P(G_.cyl, 0xf4ecd8, V(x, h / 2, z), V(.045, h, .045)), P(G_.ball, 0xffc860, V(x, h + .05, z), V(.028, .06, .028), null, 2)])), 120, 1.9, .7, .79, MAT.base); scatter(merge([blade(BLADE, V(0, 1.25, 0), V(.05, -.2, 0), .03, .13, 0xa8b4d0, V(0, 0, 1), 1), rod(V(-.3, 1.27, 0), V(.3, 1.29, 0), .035, .035, 0xc8a24a), rod(V(0, 1.25, 0), V(-.02, 1.62, 0), .035, .03, 0x3a2c4a), P(G_.ball2, 0xc8a24a, V(-.02, 1.66, 0), .06)]), 26, 2.8, .9, 1.7, MAT.base); }
    else { const ar = merge([...[-1, 1].flatMap(s => col(1.35).map(g => g.translate(.72 * s, 0, 0))), tube(Array.from({ length: 9 }, (_, i) => V(Math.cos(i / 8 * 3.14) * .72, 1.35 + Math.sin(i / 8 * 3.14) * .66, 0)), [.17, .17, .17], st, 24, 8), ...Array.from({ length: 34 }, (_, i) => { const a = .3 + (i % 17) / 17 * 2.5, q = V(Math.cos(a) * .74, 1.38 + Math.sin(a) * .7, i % 2 ? .15 : -.15); return blade(LEAF, q, q.clone().add(V(FX.r(.2), -.22 - (i % 4) * .07, 0)), .05, .01, [0x3f7a3c, 0x9ad07a], V(0, 0, 1), 0); })]); scatter(ar, 17, 3.3, 1.1, 1.9, MAT.base); scatter(oak(), 34, 3, 1, 1.6, MAT.tree); }
  }
  if (map.id === 'canion') { // paredões em camadas, arcos de pedra e agulhas
    const cam = (x, y, z) => tint.set(0xa85a3a).lerp(C3(0xf0b888), smooth(-.2, .5, Math.sin(y * 9 + Math.sin(x * 2) * .4))), but = (x, z, r, h, k) => { const g = new THREE.CylinderGeometry(r * .8, r, h, 15, 14), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j), a = Math.atan2(p.getZ(j), p.getX(j)), q = 1 + Math.sin(y * 9 + k) * .07 + Math.sin(a * 5 + k) * .08; p.setX(j, p.getX(j) * q); p.setZ(j, p.getZ(j) * q); } return paint(weld(g.translate(x, h / 2 - .15, z)), cam); };
    scatter(merge([but(0, 0, .62, 1.5, 0), but(.6, .25, .4, .95, 2), but(-.55, .2, .34, .6, 4)]), 58, 3.3, 1.1, 2.4, MAT.stone); scatter(merge([but(0, 0, .2, 2.1, 1), P(G_.rock, cam, V(0, 2.05, 0), V(.36, .22, .34))]), 46, 2.8, .9, 1.7, MAT.stone);
    scatter(merge([tube([V(-.95, -.15, 0), V(-.85, .8, .04), V(-.35, 1.45, .02), V(.4, 1.42, -.03), V(.9, .75, 0), V(1, -.15, .05)], [.36, .27, .22, .22, .26, .34], cam, 30, 12)]), 13, 3.6, 1.2, 1.9, MAT.stone);
  }
  if (map.id === 'vulcao') { // colunas de basalto de seis lados e fendas acesas
    const bas = (x, y) => tint.set(0x2a2026).lerp(C3(0x6a5458), smooth(.1, 1.7, y)), hex = (x, z, h, r) => { const g = new THREE.CylinderGeometry(r, r * 1.02, h, 6).toNonIndexed(); g.computeVertexNormals(); return paint(g.translate(x, h / 2 - .12, z), bas); }, org = merge(Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .17 * Math.sqrt(i); return hex(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15, 1.75 - i * .1 + (i * 7 % 3) * .16, .165); }).concat([P(G_.ball2, 0xff6a1a, V(.1, .02, .1), V(.62, .07, .62), null, 2)]));
    scatter(org, 82, 2.9, 1, 2.1, MAT.base); scatter(merge(Array.from({ length: 7 }, (_, i) => hex(Math.cos(i * 2.4) * .16 * Math.sqrt(i), Math.sin(i * 2.4) * .16 * Math.sqrt(i), .5 - i * .05, .15))), 90, 2.1, .6, .79, MAT.base);
    scatter(merge([P(roundBox, 0x3a3440, V(0, .16, 0), V(.34, .34, .26)), P(roundBox, 0x55505e, V(0, .4, 0), V(.62, .16, .3)), P(G_.cone, 0x55505e, V(.42, .42, 0), V(.09, .28, .1), [0, 0, -1.57]), P(roundBox, 0xff8a30, V(-.05, .5, 0), V(.3, .04, .08), null, 2)]), 15, 2.5, .8, 1.2, MAT.base);
  }
  if (map.id === 'banquisa') { // blocos de gelo empilhados, ondas paradas no ar e barcos presos
    const ice = (x, y) => tint.set(0x2a7ab4).lerp(C3(0xd4f2ff), smooth(.1, 1.7, y)), wave = merge([0, 1, 2].map(i => tube([V(-.9 + i * .8, -.2, 0), V(-.82 + i * .8, .7 - i * .12, .05), V(-.45 + i * .8, 1.3 - i * .2, 0), V(-.02 + i * .8, 1.2 - i * .2, -.05), V(.08 + i * .8, .86 - i * .16, 0)], [.36, .32, .24, .14, .02], ice, 22, 10)).concat(Array.from({ length: 9 }, (_, i) => blade(CRYSTAL, V(-.3 + (i % 3) * .8, 1.2 - (i % 3) * .2, (i / 3 | 0) * .16 - .16), V(-.1 + (i % 3) * .8, .7 - (i % 3) * .1, (i / 3 | 0) * .18 - .18), .05, .05, [0xd8f4ff, 0x7ac8f0], V(0, 0, 1), 3))));
    scatter(wave, 38, 3.2, 1, 1.9, MAT.base); scatter(merge([[0, 0, .8, .62, .3], [.5, .3, .5, .45, 1.2], [-.4, .34, .62, .36, 2.1], [.05, .1, .55, .9, .8]].map(([x, z, w, h, a], i) => P(roundBox, i === 3 ? 0xf8fdff : ice, V(x, h * .5 - .1, z), V(w, h, w * .8), [.12 * (i % 2 ? 1 : -1), a, .16 * (i - 1.5)]))), 74, 2.5, .8, 1.5, MAT.base);
    const wd = 0x5a4232; scatter(merge([...[-1, 1].map(s => tube([V(0, .5, -.95), V(.26 * s, .2, -.5), V(.33 * s, .16, 0), V(.26 * s, .2, .5), V(0, .5, .95)], [.035, .04, .04, .04, .035], wd, 20, 7)), P(DOME, 0x6a4e3a, V(0, .16, 0), V(.3, .26, .8), [Math.PI, 0, 0]), rod(V(-.32, .2, .1), V(.32, .2, .1), .03, .03, 0x8a6a4a), rod(V(.05, .1, -.1), V(.75, .5, .3), .018, .018, 0x8a6a4a), P(DOME, 0xf4fafd, V(0, .16, -.35), V(.2, .1, .3))]), 15, 2.6, 1, 1.6, MAT.base);
  }
  if (map.id === 'fundo') { // cogumelos do tamanho de árvores, com lamelas acesas
    const cog = (c, d, g) => merge([[0, 0, 1.9, .95], [.72, .35, 1.1, .5], [-.6, .42, .75, .36]].flatMap(([x, z, h, r], q) => [tube([V(x, -.15, z), V(x + .07, h * .5, z + .03), V(x, h, z)], [r * .24, r * .13, r * .17], 0xe4dce8, 9, 11), P(DOME, (X, Y) => tint.set(c).lerp(C3(d), smooth(h, h + r * .7, Y)), V(x, h - .02, z), V(r, r * .68, r)), turn([[r * .16, h - .1], [r * .6, h - .01], [r, h]], 1, g, 0).translate(x, 0, z), ...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283; return blade(LEAF, V(x + Math.cos(a) * r * .18, h - .06, z + Math.sin(a) * r * .18), V(x + Math.cos(a) * r * .94, h, z + Math.sin(a) * r * .94), .012, .04, g, V(0, 1, 0), 2); }), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 2.4 + q, k = .25 + (i % 3) * .22; return P(G_.ball2, 0xf4f0ff, V(x + Math.cos(a) * k * r, h + Math.sqrt(1 - k * k) * r * .68, z + Math.sin(a) * k * r), V(r * .1, r * .045, r * .1)); })]));
    scatter(cog(0x5a3a9a, 0xb48aff, 0x7affe8), 54, 3.1, 1, 2, MAT.base); scatter(cog(0x1f7a86, 0x7ae0d0, 0xffb0e8), 40, 3.1, .9, 1.7, MAT.base); scatter(merge([[0, 0, .3, .16], [.17, .08, .2, .11], [-.13, .11, .16, .09]].flatMap(([x, z, h, r]) => [rod(V(x, -.05, z), V(x, h, z), r * .26, r * .2, 0xe8f0ff), P(DOME, 0x4ad8ff, V(x, h, z), V(r, r * .75, r), null, 2)])), 110, 1.9, .6, .79, MAT.base);
    scatter(merge(Array.from({ length: 5 }, (_, i) => { const a = i * 1.257, x = Math.cos(a) * .2, z = Math.sin(a) * .2; return [tube([V(x * .3, -.05, z * .3), V(x, .5, z), V(x * 1.5, .95 - i * .06, z * 1.5), V(x * 2.4, .84, z * 2.4), V(x * 2.3, .7, z * 2.3)], [.035, .03, .022, .016, .008], 0x2f7a78, 18, 7), P(G_.ball2, 0xffe08a, V(x * 2.3, .64, z * 2.3), .055, null, 2)]; }).flat()), 50, 2.3, .8, 1.3, MAT.base);
  }
  if (map.id === 'origem') { // monólitos com uma linha de luz e cascas de ovo do tamanho de casas
    const pd = (x, y) => tint.set(0x4a3c6a).lerp(C3(0xa898c8), smooth(0, 1.9, y)); scatter(merge([[0, 0, 2, .3, .04], [.55, .25, 1.2, .22, -.16], [-.5, .3, .85, .2, .2]].flatMap(([x, z, h, w, k]) => [P(roundBox, pd, V(x, h / 2 - .1, z), V(w * 1.6, h, w), [0, k * 3, k]), P(G_.octa, 0xffe09a, V(x - k * h * .3, h * .62, z + w * .52), V(.035, .24, .02), [0, 0, k], 2)])), 62, 3, 1, 1.9, MAT.base);
    const cas = (() => { const n = 34, m = 12, pos = [], idx = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * 6.283, top = 1.05 + Math.abs(((i * 5 % 9) / 9) - .5) * .7, y = j / m * top, r = .74 * Math.sqrt(Math.max(.05, 1 - ((y - .75) / 1.02) ** 2)); pos.push(Math.cos(a) * r, y - .12, Math.sin(a) * r); if (j < m && i < n) { const p = j * (n + 1) + i, q = p + n + 1; idx.push(p, q, p + 1, p + 1, q, q + 1, p, p + 1, q, p + 1, q + 1, q); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(idx); const h = g.toNonIndexed(); h.computeVertexNormals(); return paint(h, (x, y, z) => tint.set(0xc8b48c).lerp(C3(0xfff6e0), smooth(-.1, 1.2, y)).multiplyScalar(Math.sin(x * 17 + z * 13) * Math.sin(y * 15) > .72 ? .72 : 1)); })();
    scatter(merge([cas, P(G_.rock, 0xf4e8cc, V(1, .02, .3), V(.24, .08, .18), [.2, 1, .3]), P(G_.rock, 0xe0d0ac, V(.7, .02, .8), V(.16, .06, .14), [.3, 2, 0])]), 24, 3.2, 1, 2, MAT.base); scatter(shard([0x8a5ad8, 0xffe8b8]), 80, 2.2, .45, .79, MAT.base);
  }
  if (map.id === 'espelhos') { // espelhos de pé em molduras, cacos cravados no sal e montes brancos
    const ou = 0xd8a640, pr = (x, y) => tint.set(0x8ab4e8).lerp(C3(0xffffff), smooth(.3, 2, y)), quadro = (w, h, z) => [P(G_.cyl, pr, V(0, h / 2 + .3, z), V(w, .05, h / 2), [Math.PI / 2, 0, 0], 1), P(new THREE.TorusGeometry(1, .075, 9, 40).scale(w, h / 2, 1), ou, V(0, h / 2 + .3, z), 1, null, 1), ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return P(G_.ball2, 0xf0cc70, V(Math.cos(a) * w, h / 2 + .3 + Math.sin(a) * h / 2, z + .05), V(.075, .075, .05), null, 1); }), blade(LEAF, V(0, h + .26, z), V(0, h + .62, z), .16, .04, [ou, 0xfff0b0], V(0, 0, 1), 1)];
    scatter(merge([...quadro(.58, 1.75, 0), ...[-1, 1].map(s => tube([V(.5 * s, .7, 0), V(.62 * s, .25, .12), V(.72 * s, -.1, .3)], [.05, .045, .06], ou, 12, 8))]), 44, 3, 1, 1.75, MAT.base);
    const caco = [[0x5a90d8, 0xffffff], [0xa07ae0, 0xffe8ff]]; for (const k of [0, 1]) scatter(merge([[0, 0, 1.7, .22, .1], [.32, .1, 1.05, .16, .35], [-.3, .14, 1.25, .18, -.3], [.08, .32, .7, .13, .1]].map(([x, z, h, w, d]) => blade(CRYSTAL, V(x, -.1, z), V(x + d, h, z - .1), w, .05, caco[k], V(0, 0, 1), 1))), k ? 34 : 48, 2.8, .9, 1.9, MAT.base);
    scatter(merge([[0, 0, .5, .24], [.4, .16, .34, .17], [-.36, .2, .3, .14]].map(([x, z, r, h]) => P(DOME, (X, Y) => tint.set(0xb8c4dc).lerp(C3(0xffffff), smooth(0, .2, Y)), V(x, -.03, z), V(r, h, r * .8)))), 110, 2, .7, .79, MAT.base); scatter(shard([0x6aa0e0, 0xffffff]), 70, 2.1, .4, .78, MAT.base);
  }
  if (map.id === 'nuvens') { // nuvens encalhadas, colunas do templo do céu e cata-ventos
    const nv = (x, y) => tint.set(0xa8c0e0).lerp(C3(0xffffff), smooth(-.1, .7, y)), nuv = merge([[0, .28, 0, .62], [.66, .2, .1, .46], [-.64, .22, .06, .5], [.3, .52, -.12, .46], [-.28, .5, -.1, .42], [1.08, .1, .04, .3], [-1.08, .1, .1, .32], [.1, .14, .42, .44]].map(([x, y, z, r]) => P(G_.ball2, nv, V(x, y, z), V(r, r * .78, r * .86))));
    scatter(nuv, 70, 3.1, .95, 1.9, MAT.base); scatter(nuv, 60, 2.3, .4, .79, MAT.base); scatter(oak(), 34, 3, 1.1, 1.7, MAT.tree);
    const mr = (x, y) => tint.set(0xb8b0a8).lerp(C3(0xfff8ec), smooth(0, 1.8, y)); scatter(merge([P(roundBox, mr, V(0, .04, 0), V(.72, .24, .72)), turn([[.27, .1], [.24, .3], [.225, 1.5], [.24, 1.7]], 1, mr, .06), P(roundBox, mr, V(0, 1.78, 0), V(.62, .16, .62)), P(new THREE.TorusGeometry(.24, .035, 8, 28).rotateX(Math.PI / 2), 0xe2b13c, V(0, 1.62, 0), 1, null, 1), P(G_.rock, mr, V(.7, .1, .3), V(.24, .2, .22))]), 26, 3, 1, 1.7, MAT.base);
    scatter(merge([rod(V(0, -.1, 0), V(0, 1.9, 0), .05, .035, 0x8a5a34), P(G_.ball2, 0xe2b13c, V(0, 1.9, .12), .075, null, 1), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283; return blade(LEAF, V(Math.cos(a) * .07, 1.9 + Math.sin(a) * .07, .13), V(Math.cos(a) * .62, 1.9 + Math.sin(a) * .62, .2), .15, .02, i % 2 ? [0xd8402a, 0xff8a5a] : [0xf0e4c8, 0xffffff], V(-Math.sin(a), Math.cos(a), .8), 0); })]), 20, 2.9, 1, 1.5, MAT.base);
  }
  if (map.id === 'relogio') { // árvores de outono, engrenagens meio enterradas e ampulhetas
    const arv = (a, b, c) => merge([tube([V(0, -.1, 0), V(.05, .45, .02), V(-.03, .95, 0)], [.14, .085, .055], 0x5a3a2a, 8, 9), tube([V(0, .6, 0), V(.26, .9, .08), V(.42, 1.1, .1)], [.05, .035, .015], 0x5a3a2a, 7, 7), ...[[0, 1.2, 0, .5], [.38, 1, .1, .35], [-.36, 1.04, .14, .37], [.05, 1, -.36, .34], [-.05, .96, .4, .33], [.1, 1.56, .02, .32]].map(([x, y, z, r], i) => paint(lumpy(new THREE.SphereGeometry(r, 16, 12), .13, 9 / r * .5, i * 3).translate(x, y, z), (X, Y) => tint.set(i % 2 ? a : b).multiplyScalar(.5 + .75 * smooth(.6, 1.75, Y)))), ...leaves(170, 0, 1.2, 0, .58, .5, .54, .17, [b, c])]);
    scatter(arv(0xd8602a, 0xb8441c, 0xffb04a), 70, 3, 1.15, 1.95, MAT.tree); scatter(arv(0xe0a030, 0xc88420, 0xffe07a), 52, 3, 1.1, 1.8, MAT.tree); scatter(arv(0xa8342a, 0x8a2420, 0xf07a4a), 30, 3, 1, 1.7, MAT.tree);
    const br = (x, y) => tint.set(0x6a4a2a).lerp(C3(0xd8a050), smooth(0, 1.4, y)); scatter(merge([P(new THREE.TorusGeometry(.72, .13, 9, 36), br, V(0, .5, 0), 1, [0, 0, 0], 1), P(G_.cyl, br, V(0, .5, 0), V(.2, .26, .2), [Math.PI / 2, 0, 0], 1), ...[0, 1, 2].map(i => { const a = i * 1.047; return rod(V(-Math.cos(a) * .7, .5 - Math.sin(a) * .7, 0), V(Math.cos(a) * .7, .5 + Math.sin(a) * .7, 0), .06, .06, br); }), ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283; return P(roundBox, br, V(Math.cos(a) * .9, .5 + Math.sin(a) * .9, 0), V(.2, .17, .22), [0, 0, a], 1); })]).rotateX(-.22), 28, 2.9, .9, 1.7, MAT.base);
    scatter(merge([...[.02, 1.42].map(y => P(G_.cyl, 0x8a5a34, V(0, y, 0), V(.42, .1, .42))), ...[0, 1, 2].map(i => rod(V(Math.cos(i * 2.1) * .34, .05, Math.sin(i * 2.1) * .34), V(Math.cos(i * 2.1) * .34, 1.4, Math.sin(i * 2.1) * .34), .035, .035, 0xa87040)), turn([[.02, .08], [.27, .14], [.26, .42], [.05, .72], [.26, 1.02], [.27, 1.3], [.02, 1.36]], 1, (x, y) => tint.set(y < .4 || y > .98 && y < 1.12 ? 0xf0c060 : 0xd8ecf0), 0, 1)]), 20, 2.7, .8, 1.35, MAT.base);
  }
  if (map.id === 'meianoite') { // casas de telhado alto com a janela acesa, postes e ciprestes
    const casa = (w, h, t) => merge([P(roundBox, (x, y) => tint.set(0x3a3a5c).lerp(C3(0x6a6a94), smooth(0, h, y)), V(0, h / 2 - .1, 0), V(w, h, w * .9)), ...[-1, 1].map(s => P(roundBox, (x, y) => tint.set(t).multiplyScalar(.7 + .5 * smooth(h * .9, h + w, y)), V(w * .3 * s, h + w * .36, 0), V(w * .86, .09, w * 1.12), [0, 0, -s * .92])), P(G_.cone, 0x5a5a82, V(0, h + w * .28, 0), V(w * .5, w * .6, w * .42)), P(roundBox, 0x2a2438, V(-w * .22, .22, w * .455), V(w * .24, .56, .03)), ...[[w * .2, h * .6], [-w * .22, h * .8], [0, h + w * .22]].flatMap(([x, y], i) => [P(roundBox, 0xffc860, V(x, y, w * (i > 1 ? .43 : .455)), V(w * .19, w * .23, .03), null, 2), P(roundBox, 0x2a2438, V(x, y, w * (i > 1 ? .45 : .475)), V(.022, w * .24, .012)), P(roundBox, 0x2a2438, V(x, y, w * (i > 1 ? .45 : .475)), V(w * .2, .022, .012))]), P(roundBox, 0x4a4660, V(w * .3, h + w * .62, -.05), V(.15, .5, .15)), rod(V(0, h + w * .72, w * .5), V(0, h + w * 1.02, w * .62), .025, .008, 0xc8a060)]);
    scatter(casa(1.05, 1, 0x7a3a4a), 34, 3.3, 1, 1.6, MAT.base); scatter(casa(.9, 1.5, 0x3a5a7a), 30, 3.3, 1, 1.5, MAT.base);
    scatter(merge([rod(V(0, -.1, 0), V(0, 1.55, 0), .05, .035, 0x2c2a3a), tube([V(0, 1.5, 0), V(.12, 1.66, 0), V(.28, 1.62, 0)], [.03, .026, .02], 0x2c2a3a, 9, 7), P(G_.cone, 0x2c2a3a, V(.28, 1.56, 0), V(.13, .12, .13)), P(G_.ball2, 0xffd070, V(.28, 1.42, 0), V(.09, .12, .09), null, 2), P(G_.cyl, 0x2c2a3a, V(.28, 1.29, 0), V(.09, .03, .09))]), 40, 2.4, .9, 1.2, MAT.base);
    scatter(merge([rod(V(0, -.1, 0), V(0, .4, 0), .07, .05, 0x3a2c30), paint(lumpy(new THREE.SphereGeometry(1, 16, 14), .07, 5, 3).scale(.34, 1.05, .34).translate(0, 1.2, 0), (x, y) => tint.set(0x14203c).lerp(C3(0x3f5a86), smooth(.3, 2.1, y)))]), 60, 2.9, 1, 1.7, MAT.tree);
  }
  if (map.id === 'alvorada') { // girassóis gigantes, pedras do sol e raios de pedra dourada
    const gira = (k, c1, c2) => { const X = .12, Y = 1.62, Z = .16, n = V(0, .35, 1).normalize(), u = V(1, 0, 0), v = n.clone().cross(u); return merge([tube([V(0, -.1, 0), V(.06, .8, -.05), V(X, Y, .04)], [.07, .055, .05], 0x5a7a2c, 12, 9), ...[[.5, .5], [.9, -.46], [.32, -.42]].map(([y, d]) => blade(LEAF, V(.03, y, 0), V(.03 + d, y + .16, .12), .16, .02, [0x3f6a24, 0xa8c050], V(0, 1, .2), 0)), ...Array.from({ length: 34 }, (_, i) => { const a = i / 17 * 6.283 + (i > 16 ? .18 : 0), d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)), p = V(X, Y, Z); return blade(LEAF, p.clone().addScaledVector(d, .2), p.clone().addScaledVector(d, i > 16 ? .54 : .66).addScaledVector(n, i > 16 ? .1 : 0), .1, .014, [c1, c2], n, 0); }), P(G_.ball2, (x, y, z) => tint.set(0x5a2c14).lerp(C3(0x9a5a24), .5 + .5 * Math.sin(x * 60) * Math.sin(y * 60)), V(X, Y, Z), V(.27, .27, .12), [-.35, 0, 0])]); };
    scatter(gira(1, 0xf08a14, 0xffe060), 86, 2.8, 1, 1.75, MAT.base); scatter(gira(2, 0xd84a20, 0xffb04a), 30, 2.8, .9, 1.4, MAT.base);
    const pd = (x, y) => tint.set(0x7a4a4a).lerp(C3(0xffd898), smooth(0, 1.7, y)); scatter(merge([P(G_.cyl, pd, V(0, .86, 0), V(.82, .2, .82), [Math.PI / 2 - .15, 0, 0]), P(new THREE.TorusGeometry(.6, .045, 8, 34), 0xffd060, V(0, .87, .12), 1, [-.15, 0, 0], 2), P(G_.ball2, 0xffe08a, V(0, .87, .11), V(.2, .2, .05), [-.15, 0, 0], 2), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283; return P(roundBox, 0xffc040, V(Math.cos(a) * .4, .87 + Math.sin(a) * .4, .12), V(.2, .045, .03), [0, 0, a], 2); }), P(G_.rock, pd, V(-.6, .05, .1), V(.34, .26, .3)), P(G_.rock, pd, V(.62, .02, -.05), V(.3, .22, .3))]), 24, 3, 1, 1.7, MAT.base);
    scatter(merge([[0, 0, 2, .28, 0], [.42, .15, 1.3, .22, -.2], [-.4, .1, 1.5, .22, .18]].map(([x, z, h, w, k]) => blade(CRYSTAL, V(x, -.12, z), V(x - k * h * .6, h, z - .1), w, w, [0x7a3a3a, 0xf0a860], V(0, 0, 1), 0))), 40, 3, .9, 1.7, MAT.base); scatter(shard([0xc05a18, 0xffc050]), 40, 2.2, .45, .79, MAT.base);
  }
  if (!snow && !map.hotPool && !['dunas', 'canion', 'origem', 'espelhos', 'nuvens', 'alvorada'].includes(map.id)) { const im = new THREE.InstancedMesh(reed(), repetido(MAT.tree), pools.length * 12), m = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0; for (const p of pools) for (let i = 0; i < 12; i++) { if (R() < .35) continue; const a = R() * 6.28, r = p.r * (1.02 + R() * .22), x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, s = .6 + R() * .5; if (dist(x, z) < 1.7) continue; q.setFromEuler(new THREE.Euler(0, R() * 6, 0)); im.setMatrixAt(k++, m.compose(V(x, height(x, z) - .04, z), q, V(s, s, s))); } im.count = k; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im); }

  // Capim (e flores): milhares de tufos instanciados que balançam ao vento
  const tuft = (n, h, w, tipC) => { const pos = [], nor = [], col = [], uv = [], sf = [], idx = []; for (let i = 0; i < n; i++) { const a = i * 2.4, r = .1 + (i % 3) * .06, x = Math.cos(a) * r, z = Math.sin(a) * r, dx = Math.cos(a + 1.5) * w, dz = Math.sin(a + 1.5) * w, H = h * (.7 + (i % 4) * .13), ox = Math.cos(a) * H * .4, oz = Math.sin(a) * H * .4, b = pos.length / 3;
    pos.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x - dx * .7 + ox * .35, H * .55, z - dz * .7 + oz * .35, x + dx * .7 + ox * .35, H * .55, z + dz * .7 + oz * .35, x + ox, H, z + oz); idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    for (let k = 0; k < 5; k++) { nor.push(0, 1, 0); uv.push(0, 0); sf.push(0); tint.setScalar([.5, .5, .85, .85, 1.25][k]); if (k === 4 && tipC) tint.multiply(C3(tipC)); tint.toArray(col, col.length); } }
    const g = new THREE.BufferGeometry(); for (const [nm, ar, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2], ['surf', sf, 1]]) g.setAttribute(nm, new THREE.Float32BufferAttribute(ar, s)); g.setIndex(idx); return g; };
  const cfg = { serra: [15000, .34, 1.1, null], pico: [3500, .24, .9, 0xffffff], cratera: [3000, .26, 1.1, 0xffa060], pantano: [13000, .42, 1.15, null], fortaleza: [5000, .26, 1, null], cume: [9000, .32, 1.1, 0xffe0b0], gruta: [6500, .3, 1.15, 0x9af0ff], covil: [3200, .3, 1, 0xd8b0a0], floresta: [13500, .42, 1.1, null], costa: [6500, .36, 1.1, 0xf0e8b0], dunas: [1500, .3, 1, 0xf0d890], ruinas: [9500, .3, 1.1, null], salao: [6000, .28, 1.15, 0xc0d8ff], canion: [3600, .32, 1.05, 0xffe0a0], vulcao: [1400, .22, 1.1, 0xff9050], banquisa: [2200, .22, .9, 0xffffff], fundo: [11000, .38, 1.25, 0x8affe0], origem: [7500, .3, 1.2, 0xffe8b0], espelhos: [2600, .26, 1, 0xffffff], nuvens: [12500, .36, 1.15, null], relogio: [9000, .32, 1.1, 0xffd890], meianoite: [6500, .32, 1.15, 0xa8b8ff], alvorada: [9500, .34, 1.15, 0xffe0a0] }[map.id], grass = [];
  const sow = (g, count, ok, colour) => {
    const im = new THREE.InstancedMesh(g, GRASS, count), m = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(); let k = 0;
    for (let t = 0; t < count * 4 && k < count; t++) {
      const x = R() * 60 - 32, z = R() * 42 - 21; if (!ok(x, z) || inCave(x, z, -.5) || Math.hypot(x - nest.x, z - nest.z) < 2.7 || dist(x, z) < 1.75 + R() * .5) continue; const y = height(x, z); if (y > 5 || pools.some(p => Math.hypot(p.x - x, p.z - z) < p.r * 1.12) || perches.some(p => Math.hypot(p.x - x, p.z - z) < 1.3) || Math.abs(height(x + .3, z) - y) + Math.abs(height(x, z + .3) - y) > .28) continue;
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
  for (let i = 0; i < 10; i++) { const e = mesh(EGG, EGGMAT[i % EGGMAT.length]), a = i * 2.4, r = i ? .38 + (i % 3) * .28 : 0; e.position.set(Math.cos(a) * r, .38, Math.sin(a) * r); e.rotation.set(R() * .4 - .2, 0, R() * .4 - .2); ng.add(e); eggs.push(e); }

  // Toca dos invasores: gruta escura (ou portão do castelo) de onde eles saem e para onde fogem com os ovos
  const cave = new THREE.Group(), castle = map.id === 'fortaleza', RX = 2.2, RY = 4.3, BACK = -2, dark = C3(map.hotPool ? 0x1c0603 : 0x060409), torches = [], SL = castle ? 0 : .5; // SL: a boca inclina para trás e fica visível de cima
  cave.position.copy(mouth); cave.lookAt(ahead.x, 0, ahead.z);
  const arch = (a, k = 1) => [Math.cos(a) * RX * k, Math.sin(a) * RY * k], deco = [];
  { // fundo escuro que esconde quem ainda está lá dentro
    const p = [0, 1, -SL], ix = [], n = 28; for (let j = 0; j <= n; j++) { const [x, y] = arch(-.3 + j / n * (Math.PI + .6), 1.12); p.push(x, y, -y * SL); if (j) ix.push(0, j, j + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: dark, side: THREE.DoubleSide, fog: false })); m.position.z = BACK; cave.add(m);
  }
  if (!castle) {
    const rc = C3(map.col.rock), cap = C3(snow ? 0xf4f9fd : map.hotPool ? 0x4a3038 : map.col.high).lerp(C3(map.col.low), snow || map.hotPool ? 0 : .5), n = 72, pos = [], uv = [], idx = [];
    // [avanço, folga além do arco, quanto a rocha é irregular]
    const prof = [[BACK - .2, .05, 0], [-1.3, 0, .1], [-.6, -.02, .16], [-.1, .06, .2], [.22, .3, .28], [.25, .62, .4], [-.05, 1, .5], [-.7, 1.45, .6], [-1.7, 1.8, .7], [-2.9, 1.95, .75], [-4.1, 1.7, .7], [-5.2, .9, .6], [-6, -.4, .4], [-6.3, -1.9, 0]];
    prof.forEach(([z, out, k], i) => { for (let j = 0; j <= n; j++) {
      const a = -.32 + j / n * (Math.PI + .64), c = Math.cos(a), t = Math.sin(a), w = (fbm(c * 1.7 + 5 + seed, t * 1.7 + z * .55) - .5) * 3.6 * k + Math.abs(Math.sin(a * 4.5 + z * .8 + seed)) * .42 * k, q = out + w;
      pos.push(c * (RX + q * 1.05), t * (RY + q * .72) - (k > .5 ? .25 : 0), z - Math.max(0, t) * RY * SL * (i > 9 ? 1 - (i - 9) / 5 : 1) + (noise(c * 3 + 7, t * 3 + z) - .5) * k * .8); uv.push(0, 0);
    } });
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < n; j++) { const p = i * (n + 1) + j, q = p + n + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); weld(g); const nr = g.attributes.normal, col = new Float32Array(pos.length), sf = new Float32Array(pos.length / 3);
    for (let i = 0; i < pos.length / 3; i++) { const z = pos[i * 3 + 2], y = pos[i * 3 + 1], ins = i < 4 * (n + 1); tc.copy(rc).multiplyScalar(.62 + .3 * smooth(0, 5, y)); if (ins) tc.lerp(dark, smooth(.1, BACK + .3, z + Math.max(0, y) * SL)); else { const u = fbm(pos[i * 3] * .9 + 11, z * .9 + y * .5); tc.multiplyScalar(.72 + .6 * u).lerp(cap, smooth(.5, .85, nr.getY(i)) * smooth(1, 3.5, y) * (snow ? .95 : smooth(.42, .62, u) * .8)); } tc.toArray(col, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('surf', new THREE.BufferAttribute(sf, 1)); deco.push(g);
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, k = .3 + R() * .5, z = .7 - (i >> 1) * .62; deco.push(P(G_.rock, (x, y) => tc.copy(rc).multiplyScalar(.6 + .25 * smooth(0, 1.4, y)).lerp(cap, smooth(.5, 1.1, y) * .4), V(s * (RX + .55 + R() * .8 + (i >> 1) * .15), k * .35, z), V(k * 1.15, k, k), [i, i * 2, 0])); }
    for (let i = 0; i < 9; i++) { const a = .35 + i * .3, k = .55 + R() * .6, z = -1.5 - (i % 3) * 1.1 - Math.sin(a) * 1.6; deco.push(P(G_.rock, (x, y, zz) => tc.copy(rc).multiplyScalar(.6 + .35 * fbm(x * 1.3, zz * 1.3)).lerp(cap, snow ? .75 : .12), V(Math.cos(a) * (RX + 1.75), Math.sin(a) * (RY + 1.15), z), V(k * 1.3, k * .9, k), [i, i * 2, i * .5])); } // blocos no alto
    const M2 = []; // enfeites de cada região
    if (snow) for (let i = 0; i < 13; i++) { const [x, y] = arch(.45 + i * .188), l = .35 + (i * 7 % 5) * .16; M2.push(blade(CRYSTAL, V(x, y + .12, .12), V(x, y - l, .2), .09, .09, [0xf4fcff, 0x8fd0f0], V(0, 0, 1), 3)); }
    else if (map.hotPool) for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, a = .5 + (i >> 1) * .22, [x, y] = arch(s > 0 ? a : Math.PI - a, 1.2); M2.push(blade(CRYSTAL, V(x, y, -.1), V(x * 1.3, y + .55 + (i % 3) * .2, .25), .13, .13, [0xc4380a, 0xffc04a], V(0, 0, 1), 2)); }
    else for (let i = 0; i < 15; i++) { const [x, y] = arch(.35 + i * .174, 1.06), l = (map.id === 'pantano' ? .8 : .45) + (i * 5 % 4) * .2; M2.push(tube([V(x, y + .25, .3), V(x + .05, y - l * .5, .4), V(x, y - l, .34)], [.035, .028, .01], 0x4a6a2a, 6, 5)); for (let k = 1; k < 5; k++) M2.push(blade(TUFT, V(x, y + .1 - l * k / 5, .38), V(x + (k % 2 ? .2 : -.2), y - .06 - l * k / 5, .48), .06, .015, [0x4f7a2c, 0x9cc452], V(0, 0, 1), 0)); }
    if (M2.length) { const g = merge(M2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - p.getY(i) * SL + .12); cave.add(mesh(g, MAT.base)); }
  } else {
    const st = 0x6a6d78, dk = 0x4a4c58, sh = new THREE.Shape(), ho = new THREE.Path(); sh.moveTo(-3.3, -1); sh.lineTo(3.3, -1); sh.lineTo(3.3, 6); sh.lineTo(-3.3, 6); sh.closePath(); // parede com vão em arco
    ho.moveTo(-RX, -.8); for (let i = 0; i <= 24; i++) { const [x, y] = arch(Math.PI * (1 - i / 24)); ho.lineTo(x, y); } ho.lineTo(RX, -.8); ho.closePath(); sh.holes.push(ho);
    deco.push(paint(new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 3, curveSegments: 24 }).translate(0, 0, -4), (x, y, z) => tc.set(st).lerp(dark, Math.abs(x) < RX + .05 && y < RY + .05 ? smooth(0, BACK, z) * .9 : 0)));
    for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI, [x, y] = arch(a, 1.07); deco.push(P(roundBox, i % 2 ? dk : 0x80838e, V(x, y, .16), V(.5, .62, .22), [0, 0, a])); }
    for (let i = 0; i < 6; i++) deco.push(P(roundBox, dk, V(-2.75 + i * 1.1, 6.35, -.35), V(.6, .75, .45)), P(roundBox, dk, V(-2.75 + i * 1.1, 6.35, -3.7), V(.6, .75, .45)));
    const bars = []; for (let i = -4; i <= 4; i++) { const x = i * .46, y = Math.sqrt(1 - (x / RX) ** 2) * RY; bars.push(rod(V(x, y + .1, -.7), V(x, y - .5, -.7), .055, .055, 0x3c4152), P(G_.cone, 0x3c4152, V(x, y - .62, -.7), V(.08, .3, .08), [Math.PI, 0, 0])); } cave.add(mesh(merge(bars), MAT.base)); // grade erguida
  }
  // Caveira, bandeiras e tochas do Caçador na entrada
  const sy = castle ? 5.25 : RY + .55, fz = castle ? .25 : .75 - (RY + .55) * SL, sg = [P(G_.ball, 0xeee6d2, V(0, sy, fz), V(.42, .44, .36)), P(G_.ball, 0xd8ceb6, V(0, sy - .34, fz + .08), V(.24, .2, .24)), ...[-1, 1].flatMap(s => [P(G_.ball, 0x1c1014, V(.16 * s, sy + .03, fz + .28), V(.11, .13, .1)), ...horn(V(.3 * s, sy + .2, fz), V(s, .35, 0).normalize(), .8, .13, 0xeee6d2)])];
  for (const s of [-1, 1]) {
    const x = s * (RX + .5), z = 1.15, h = 2.1; sg.push(rod(V(x, -.3, z), V(x, h, z), .1, .08, 0x5b3d2a), P(G_.cyl, 0x3c4152, V(x, h + .1, z), V(.19, .3, .19)), P(G_.ball, 0xffa02c, V(x, h + .34, z), V(.15, .24, .15), null, 2)); torches.push(cave.localToWorld(V(x, h + .4, z)));
    const fx = s * (RX + (castle ? .55 : 1.3)), fy = castle ? 3.4 : 0; if (!castle) { sg.push(rod(V(fx, -.3, .75), V(fx, 4.3, .75), .08, .06, 0x5b3d2a), rod(V(fx - .5, 4.05, .75), V(fx + .5, 4.05, .75), .05, .05, 0x5b3d2a), P(roundBox, 0x9c1f33, V(fx, 3.25, .8), V(.8, 1.5, .06))); }
  }
  const cm = mesh(merge(deco), MAT.stone); cm.receiveShadow = true; cave.add(cm, mesh(merge(sg), MAT.base)); if (!map.vila) root.add(cave);
  let queen = null, chains = null;
  if (castle && !map.vila) { // a Rainha acorrentada e, na fortaleza, as muralhas
    const st = 0x6a6d78, dk = 0x4a4c58, T = [], tower = (x, z, r, h) => { T.push(P(G_.cyl, st, V(x, h / 2 - 1, z), V(r, h + 2, r)), P(G_.cyl, dk, V(x, h + .1, z), V(r * 1.18, .5, r * 1.18)), P(new THREE.ConeGeometry(1, 1, 20), 0x5a1f2c, V(x, h + 1.9, z), V(r * 1.15, 2.4, r * 1.15))); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; T.push(P(roundBox, st, V(x + Math.sin(a) * r * 1.1, h + .55, z + Math.cos(a) * r * 1.1), V(.34, .5, .34))); } for (let i = 0; i < 3; i++) T.push(P(roundBox, 0xff7a2a, V(x + (i - 1) * r * .45, h * .6 + (i % 2) * .7, z + r * .93), V(.16, .42, .1), null, 2)); T.push(P(roundBox, 0x9c1f33, V(x, h * .35, z + r * 1.0), V(.6, 1.7, .06))); };
    if (castle) { tower(-3.6, -1, 1.35, 6.4); tower(3.6, -1, 1.35, 6.4); tower(-9.5, -2, 1.6, 8); tower(9.5, -2, 1.6, 8);
    for (const s of [-1, 1]) { T.push(P(roundBox, st, V(s * 6.5, 1.6, -1.4), V(5.4, 5.4, 1.3))); for (let i = 0; i < 6; i++) T.push(P(roundBox, dk, V(s * (4.6 + i * .8), 4.6, -.9), V(.42, .6, .4))); }
    const cs = mesh(merge(T), MAT.stone); cs.position.copy(cave.position); cs.rotation.copy(cave.rotation); root.add(cs); }
    queen = dragonModel('queen', 4); const qx = -15.5, qz = -12.6, qy = height(qx, qz) + .6; queen.root.position.set(qx, qy, qz); queen.root.rotation.y = .7; queen.root.scale.setScalar(1.35); root.add(queen.root);
    const R0 = [], base = mesh(P(G_.cyl, dk, V(0, -.6, 0), V(2.1, 1.3, 2.1))); base.position.set(qx, qy, qz); root.add(base); for (const [x, z] of [[-1.9, 1.3], [1.9, 1.3], [-1.9, -1.5], [1.9, -1.5]]) { R0.push(P(G_.cyl, 0x3c4152, V(x, .8, z), V(.12, 2.8, .12))); for (let i = 0; i < 9; i++) { const k = i / 8, p = V(x, 2, z).lerp(V(x * .28, .9, z * .3), k); p.y -= Math.sin(k * Math.PI) * .35; R0.push(P(new THREE.TorusGeometry(.12, .035, 6, 12), 0x9aa3ad, p, 1, [i % 2 * 1.57, .5, 0])); } }
    const rm = chains = mesh(merge(R0)); rm.position.set(qx, qy, qz); root.add(rm);
  }

  return { root, map, len, torches, was, water, grass, mask, queen, chains, at, height, perches, pools, nest, eggs,
    dispose() { root.traverse(o => { if (o.geometry && o.geometry !== EGG) o.geometry.dispose(); }); mask.dispose(); groundMat.dispose(); pm.dispose(); } };
}
const GRASS = objectMaterial({ side: THREE.DoubleSide, roughness: .9, envMapIntensity: .3 }, '.28');
{ const old = GRASS.onBeforeCompile; GRASS.onBeforeCompile = s => { old(s); s.fragmentShader = s.fragmentShader.replace(GLSL.rim, ''); add(s, 'fragmentShader', 'normal_fragment_begin', 'normal=normalize(vNormal);'); }; GRASS.customProgramCacheKey = () => 'grass'; }
