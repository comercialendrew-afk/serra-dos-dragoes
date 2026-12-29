// Níveis de detalhe: cada peça ganha versões com menos triângulos, usadas só quando a diferença é menor que um ponto da tela (ou da sombra).
// As versões ficam no mesmo índice da peça, uma atrás da outra, e drawRange escolhe qual desenhar logo antes de cada desenho.
// Quem simplifica é o meshoptimizer (malha.js, licença MIT), num processo à parte (lod-prepara.js), baixado depois que o jogo abre. Sem ele, tudo é desenhado inteiro, como antes.
const Lod = (() => {
  let M = null, ligado = true, num = 0; const fila = new Set(), indo = new Map(), visto = new WeakSet(), v = new THREE.Vector3();
  const TOL = [1.5, 1.1, .85, .55]; // erro aceito em pontos da tela, por qualidade
  const tri = g => (g.index ? g.index.count : 0) / 3;
  function manda(g) { // envia cópias; a peça original continua sendo desenhada inteira até a resposta chegar
    const p = g.attributes.position, n = p.count, N = g.attributes.normal, C = g.attributes.color, S = g.attributes.surf, at = new Float32Array(n * 7), pos = (g.userData.real || p.array).slice() /* peças juntadas: a posição de verdade, com o dragão montado */, ix = new Uint32Array(g.index.array);
    for (let i = 0; i < n; i++) { if (N) { at[i * 7] = N.array[i * 3]; at[i * 7 + 1] = N.array[i * 3 + 1]; at[i * 7 + 2] = N.array[i * 3 + 2]; } if (C) { at[i * 7 + 3] = C.array[i * 3]; at[i * 7 + 4] = C.array[i * 3 + 1]; at[i * 7 + 5] = C.array[i * 3 + 2]; } if (S) at[i * 7 + 6] = S.array[i]; }
    indo.set(++num, g); M.postMessage({ id: num, pos, ix, at, fina: !!g.userData.real }, [pos.buffer, ix.buffer, at.buffer]);
  }
  function chega({ data: d }) { const g = indo.get(d.id); indo.delete(d.id); if (!g) return; if (d.all) { g.setIndex(new THREE.BufferAttribute(d.all, 1)); g.setDrawRange(0, d.L[0][1]); } g.userData.lod = d.L; }
  function pede(g) { if (visto.has(g)) return; visto.add(g); if (g.index && g.attributes.position.array instanceof Float32Array && g.attributes.position.itemSize === 3 && !g.attributes.position.isInterleavedBufferAttribute && !g.groups.length && !g.morphAttributes.position && tri(g) >= 160) { fila.add(g); g.addEventListener('dispose', foi); } }
  const foi = ({ target: g }) => { fila.delete(g); g.removeEventListener('dispose', foi); for (const [k, x] of indo) if (x === g) indo.set(k, null); if (!g.userData.lod) visto.delete(g); }; // mapa fechado: não gasta trabalho nem memória com ele
  const escala = o => { const e = o.matrixWorld.elements; return Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])); };
  // Distância da câmera até a parte mais próxima da peça; nas peças repetidas (árvores, pedras), até a cópia mais próxima
  function longe(o, g, c) {
    if (!g.boundingSphere) g.computeBoundingSphere(); const p = c.position;
    if (o.isInstancedMesh) { const u = o.userData, k = u.lod ??= { x: 1e9, y: 0, z: 0, d: 0, s: 0 }; if (Math.abs(k.x - p.x) + Math.abs(k.y - p.y) + Math.abs(k.z - p.z) > .4) { const a = o.instanceMatrix.array; let m = 1e9, s = 0; for (let i = 0, n = o.count * 16; i < n; i += 16) { const x = a[i + 12] - p.x, y = a[i + 13] - p.y, z = a[i + 14] - p.z, d = x * x + y * y + z * z; if (d < m) m = d; const q = Math.max(a[i] * a[i] + a[i + 1] * a[i + 1] + a[i + 2] * a[i + 2], a[i + 5] * a[i + 5]); if (q > s) s = q; } k.x = p.x; k.y = p.y; k.z = p.z; k.d = Math.sqrt(m); k.s = Math.sqrt(s); } v.z = k.s; return k.d - g.boundingSphere.radius * k.s; }
    const s = escala(o), e = o.matrixWorld.elements; v.z = s; return Math.hypot(e[12] - p.x, e[13] - p.y, e[14] - p.z) - (g.boundingSphere.radius + g.boundingSphere.center.length()) * s;
  }
  const poe = (g, L, max) => { let k = 0; while (k + 1 < L.length && L[k + 1][2] <= max) k++; g.drawRange.start = L[k][0]; g.drawRange.count = L[k][1]; };
  const P = THREE.Mesh.prototype;
  P.onBeforeRender = function (r, s, c, g) { if (!ligado || !g || !g.index) return; const L = g.userData.lod; if (!L) return pede(g); if (L.length < 2) return; if (!c.isPerspectiveCamera) return poe(g, L, 0); const d = Math.max(c.near, longe(this, g, c)), px = canvas.height / (2 * Math.tan(c.fov * Math.PI / 360) * d); poe(g, L, TOL[Gfx.level] / px / v.z); };
  P.onBeforeShadow = function (r, o, c, sc, g) { if (!ligado || !g || !g.index) return; const L = g.userData.lod; if (!L) return pede(g); if (L.length < 2) return; let s = 1; if (this.isInstancedMesh) { longe(this, g, c); s = v.z; } else s = escala(this); poe(g, L, 1.3 * (sc.right - sc.left) / sun.shadow.mapSize.x / s); };
  return {
    get pronto() { return !!M; }, fila,
    get falta() { return fila.size + indo.size; },
    liga() { try { const w = new Worker(`lod-prepara.js?v=${typeof VERSAO === 'string' ? VERSAO : ''}`, { type: 'module' }); w.onmessage = e => { if (e.data === 'pronto') { M = w; w.onmessage = chega; } else w.terminate(); }; w.onerror = () => { M = null; indo.clear(); }; } catch (e) { /* sem ele, desenha tudo inteiro */ } },
    tick() { for (const g of fila) { if (!M || indo.size > 3) return; fila.delete(g); manda(g); } },
    desliga() { ligado = false; }, religa() { ligado = true; }, // só para comparar nos testes; peças já preparadas ficam no último trecho escolhido
  };
})();
