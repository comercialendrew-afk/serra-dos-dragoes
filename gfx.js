// Base gráfica: ruído, mapas de normais e de rugosidade, materiais, céu em HDR e sombras. O pós-processamento fica em post.js.
const U = { time: { value: 0 } };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function dataTex(n, fill) {
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = fill(x / n, y / n), i = (y * n + x) * 4; for (let k = 0; k < 4; k++) d[i + k] = Math.max(0, Math.min(255, c[k] * 255)); }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// Ruído que se repete sem emenda, em várias oitavas de Perlin. R: manchas (com dobra, para não parecer nuvem), G: grão fino, B: rachaduras, A: seixos.
const RUIDO = (() => {
  const n = 512, h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, tab = {};
  const grade = (p, s) => tab[p * 64 + s] ??= (() => { const g = new Float32Array(p * p * 2); for (let j = 0; j < p; j++) for (let i = 0; i < p; i++) { const a = h(i, j, s) * 6.28318; g[(j * p + i) * 2] = Math.cos(a); g[(j * p + i) * 2 + 1] = Math.sin(a); } return g; })();
  const perlin = (x, y, p, g) => { // g: a grade daquela oitava, já sorteada
    x *= p; y *= p; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10), i0 = ((i % p) + p) % p, j0 = ((j % p) + p) % p, i1 = i0 + 1 === p ? 0 : i0 + 1, j1 = j0 + 1 === p ? 0 : j0 + 1, A = (j0 * p + i0) * 2, B = (j0 * p + i1) * 2, E = (j1 * p + i0) * 2, F = (j1 * p + i1) * 2;
    return ((g[A] * u + g[A + 1] * v) * (1 - a) + (g[B] * (u - 1) + g[B + 1] * v) * a) * (1 - b) + ((g[E] * u + g[E + 1] * (v - 1)) * (1 - a) + (g[F] * (u - 1) + g[F + 1] * (v - 1)) * a) * b;
  };
  const pontos = (p, s) => tab[-p * 64 - s] ??= (() => { const g = new Float32Array(p * p * 2); for (let j = 0; j < p; j++) for (let i = 0; i < p; i++) { g[(j * p + i) * 2] = h(i, j, s); g[(j * p + i) * 2 + 1] = h(i, j, s + 9); } return g; })();
  const cell = (x, y, p, g, borda) => { x *= p; y *= p; const i = Math.floor(x), j = Math.floor(y); let a = 81, b = 81; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const k = (((j + w + p) % p) * p + (i + q + p) % p) * 2, dx = i + q + g[k] - x, dy = j + w + g[k + 1] - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return borda ? Math.sqrt(b) - Math.sqrt(a) : Math.sqrt(a); };
  const C = [0, 1, 2, 3].map(() => new Float32Array(n * n)), [g21, g22, g1, g2, g3, g4, g8, g9, g5, g6, g7, g10] = [[4, 21], [4, 22], [4, 1], [8, 2], [16, 3], [32, 4], [64, 8], [128, 9], [24, 5], [48, 6], [96, 7], [192, 10]].map(q => grade(...q)), p11 = pontos(8, 11), p12 = pontos(14, 12);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n, y = j / n, k = j * n + i, wx = perlin(x, y, 4, g21) * .05, wy = perlin(x, y, 4, g22) * .05;
    const r = perlin(x + wx, y + wy, 4, g1) * .5 + perlin(x + wx, y + wy, 8, g2) * .3 + perlin(x, y, 16, g3) * .17 + perlin(x, y, 32, g4) * .1 + perlin(x, y, 64, g8) * .055 + perlin(x, y, 128, g9) * .03, g = perlin(x, y, 24, g5) * .4 + perlin(x, y, 48, g6) * .34 + perlin(x, y, 96, g7) * .24 + perlin(x, y, 192, g10) * .14;
    C[0][k] = r; C[1][k] = g; C[2][k] = cell(x + g * .03, y + r * .1, 8, p11, true); C[3][k] = cell(x, y, 14, p12, false);
  }
  [[.45, .18], [.485, .18]].forEach(([m, d], k) => { const a = C[k]; let s = 0, q = 0; for (const v of a) { s += v; q += v * v; } s /= a.length; const f = d / Math.sqrt(q / a.length - s * s); for (let i = 0; i < a.length; i++) a[i] = (a[i] - s) * f + m; });
  return { n, C };
})();
const NOISE = dataTex(RUIDO.n, (x, y) => { const k = Math.round(y * RUIDO.n) * RUIDO.n + Math.round(x * RUIDO.n); return RUIDO.C.map(c => c[k]); });
// Mapa de normais do relevo fino, calculado do ruído em precisão cheia (RG: rocha, BA: grão)
const GRAD = (() => {
  const n = RUIDO.n, m1 = n - 1, liso = c => { const s = new Float64Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) s[y * n + x] = (c[y * n + x] * 2 + c[y * n + (x + 1 & m1)] + c[y * n + (x - 1 & m1)] + c[(y + 1 & m1) * n + x] + c[(y - 1 & m1) * n + x]) / 6; return s; }, S0 = liso(RUIDO.C[0]), S1 = liso(RUIDO.C[1]);
  return dataTex(n, (u, v) => { const x = Math.round(u * n), y = Math.round(v * n), e = y * n + (x - 1 & m1), d = y * n + (x + 1 & m1), a = (y - 1 & m1) * n + x, b = (y + 1 & m1) * n + x; return [(S0[d] - S0[e]) * 4.8 + .5, (S0[b] - S0[a]) * 4.8 + .5, (S1[d] - S1[e]) * 2.2 + .5, (S1[b] - S1[a]) * 2.2 + .5]; });
})();
// Escamas em fileiras alternadas: cor, mapa de normais (cada escama abaulada, com quilha) e mapa de rugosidade (fresta fosca, dorso polido)
const [SCALES, SCALEN, SCALER] = (() => {
  const n = 4, N = 256, H = new Float32Array(N * N), E = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 9, b = 9, ux = 0; const u = x / N * n, v = y / N * n; for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const dx = u - (i + .5 + (j & 1) * .5), d = Math.hypot(dx, (v - (j + .5)) * 1.1); if (d < a) { b = a; a = d; ux = dx; } else if (d < b) b = d; } const e = Math.min(1, (b - a) * 2.6), k = y * N + x; E[k] = e; H[k] = Math.sqrt(e) * .75 + (1 - Math.min(1, a * 1.7)) * .3 + Math.max(0, 1 - Math.abs(ux) * 9) * e * .1; }
  const h = (x, y) => H[((y + N) % N) * N + (x + N) % N], id = (u, v) => Math.round(v * N) * N + Math.round(u * N);
  return [dataTex(N, (u, v) => { const k = .74 + .26 * Math.sqrt(E[id(u, v)]); return [k, k, k, 1]; }),
    dataTex(N, (u, v) => { const x = Math.round(u * N), y = Math.round(v * N), a = (h(x - 1, y) - h(x + 1, y)) * 5, b = (h(x, y - 1) - h(x, y + 1)) * 5, l = Math.hypot(a, b, 1); return [a / l * .5 + .5, b / l * .5 + .5, .5 / l + .5, 1]; }),
    dataTex(N, (u, v) => { const r = 1 - .34 * E[id(u, v)]; return [1, r, 0, 1]; })];
})();

const GLSL = {
  bump: 'uniform sampler2D uG;void tilt(inout vec3 n,vec3 wn,vec3 g){g-=wn*dot(g,wn);n=normalize(n-(viewMatrix*vec4(g,0.)).xyz);}vec3 tri(vec3 w,vec3 b,float k){vec2 x=texture2D(uG,w.zy*k).rg-.5,y=texture2D(uG,w.xz*k).rg-.5,z=texture2D(uG,w.xy*k).rg-.5;return vec3(0.,x.y,x.x)*b.x+vec3(y.x,0.,y.y)*b.y+vec3(z.x,z.y,0.)*b.z;}',
  passa: k => `\n#if NUM_DIR_LIGHTS > 0\nreflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*RECIPROCAL_PI*saturate(dot(-normal,directLight.direction)*.8+.2)*${k};\n#endif\n`, // luz do sol que atravessa folha, capim e membrana de asa
  rim: '{float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=diffuseColor.rgb*rm*.55;}',
};
function patch(m, key, edit, uniforms) {
  m.onBeforeCompile = s => { s.uniforms.uN = { value: NOISE }; s.uniforms.uG = { value: GRAD }; s.uniforms.uT = U.time; Object.assign(s.uniforms, uniforms || {}); edit(s); };
  m.customProgramCacheKey = () => key; return m;
}
const add = (s, where, at, code) => { s[where] = s[where].replace(`#include <${at}>`, `#include <${at}>\n${code}`); };
// surf: 0 fosco, 1 metal, 2 aceso (olhos, cristais, brasas)
const objectMaterial = (o, wind) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, envMapIntensity: .55, ...o }), 'obj' + (wind || 0), s => {
  add(s, 'vertexShader', 'common', 'attribute float surf;varying float vS;varying vec3 vO,vON;uniform float uT;');
  add(s, 'vertexShader', 'begin_vertex', 'vS=surf;vO=position;vON=objectNormal;' + (wind ? `vec3 ip=instanceMatrix[3].xyz;transformed.x+=(sin(uT*1.3+ip.x*.6+ip.z*.4)+sin(uT*2.9+ip.x)*.35)*${wind}*position.y*position.y;` : ''));
  add(s, 'fragmentShader', 'common', 'varying float vS;varying vec3 vO,vON;uniform sampler2D uN;uniform mat3 normalMatrix;');
  if (wind !== '.28') { // relevo fino por toda a peça; no capim não faz diferença
    s.fragmentShader = s.fragmentShader.replace('void main() {', GLSL.bump + '\nvoid main() {');
    add(s, 'fragmentShader', 'normal_fragment_maps', 'if(vS<1.5){vec3 on=normalize(vON+vec3(0.,1e-4,0.)),ob=pow(abs(on),vec3(4.));ob/=ob.x+ob.y+ob.z;vec3 og=tri(vO*1.3,ob,1.)*.3+tri(vO.yzx*3.1,ob.yzx,1.).zxy*.16;og-=on*dot(og,on);normal=normalize(normal-normalMatrix*og);}');
  }
  if (wind) add(s, 'fragmentShader', 'lights_fragment_end', GLSL.passa(wind === '.28' ? '.16' : '.5'));
  add(s, 'fragmentShader', 'color_fragment', 'float gn=texture2D(uN,vO.xy*.7+vO.zz*vec2(.31,.57)).r;diffuseColor.rgb*=.8+.4*gn;');
  add(s, 'fragmentShader', 'roughnessmap_fragment', 'roughnessFactor=mix(clamp(roughnessFactor*(1.24-.5*gn),.05,1.),.24+.2*gn,step(.5,vS));');
  add(s, 'fragmentShader', 'metalnessmap_fragment', 'metalnessFactor=step(.5,vS)*(1.-step(1.5,vS))*.75;');
  add(s, 'fragmentShader', 'emissivemap_fragment', GLSL.rim + 'totalEmissiveRadiance+=diffuseColor.rgb*step(1.5,vS)*2.2;');
});
// Corpo que se desfaz: uD some aos poucos, uK tinge com uC, uE acende a borda
const meltMaterial = u => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .4 }), 'melt', s => {
  add(s, 'vertexShader', 'common', 'varying vec3 vO;'); add(s, 'vertexShader', 'begin_vertex', 'vO=position;');
  add(s, 'fragmentShader', 'common', 'varying vec3 vO;uniform sampler2D uN;uniform float uD,uK;uniform vec3 uC,uE;');
  add(s, 'fragmentShader', 'color_fragment', 'float dn=texture2D(uN,vO.xy*.55+vO.zz*vec2(.31,.57)).r*.8+.12;if(dn<uD)discard;diffuseColor.rgb=mix(diffuseColor.rgb,uC,uK);');
  add(s, 'fragmentShader', 'emissivemap_fragment', 'totalEmissiveRadiance+=uE*smoothstep(uD+.13,uD,dn)*step(.01,uD);');
}, u);
const stoneMaterial = o => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, envMapIntensity: .45, ...o }), 'stone', s => {
  add(s, 'vertexShader', 'common', 'varying vec3 vW,vWN;attribute float surf;varying float vS;');
  add(s, 'vertexShader', 'begin_vertex', 'vec4 wp=vec4(position,1.);vec3 wn=objectNormal;\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;\n#endif\nvW=(modelMatrix*wp).xyz;vWN=mat3(modelMatrix)*wn;vS=surf;');
  add(s, 'fragmentShader', 'common', 'varying vec3 vW,vWN;varying float vS;uniform sampler2D uN;');
  s.fragmentShader = s.fragmentShader.replace('void main() {', GLSL.bump + '\nvoid main() {');
  add(s, 'fragmentShader', 'color_fragment', 'vec3 bw=pow(abs(normalize(vWN)),vec3(4.));bw/=bw.x+bw.y+bw.z;vec4 q=texture2D(uN,vW.zy*.3)*bw.x+texture2D(uN,vW.xz*.3)*bw.y+texture2D(uN,vW.xy*.3)*bw.z;diffuseColor.rgb*=(.68+.62*q.r)*(.9+.2*q.g)*(.94+.1*sin(vW.y*7.+q.r*6.));');
  add(s, 'fragmentShader', 'roughnessmap_fragment', 'roughnessFactor*=1.12-.42*smoothstep(.35,.8,q.r)-.12*q.g;'); // pedra gasta brilha um pouco nos altos
  add(s, 'fragmentShader', 'normal_fragment_maps', 'tilt(normal,normalize(vWN),tri(vW,bw,.3)*.95+tri(vW,bw,.8)*.42+tri(vW.yzx,bw.yzx,2.1).zxy*.14);');
  add(s, 'fragmentShader', 'emissivemap_fragment', 'totalEmissiveRadiance+=diffuseColor.rgb*step(1.5,vS)*3.;');
});

// ---------- céu ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { env: { value: 0 }, g: { value: new THREE.Color() }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, s: { value: new THREE.Color() }, d: { value: new THREE.Vector3(-20, 34, 16).normalize() }, uN: { value: NOISE }, uT: U.time },
  vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  // Céu em HDR: o sol vale dezenas de vezes o branco da tela, e o mesmo céu ilumina tudo pelos reflexos (env = 1)
  fragmentShader: `varying vec3 v;uniform vec3 a,b,s,d,g;uniform sampler2D uN;uniform float uT,env;
    float nuv(vec2 p){return texture2D(uN,p*.045+uT*.0013).r*.55+texture2D(uN,p*.12+uT*.0022).r*.28+texture2D(uN,p*.37+uT*.003).r*.17;}
    void main(){vec3 n=normalize(v);float h=max(n.y,0.),m=max(dot(n,d),0.);vec3 c=mix(b,a,pow(smoothstep(0.,.6,h),.62));
    c+=s*(pow(m,3.)*.1+pow(m,24.)*.35)*(1.-.5*h);c=mix(c,b*1.12+s*.06,exp(-h*11.)*.7);
    vec2 p=n.xz/(h+.22),e=normalize(d.xz)*.35;float k0=nuv(p),k=smoothstep(.47,.72,k0)*smoothstep(.02,.22,h),lz=clamp((k0-nuv(p+e))*3.4+.55,0.,1.);
    vec3 som=mix(b,a,.45)*.72,cl=mix(som,mix(b,vec3(1.),.75)*1.25+s*.18,lz);cl+=s*pow(m,6.)*(1.-k)*1.4;c=mix(c,cl,k*.88);
    float no=smoothstep(.16,.04,dot(a,vec3(.33)));if(no>0.){vec2 q=n.xz/(h+.6)*42.,i=floor(q),f=fract(q)-.5;float r=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5);c+=vec3(.8,.9,1.)*no*(1.-k)*smoothstep(.93,1.,r)*smoothstep(.16,.0,length(f))*(1.6+sin(uT*2.+r*90.))*smoothstep(.05,.3,h);}
    c+=s*(smoothstep(.9992,.9997,m)*(env>.5?0.:26.)+pow(m,900.)*(env>.5?22.:7.))*(1.-k*.85);
    if(env>.5)c=mix(c,g,smoothstep(.02,-.35,n.y))*.66;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(170, 40, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -10;

// ---------- sombras suaves: nítidas perto de quem as faz e mais largas conforme se afastam ----------
// shadowRadius acima de 1.5 liga a versão completa (qualidade máxima); abaixo, um disco pequeno e barato
{ const C = THREE.ShaderChunk, c = C.shadowmap_pars_fragment, i = c.indexOf('float getShadow('), j = c.indexOf('vec2 cubeToUV('); C.shadowmap_pars_fragment = c.slice(0, i) + `
  float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowBias,float shadowRadius,vec4 shadowCoord){
    vec3 q=shadowCoord.xyz/shadowCoord.w;q.z+=shadowBias;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;
    vec2 m=1./vec2(64.,52.);float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,pen=.075;
    if(shadowRadius>1.5){float s=0.,n=0.;for(int i=0;i<10;i++){float f=float(i)+.5,g=f*2.39996+an;float z=unpackRGBAToDepth(textureLod(shadowMap,q.xy+vec2(cos(g),sin(g))*sqrt(f/10.)*.32*m,0.));if(z<q.z-.006){s+=z;n+=1.;}}if(n>0.)pen=clamp((q.z-s/n)*89.*.026,.04,.3);
      float l=0.,z0=q.z-pen*.0065;for(int i=0;i<18;i++){float f=float(i)+.5,g=f*2.39996+an;l+=step(z0,unpackRGBAToDepth(textureLod(shadowMap,q.xy+vec2(cos(g),sin(g))*sqrt(f/18.)*pen*m,0.)));}return l/18.;}
    float l=0.,z0=q.z-pen*.0065;for(int i=0;i<9;i++){float f=float(i)+.5,g=f*2.39996+an;l+=step(z0,unpackRGBAToDepth(textureLod(shadowMap,q.xy+vec2(cos(g),sin(g))*sqrt(f/9.)*pen*m,0.)));}return l/9.;
  }
  ` + c.slice(j); }
