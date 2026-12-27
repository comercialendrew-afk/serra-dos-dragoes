// Partículas (um único desenho para todas).
const FX = (() => {
  const N = 4800, vel = new Float32Array(N * 3), pos = new Float32Array(N * 3), col = new Float32Array(N * 4), siz = new Float32Array(N), add = new Float32Array(N), ps = [];
  for (let i = 0; i < N; i++) ps.push({ life: 0 });
  const g = new THREE.BufferGeometry(); let head = 0;
  const at = (n, a, k) => { const b = new THREE.BufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); };
  at('position', pos, 3); at('tint', col, 4); at('size', siz, 1); at('glow', add, 1); at('vel', vel, 3); at('seed', new Float32Array(N).map(() => Math.random()), 1);
  // Fagulha rápida estica na direção em que voa; fumaça e poeira recebem luz do sol de um lado. MACIA: some aos poucos ao encostar no chão e nos corpos
  const mat = macia => new THREE.ShaderMaterial({
    defines: macia ? { MACIA: 1 } : {}, uniforms: { k: { value: 500 }, uN: { value: NOISE }, dz: { value: null }, res: { value: new THREE.Vector2(1, 1) } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 tint;attribute float size,glow,seed;attribute vec3 vel;varying vec4 c;varying float gl,sd,st,vz;varying vec2 dr;uniform float k;void main(){c=tint;gl=glow;sd=seed;vec4 p=modelViewMatrix*vec4(position,1.);vz=-p.z;vec2 e=(modelViewMatrix*vec4(vel,0.)).xy;float l=length(e);dr=l>.01?e/l:vec2(1.,0.);st=1.+min(1.6,l*.028/max(size,.05))*step(.5,glow);gl_PointSize=size*k/-p.z*1.25*st;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec4 c;varying float gl,sd,st,vz;varying vec2 dr;uniform sampler2D uN;uniform vec2 res;
      #ifdef MACIA
      uniform sampler2D dz;
      #endif
      void main(){vec2 q=gl_PointCoord-.5,lu=vec2(q.x,-q.y);q=vec2(dot(lu,dr),dot(lu,vec2(-dr.y,dr.x))*st);float rd=length(q)*2.,an=sd*6.3+c.a*2.;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;float n=texture2D(uN,q*.22+sd*vec2(3.7,1.9)).r;float n2=texture2D(uN,q*.6+sd*vec2(1.3,5.1)+c.a*.05).r;n=n*.68+n2*.32;float d=rd+(n-.5)*1.15;float a=c.a*smoothstep(.85,.25,d)*smoothstep(1.,.8,rd);
      #ifdef MACIA
      float z=textureLod(dz,gl_FragCoord.xy/res,0.).r*2.-1.;z=260./(260.5-z*259.5);a*=smoothstep(-.02,.45,z-vz);
      #endif
      if(a<.01)discard;
      vec3 l=pow(c.rgb,vec3(2.2))*(1.+gl*(.7+1.5*smoothstep(.45,.0,d)));l*=mix(clamp(.86+dot(lu,vec2(-.55,.85))*.9+(n-.5)*.5,.45,1.5),1.,step(.2,gl));gl_FragColor=vec4(l,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-gl*.65));}`,
  });
  const m = mat(false), mm = mat(true), points = new THREE.Points(g, m), so = new THREE.Scene(), pm = new THREE.Points(g, mm); points.frustumCulled = pm.frustumCulled = false; points.renderOrder = 5; so.add(pm);
  const rgb = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
  function emit(p, v, life, s0, s1, c0, c1, glow, grav = 0, drag = 0) {
    const i = head = (head + 1) % N; Object.assign(ps[i], { life, max: life, x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, s0, s1, a: rgb(c0), b: rgb(c1), grav, drag }); add[i] = glow;
  }
  function update(dt) {
    for (let i = 0; i < N; i++) {
      const p = ps[i]; if (p.life <= 0) { siz[i] = 0; col[i * 4 + 3] = 0; continue; }
      p.life -= dt; const t = Math.min(1, 1 - p.life / p.max), d = 1 - p.drag * dt;
      p.vy += p.grav * dt; p.vx *= d; p.vy *= d; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; vel[i * 3] = p.vx; vel[i * 3 + 1] = p.vy; vel[i * 3 + 2] = p.vz; siz[i] = p.s0 + (p.s1 - p.s0) * t;
      for (let k = 0; k < 3; k++) col[i * 4 + k] = p.a[k] + (p.b[k] - p.a[k]) * t;
      col[i * 4 + 3] = Math.min(1, (1 - t) * 1.6) * .85;
    }
    for (const k in g.attributes) g.attributes[k].needsUpdate = true;
  }
  const r = s => (Math.random() - .5) * 2 * s;
  function breath(type, from, dir, range, spread, n) {
    const T = { fire: [0xffe27a, 0xd8260a, 1], ice: [0xffffff, 0x4fb4ee, .6], poison: [0xe4ff7a, 0x3f7a12, .1], tide: [0xe8fffc, 0x1f9ab0, .3] }[type];
    for (let i = 0; i < n; i++) {
      const sp = range / .5 * (.75 + Math.random() * .35), a = r(spread), c = Math.cos(a), s = Math.sin(a);
      emit(from, { x: (dir.x * c - dir.z * s) * sp, y: dir.y * sp + r(.8), z: (dir.x * s + dir.z * c) * sp }, .5 + Math.random() * .12, .22, .75 + range * .09, T[0], T[1], T[2], type === 'fire' ? 2.5 : -1);
    }
    if ((type === 'fire' || type === 'ice') && Math.random() < n * .16) { const sp = range * 2.1; emit(from, { x: dir.x * sp + r(1.6), y: dir.y * sp + 1 + Math.random() * 2, z: dir.z * sp + r(1.6) }, .5 + Math.random() * .5, .09, .02, type === 'fire' ? 0xfff0b0 : 0xffffff, type === 'fire' ? 0xff5a10 : 0x9fe4ff, 1.8, -5, .6); } // fagulhas soltas do sopro
  }
  function burst(p, c0, c1, n, sp, glow = 0, size = .3) { for (let i = 0; i < n; i++) emit(p, { x: r(sp), y: Math.random() * sp * 1.2, z: r(sp) }, .4 + Math.random() * .4, size, size * .3, c0, c1, glow, -4, 1); }

  return { points, emit, update, breath, burst, r, scale: v => { m.uniforms.k.value = mm.uniforms.k.value = v; }, macia: (t, w, h) => { mm.uniforms.dz.value = t; mm.uniforms.res.value.set(w, h); }, desenha: (q, c) => q.render(so, c), clear: () => ps.forEach(p => p.life = 0) };
})();
