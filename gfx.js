// Base gráfica: texturas procedurais, materiais, céu, brilho (bloom) e nível de qualidade.
const U = { time: { value: 0 } };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function dataTex(n, fill) {
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = fill(x / n, y / n), i = (y * n + x) * 4; for (let k = 0; k < 4; k++) d[i + k] = Math.max(0, Math.min(255, c[k] * 255)); }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// Ruído que se repete sem emenda. R: manchas, G: grão fino, B: rachaduras, A: seixos.
const NOISE = (() => {
  const h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const val = (x, y, p, s) => { x *= p; y *= p; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), H = (q, w) => h((q + p) % p, (w + p) % p, s); return (H(i, j) * (1 - a) + H(i + 1, j) * a) * (1 - b) + (H(i, j + 1) * (1 - a) + H(i + 1, j + 1) * a) * b; };
  const cell = (x, y, p, s) => { x *= p; y *= p; const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const cx = (i + q + p) % p, cy = (j + w + p) % p, d = Math.hypot(i + q + h(cx, cy, s) - x, j + w + h(cx, cy, s + 9) - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return [a, b - a]; };
  return dataTex(256, (x, y) => {
    const r = val(x, y, 4, 1) * .5 + val(x, y, 8, 2) * .27 + val(x, y, 16, 3) * .15 + val(x, y, 32, 4) * .08, g = val(x, y, 24, 5) * .45 + val(x, y, 48, 6) * .35 + val(x, y, 96, 7) * .2;
    return [(r - .5) * 1.5 + .5, (g - .5) * 1.4 + .5, cell(x + (g - .5) * .02, y + (r - .5) * .05, 8, 11)[1], cell(x, y, 14, 12)[0]];
  });
})();
// Inclinação do relevo fino, já pronta (RG: rocha, BA: grão), para sombrear sem serrilhado
const GRAD = (() => {
  const n = 256, d = NOISE.image.data, at = (x, y, k) => d[(((y + n) % n) * n + (x + n) % n) * 4 + k] / 255, soft = (x, y, k) => (at(x, y, k) * 2 + at(x + 1, y, k) + at(x - 1, y, k) + at(x, y + 1, k) + at(x, y - 1, k)) / 6;
  return dataTex(n, (u, v) => { const x = Math.round(u * n), y = Math.round(v * n), g = (k, m) => [(soft(x + 1, y, k) - soft(x - 1, y, k)) * m + .5, (soft(x, y + 1, k) - soft(x, y - 1, k)) * m + .5]; return [...g(0, 5), ...g(1, 2.2)]; });
})();
const SCALES = dataTex(128, (x, y) => { // escamas em fileiras alternadas
  let a = 9, b = 9; const n = 4, u = x * n, v = y * n;
  for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const d = Math.hypot(u - (i + .5 + (j & 1) * .5), (v - (j + .5)) * 1.1); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  const e = Math.min(1, (b - a) * 2.6), k = .74 + .26 * Math.sqrt(e); return [k, k, k, 1];
});

const GLSL = {
  bump: 'uniform sampler2D uG;void tilt(inout vec3 n,vec3 wn,vec3 g){g-=wn*dot(g,wn);n=normalize(n-(viewMatrix*vec4(g,0.)).xyz);}vec3 tri(vec3 w,vec3 b,float k){vec2 x=texture2D(uG,w.zy*k).rg-.5,y=texture2D(uG,w.xz*k).rg-.5,z=texture2D(uG,w.xy*k).rg-.5;return vec3(0.,x.y,x.x)*b.x+vec3(y.x,0.,y.y)*b.y+vec3(z.x,z.y,0.)*b.z;}',
  rim: '{float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=diffuseColor.rgb*rm*.55;}',
};
function patch(m, key, edit, uniforms) {
  m.onBeforeCompile = s => { s.uniforms.uN = { value: NOISE }; s.uniforms.uG = { value: GRAD }; s.uniforms.uT = U.time; Object.assign(s.uniforms, uniforms || {}); edit(s); };
  m.customProgramCacheKey = () => key; return m;
}
const add = (s, where, at, code) => { s[where] = s[where].replace(`#include <${at}>`, `#include <${at}>\n${code}`); };
// surf: 0 fosco, 1 metal, 2 aceso (olhos, cristais, brasas)
const objectMaterial = (o, wind) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, envMapIntensity: .55, ...o }), 'obj' + (wind || 0), s => {
  add(s, 'vertexShader', 'common', 'attribute float surf;varying float vS;varying vec3 vO;uniform float uT;');
  add(s, 'vertexShader', 'begin_vertex', 'vS=surf;vO=position;' + (wind ? `vec3 ip=instanceMatrix[3].xyz;transformed.x+=(sin(uT*1.3+ip.x*.6+ip.z*.4)+sin(uT*2.9+ip.x)*.35)*${wind}*position.y*position.y;` : ''));
  add(s, 'fragmentShader', 'common', 'varying float vS;varying vec3 vO;uniform sampler2D uN;');
  add(s, 'fragmentShader', 'color_fragment', 'float gn=texture2D(uN,vO.xy*.7+vO.zz*vec2(.31,.57)).r;diffuseColor.rgb*=.8+.4*gn;');
  add(s, 'fragmentShader', 'roughnessmap_fragment', 'roughnessFactor=mix(roughnessFactor,.3,step(.5,vS));');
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
  add(s, 'fragmentShader', 'normal_fragment_maps', 'tilt(normal,normalize(vWN),tri(vW,bw,.3)*.95+tri(vW,bw,.75)*.35);');
  add(s, 'fragmentShader', 'emissivemap_fragment', 'totalEmissiveRadiance+=diffuseColor.rgb*step(1.5,vS)*3.;');
});

// ---------- céu ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, s: { value: new THREE.Color() }, d: { value: new THREE.Vector3(-20, 34, 16).normalize() }, uN: { value: NOISE }, uT: U.time },
  vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 v;uniform vec3 a,b,s,d;uniform sampler2D uN;uniform float uT;void main(){vec3 n=normalize(v);float h=max(n.y,0.);vec3 c=mix(b,a,pow(smoothstep(0.,.55,h),.7));
    vec2 p=n.xz/(h+.22);float k=texture2D(uN,p*.05+uT*.0015).r*.65+texture2D(uN,p*.17+uT*.003).r*.35;k=smoothstep(.5,.78,k)*smoothstep(.02,.2,h);c=mix(c,mix(b,vec3(1.),.6)*1.08,k*.8);
    float g=max(dot(n,d),0.);c+=s*(pow(g,8.)*.25+pow(g,400.)*6.);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(170, 40, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -10;

// ---------- pós-processamento ----------
const Post = (() => {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tri.frustumCulled = false; sc.add(tri);
  const mk = (fs, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;' + fs });
  const T = () => ({ t: { value: null } }), rt = o => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o });
  const main = rt({ samples: 4, depthTexture: new THREE.DepthTexture(4, 4) }), aoT = new THREE.WebGLRenderTarget(4, 4), A = [rt(), rt(), rt()], B = [rt(), rt(), rt()];
  const bright = mk('uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*p;c+=min(texture2D(t,u+o).rgb,vec3(8.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.25,2.6,l),1.);}', { ...T(), p: { value: new THREE.Vector2() } });
  const blur = mk('uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}', { ...T(), p: { value: new THREE.Vector2() } });
  // Sombra de contato: escurece cantos e o chão sob patas, pedras e folhas, a partir da profundidade
  const ao = mk(`uniform vec2 px;uniform float th,as;float Z(vec2 q){float k=textureLod(t,q,0.).r*2.-1.;return 260./(260.5-k*259.5);}vec3 P(vec2 q){float z=Z(q);return vec3((q*2.-1.)*vec2(as,1.)*th*z,z);}
    void main(){vec3 p=P(u);if(p.z>90.){gl_FragColor=vec4(1.);return;}vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,d=p-P(u-vec2(0.,px.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(N.z>0.)N=-N;
    float R=1.1,sr=min(.12,R/(2.*th*p.z)),an=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,o=0.;for(int i=0;i<12;i++){float f=float(i),q=sqrt((f+.5)/12.),g=f*2.4+an;vec3 v=P(u+vec2(cos(g)/as,sin(g))*q*sr)-p;float l=length(v)+1e-4;o+=max(dot(v,N)/l-.16,0.)*max(0.,1.-l*l/(R*R*1.6));}
    gl_FragColor=vec4(vec3(max(0.,1.-o/12.*2.3)),1.);}`, { ...T(), px: { value: new THREE.Vector2() }, th: { value: 1 }, as: { value: 1 } });
  const out = mk(`uniform sampler2D b0,b1,b2,ao;uniform vec2 px;uniform float on;void main(){vec3 c=texture2D(t,u).rgb;
    if(on>.5){vec3 n=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((c-n)*.35,-.12,.12),0.);vec2 h=px*1.5;float k=(texture2D(ao,u+h).r+texture2D(ao,u-h).r+texture2D(ao,u+vec2(h.x,-h.y)).r+texture2D(ao,u+vec2(-h.x,h.y)).r)*.25;c*=mix(vec3(.16,.13,.24),vec3(1.),mix(1.,k,.8));}
    c+=(texture2D(b0,u).rgb+texture2D(b1,u).rgb+texture2D(b2,u).rgb)*.3;float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.12),0.);vec2 q=u-.5;c*=1.-dot(q,q)*.55;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`, { ...T(), b0: { value: null }, b1: { value: null }, b2: { value: null }, ao: { value: aoT.texture }, px: { value: new THREE.Vector2() }, on: { value: 1 } });
  const pass = (r, m, src, dst) => { tri.material = m; m.uniforms.t.value = src.texture || src; r.setRenderTarget(dst); r.render(sc, cam); };
  return {
    fine: true, // oclusão e nitidez só na qualidade alta
    size(w, h) { main.setSize(w, h); aoT.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); out.uniforms.px.value.set(1 / w, 1 / h); ao.uniforms.px.value.set(1 / w, 1 / h); for (let i = 0; i < 3; i++) { const k = 4 << i; A[i].setSize(Math.max(1, w / k | 0), Math.max(1, h / k | 0)); B[i].setSize(A[i].width, A[i].height); } },
    render(r, scene, camera) {
      r.setRenderTarget(main); r.render(scene, camera); out.uniforms.on.value = this.fine ? 1 : 0; if (this.fine) { ao.uniforms.th.value = Math.tan(camera.fov * Math.PI / 360); ao.uniforms.as.value = camera.aspect; pass(r, ao, main.depthTexture, aoT); }
      for (let i = 0; i < 3; i++) {
        if (!i) { bright.uniforms.p.value.set(1 / main.width, 1 / main.height); pass(r, bright, main, A[0]); }
        const s = i ? A[i - 1] : A[0], p = blur.uniforms.p.value; p.set(1 / s.width, 0); pass(r, blur, s, B[i]); p.set(0, 1 / B[i].height); pass(r, blur, B[i], A[i]); out.uniforms['b' + i].value = A[i].texture;
      }
      pass(r, out, main, null);
    },
  };
})();
