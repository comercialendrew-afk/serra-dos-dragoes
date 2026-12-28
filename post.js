// Pós-processamento: oclusão de ambiente, luz volumétrica, partículas macias, desfoque de movimento, reflexo planar, brilho (bloom) e correção de cor.
// Alto (nível 2): oclusão, brilho e cor. Máximo (nível 3): tudo. Médio: só brilho e cor. A ordem dos passos está em render().
const Post = (() => {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tri.frustumCulled = false; sc.add(tri);
  const mk = (fs, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;' + fs });
  const T = () => ({ t: { value: null } }), v1 = x => ({ value: x }), v2 = () => ({ value: new THREE.Vector2() }), rt = o => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o });
  const main = rt({ samples: 4, depthTexture: new THREE.DepthTexture(4, 4) }), aoT = new THREE.WebGLRenderTarget(4, 4), aoU = new THREE.WebGLRenderTarget(4, 4), A = [rt(), rt(), rt()], B = [rt(), rt(), rt()], comp = rt(), fxT = rt(), vol = rt(), volU = rt(), esp = rt({ generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const Z = 'float Z(vec2 q){float k=textureLod(dz,q,0.).r*2.-1.;return 260./(260.5-k*259.5);}', IGN = 'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
  const bright = mk('uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*p;c+=min(texture2D(t,u+o).rgb,vec3(8.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.25,2.6,l),1.);}', { ...T(), p: v2() });
  const blur = mk('uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}', { ...T(), p: v2() });
  // Oclusão de ambiente em duas escalas: larga (vãos entre pedras, copas) e curta (patas, escadas, dobras). uN amostras por escala
  const ao = mk(`uniform sampler2D dz;uniform vec2 px;uniform float th,as;${Z}${IGN}vec3 P(vec2 q){float z=Z(q);return vec3((q*2.-1.)*vec2(as,1.)*th*z,z);}
    float O(vec3 p,vec3 N,float R,float an){float sr=min(.13,R/(2.*th*p.z)),o=0.;for(int i=0;i<10;i++){float f=float(i),q=sqrt((f+.5)/10.),g=f*2.39996+an;vec3 v=P(u+vec2(cos(g)/as,sin(g))*q*sr)-p;float l=length(v)+1e-4;o+=max(dot(v,N)/l-.14,0.)*max(0.,1.-l*l/(R*R*1.6));}return o/10.;}
    void main(){vec3 p=P(u);if(p.z>90.){gl_FragColor=vec4(1.);return;}vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,d=p-P(u-vec2(0.,px.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(N.z>0.)N=-N;
    float an=ign(gl_FragCoord.xy)*6.283;gl_FragColor=vec4(vec3(max(0.,1.-O(p,N,1.5,an)*1.75-O(p,N,.42,an+2.)*1.05)),1.);}`, { ...T(), dz: v1(null), px: v2(), th: v1(1), as: v1(1) });
  // Alisa a oclusão sem borrar o contorno das coisas: só mistura vizinhos na mesma distância
  const aoB = mk(`uniform sampler2D dz;uniform vec2 p;${Z}void main(){float z=Z(u),s=texture2D(t,u).r,w=1.;for(int i=1;i<4;i++)for(int k=-1;k<2;k+=2){vec2 q=u+p*float(i*k);float e=max(0.,1.-abs(Z(q)-z)*2.2)*(1.-float(i)*.2);s+=texture2D(t,q).r*e;w+=e;}gl_FragColor=vec4(vec3(s/w),1.);}`, { ...T(), dz: v1(null), p: v2() });
  // Luz volumétrica: caminha pela névoa rasa perto do chão e pergunta ao mapa de sombras se o sol chega ali. Os vãos entre as árvores viram feixes
  const feixe = mk(`uniform sampler2D dz,sh,uN;uniform mat4 iv,sm;uniform vec3 cp,sd,sc;uniform float uT,forca;${IGN}
    float sol(vec3 p){vec4 q=sm*vec4(p,1.);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;return step(q.z-.004,unpackRGBAToDepth(texture2D(sh,q.xy)));}
    void main(){float k=textureLod(dz,u,0.).r;vec4 w=iv*vec4(u*2.-1.,k*2.-1.,1.);vec3 e=w.xyz/w.w-cp;float L=length(e);vec3 d=e/L;float H=8.5,a=0.,b=min(L,75.);if(cp.y>H)a=d.y<-.001?(H-cp.y)/d.y:b;if(a>=b){gl_FragColor=vec4(0.,0.,0.,1.);return;}
    float s=(b-a)/16.,lz=0.,tr=1.,m=max(dot(d,sd),0.),fase=.55+.9*m*m+2.2*pow(m,12.);for(int i=0;i<16;i++){vec3 p=cp+d*(a+s*(float(i)+ign(gl_FragCoord.xy)));float n=texture2D(uN,p.xz*.035+vec2(uT*.006,p.y*.06)).r,D=exp(-max(p.y,0.)*.3)*smoothstep(H,H-3.,p.y)*(.35+1.5*smoothstep(.3,.75,n))*.034*forca;float q=exp(-D*s);lz+=tr*(1.-q)*sol(p);tr*=q;}
    gl_FragColor=vec4(sc*lz*fase,tr);}`.replace('void main', 'void main'), { ...T(), dz: v1(null), sh: v1(null), uN: v1(NOISE), iv: v1(new THREE.Matrix4()), sm: v1(null), cp: v1(new THREE.Vector3()), sd: v1(new THREE.Vector3()), sc: v1(new THREE.Vector3()), uT: U.time, forca: v1(1) });
  feixe.fragmentShader = '#include <packing>\n' + feixe.fragmentShader;
  const volB = mk('uniform vec2 p;void main(){vec4 c=texture2D(t,u)*.227;c+=(texture2D(t,u+p*1.385)+texture2D(t,u-p*1.385))*.316;c+=(texture2D(t,u+p*3.231)+texture2D(t,u-p*3.231))*.0703;gl_FragColor=c;}', { ...T(), p: v2() });
  const FINO = 'vec3 n=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((c-n)*.3,-.1,.1),0.);c*=mix(vec3(.17,.14,.24),vec3(1.),mix(1.,texture2D(ao,u).r,.82));';
  // Junta tudo antes do brilho. mv leva um ponto da tela de agora para onde ele estava no quadro anterior: é o rastro do movimento da câmera
  const junta = mk(`uniform sampler2D ao,vl,fx,dz;uniform vec2 px;uniform mat4 mv;uniform float mb;${IGN}
    void main(){vec3 c=texture2D(t,u).rgb;${FINO}
    if(mb>0.){float k=textureLod(dz,u,0.).r;vec4 q=mv*vec4(u*2.-1.,k*2.-1.,1.);vec2 v=(u-(q.xy/q.w*.5+.5))*mb;float l=length(v/px);if(l>1.){v*=min(1.,.018/length(v));vec3 s=c;float an=ign(gl_FragCoord.xy)-.5;for(int i=0;i<7;i++)s+=texture2D(t,u+v*((float(i)+.5+an)/7.-.5)).rgb;c=mix(c,s/8.,smoothstep(1.,3.,l));}}
    vec4 v=texture2D(vl,u);c=c*mix(1.,v.a,.55)+v.rgb;vec4 f=texture2D(fx,u);gl_FragColor=vec4(c*(1.-min(f.a,1.))+f.rgb,1.);}`, { ...T(), ao: v1(aoT.texture), vl: v1(vol.texture), fx: v1(fxT.texture), dz: v1(null), px: v2(), mv: v1(new THREE.Matrix4()), mb: v1(0) });
  // Correção de cor: sombras puxam para o céu e luzes para o sol de cada região, contraste em curva, cor mais viva onde é pálida, e um grão invisível contra faixas no degradê
  const out = mk(`uniform sampler2D b0,b1,b2,ao;uniform vec2 px;uniform float on;uniform vec3 gS,gL;${IGN}void main(){vec3 c=texture2D(t,u).rgb;if(on>.5){${FINO}}
    c+=texture2D(b0,u).rgb*.3+texture2D(b1,u).rgb*.31+texture2D(b2,u).rgb*.33;float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(gS,gL,smoothstep(.0,.75,l/(l+.35)));c=.2*pow(max(c,0.)/.2,vec3(1.12));l=dot(c,vec3(.2126,.7152,.0722));
    float mx=max(c.r,max(c.g,c.b)),st=(mx-min(c.r,min(c.g,c.b)))/(mx+1e-3);c=max(mix(vec3(l),c,1.07+.17*(1.-st)),0.);vec2 q=u-.5;c*=1.-dot(q,q)*.5;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(ign(gl_FragCoord.xy)-.5)/255.;}`, { ...T(), b0: v1(null), b1: v1(null), b2: v1(null), ao: v1(aoT.texture), px: v2(), on: v1(1), gS: v1(new THREE.Vector3(1, 1, 1)), gL: v1(new THREE.Vector3(1, 1, 1)) });
  const pass = (r, m, src, dst) => { tri.material = m; m.uniforms.t.value = src.texture || src; r.setRenderTarget(dst); r.render(sc, cam); };

  // ---------- reflexo planar: a cena vista por baixo do espelho d'água (todas as poças ficam na mesma altura) ----------
  const YA = .32, cr = new THREE.PerspectiveCamera(), agua = { uR: v1(esp.texture), uRM: v1(new THREE.Matrix4()), uRk: v1(0) }, pl = new THREE.Plane(), q4 = new THREE.Vector4(), cp4 = new THREE.Vector4(), fr = new THREE.Frustum(), m4 = new THREE.Matrix4(), bola = new THREE.Sphere(), flip = new THREE.Matrix4().makeScale(1, -1, 1); let vez = 0;
  function espelha(r, scene, camera, w) {
    const L = w && w.water; agua.uRk.value = 0; if (!L || !L.length) return; fr.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); if (!L.some(m => fr.intersectsSphere(bola.set(m.position, m.userData.r)))) return; agua.uRk.value = 1; if (vez++ % 2 && agua.pronta) return; // um quadro sim, outro não
    cr.fov = camera.fov; cr.aspect = camera.aspect; cr.near = camera.near; cr.far = 130; cr.updateProjectionMatrix(); const e = camera.matrixWorld.elements, p = camera.position; cr.position.set(p.x, 2 * YA - p.y, p.z); cr.up.set(e[4], -e[5], e[6]); cr.lookAt(p.x - e[8], 2 * YA - p.y + e[9], p.z - e[10]); cr.updateMatrixWorld(); cr.matrixWorldInverse.copy(cr.matrixWorld).invert();
    agua.uRM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cr.projectionMatrix).multiply(cr.matrixWorldInverse);
    pl.normal.set(0, 1, 0); pl.constant = -YA + .03; pl.applyMatrix4(cr.matrixWorldInverse); cp4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = cr.projectionMatrix.elements; q4.set((Math.sign(cp4.x) + P[8]) / P[0], (Math.sign(cp4.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); cp4.multiplyScalar(2 / cp4.dot(q4)); P[2] = cp4.x; P[6] = cp4.y; P[10] = cp4.z + 1; P[14] = cp4.w; // corta o que está debaixo d'água
    const some = [...L, ...w.grass, FX.points].filter(m => m.visible); for (const m of some) m.visible = false; const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(esp); r.clear(); r.render(scene, cr); r.shadowMap.autoUpdate = au; for (const m of some) m.visible = true; agua.pronta = true;
  }

  const vp = new THREE.Matrix4(), antes = new THREE.Matrix4(), inv = new THREE.Matrix4(), ondeE = new THREE.Vector3(), corT = new THREE.Color(); let tem = false, tq = 0;
  return {
    alvos: { main, aoT, vol, fxT, comp, esp, b0: A[0], b2: A[2] }, fine: true, max: false, agua, bruma: 1,
    // tom de cada região, tirado das próprias cores do céu e do sol
    tom(map) { const f = (h, k) => { corT.set(h); const m = (corT.r + corT.g + corT.b) / 3 || 1; return [1 + (corT.r / m - 1) * k, 1 + (corT.g / m - 1) * k, 1 + (corT.b / m - 1) * k]; }; out.uniforms.gS.value.set(...f(map.sky[0], .13)); out.uniforms.gL.value.set(...f(map.sun, .1)); this.bruma = { pantano: 1.7, floresta: 1.6, meianoite: 1.3, dunas: .8, pico: .7, banquisa: .7 }[map.id] || 1; tem = agua.pronta = false; },
    size(w, h) {
      main.setSize(w, h); const h2 = Math.max(1, w >> 1), v2 = Math.max(1, h >> 1), m = this.max ? 1 : 0; aoT.setSize(h2, v2); aoU.setSize(h2, v2); for (const q of [out, ao, junta]) q.uniforms.px.value.set(1 / w, 1 / h);
      comp.setSize(m ? w : 4, m ? h : 4); fxT.setSize(m ? w : 4, m ? h : 4); esp.setSize(m ? h2 : 4, m ? v2 : 4); vol.setSize(m ? Math.max(1, w / 3 | 0) : 4, m ? Math.max(1, h / 3 | 0) : 4); volU.setSize(vol.width, vol.height); FX.macia(main.depthTexture, w, h); tem = agua.pronta = false;
      for (let i = 0; i < 3; i++) { const k = 4 << i; A[i].setSize(Math.max(1, w / k | 0), Math.max(1, h / k | 0)); B[i].setSize(A[i].width, A[i].height); }
    },
    aquece(r) { const L = [[bright, A[0]], [blur, B[0]], ...(this.fine ? [[ao, aoT], [aoB, aoU]] : []), ...(this.max ? [[feixe, vol], [volB, volU], [junta, comp]] : []), [out, null]]; for (const [m, d] of L) { tri.material = m; r.setRenderTarget(d); r.compile(sc, cam); } },
    render(r, scene, camera) {
      const M = this.max, F = this.fine, dt = main.depthTexture; camera.updateMatrixWorld(); if (M) espelha(r, scene, camera, world); else agua.uRk.value = 0;
      FX.points.visible = !M; r.setRenderTarget(main); r.render(scene, camera); FX.points.visible = true;
      if (F) { ao.uniforms.dz.value = aoB.uniforms.dz.value = dt; ao.uniforms.th.value = Math.tan(camera.fov * Math.PI / 360); ao.uniforms.as.value = camera.aspect; pass(r, ao, dt, aoT); aoB.uniforms.p.value.set(1 / aoT.width, 0); pass(r, aoB, aoT, aoU); aoB.uniforms.p.value.set(0, 1 / aoT.height); pass(r, aoB, aoU, aoT); }
      let src = main;
      if (M) {
        vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); inv.copy(vp).invert(); const f = feixe.uniforms, sm = sun.shadow.map;
        if (sm) { f.dz.value = dt; f.sh.value = sm.texture; f.sm.value = sun.shadow.matrix; f.iv.value.copy(inv); f.cp.value.copy(camera.position); f.sd.value.copy(sun.position).sub(sun.target.position).normalize(); const k = sun.intensity * .2; f.sc.value.set(sun.color.r * k, sun.color.g * k, sun.color.b * k); f.forca.value = this.bruma; pass(r, feixe, dt, vol); for (const e of [1, 2]) { volB.uniforms.p.value.set(e / vol.width, 0); pass(r, volB, vol, volU); volB.uniforms.p.value.set(0, e / vol.height); pass(r, volB, volU, vol); } }
        const ca = r.getClearAlpha(); r.setClearAlpha(0); r.setRenderTarget(fxT); FX.desenha(r, camera); r.setClearAlpha(ca);
        const j = junta.uniforms, ag = performance.now(), dm = Math.max(4, ag - tq), salto = ondeE.distanceTo(camera.position) > 3; tq = ag; j.dz.value = dt; j.mb.value = tem && !salto && !calm && dm < 90 ? Math.min(1, 9 / dm) : 0; j.mv.value.multiplyMatrices(antes, inv); antes.copy(vp); ondeE.copy(camera.position); tem = true; pass(r, junta, main, comp); src = comp;
      }
      out.uniforms.on.value = F && !M ? 1 : 0;
      for (let i = 0; i < 3; i++) {
        if (!i) { bright.uniforms.p.value.set(1 / main.width, 1 / main.height); pass(r, bright, src, A[0]); }
        const s = i ? A[i - 1] : A[0], p = blur.uniforms.p.value; p.set(1 / s.width, 0); pass(r, blur, s, B[i]); p.set(0, 1 / B[i].height); pass(r, blur, B[i], A[i]); out.uniforms['b' + i].value = A[i].texture;
      }
      pass(r, out, src, null);
    },
  };
})();
