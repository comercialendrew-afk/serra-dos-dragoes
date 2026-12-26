// node balc.js 0,1,2 1   joga essas fases (começam em 0) com o robô de robo.js; dificuldade 0 a 2
const start = require('./t.js'); const [, , ids, diff] = process.argv;
(async () => { const { b, open } = await start(); const p = await open(400, 300, 0); await p.evaluate(() => import('/ferramentas/testes/robo.js')); for (const id of ids.split(',')) console.log(await p.evaluate(([i, d]) => robo(i, d), [+id, +(diff ?? 1)])); await b.close(); })();
