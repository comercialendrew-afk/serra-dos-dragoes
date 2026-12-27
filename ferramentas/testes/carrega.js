// Em celular.html: await carrega('arquivo.js', ...) põe os testes dentro de cada tela
window.carrega = async (...L) => { for (const f of document.querySelectorAll('iframe')) for (const u of L) await new Promise(r => { const s = f.contentDocument.createElement('script'); s.src = '/ferramentas/testes/' + u; s.onload = r; f.contentDocument.head.append(s); }); };
window.todas = c => [...document.querySelectorAll('iframe')].map(f => f.id + ': ' + f.contentWindow.eval(c)).join('\n');
