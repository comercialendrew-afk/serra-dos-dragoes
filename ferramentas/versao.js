// Rode antes de publicar: node ferramentas/versao.js. Marca os arquivos do jogo com a versão, para nenhum aparelho misturar arquivos novos com antigos.
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..'), le = f => fs.readFileSync(path.join(raiz, f), 'utf8').replace(/\r\n/g, '\n');
for (const f of ['termos.html', 'privacidade.html']) if (/\[\[/.test(le(f))) { console.log(`Falta preencher o responsável e o contato em ${f} (procure por [[). Nada foi marcado.`); process.exit(1); }
let s = le('index.html').replace(/((?:src|href)="(?!https?:)[^"?]+\.(?:js|css))\?v=\w+"/g, '$1"').replace(/const VERSAO = '\w*'/, "const VERSAO = ''");
const L = [...s.matchAll(/(?:src|href)="((?!https?:)[^"?]+\.(?:js|css))"/g)].map(m => m[1]), h = require('crypto').createHash('sha1').update(s); for (const f of [...L, 'lod-prepara.js', 'malha.js']) h.update(le(f)); const v = h.digest('hex').slice(0, 10);
s = s.replace(/((?:src|href)="(?!https?:)[^"?]+\.(?:js|css))"/g, `$1?v=${v}"`).replace("const VERSAO = ''", `const VERSAO = '${v}'`);
fs.writeFileSync(path.join(raiz, 'index.html'), s); fs.writeFileSync(path.join(raiz, 'versao.txt'), v + '\n'); console.log(v, L.length, 'arquivos');
