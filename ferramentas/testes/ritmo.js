// Simula o ritmo da vila. node ferramentas/testes/ritmo.js mostra o resultado; com "ajusta", procura a quantidade de obras e os preços e grava em vila-ritmo.js.
const fs = require('fs'), path = require('path'), arq = path.join(__dirname, '../../vila-ritmo.js'), { RITMO: R } = require(arq);
const H = 60, D = 1440;
// vis: horas do dia em que entra; atk: vitórias por visita; falta: dia sem jogar (n => true). Cada visita dura 20 minutos.
function joga({ vis, atk, falta = () => false, ate = 9, max = 700 }) {
  let ouro = 600, k = 0, feitas = 0, ini = 0, ult = 0, miss = 0, diaM = 0, nin = null, gastos = 0, ganhos = 600, semOuro = 0, vagas = 0; const obr = [], out = [];
  const fila = () => Array.from({ length: R.obras[k] }, (_, i) => R.varia[i % 5]); let L = fila();
  const fecha = t => { for (let i = obr.length; i--;) if (obr[i] <= t) { obr.splice(i, 1); feitas++; } if (nin !== null && nin <= t) { out.push(nin); k++; feitas = 0; nin = null; if (k < 9) L = fila(); } };
  for (let dia = 0; dia < max && k < ate; dia++) {
    if (falta(dia)) continue;
    let doDia = 0; miss = Math.min(R.missao.porDia * R.missao.guarda, miss + R.missao.porDia * (dia - diaM + (dia ? 0 : 1))); diaM = dia;
    vis.forEach((h, j) => {
      const t0 = dia * D + h * H, prox = (j + 1 < vis.length ? dia * D + vis[j + 1] * H : (dia + 1) * D + vis[0] * H) - t0;
      const g = q => { ouro += q * R.hora[Math.min(8, k)]; ganhos += q * R.hora[Math.min(8, k)]; };
      if (k < 9) { fecha(t0); g(Math.min(R.deposito, (t0 - ult) / H)); ult = t0; }
      for (let m = 0; m <= 20 && k < ate; m += .5) {
        const t = t0 + m; fecha(t); if (k >= ate) break;
        if (m % 5 === 2 && Math.floor(m / 5) < atk) { g(R.ataque.rende * (doDia < R.ataque.cheios ? 1 : R.ataque.depois)); doDia++; }
        if (m === 10) { const n = j === vis.length - 1 ? miss : Math.min(1, miss); g(n * R.missao.rende); miss -= n; }
        while (obr.length + (nin !== null) < R.construtores) {
          const po = q => R.precoObra[k] * q;
          if (!L.length) { if (nin === null && feitas >= R.obras[k] && ouro >= R.precoNinho[k]) { ouro -= R.precoNinho[k]; gastos += R.precoNinho[k]; nin = t + R.ninho[k]; continue; } if (nin === null && feitas >= R.obras[k] && m === 20) semOuro++; break; }
          // de dia pega a obra que termina até a próxima visita; se nenhuma, a mais curta
          const S = [...L].sort((a, b) => b - a), q = S.find(v => v * R.obra[k] <= prox) ?? S.at(-1); if (ouro < po(q)) { if (m === 20) semOuro++; break; }
          ouro -= po(q); gastos += po(q); L.splice(L.indexOf(q), 1); obr.push(t + q * R.obra[k]);
        }
      }
      vagas++;
    });
  }
  return { dias: out.map(t => Math.floor(t / D) + 1), horas: out, semOuro, visitas: vagas, usado: gastos / ganhos };
}
const Q4 = { vis: [8, 12, 18, 22], atk: 2 }, Q1 = { vis: [20], atk: 3 };
function precos() { // o jogador de 4 visitas gasta perto de 80% do que ganha
  const dia4 = 22 + 8 * R.ataque.rende + 3 * R.missao.rende, n2 = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }; let a = 0;
  for (let k = 0; k < 9; k++) { const b = R.dia[k], dias = Math.max(.12, b - a - (k === 2 ? .8 : 0)); const total = .8 * dias * dia4 * R.hora[k]; R.precoNinho[k] = n2(total * .25); R.precoObra[k] = n2(total * .75 / R.obras[k]); a = b; }
  R.precoNinho[0] = 150; R.precoObra[0] = 80; R.precoNinho[1] = 500; R.precoObra[1] = 120;
}
if (process.argv[2] === 'ajusta') {
  for (let k = 2; k < 9; k++) { let melhor = null; for (let q = 4; q <= 70; q++) { R.obras[k] = q; precos(); const d = joga({ ...Q4, ate: k + 1, max: 200 }).horas[k] / D + 1, e = Math.abs(d - (R.dia[k] + .5)); if (!melhor || e < melhor.e) melhor = { e, q }; } R.obras[k] = melhor.q; precos(); }
  let s = fs.readFileSync(arq, 'utf8'); s = s.replace(/obras: \[[^\]]*\]/, `obras: [${R.obras.join(', ')}]`).replace(/precoNinho: \[[^\]]*\], precoObra: \[[^\]]*\]/, `precoNinho: [${R.precoNinho.join(', ')}], precoObra: [${R.precoObra.join(', ')}]`); fs.writeFileSync(arq, s);
}
const mostra = (n, o) => { const r = joga(o); console.log(n.padEnd(34), r.dias.map(d => String(d).padStart(4)).join(''), ` | usa ${(r.usado * 100).toFixed(0)}% do ouro; visitas com ouro curto: ${r.semOuro} de ${r.visitas}`); };
console.log('chegada ao ninho                    ', [2, 3, 4, 5, 6, 7, 8, 9, 10].map(d => String(d).padStart(4)).join('').slice(1)); console.log('meta do dono'.padEnd(34), R.dia.map(d => String(d).padStart(4)).join(''));
mostra('4 visitas por dia', Q4); mostra('3 visitas por dia', { vis: [8, 13, 21], atk: 2 }); mostra('1 visita por dia', Q1); mostra('4 visitas, falta 2 dias por semana', { ...Q4, falta: d => d % 7 > 4 }); mostra('4 visitas, sem nenhum ataque', { ...Q4, atk: 0 }); mostra('4 visitas, 6 ataques em cada', { ...Q4, atk: 6 });
console.log('\nobras por nível', R.obras.join(' '), '= ' + R.obras.reduce((a, b) => a + b)); console.log('preço médio da obra', R.precoObra.join(' ')); console.log('preço do ninho', R.precoNinho.join(' '));
{ // modo teste: joga sem parar, com um ataque de 2 minutos a cada 4 minutos
  let t = 0, ouro = 1500, k = 0, tot = []; const T = R.teste; while (k < 9 && t < 36000) { let falta = R.obras[k], ob = [], nin = null; for (; ;) { t++; ouro += R.hora[k] / T.hora; if (t % 240 === 0) ouro += R.ataque.rende * R.hora[k]; ob = ob.filter(f => f > t || (falta--, false)); if (nin !== null && nin <= t) break; const abertas = R.obras[k] - (R.obras[k] - falta) - ob.length; if (ob.length + (nin !== null) < 2 && abertas > 0 && ouro >= R.precoObra[k] * T.preco) { ouro -= R.precoObra[k] * T.preco; ob.push(t + T.obra(k)); } if (falta === 0 && nin === null && ouro >= R.precoNinho[k] * T.preco) { ouro -= R.precoNinho[k] * T.preco; nin = t + T.ninho(k); } if (t > 36000) break; } tot.push(Math.round(t / 60)); k++; } console.log('\nmodo teste, jogando sem parar: minutos até os ninhos 2 a 10:', tot.join(' ')); }
