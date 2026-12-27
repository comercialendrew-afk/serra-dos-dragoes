// Vitrine para conferir os modelos lado a lado. Com o jogo aberto em http://localhost:8123, no console:
//   await import('/ferramentas/testes/vitrine.js'); vitrine('dragoes', 3)
// tipos: 'dragoes' (forma 0-4), 'formas' (id do dragão), 'gente' (companheiros), 'tropas' (nível 0-2), 'chefes', 'ovos'
window.vitrine = async (what, arg = 0, o = {}) => {
  frame = () => {}; document.body.className = 'game'; for (const e of document.querySelectorAll('body *')) if (e !== canvas && !e.contains(canvas)) e.style.display = 'none';
  document.querySelectorAll('dialog').forEach(d => d.close()); if (world) { scene.remove(world.root); } clearUnits(); FX.clear();
  if (window.vit) scene.remove(window.vit); const g = window.vit = new THREE.Group(); scene.add(g); canvas.parentElement.style.cssText = 'position:fixed;inset:0;height:100vh';
  const fl = new THREE.Mesh(new THREE.CircleGeometry(60, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7d8a63, roughness: 1 })); fl.receiveShadow = true; g.add(fl); scene.fog = null;
  const put = (r, x, z, yaw = o.yaw ?? .6) => { r.position.set(x, .02, z); r.rotation.y = yaw; g.add(r); return r; }; let dist = 13, cy = 1.4;
  if (what === 'dragoes' || what === 'formas') {
    const L = o.so ? [[o.so, arg]] : what === 'formas' ? [0, 1, 2, 3, 4].map(s => [arg, s]) : (o.tipos || TYPES).map(t => [t, arg]), cols = o.so ? 1 : 3;
    L.forEach(([t, s], i) => { const m = dragonModel(t, s); put(m.root, (i % cols - (cols - 1) / 2) * 5.6, -(i / cols | 0) * 5.2); for (let k = 0; k < 60; k++) m.animate(1 + k / 60, o.boca || 0, .1, o.voo || 0); }); dist = o.so ? 6.5 : 14.5; cy = o.so ? 1.2 : 1.7;
  } else if (what === 'tropas') ['goblin', 'soldier', 'shaman', 'skeleton', 'salaman', 'yeti', 'ogre', 'golem', 'hunter', 'harpy', 'gargoyle'].filter(() => !o.tipos).concat(o.tipos || []).forEach((t, i) => { const m = enemyModel(t, arg); if (o.mat) m.setMat(MAT[o.mat]); m.walk(.9 + i); put(m.root, (i < 5 ? i - 2 : (i - 6.5) * 1.35) * 1.9, i < 5 ? 1.5 : -2, .35); });
  else if (what === 'gente') { const L = (o.tipos || [...TYPES, 'twin2']); await Promise.all(L.map(loadMate)); const MM = L.map((t, i) => { const c = Math.ceil(L.length / (o.linhas || 2)), m = mateModel(t); put(m.root, (i % c - (c - 1) / 2) * 1.6, (i / c | 0) * -2, o.yaw ?? .3); return m; }); await new Promise(r => setTimeout(r, 60)); for (const m of MM) { m.play(o.faz || 'idle'); m.aim = o.mira || 0; m.pull = 1; if (o.golpe) m.swing(); for (let k = 0; k < (o.passos || 20); k++) m.tick(.033); } dist = 7.5; cy = 1; }
  else if (what === 'chefes') (o.tipos || ['gking', 'icegiant', 'lich', 'salalord', 'hunter', 'warden', 'iron']).forEach((t, i, L) => { const m = enemyModel(t, 2); m.walk(.9 + i); put(m.root, (i - (L.length - 1) / 2) * (o.passo || 3.1), 0, .3); });
  else { [0, 1, 2].forEach(i => { const m = mesh(EGG, EGGMAT[i]); m.scale.setScalar(3); put(m, (i - 1) * 2.6, 0); m.position.y = 1; }); dist = 8; cy = 1; }
  if (o.dist) dist = o.dist; resize(); const w = innerWidth, h = innerHeight, pr = 1.5; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); Post.size(w * pr, h * pr); camera.aspect = w / h; camera.updateProjectionMatrix();
  camera.position.set(0, cy + dist * .34, dist); camera.lookAt(0, cy, o.so ? 0 : what === 'dragoes' || what === 'formas' ? -2 : 0); sky.position.copy(camera.position); U.time.value = 1.3; g.updateMatrixWorld(true); Post.render(renderer, scene, camera);
  return 'ok tri=' + renderer.info.render.triangles;
};
