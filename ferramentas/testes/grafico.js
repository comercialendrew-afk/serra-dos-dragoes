// Compara a qualidade gráfica na mesma cena parada e mede o tempo de cada nível. No console, com o jogo aberto (não grava o progresso):
//   await import('/ferramentas/testes/grafico.js'); await cena(0, 3)   fase 1 na qualidade máxima;   await mede()   milissegundos por quadro em cada nível
await import('/ferramentas/testes/regioes.js'); window.errs = []; const ce = console.error; console.error = (...a) => { errs.push(a.join(' ').slice(0, 900)); ce(...a); };
const dorme = t => new Promise(r => setTimeout(r, t)); window.nivel = l => { Gfx.auto = false; Gfx.level = l; Gfx.apply(); resize(); };
window.cena = async (i, l, o) => { nivel(l); const t = regiao(i, 2, 10, { para: 1, ...o }); document.querySelectorAll('.dmg,.float,.pop').forEach(e => e.remove()); await dorme(2200); return t + ' erros ' + errs.length; };
window.mede = async (n = 20) => { const gl = renderer.getContext(), px = new Uint8Array(4), R = [], antes = Gfx.level; for (const l of Gfx.names.keys()) { nivel(l); for (let k = 0; k < 6; k++) draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); for (let k = 0; k < n; k++) draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); R.push(Gfx.names[l] + ' ' + ((performance.now() - t) / n).toFixed(1)); } nivel(antes); return R.join(', ') + ' ms por quadro'; };
// folha(3): uma foto de cada região, todas na mesma tela (clique para fechar). perto(k): aproxima a câmera
window.folha = async (l, fases = [0, 3, 6, 9, 13, 16, 19, 22, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 76, 80, 85, 90, 95, 98]) => {
  const W = 360, H = 183, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W * 4; cv.height = H * Math.ceil(fases.length / 4); cv.id = 'folha'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;z-index:99999'; cv.onclick = () => cv.remove(); nivel(l); const nomes = [];
  for (const [k, i] of fases.entries()) { regiao(i, 2, 8, { para: 1 }); await dorme(500); draw(); draw(); c.drawImage(renderer.domElement, k % 4 * W, (k / 4 | 0) * H, W, H); nomes.push(world.map.id); } document.body.append(cv); return nomes.join(' ') + ' erros ' + errs.length + ' ' + errs.slice(0, 2);
};
window.perto = async (d = 17, x = 0, z = 0, p = .42) => { cam.dist = d; cam.x = x; cam.z = z; cam.pitch = p; await dorme(900); };
