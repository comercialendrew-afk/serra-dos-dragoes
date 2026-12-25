// Dragões: cada espécie tem anatomia própria (BODY), cores próprias (SKIN) e cinco formas (FORM).
// Aparência por espécie. forms = as cinco formas, do filhote ao lendário: [corpo, costas, barriga, asa, base da asa]
const SKIN = {
  fire: { horn: 0x33201f, eye: 0xffd23c, glow: 0xff7a1c, rough: .5, kind: 0, forms: [[0xe39a62, 0xa8644a, 0xffe6c0, 0xf0b088, 0xb06a50], [0xe2602e, 0x96301c, 0xffd08a, 0xf08a48, 0x9a3a22], [0xd2301a, 0x74100f, 0xffb84f, 0xf2662a, 0x8a1c14], [0xb4141a, 0x3f0b10, 0xffa02e, 0xe8421a, 0x5a0c12], [0x8a0e16, 0x22070b, 0xff8a1e, 0xff5216, 0x3a070c]] },
  poison: { horn: 0xe8dcb8, eye: 0xff4fa0, glow: 0xa8ff2a, rough: .4, kind: 1, forms: [[0xa6cc84, 0x7a8f60, 0xf4f2c8, 0xc6b0d2, 0x8a7a9a], [0x74b04a, 0x5a5a80, 0xe6e39a, 0xac80c8, 0x5f4a80], [0x4f9c34, 0x4b2f78, 0xdcd970, 0x9a56c4, 0x3f2468], [0x1f8a4a, 0x3a1668, 0xc8f04a, 0x8a2fd0, 0x2a1050], [0x146a4c, 0x260d50, 0xb4ff3a, 0x7a24cc, 0x1c0a3c]] },
  ice: { horn: 0xdff6ff, eye: 0x2bffe6, glow: 0x6fe8ff, rough: .3, kind: 2, forms: [[0xcfe6ee, 0x9fbdd2, 0xffffff, 0xdaf0f6, 0x9cc4dc], [0xa8d6ea, 0x6a9cc8, 0xf6fcff, 0xc0ecf8, 0x6aaad8], [0x86c6e8, 0x3a70b4, 0xf4fcff, 0xaeeaf9, 0x3f8fd0], [0x5aa8e4, 0x1d4896, 0xf0fbff, 0x8adfff, 0x1c5ab4], [0x3f86e0, 0x12286e, 0xf0fcff, 0x66d4ff, 0x1a44ae]] },
  twin: { horn: 0x3a2a3a, eye: 0xffe27a, glow: 0xff7a1c, glow2: 0x6fe8ff, rough: .42, kind: 5, forms: null },
  thunder: { horn: 0xf4efe0, eye: 0x7ae0ff, glow: 0xffe25a, rough: .36, kind: 3, forms: [[0xdcc692, 0x9a8a70, 0xfff4d0, 0xbcc8da, 0x8a94a8], [0xd8ac4a, 0x6a6a80, 0xfff0b8, 0x8aa4d4, 0x56688e], [0xe0a020, 0x2a3a74, 0xfff0a0, 0x4a7ae0, 0x22346e], [0xf0a800, 0x18225c, 0xfff6b0, 0x2a5af0, 0x141c54], [0xffb200, 0x101648, 0xffffff, 0x2a6aff, 0x0e1444]] },
  night: { horn: 0xb9a4ff, eye: 0xd9b8ff, glow: 0xa078ff, rough: .3, kind: 4, forms: [[0x6f6896, 0x4b4672, 0xb0a6cc, 0x8478ac, 0x504a76], [0x524a7c, 0x332c58, 0x8a7cb4, 0x685a9c, 0x3a3262], [0x3a3064, 0x1f183e, 0x6a5a9e, 0x54408c, 0x261c48], [0x2a2056, 0x120d2a, 0x5a44a0, 0x46309a, 0x1a1238], [0x1c1546, 0x0b0820, 0x5a3cc0, 0x4a2cba, 0x140c30]] },
};
SKIN.queen = { horn: 0xffe08a, eye: 0x7af0ff, glow: 0xffd890, rough: .3, kind: 0, forms: Array(5).fill([0xf4ecdc, 0xd0a040, 0xffffff, 0xffe2a0, 0xc88a30]) };
SKIN.twin.forms = SKIN.fire.forms.map((f, i) => f.map((c, k) => C3(c).lerp(C3(SKIN.ice.forms[i][k]), .5).getHex()));
// Traços que mudam a cada forma: quanto maior, mais imponente
const FORM = {
  head: [1.38, 1.16, 1.04, 1.02, 1.05], eye: [1.6, 1.3, 1.05, .95, .95], neck: [.72, .9, 1, 1.08, 1.14], bulk: [.94, .96, 1.02, 1.08, 1.15], wing: [.62, .84, 1.06, 1.24, 1.42],
  teeth: [1, 2, 4, 6, 7], horn: [.14, .32, .5, .68, .82], glow: [0, 0, .22, .7, 1.25],
};
/* Anatomia. H: altura do corpo; lift: quanto o peito se ergue; trunk: [largura, altura] em quadril, lombo, meio, peito e ombro;
   neck: comprimento de cada osso; nw/nh: largura e altura ao longo do pescoço; rest/tr: pose do pescoço e da cauda; TL: comprimento da cauda;
   legs: [abertura, grossura, posição de trás, tem patas da frente]; wing: [feitio, tamanho, y, z] */
const BODY = {
  fire: { H: .84, lift: .08, trunk: [[.31, .32], [.42, .44], [.52, .55], [.6, .66], [.46, .54]], neck: .28, nw: [1.1, 1.12, 1.1, 1.1, 1.1], nh: [1.15, 1.12, 1.1, 1.1, 1.1], rest: [-1, -.35, .15, .5, .6], tr: [-.22, -.22, .1, .1, .1, .16, .16], TL: 1, legs: [1, 1.12, -.36, 1], wing: ['bat', 1.08, .4, .25] },
  poison: { H: .5, lift: .02, trunk: [[.26, .24], [.31, .28], [.34, .3], [.33, .31], [.29, .29]], neck: .34, nw: [1.1, 1.7, 2.9, 2.5, 1.1], nh: [1, .82, .62, .66, .85], rest: [-1.15, -.4, .25, .62, .66], tr: [-.02, .16, .42, .56, .6, .6, .5], TL: 1.22, legs: [2, .78, -.42, 1], wing: ['rag', .7, .2, .12] },
  ice: { H: .8, lift: .1, trunk: [[.42, .42], [.56, .56], [.64, .65], [.63, .67], [.5, .55]], neck: .2, nw: [1.35, 1.35, 1.35, 1.3, 1.25], nh: [1.3, 1.3, 1.3, 1.25, 1.2], rest: [-.72, -.25, .1, .4, .4], tr: [-.2, -.18, .08, .1, .1, .1, .1], TL: .82, legs: [.95, 1.5, -.36, 1], wing: ['crystal', .92, .46, .22] },
  thunder: { H: 1.12, lift: .42, trunk: [[.25, .27], [.28, .32], [.34, .4], [.4, .48], [.31, .38]], neck: .27, nw: [.9, .82, .8, .8, .85], nh: [.95, .85, .82, .82, .9], rest: [-.72, -.42, .1, .55, .62], tr: [-.1, -.08, .04, .06, .08, .08, .08], TL: 1.05, legs: [.9, .95, -.12, 0], wing: ['feather', 1, .44, .28] },
  twin: { H: .74, lift: 0, trunk: [[.42, .34], [.62, .48], [.76, .55], [.74, .55], [.52, .44]], neck: .28, nw: [1, 1, 1, 1, 1], nh: [1, 1, 1, 1, 1], rest: [-.85, -.3, .15, .45, .5], tr: [-.2, -.2, .1, .1, .1, .12, .12], TL: .82, legs: [1, 1.42, -.38, 1], wing: ['dual', .92, .4, .16] },
  night: { H: .62, lift: 0, trunk: [[.33, .19], [.5, .26], [.62, .32], [.58, .33], [.36, .27]], neck: .25, nw: [1, .95, .92, .92, .95], nh: [.85, .8, .8, .8, .82], rest: [-.6, -.25, .12, .36, .32], tr: [-.06, .02, .08, .12, .14, .16, .18], TL: 1.38, legs: [1.25, .82, -.4, 1], wing: ['manta', 1.05, .16, .3] },
  queen: { H: .86, lift: .16, trunk: [[.29, .3], [.38, .4], [.45, .5], [.47, .56], [.36, .45]], neck: .32, nw: [.95, .92, .92, .92, .95], nh: [1, .95, .92, .92, .95], rest: [-1.05, -.4, .15, .55, .64], tr: [-.2, -.2, .1, .1, .1, .14, .16], TL: 1.12, legs: [1, .95, -.36, 1], wing: ['bat', 1.12, .42, .25] },
};
// Crânio de cada espécie: seções [z, y, meia-largura, meia-altura]; eye: posição do olho; fang: dentes
const SKULL = {
  fire: { k: [[-.22, 0, .16, .16], [-.05, .04, .235, .21], [.1, .07, .262, .215], [.24, .06, .23, .182], [.36, .035, .178, .132], [.5, .03, .162, .112], [.62, .045, .168, .11], [.71, .03, .12, .08], [.74, .015, .01, .01]], eye: [.198, .13, .235], ez: [1, 1] },
  poison: { k: [[-.2, 0, .13, .1], [-.07, .01, .265, .13], [.05, .03, .295, .145], [.2, .04, .235, .13], [.36, .02, .165, .095], [.5, .005, .12, .07], [.62, 0, .088, .053], [.69, -.005, .055, .035], [.72, -.01, .01, .01]], eye: [.215, .098, .19], ez: [.9, .82] },
  ice: { k: [[-.24, 0, .17, .17], [-.08, .05, .25, .24], [.08, .09, .285, .262], [.2, .08, .255, .222], [.3, .04, .2, .155], [.4, .02, .175, .12], [.48, .015, .16, .105], [.55, .01, .105, .07], [.58, 0, .01, .01]], eye: [.215, .15, .2], ez: [.95, .95] },
  thunder: { k: [[-.22, .02, .11, .12], [-.06, .05, .178, .175], [.08, .07, .2, .19], [.19, .06, .172, .165], [.3, .045, .118, .122], [.45, .035, .08, .09], [.59, .005, .054, .066], [.7, -.05, .03, .046], [.76, -.115, .004, .008]], eye: [.155, .118, .185], ez: [1, .95] },
  night: { k: [[-.26, .02, .1, .1], [-.08, .04, .21, .148], [.08, .06, .25, .155], [.24, .055, .222, .128], [.4, .035, .168, .094], [.54, .02, .128, .07], [.66, .01, .09, .05], [.73, .005, .05, .03], [.76, 0, .01, .01]], eye: [.192, .092, .235], ez: [1.25, .62] },
};
SKULL.queen = { ...SKULL.fire, k: SKULL.fire.k.map(([z, y, w, h]) => [z, y, w * .86, h * .9]), eye: [.172, .12, .235] };

const matCache = {};
function skinMats(type, stage) {
  return matCache[type + stage] ??= (() => {
    const c = SKIN[type], g = FORM.glow[stage], u = { uGl: { value: C3(c.glow).multiplyScalar(g) }, uG2: { value: C3(c.glow2 ?? c.glow).multiplyScalar(g) }, uSh: { value: [.5, .8, 1.3, .8, 1, .9][c.kind] } };
    // Brilho próprio, sempre suave: brasa que flui, gotas de toxina, geada cintilante, corrente em zigue-zague, estrelas
    const GLOW = ['float v=smoothstep(.56,.86,q.r)*.55;', 'float v=smoothstep(.2,.1,q.a)*.9;', 'float v=smoothstep(.66,.95,texture2D(uN,vO.zy*1.7+vO.x).g)*.5+.12;',
      'float zz=abs(fract(vO.z*.85+abs(fract(vO.y*2.1)-.5)*.34-uT*.16)-.5);float v=smoothstep(.055,.0,zz)*.9;', 'float v=smoothstep(.15,.05,texture2D(uN,vO.zy*.8+vO.x*.37).a)*1.3+smoothstep(.55,.85,q.r)*.16;', 'float v=smoothstep(.56,.86,q.r)*.5;'][c.kind];
    const hide = patch(new THREE.MeshStandardMaterial({ vertexColors: true, map: SCALES, bumpMap: SCALES, bumpScale: 1.3 + stage * .3, roughness: c.rough * (1.25 - stage * .11), envMapIntensity: .6 + stage * .16 }), 'hide' + c.kind, s => {
      add(s, 'vertexShader', 'common', 'attribute float surf;varying float vS;varying vec3 vO;'); add(s, 'vertexShader', 'begin_vertex', 'vS=surf;vO=position;'); add(s, 'fragmentShader', 'common', 'varying float vS;varying vec3 vO;uniform sampler2D uN;uniform vec3 uGl,uG2;uniform float uT,uSh;');
      // surf: 0 escama, 1 placa metálica, 2 aceso, 3 liso (chifre, garra, dente, pena)
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if(vS<.5){\n#include <map_fragment>\nfloat mt=texture2D(uN,vO.zy*vec2(.33,.41)+vO.x*.27).r;diffuseColor.rgb*=.8+.42*mt;}else{diffuseColor.rgb*=.86+.28*texture2D(uN,vO.xy*1.3+vO.z).g;}');
      add(s, 'fragmentShader', 'roughnessmap_fragment', 'if(vS>2.5)roughnessFactor=.32;');
      add(s, 'fragmentShader', 'metalnessmap_fragment', 'float pl=step(.5,vS)*(1.-step(1.5,vS));metalnessFactor=pl*.85;roughnessFactor=mix(roughnessFactor,.28,pl);');
      add(s, 'fragmentShader', 'emissivemap_fragment', `{float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=mix(diffuseColor.rgb,vec3(.55,.7,.9)*.35,.25)*rm*.6*uSh;}totalEmissiveRadiance+=diffuseColor.rgb*step(1.5,vS)*(1.-step(2.5,vS))*1.3;
        if(vS<.5){vec4 q=texture2D(uN,vO.zy*vec2(.42,.5)+vO.x*.21+vec2(uT*.006,0.));${GLOW}vec3 gl=mix(uGl,uG2,smoothstep(-.08,.08,vO.x));totalEmissiveRadiance+=gl*v*(.75+.3*sin(uT*2.2+vO.z*5.));}`);
    }, u);
    const wing = patch(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6 - stage * .06, envMapIntensity: .5 }), 'wing' + (c.kind === 4 ? 4 : 0), s => {
      add(s, 'fragmentShader', 'common', 'uniform sampler2D uN;uniform vec3 uGl;uniform float uT;varying vec2 vMU;'); add(s, 'vertexShader', 'common', 'varying vec2 vMU;'); add(s, 'vertexShader', 'begin_vertex', 'vMU=uv;');
      add(s, 'fragmentShader', 'color_fragment', 'float q=texture2D(uN,vMU*vec2(.5,.12)).r;float vn=smoothstep(.12,.0,abs(fract(vMU.x*4.+sin(vMU.y*5.)*.12)-.5));diffuseColor.rgb*=(.76+.44*q)*(1.-.2*vn);');
      add(s, 'fragmentShader', 'emissivemap_fragment', `totalEmissiveRadiance+=diffuseColor.rgb*.2;float wv=smoothstep(1.2,2.,vMU.y)*.5;${c.kind === 4 ? 'wv+=smoothstep(.14,.04,texture2D(uN,vMU*vec2(.7,.55)).a)*2.;' : ''}totalEmissiveRadiance+=uGl*wv*.5*(.8+.3*sin(uT*1.8+vMU.x*4.));` + GLSL.rim);
    }, u);
    return { hide, wing };
  })();
}
const G_PLATE = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI * .5);
// Lâmina pontuda (pena, chama, folha) e cristal facetado: comprimento 1 no eixo z
const LEAF = weld(new THREE.LatheGeometry([[.001, 0], [.45, .06], [.86, .2], [1, .36], [.86, .58], [.5, .8], [.2, .93], [.001, 1]].map(p => new THREE.Vector2(...p)), 10).rotateX(Math.PI / 2));
const CRYSTAL = (() => { const g = new THREE.LatheGeometry([[.001, 0], [.7, .02], [1, .2], [.82, .7], [.001, 1]].map(p => new THREE.Vector2(...p)), 6).rotateX(Math.PI / 2).toNonIndexed(); g.computeVertexNormals(); return g; })();
function blade(geo, a, b, w, th, color, up = V(0, 1, 0), surf = 3) { // color: cor única ou [base, ponta]
  const g = geo.clone(), z = b.clone().sub(a), x = up.clone().cross(z).normalize(), y = z.clone().cross(x).normalize(), t = C3(0), A = Array.isArray(color) ? color.map(C3) : null;
  paint(g, A ? (_, __, k) => t.copy(A[0]).lerp(A[1], smooth(.15, .95, k)) : color, surf); return g.applyMatrix4(new THREE.Matrix4().makeBasis(x.multiplyScalar(w), y.multiplyScalar(th), z).setPosition(a));
}

function dragonModel(type, stage) {
  const c = SKIN[type], B = BODY[type], M = skinMats(type, stage), skin = M.hide, root = new THREE.Group(), body = new THREE.Bone(); root.add(body);
  const twin = type === 'twin', F = k => FORM[k][stage], NN = 5, NT = 7, bulk = F('bulk'), len = B.neck * F('neck'), TS = .3 * B.TL * (.85 + stage * .05), tmp = C3(0), tm2 = C3(0), grow = .55 + stage * .15;
  const pal = f => f.map(C3), PAL = pal(c.forms[stage]), PL = twin ? pal(SKIN.fire.forms[stage]) : PAL, PR = twin ? pal(SKIN.ice.forms[stage]) : PAL, hx = k => c.forms[stage][k];
  const lift = z => B.lift * smooth(-.5, .6, z), tone = (k, x, out) => twin ? out.copy(PL[k]).lerp(PR[k], smooth(-.12, .12, x)) : out.copy(PAL[k]);
  // Largura e altura do tronco em qualquer ponto, para encostar pernas, placas e espinhos
  const TZ = [-.7, -.35, 0, .32, .58], girth = (z, k) => { let i = 0; while (i < 3 && z > TZ[i + 1]) i++; const f = Math.max(0, Math.min(1, (z - TZ[i]) / (TZ[i + 1] - TZ[i]))); return (B.trunk[i][k] * (1 - f) + B.trunk[i + 1][k] * f) * bulk; }, back = z => lift(z) + girth(z, 1) + .04 * smooth(.2, .6, z);
  const kindOf = x => twin ? (x > 0 ? 'ice' : 'fire') : type;
  const hide = P0 => (s, z, cx) => { // costas escuras, flancos vivos com desenho da espécie, barriga clara em placas
    const get = (k, o) => P0 ? o.copy(P0[k]) : tone(k, cx, o), a = .2 + stage * .13; get(0, tmp).lerp(get(1, tm2), Math.max(0, s - .3) * 1.3);
    let m = 0; if (type === 'fire' || type === 'twin') m = smooth(.35, .95, Math.sin(z * 8 + s * 2.4)) * a * .8;
    else if (type === 'poison') m = smooth(.1, .75, Math.sin(z * 9) * Math.sin(s * 4.2 + 1)) * a * 1.1; // losangos de cobra
    else if (type === 'ice') m = smooth(0, .9, s) * .3; else if (type === 'thunder') m = smooth(.5, .72, Math.sin(z * 8.5 + Math.abs((s * 2.4 + 9) % 1 - .5) * 3.2)) * a; // raios
    if (s > -.3) tmp.lerp(get(1, tm2), Math.min(.9, m) * smooth(-.3, .1, s)); if (type === 'ice') tmp.lerp(tm2.set(0xffffff), smooth(.55, 1, s) * .45);
    const k = smooth(-.38, -.6, s); if (k > 0) tmp.lerp(get(2, tm2), k * (type === 'night' ? .6 : 1)).multiplyScalar(1 - k * .32 * smooth(.72, 1, Math.abs(Math.sin(z * 19)))); return tmp;
  };
  const smth = g => { g.attributes.surf.array.fill(3); return g; }, lit = g => { g.attributes.surf.array.fill(2); return g; }, HP = (...a) => smth(P(...a)), HN = (...a) => horn(...a).map(smth), fl = (g, k = 4) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k); return g; };
  const hornC = c.horn, hot = stage > 1 ? 0xffc23c : 0xe08a4a, icy = [0x6ab4e0, 0xf4fdff], flame = [hx(1), stage > 2 ? 0xffa82c : hot];
  // Adorno do dorso, no feitio da espécie. h = tamanho (0..1)
  const crest = (kind, x, y, z, h, out = []) => {
    const k = h * grow; if (kind === 'fire') out.push(blade(LEAF, V(x, y - .05, z + .05), V(x, y + .34 * k, z - .26 * k), .035, .11 * k + .03, flame, V(0, 1, .6)));
    else if (kind === 'queen') out.push(blade(LEAF, V(x, y - .05, z + .04), V(x, y + .3 * k, z - .24 * k), .03, .07 * k + .03, [0xd0a040, 0xfff0c0], V(0, 1, .6)));
    else if (kind === 'poison') { out.push(smth(tube([V(x, y - .04, z), V(x, y + .1 * k, z - .06), V(x, y + .2 * k, z - .17 * k)], [.04, .028, .003], hornC, 6, 7))); if (stage) for (const s of [-1, 1]) out.push(P(G_.ball2, stage > 2 ? c.glow : hx(3), V(x + s * (.09 + .05 * h), y - .03, z), .03 + .035 * k, null, stage > 2 ? 2 : 3)); }
    else if (kind === 'ice') { out.push(blade(CRYSTAL, V(x, y - .06, z), V(x, y + .42 * k, z - .16 * k), .075 * k + .02, .075 * k + .02, icy)); if (stage) for (const s of [-1, 1]) out.push(blade(CRYSTAL, V(x + s * .05, y - .07, z + .02), V(x + s * (.12 + .16 * k), y + .24 * k, z - .06 * k), .05 * k + .015, .05 * k + .015, icy)); }
    else if (kind === 'thunder') for (const s of [-1, 0, 1]) out.push(blade(LEAF, V(x + s * .03, y - .05, z), V(x + s * .13 * k, y + (s ? .13 : .2) * k, z - .36 * k), .05 * k + .015, .014, [hx(4), s ? hx(3) : c.glow]));
    else if (kind === 'night') out.push(P(G_.ball, stage > 1 ? c.glow : hx(1), V(x, y + .004, z), V(.016, .012, .05).multiplyScalar(.8 + k), null, stage > 1 ? 2 : 3));
    return out;
  };
  const legC = (x, y) => { tone(0, x, tmp).lerp(tone(1, x, tm2), .1 + .6 * smooth(-.35, -.75, y / B.H * .78)); return tmp; };

  // ---- ossos ----
  const tail = [], tb = []; let par = body; const tr0 = i => 1 - i / 7.4;
  for (let i = 0; i < NT; i++) {
    const g = new THREE.Bone(), r = girth(-.7, 1) * tr0(i + .4); g.position.copy(i ? V(0, 0, -TS) : V(0, -.05 + lift(-.7), -.7)); par.add(g); par = g; tail.push(g); tb.push(g);
    const T = twin ? [P(G_PLATE, (x, y, z) => tone(1, x, tmp), V(0, r - .04, -TS * .4), V(r * .62, .07 + .02 * stage, TS * .42), null, 3)] : crest(type, 0, r - .015, -TS * .4, (type === 'poison' ? .7 : .8) - i * .08);
    if (type === 'night' && i % 2) T.length = Math.min(T.length, 1); g.add(mesh(merge(T), skin));
  }
  const skinned = (g, bones, idx) => { // pesos suaves em torno de cada junta
    const p = g.attributes.position, si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const [b, id] = idx(p.getZ(i)), k = Math.floor(b + .5), w = b + .5 - k, e = w * w * (3 - 2 * w); si[i * 4] = id(k - 1); si[i * 4 + 1] = id(k); sw[i * 4] = 1 - e; sw[i * 4 + 1] = e; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(g, skin); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); root.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); return m;
  };
  const NY = .2 + B.lift, NW = [.26, .215, .185, .165, .15], NH = [.3, .235, .195, .175, .16];
  const neckKeys = [.7, 1.7, 3, 4.4, 5].map((k, i) => [.62 + len * k + (i > 3 ? .05 : 0), NY, NW[i] * B.nw[i] * (type === 'poison' && i > 0 && i < 4 ? .7 + stage * .08 : 1), NH[i] * B.nh[i]]);
  const tw0 = girth(-.7, 0), th0 = girth(-.7, 1), tailKeys = [6.9, 6, 4.6, 3, 1.4].map((k, i) => [-.7 - TS * k, -.05, [.005, .3, .45, .62, .82][i] * (i ? tw0 : 1), [.005, .3, .45, .62, .82][i] * (i ? th0 : 1)]);
  const trunk = [...tailKeys, ...TZ.map((z, i) => [z, [-.05, -.02, 0, .02, .1][i] + lift(z), B.trunk[i][0] * bulk, B.trunk[i][1] * bulk])];

  // ---- cabeça ----
  const heads = [], buildHead = (P0, kind) => {
    const [a, b, y] = P0, Q = SKULL[kind], fc = SKIN[kind], hC = fc.horn, gC = fc.glow, L = F('horn'), sn = stage ? 1 : .74, mz = z => z > .22 ? .22 + (z - .22) * sn : z, aH = a.getHex(), bH = b.getHex(), beak = kind === 'thunder', night = kind === 'night';
    const K = Q.k.map(([z, yy, w, h]) => [mz(z), yy, w, h]), tip = K[K.length - 1][0], at = z => { let i = 0; while (i < K.length - 2 && z > K[i + 1][0]) i++; const f = Math.max(0, Math.min(1, (z - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[i].map((v, n) => v + (K[i + 1][n] - v) * f); };
    const on = (z, ang, out = 1) => { const q = at(z); return V(Math.cos(ang) * q[2] * out, q[1] + Math.sin(ang) * q[3] * out, z); }; // ponto na superfície do crânio
    const face = (s, z) => { tmp.copy(a).lerp(b, smooth(.3, 1, s) * .55 + smooth(.5, .75, z) * .22); if (beak) tmp.lerp(tm2.set(0x3a3440), smooth(.26, .34, z)); if (kind === 'ice') tmp.lerp(tm2.set(0xffffff), smooth(.2, .45, z) * .7); if (s < -.45) tmp.lerp(y, .5); return tmp; };
    const h = [loft(K, face, 36, 24, 6, 5)], ey = F('eye'), S = (p, s) => V(p.x * s, p.y, p.z);
    for (const s of [-1, 1]) {
      const X = (x, yy, z) => V(x * s, yy, z), [ex, eyy, ez] = Q.eye, r = .056 * ey, e = .01 * (ey - 1), E = X(ex + e, eyy + e, ez), f = .62, dx = Math.sqrt(1 - f * f), look = V(s * dx, .06, f);
      // olho: globo aceso, íris, pupila em fenda, reflexo e pálpebra
      h.push(P(G_.ball2, fc.eye, E, V(r * .9, r * Q.ez[1], r * 1.18 * Q.ez[0]), [0, s * .5, 0], 2));
      h.push(HP(G_.ball, 0x0a0405, E.clone().addScaledVector(look, r * .88), V((stage > 1 ? .3 : .52) * r, .8 * r * Q.ez[1], .3 * r), [0, s * Math.atan2(dx, f), 0]), P(G_.ball, 0xffffff, E.clone().addScaledVector(look, r * 1.12).add(V(-s * .012, r * .36 * Q.ez[1], .012)), r * .17, null, 2));
      h.push(fl(P(G_PLATE, bH, E.clone().add(V(-s * .006, r * .1, 0)), V(r * 1.06, r * 1.06 * Q.ez[1], r * 1.36 * Q.ez[0]), [stage > 1 ? .28 : -.1, s * .5, s * (stage > 1 ? .2 : .55)]), 2)); // pálpebra
      const bw = [mz(.44), .3, .12, -.06].map((z, i) => S(on(z, [1.05, .78, .68, .5][i], [1, 1.06, 1.09, 1.03][i]), s)); if (!beak) h.push(tube(bw, kind === 'ice' ? [.012, .024, .026, .01] : [.012, .022 + stage * .003, .024 + stage * .003, .008], kind === 'ice' ? 0x8ec4e6 : bH, 14, 10));
      h.push(tube([S(on(-.06, -.2), s), S(on(.1, -.35, 1.03), s), S(on(mz(.33), -.3), s)], [.02, kind === 'ice' ? .085 : .055, .015], aH, 12, 10));
      const nz = beak ? .36 : tip - .09; h.push(HP(G_.ball, 0x1c0808, S(on(nz + .025, .85, .98), s), V(.02, .015, .028), [0, 0, s * .5])); if (!beak) h.push(fl(P(G_.ball2, aH, S(on(nz, .8, .86), s), V(.042, .034, .052)), 2));
      // dentes seguem a linha da boca
      const nt = beak ? 0 : kind === 'poison' ? Math.min(3, stage) : night ? Math.max(0, F('teeth') - 2) : F('teeth');
      for (let i = 0; i < nt; i++) { const u = i / Math.max(1, nt - 1), z = mz(.3) + u * (tip - .1 - mz(.3)), q = at(z), fang = stage > 1 && i === nt - 2, l = fang ? .09 + stage * .025 : .045 + stage * .008; h.push(HP(G_.cone, 0xfff2d8, X(q[2] * .84, q[1] - q[3] * .62 - l * .3, z), V(.013 + stage * .0014, l, .014), [Math.PI, 0, 0])); }
      if (kind === 'fire' || kind === 'queen') { // chifres grandes para trás e para cima, bochecha espinhosa
        const q = S(on(-.02, 1), s); if (!stage) h.push(HP(G_.cone, hC, q.add(V(0, .04, -.02)), V(.05, .14, .05), [-.5, 0, -s * .3]));
        else { const w = .055 + stage * .014; h.push(smth(tube([q, X(.26, .3 + L * .18, -.18 - L * .2), X(.4, .34 + L * .5, -.3 - L * .52), X(.34, .42 + L * .95, -.28 - L * .62)], [w, w * .82, w * .5, .003], hC, 14, 10))); for (let i = 1; i < 4; i++) h.push(smth(P(new THREE.TorusGeometry(w * (1 - i * .1), .009, 6, 14), 0x5a3a30, X(.19 + i * .045, .21 + L * .06 * i + i * .03, -.07 - L * .07 * i - i * .02), 1, [.9, s * .5, 0]))); }
        for (let i = 0; i < stage; i++) h.push(...HN(S(on(-.04 + i * .09, -.42), s), X(.75, -.25 - i * .1, -.6).normalize(), .09 + L * .16 - i * .015, .032, hC));
        if (stage > 1) for (let i = 0; i < 3; i++) h.push(blade(LEAF, S(on(-.12, 1.3 - i * .45, .8), s), X(.14 + i * .13, .34 + L * .26 - i * .15, -.34 - L * .3), .05, .02, kind === 'queen' ? [0xd0a040, 0xfff0c0] : flame, V(0, 0, 1), 3));
      } else if (kind === 'poison') { // víbora: chifrinho sobre o olho, aba lateral e presas longas
        h.push(...HN(S(on(.2, .75), s), X(.45, .8, -.45).normalize(), .06 + L * .2, .028, hC));
        for (let i = 0; i < 2 + Math.min(3, stage); i++) h.push(blade(LEAF, S(on(-.05, .35 - i * .22, .9), s), X(.32 + L * .24 - i * .02, .2 - i * .12 + L * .1, -.22 - L * .26), .045, .014, [aH, hx(3)], V(0, 1, .4)));
        if (stage > 0) h.push(smth(tube([X(.075, -.03, tip - .1), X(.08, -.1 - L * .06, tip - .07), X(.07, -.13 - L * .13, tip - .12)], [.02, .015, .002], 0xfff2d8, 7, 7)));
      } else if (kind === 'ice') { // carneiro: chifres em espiral, sobrancelha nevada e barba de sincelos
        const R0 = .12 + L * .2, w = .055 + stage * .019, pts = []; const cx = .27, cy = .17, cz = -.08; if (!stage) h.push(HP(G_.cone, hC, S(on(-.04, .95), s).add(V(0, .03, 0)), V(.055, .1, .055), [-.4, 0, -s * .5]));
        else { for (let i = 0; i <= 7; i++) { const t = i / 7, A = 1.9 + t * (2.6 + stage * .75), rr = R0 * (1 - t * .5); pts.push(X(cx - .1 + t * (.2 + L * .22), cy + Math.sin(A) * rr, cz + Math.cos(A) * rr)); } h.push(smth(tube(pts, [w, w, w * .85, w * .6, .006], (x, yy, z) => tm2.set(0x7a9cc4).lerp(tmp.set(0xf4fdff), .5 + .5 * Math.sin(Math.atan2(yy - cy, z - cz) * 13)), 40, 12))); }
        for (let i = 0; i < 3 + stage; i++) { const A = 1.25 - i * (2.5 / (3 + stage)); h.push(blade(CRYSTAL, S(on(-.14, A, .85), s), X(.2 + Math.cos(A) * (.12 + L * .32), .04 + Math.sin(A) * (.2 + L * .4), -.24 - L * .22), .034 + stage * .006, .034 + stage * .006, icy)); }
        for (let i = 0; i < Math.min(4, 1 + stage); i++) h.push(blade(CRYSTAL, S(on(mz(.12 + i * .08), -1.0, .9), s), X(.1 - i * .015, -.2 - L * .14 + i * .02, mz(.1 + i * .08)), .022, .022, icy, V(0, 0, 1)));
      } else if (beak) { // águia: crista de penas e galhada em forma de raio
        for (let i = 0; i < 3 + stage; i++) h.push(blade(LEAF, S(on(-.02 - i * .025, 1.4 - i * .3, .85), s), X(.05 + i * .055, .32 + L * .42 - i * .095, -.3 - L * .42 - i * .02), .034 + stage * .003, .012, [bH, i % 2 ? gC : hx(3)]));
        if (stage) { const r0 = X(.09, .2, .02), p1 = X(.2 + L * .1, .32 + L * .3, -.06), p2 = X(.16 + L * .1, .36 + L * .42, .02), p3 = X(.34 + L * .22, .42 + L * .95, -.12); const w = .026 + stage * .005; h.push(...[[r0, p1, w, w * .8], [p1, p2, w * .85, w * .75], [p2, p3, w * .75, .002]].map(([p, q, u, v]) => smth(rod(p, q, u, v, hC))), HP(G_.ball, hC, p1, w * .84), HP(G_.ball, hC, p2, w * .78)); if (stage > 2) h.push(P(G_.ball, gC, p3, .032, null, 2), smth(rod(p1, X(.36 + L * .2, .3 + L * .5, .02), w * .6, .002, hC))); }
        h.push(blade(LEAF, S(on(.27, .5, .9), s), X(.21, .2, -.02), .035, .02, bH, V(s, .3, 0))); // sobrancelha de gavião
      } else if (night) { // antenas longas e penachos laterais
        const w = .02 + stage * .003; h.push(smth(tube([S(on(tip - .2, .1), s), X(.24, .02, tip - .08), X(.34 + L * .3, -.06, .25), X(.38 + L * .5, .04 + L * .1, -.15 - L * .3)], [w, w * .8, w * .5, .004], bH, 16, 7))); if (stage > 1) h.push(P(G_.ball, gC, X(.38 + L * .5, .04 + L * .1, -.15 - L * .3), .02 + stage * .005, null, 2));
        for (let i = 0; i < Math.min(3, stage); i++) h.push(P(G_.ball, gC, S(on(.13 - i * .07, .86 + i * .06, 1), s), .012 + stage * .002, null, 2));
      }
    }
    if (night) { // crista de lua crescente
      const R = .12 + L * .32, w = .02 + stage * .009, pts = []; for (let i = 0; i <= 10; i++) { const A = -.5 + i / 10 * 4.14; pts.push(V(Math.cos(A) * R, .2 + R * .78 + Math.sin(A + Math.PI) * R * 1, -.12 - L * .1)); } h.push((stage > 2 ? lit : smth)(tube(pts, [.002, w * .7, w * 1.25, w * .7, .002], stage > 2 ? 0xc8b0ff : hC, 30, 9)));
    }
    if ((kind === 'fire' || kind === 'queen') && stage > 2) h.push(...HN(on(tip - .13, Math.PI / 2), V(0, .8, .3).normalize(), .08 + stage * .035, .036, hC, V(0, .4, -.6)));
    if (kind === 'fire' && stage > 1) for (let i = 0; i < 3; i++) h.push(blade(LEAF, on(.12 - i * .1, Math.PI / 2, .9), V(0, .34 + L * .22 + i * .03, -.06 - i * .14 - L * .12), .022, .055, flame, V(0, 1, .5), stage > 3 ? 2 : 3));
    if (stage > 3 && !night && !beak) h.push(P(G_.octa, gC, on(.2, Math.PI / 2, 1.03), V(.042, .03, .07), [.2, 0, 0], 2)); // joia na testa
    const hd = new THREE.Group(); hd.scale.setScalar(F('head')); hd.add(mesh(merge(h), skin));
    // mandíbula calculada a partir do próprio crânio
    const jaw = new THREE.Group(), jz = beak ? .62 : 1, jC = (s, z) => { tmp.copy(a).lerp(y, smooth(-.1, -.6, s) * .8); if (beak) tmp.lerp(tm2.set(0x3a3440), smooth(.12, .2, z)); return tmp; }; jaw.position.set(0, -.05, .1);
    const jk = [-.18, -.04, .1, .28, .46, .58, .66, .69].map((z, i) => { const zz = mz(z * (z > .1 ? tip / (.76 * sn + .22 * (1 - sn)) : 1)) * (z > .1 ? 1 : 1), q = at(Math.min(tip - .01, zz)), w = [.5, .84, .88, .88, .86, .8, .5, .02][i]; return [(zz - .1) * (z > .1 ? jz + (1 - jz) * .3 : 1), Math.max(-.07, q[1] - q[3] * .8) + .02, Math.max(.004, q[2] * w), Math.max(.004, q[3] * [.3, .42, .42, .42, .42, .4, .3, .05][i])]; });
    const J = [loft(jk, jC, 26, 18, 5, 5)], jt = jk[5][0], nj = beak ? 0 : Math.max(1, F('teeth') - 1);
    J.push(smth(tube([V(0, jk[2][1] + .02, .02), V(0, jk[3][1] + .035, jt * .5), V(0, jk[5][1] + .04, jt * .95)], [.055, .045, .008], 0xe0455c, 8, 10)));
    if (kind === 'poison') for (const s of [-1, 1]) J.push(smth(tube([V(0, -.03, jt * .8), V(0, -.035, jt + .1), V(s * .05, -.03, jt + .2)], [.012, .01, .002], 0xff4f8a, 6, 6))); // língua bifurcada
    if (!night || stage > 1) for (const s of [-1, 1]) for (let i = 0; i < nj; i++) { const f = .35 + i / nj * .55, q = at(mz(.1 + f * .55)); J.push(HP(G_.cone, 0xfff2d8, V(q[2] * .7 * s, jk[3][1] + q[3] * .42, jt * f), V(.012, .045 + stage * .008, .012))); }
    jaw.add(mesh(merge(J), skin)); hd.add(jaw); const mouth = new THREE.Object3D(); mouth.position.set(0, -.04, tip - .03); hd.add(mouth); return { hd, jaw, mouth };
  };
  // ---- pescoços (um ou dois) ----
  for (const side of twin ? [-1, 1] : [0]) {
    const P0 = side < 0 ? PL : side > 0 ? PR : PAL, x0 = side * .27, neck = [], hk = side ? (side > 0 ? 'ice' : 'fire') : type; let q = body;
    for (let i = 0; i < NN; i++) { const g = new THREE.Bone(); g.position.copy(i ? V(0, 0, len) : V(x0, NY, .62)); q.add(g); q = g; neck.push(g); if (type !== 'poison' || i < 1) g.add(mesh(merge(crest(hk, 0, NH[i] * B.nh[i] * (twin ? .84 : 1) - .03, len * .4, .82 - i * .05)), skin)); }
    const H = buildHead(P0, hk); H.hd.position.set(0, 0, len); q.add(H.hd);
    if (twin) { const g = loft([[.02, .04, .1, .12], [.3, .08, .3, .36], [.58, .14, .28, .33], ...neckKeys.map(k => [k[0], k[1], k[2] * .9, k[3] * .9])], hide(P0), 46, 22, 7, 2.6); g.translate(x0, 0, 0); skinned(g, [body, ...neck], z => [(z - .62) / len, k => k < 0 ? 0 : 1 + Math.min(NN - 1, k)]); }
    if (type === 'poison' && stage) { const g = neck[2], T = []; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) T.push(P(G_.ball2, i ? 0x14081e : stage > 2 ? c.glow : 0xf4e27a, V(s * .26 * (.7 + stage * .08), NH[2] * .5 + i * .012, len * .55), V(.085 - i * .035, .025, .12 - i * .05), [0, 0, -s * .28], i ? 3 : stage > 2 ? 2 : 3)); g.add(mesh(merge(T), skin)); } // falsos olhos do capuz
    heads.push({ neck, ...H, side });
  }
  if (twin) skinned(loft([...trunk.slice(0, 9), [.56, .08, .58 * bulk, .42], [.78, .1, .36, .26], [.88, .1, .01, .01]], hide(null), 70, 34, 9, 2.6), [body, ...tb], z => [z > -.55 ? -1 : (-.7 - z) / TS, k => k < 0 ? 0 : 1 + Math.min(NT - 1, k)]);
  else skinned(loft([...trunk, ...neckKeys], hide(null), 104, 28, 9, 2.6), [body, ...heads[0].neck, ...tb], z => z > 0 ? [(z - .62) / len, k => k < 0 ? 0 : 1 + Math.min(NN - 1, k)] : [(-.7 - z) / TS, k => k < 0 ? 0 : 1 + NN + Math.min(NT - 1, k)]);

  // ---- pernas, garras, placas ----
  const t = [], cl = .7 + stage * .16, [sp, th, hz, front] = B.legs, G = -(B.H - .08), clawC = type === 'night' ? 0xc8c0e8 : stage > 3 && type === 'fire' ? c.glow : type === 'thunder' ? 0x3a3440 : hornC;
  for (const s of [-1, 1]) {
    const X = (x, y, z) => V(x * s, y, z), kb = (.86 + stage * .07) * th, clw = twin ? (s > 0 ? 0xdff6ff : 0x33201f) : clawC, feet = [];
    { const x = girth(hz, 0) * .74, y0 = lift(hz), w = .55 + .45 * Math.min(1, girth(hz, 1) / .45);
      t.push(fl(P(G_.ball2, legC, X(x, y0 - .1, hz), V(.2 * kb * w + .02, .36 * w * (front ? 1 : 1.15), .37 * kb * w), [.35, 0, 0]), 5), tube([X(x + .02, y0 - .02, hz - .04), X(x + .17 * sp, G * .42 + y0 * .5, hz + .2), X(x + .16 * sp, G * .72, hz - .15), X(x + .15 * sp, G, hz - .05)], [.24 * kb * w, .17 * kb * w, .085 * th ** .5, .085 * th ** .5], legC, 18, 14)); feet.push([x + .15 * sp, hz - .05, front ? 1.05 : 1.45]); }
    if (front) { const z = .46, x = girth(z, 0) * .72, y0 = lift(z), w = .55 + .45 * Math.min(1, girth(z, 1) / .5);
      t.push(fl(P(G_.ball2, legC, X(x, y0 + .02, z), V(.17 * kb * w + .02, .27 * w, .24 * kb * w), [-.3, 0, 0]), 4), tube([X(x, y0 + .06, z + .01), X(x + .16 * sp, G * .37 + y0 * .5, z - .1), X(x + .13 * sp, G * .78, z + .12), X(x + .12 * sp, G, z + .16)], [.19 * kb * w, .125 * kb * w, .076 * th ** .5, .078 * th ** .5], legC, 18, 14)); feet.push([x + .12 * sp, z + .16, 1]); }
    for (const [x, z, q] of feet) for (const k of front ? [-1, 0, 1] : [-1, 0, 1, 2]) { // dedos (o do trovão tem esporão de águia)
      const bk = k === 2, dx = bk ? 0 : k * .13 * th ** .5, dz = bk ? -.2 : .27 * q - Math.abs(k) * .04, e = V(s * x + dx, G - .035, z + dz), w = th ** .5;
      t.push(tube([V(s * x, G, z - .02), V(s * x + dx * .6, G + .03, z + dz * .5), e], [.08 * w, .064 * w, .038 * w], legC, 6, 9), smth(tube([e.clone().add(V(0, .01, bk ? .02 : -.02)), e.clone().add(V(k * .012, .035, (bk ? -.06 : .07) * cl)), e.clone().add(V(k * .02, -.025, (bk ? -.12 : .15) * cl * (front ? 1 : 1.25)))], [.036 * w, .027 * w, .002], clw, 6, 8)));
    }
    const kd = twin ? kindOf(s) : type; // ombros no feitio da espécie
    if (stage > 1) { const sy = lift(.42), sx = girth(.42, 0);
      if (kd === 'fire' && !twin) for (let i = 0; i < stage; i++) t.push(...HN(X(sx * .82, sy + .3 - i * .12, .44 - i * .1), X(.8, .5 - i * .15, -.45).normalize(), .16 + stage * .07 - i * .03, .058, hornC));
      if (kd === 'ice' && !twin) for (let i = 0; i < 2 + stage; i++) t.push(blade(CRYSTAL, X(sx * (.7 + .08 * (i % 2)), sy + .34 - (i % 3) * .1, .5 - i * .13), X(sx * .9 + .12 + stage * .05, sy + .5 + stage * .06 - (i % 3) * .14, .42 - i * .16), .06, .06, icy));
      if (type === 'thunder') for (let i = 0; i < 6; i++) t.push(blade(LEAF, X(sx * .55, sy + .34 - i * .07, .5 - i * .02), X(sx * .95 + .06, sy + .18 - i * .1, .12 - i * .04), .07, .016, [hx(0), hx(2)], V(s, .4, 0))); // penas do ombro
      if (type === 'night') for (let i = 0; i < 3 + stage; i++) t.push(P(G_.ball, c.glow, X(girth(.36 - i * .17, 0) * .93, lift(0) + .1, .36 - i * .17), .012 + stage * .004, null, 2)); }
  }
  if (type === 'thunder') for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1; t.push(blade(LEAF, V(k * .2, lift(.5) - .02 + .06 * (1 - k * k), .72), V(k * .26, lift(.5) - .42 - .1 * (1 - k * k) - stage * .02, .5), .06, .02, [hx(2), 0xffffff], V(0, 0, 1))); } // peito emplumado
  if ((type === 'fire' || type === 'queen') && stage > 2) for (let i = 0; i < 4; i++) t.push(P(G_PLATE, type === 'queen' ? 0xffe08a : stage > 3 ? 0xffb24a : 0x9a5a3a, V(0, lift(.5) + .1 - i * .15, .78 - i * .075), V(.25 - i * .025, .06, .12), [1.3 + i * .22, 0, 0], 1));
  if (twin) { // carapaça: fileiras de placas arredondadas, quente de um lado e gelada do outro
    for (let r = 0; r < 5; r++) for (const k of [-2, -1, 0, 1, 2]) { const z = .42 - r * .24, A = k * .5, w = girth(z, 0), hh = girth(z, 1), col = tone(1, k * .1, tmp).getHex(), p = V(Math.sin(A) * w * 1.0, Math.cos(A) * hh * 1.0 - .02, z); t.push(P(G_PLATE, k ? col : hx(4), p, V(.19 * bulk, .08 + .018 * stage, .155), [0, 0, -A], 3)); if (stage > 0 && k) (k < 0 ? t.push(...HN(p.clone().add(V(Math.sin(A) * .05, .05, 0)), V(Math.sin(A), 1, -.5).normalize(), .06 + .05 * stage, .034, stage > 2 ? 0xffa82c : 0x33201f)) : t.push(blade(CRYSTAL, p.clone(), p.clone().add(V(Math.sin(A) * .15, .1 + .055 * stage, -.06)), .045, .045, icy))); }
  } else for (let i = 0; i < 6; i++) { const z = .42 - i * .2; crest(type, 0, back(z) - .02, z, 1.05 - Math.abs(i - 2) * .06, t); }
  body.add(mesh(merge(t), skin));

  // ---- ponta da cauda ----
  const ts = .7 + stage * .16, W3 = hx(3), W4 = hx(4), tipOf = (kind, x) => kind === 'fire' || kind === 'queen' ? [-2, -1, 0, 1, 2].map(k => blade(LEAF, V(x, 0, -.1), V(x + k * .13 * ts, (.16 - Math.abs(k) * .05) * ts, (-.62 + Math.abs(k) * .13) * ts), .075 * ts, .03 * ts, kind === 'queen' ? [0xd0a040, 0xfff0c0] : flame, V(0, 1, 0), stage > 2 && kind === 'fire' && !k ? 2 : 3))
    : kind === 'ice' ? [P(G_.ball2, 0x9fd4f0, V(x, 0, -.16), .11 * ts, null, 3), ...Array.from({ length: 9 }, (_, k) => { const a = k * 2.4, u = k / 9 * 1.7 - .7, q = Math.sqrt(Math.max(0, 1 - u * u)); return blade(CRYSTAL, V(x, 0, -.16), V(x + Math.cos(a) * q * .3 * ts, Math.sin(a) * q * .3 * ts, -.16 - u * .34 * ts), .055 * ts, .055 * ts, icy); })] : [];
  tail[NT - 1].add(mesh(merge(twin ? [...tipOf('fire', -.09), ...tipOf('ice', .13)] : type === 'poison' ? [ // ferrão de escorpião
      ...[0, 1].map(i => fl(P(G_.ball2, i ? W4 : hx(1), V(0, 0, -.06 - i * .13), V(.09, .09, .1).multiplyScalar(ts)), 3)), P(G_.ball2, stage > 1 ? c.glow : W3, V(0, .01, -.36), V(.13, .13, .18).multiplyScalar(ts), null, stage > 1 ? 2 : 3), smth(tube([V(0, .02, -.36 - .14 * ts), V(0, .1 * ts, -.42 - .24 * ts), V(0, .28 * ts, -.42 - .22 * ts)], [.06 * ts, .036 * ts, .002], hornC, 9, 9))]
    : type === 'thunder' ? [...[-3, -2, -1, 1, 2, 3].map(k => blade(LEAF, V(0, 0, 0), V(k * .16 * ts, .02, (-.74 + Math.abs(k) * .1) * ts), .075 * ts, .014, [W4, W3])), ...(stage > 1 ? [-1, 1] : [0]).flatMap(k => { const p = [V(0, .02, -.1), V(k * .12 * ts, .03, -.45 * ts), V(k * .03 * ts, .03, -.5 * ts), V(k * .2 * ts, .03, -1.02 * ts)]; return [0, 1, 2].map(i => (stage > 1 ? lit : smth)(rod(p[i], p[i + 1], [.035, .03, .03][i], [.03, .03, .002][i], c.glow))); })]
    : type === 'night' ? [(() => { const R = .2 * ts, pts = []; for (let i = 0; i <= 10; i++) { const A = -2.2 + i / 10 * 4.4; pts.push(V(Math.sin(A) * R, 0, -.1 - R + Math.cos(A) * R * 1)); } return (stage > 1 ? lit : smth)(tube(pts, [.002, .03 * ts, .05 * ts, .03 * ts, .002], stage > 1 ? c.glow : W3, 28, 9)); })(), P(G_.ball2, stage > 1 ? 0xd8c8ff : W3, V(0, 0, -.12 - .2 * ts), .055 * ts, null, stage > 1 ? 2 : 3)]
    : tipOf(type, 0)), skin));

  // ---- asas ----
  const wings = [], web = (fa, fb, dir, A, B2, notch) => { // membrana abaulada entre dois dedos
    const n = 14, m = 16, pos = [], uv = [], col = [], idx = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const s = i / n, q = Math.sin(Math.PI * s), t = j / m * (1 - notch * Math.pow(q, .8)), a = fa.getPoint(t), b = fb.getPoint(t); a.lerp(b, s); a.y += q * Math.sin(Math.PI * Math.min(1, j / m)) * .1 - q * .03; pos.push(a.x, a.y, a.z); uv.push(s * 1.6 + dir, t * 2); tmp.copy(B2).lerp(A, .25 + .75 * smooth(0, .55, t) * (.55 + .45 * q)).toArray(col, col.length); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('surf', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const [ws, wk0, wy, wz] = B.wing;
  for (const [dz, dy, wk, rear] of type === 'thunder' ? [[0, 0, 1, 0], [-.5, -.16, .7, 1]] : [[0, 0, 1, 0]]) for (const s of [-1, 1]) { // o do trovão tem quatro asas
    const style = ws === 'dual' ? (s < 0 ? 'bat' : 'crystal') : ws, Q = s < 0 ? PL : PR, WA = Q[3], WB = Q[4], ah = Q[0].getHex(), bh = Q[1].getHex(), X = (x, y, z) => V(x * s, y, z), inner = new THREE.Group(), outer = new THREE.Group(), O = V(0, 0, 0), W = X(1.05, .1, .3), sh = V(0, 0, .1), k = F('wing') * wk * wk0;
    inner.position.set(girth(wz, 0) * .62 * s, wy + dy + B.lift * .75, wz + dz); inner.scale.setScalar(k); const arm = [sh, X(.5, .02, .02), W], plume = style === 'crystal' || style === 'feather';
    if (plume) {
      const ice = style === 'crystal', geo = ice ? CRYSTAL : LEAF, IN = [tube(arm, ice ? [.15, .1, .09] : [.12, .08, .065], ah, 12, 12)], OUT = [P(G_.ball2, ah, O, ice ? .1 : .078), tube([O, X(.5, .03, .02), X(.95, .01, -.12)], [.075, .055, .02], ah, 10, 10)], n = ice ? 7 : 11, col = i => ice ? icy : [WB.getHex(), i % 3 ? WA.getHex() : c.glow], ac = new THREE.CatmullRomCurve3(arm);
      for (let i = 0; i < n; i++) { const u = i / (n - 1), A = .16 + u * 1.42, L2 = (ice ? 1.42 : 1.75) * (1 - u * .42), b = X(.9 * (1 - u) + .02, .015 - i * .003, -.09 * (1 - u)); OUT.push(blade(geo, b, b.clone().add(X(Math.cos(A) * L2, -.03, -Math.sin(A) * L2)), ice ? .14 : .135, ice ? .032 : .012, col(i))); if (i % 2 === 0) OUT.push(blade(geo, b.clone().add(V(0, .035, .02)), b.clone().add(X(Math.cos(A) * L2 * .5, .03, -Math.sin(A) * L2 * .5)), ice ? .09 : .1, ice ? .04 : .014, ice ? icy : [bh, WB.getHex()])); }
      const m = ice ? 5 : 8; for (let i = 0; i < m; i++) { const u = i / (m - 1), b = ac.getPoint(.12 + u * .85), l = (ice ? .72 : .85) + u * .16; IN.push(blade(geo, b, b.clone().add(X(.1 + u * .02, -.04, -l)), ice ? .14 : .135, ice ? .032 : .012, col(i))); if (i % 2 === 0) IN.push(blade(geo, b.clone().add(V(0, .05, .02)), b.clone().add(X(.06, .02, -l * .52)), .1, .02, ice ? icy : [bh, WB.getHex()])); }
      if (ice) IN.push(...[.35, .65, .95].map(u => { const b = ac.getPoint(u); return blade(CRYSTAL, b, b.clone().add(V(0, .2 + stage * .04, .06)), .05, .05, icy); }));
      inner.add(mesh(merge(IN), skin)); outer.add(mesh(merge(OUT), skin));
    } else {
      const rag = style === 'rag', man = style === 'manta', fing = (a, b, bx, bz) => new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, .5).add(X(bx, .1, bz)), b), T1 = man ? X(1, -.02, -1.35) : X(.95, 0, -1), notch = man ? .02 : rag ? .42 : .16 + stage * .035;
      const EP = man ? [[2.05, -.04, -.95], [1.5, -.05, -1.5], [.75, -.05, -1.72]] : rag ? [[1.7, .04, -.2], [1.55, -.02, -.95], [.9, -.03, -1.45]] : [[1.95, .02, -.3], [1.6, -.02, -1], [.85, -.03, -1.38]];
      const inA = fing(W, T1, .12, .02), inB = fing(sh, X(.05, -.05, man ? -1.15 : -.8), .1, 0), FG = [fing(O, X(...EP[0]), man ? .32 : .1, man ? .42 : .2), fing(O, X(...EP[1]), .18, .12), fing(O, X(...EP[2]), .16, .02), fing(O, T1.clone().sub(W), .12, .02)];
      const bk = man ? .6 : rag ? .75 : 1, bone = (f, r) => fl(tube([0, .33, .66, 1].map(q => f.getPoint(q)), [r * bk, r * .7 * bk, r * .45 * bk, .006], bh, 12, 8), 1), claw = (f, r) => stage > 1 && !man ? HN(f.getPoint(.97), f.getPoint(1).sub(f.getPoint(.9)).normalize(), .06 + stage * .035, r, stage > 3 ? c.glow : hornC) : [];
      inner.add(mesh(web(inA, inB, 5, WA, WB, notch * (rag ? .6 : 1)), M.wing), mesh(merge([tube(arm, [.12 * bk + .02, .075 * bk + .01, .07 * bk], ah, 12, 12), bone(inA, .04), ...claw(inA, .025)]), skin));
      outer.add(mesh(merge([web(FG[0], FG[1], 0, WA, WB, notch), web(FG[1], FG[2], 1.7, WA, WB, notch), web(FG[2], FG[3], 3.4, WA, WB, notch)]), M.wing), mesh(merge([P(G_.ball, ah, O, .075 * bk + .005), bone(FG[0], .062), bone(FG[1], .048), bone(FG[2], .044), ...FG.slice(0, 3).flatMap(f => claw(f, .022)), ...(man ? [] : HN(O, V(0, .5, 1).normalize(), .12 + stage * .06, .034 + stage * .006, twin ? 0x33201f : hornC))]), skin));
    }
    outer.position.copy(W); inner.add(outer); body.add(inner); wings.push({ inner, outer, s, rear });
  }
  body.position.y = B.H;
  const rest = B.rest, trest = B.tr, low = type === 'night', snake = type === 'poison' ? 2 : low ? 1.5 : 1, op = heads.map(() => 0); let any = 0;
  return {
    root, mouths: heads.map(h => h.mouth), mouth: heads[0].mouth,
    // breath 0..1 = boca aberta; pitch = quanto a cabeça abaixa; fly 0..1 = voando; hd = qual cabeça sopra (-1 = todas)
    animate(time, breath, pitch, fly = 0, hd = -1) {
      any += (breath - any) * .25; const f = Math.sin(time * 1.7); body.position.y = B.H + f * .015;
      heads.forEach((H, n) => {
        const on = hd < 0 || hd === n; op[n] += ((on ? breath : 0) - op[n]) * .25; const o = op[n], T = time + n * 1.9;
        H.neck.forEach((g, i) => { g.rotation.x = rest[i] * (1 - fly * .72) + Math.sin(T * 1.7) * .03 + (i > 2 ? pitch * .4 : 0) + o * [.25, .15, 0, -.1, -.1][i]; g.rotation.y = Math.sin(T * .9 + i * .5) * .05 * snake * (1 - o) + H.side * [.42, .12, -.1, -.16, -.12][i] * (1 - o * .35); });
        H.hd.rotation.x = .1 + pitch * .3 - o * .15; H.jaw.rotation.x = .05 + o * .6 + (n ? .04 * Math.max(0, Math.sin(T * .7)) : 0);
      });
      tail.forEach((g, i) => { g.rotation.y = Math.sin(time * 1.3 - i * .5) * .14 * (type === 'poison' && i > 2 ? .35 : snake) + .05; g.rotation.x = trest[i] * (1 - fly * .8); });
      const open = any;
      for (const w of wings) {
        const lag = w.rear * 1.1, fl = Math.sin(time * 10 - lag), fl2 = Math.sin(time * 10 - .9 - lag), up = w.rear ? .22 : low ? .2 : .62;
        w.inner.rotation.z = w.s * (up + f * .1 + open * .3); w.outer.rotation.z = -w.s * ((low ? .22 : .45) - f * .12 - open * .3); w.outer.rotation.y = w.s * (.3 - open * .25); w.inner.rotation.y = w.rear ? w.s * .35 : 0;
        if (fly) { const mx = (a, b) => a + (b - a) * fly; w.inner.rotation.z = mx(w.inner.rotation.z, w.s * (.18 + fl * .72)); w.outer.rotation.z = mx(w.outer.rotation.z, w.s * fl2 * .5); w.outer.rotation.y = mx(w.outer.rotation.y, 0); }
      }
    },
  };
}
