// Trabalha à parte (Web Worker), para o jogo não engasgar: recebe uma peça e devolve as versões com menos triângulos. Ver lod.js.
import { MeshoptSimplifier as M } from './malha.js';
const NIVEIS = [.004, .014, .05], FINOS = [.0014, .004, .012, .03]; // personagem inteiro numa peça só: passos menores, porque o tamanho dela é maior
await M.ready; postMessage(M.supported ? 'pronto' : 'nao');
onmessage = ({ data: { id, pos, ix, at, fina } }) => {
  const L = [[0, ix.length, 0]], partes = [ix], tam = M.getScale(pos, 3); let ini = ix.length, ult = ix;
  for (const e of fina ? FINOS : NIVEIS) { const [r, err] = M.simplifyWithAttributes(ult, pos, 3, at, 7, [.12, .12, .12, .25, .25, .25, .3], null, 0, e, []); if (!r.length) break; if (r.length > ult.length * .82) continue; L.push([ini, r.length, Math.max(err, e * .5) * tam]); partes.push(r); ini += r.length; ult = r; }
  if (L.length < 2) return postMessage({ id, L }); const all = new (pos.length / 3 > 65535 ? Uint32Array : Uint16Array)(ini); let o = 0; for (const a of partes) { all.set(a, o); o += a.length; } postMessage({ id, L, all }, [all.buffer]);
};
