// Presente do dia e "Compartilhar minha vitória" (pedido do dono, 28/12/2026).
// Presente: um por dia, só por toque; quem falta um dia continua de onde parou. Fica em Camp.data.pres = { k: último dia, n: posição de 0 a 6 }.
const PRES = [5, 6, 8, 10, 12, 15, 25], presAberto = () => Camp.won(0) && !((Camp.data.pres || {}).k >= dayKey()), presDia = () => (Camp.data.pres || {}).n || 0;
const caixa = (id, rotulo) => { const d = document.createElement('dialog'); d.id = id; d.setAttribute('aria-label', rotulo); document.body.append(d); return d; }, CXP = caixa('pres', 'Presente do dia'), CXV = caixa('vit', 'Compartilhar vitória');
function presente(ganhou) {
  const n = presDia(), at = ganhou ? (n + 6) % 7 : n, pode = presAberto();
  CXP.innerHTML = `<h2>Presente do dia</h2><ol class="dias">${PRES.map((q, i) => `<li class="${i < at || ganhou && i === at ? 'ja' : i === at && pode ? 'hoje' : ''}"><small>Dia ${i + 1}</small><b>${i < at || ganhou && i === at ? TICK(true) : '+' + q}</b></li>`).join('')}</ol><p>${ganhou ? `Você recebeu ${ganhou} ${SCALE} escamas. Amanhã tem mais.` : 'Escamas para melhorar os dragões no Santuário. Se você faltar um dia, continua de onde parou.'}</p><div class="acts">${ganhou || !pode ? '<button class="main" data-pf>Fechar</button>' : `<button data-pf>Depois</button><button class="main" data-pg>Receber ${PRES[at]} ${SCALE} escamas</button>`}</div>`;
  if (!CXP.open) CXP.showModal();
}
CXP.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('pf' in b.dataset) return CXP.close(); if (!presAberto()) return CXP.close(); const n = presDia(), g = PRES[n]; Camp.data.esc += g; Camp.data.pres = { k: dayKey(), n: (n + 1) % 7 }; saveCamp(); Snd.play('up'); home(); presente(g); };

// ---------- vitória: imagem da cena com o melhor dragão, feita no aparelho. Só sai dele se a pessoa mandar ----------
const Vitoria = (() => {
  let info = null, foto = null;
  const larga = () => { if (foto && foto.url) URL.revokeObjectURL(foto.url); foto = null; };
  function tela(msg) { CXV.innerHTML = `<h2>Sua vitória</h2>${foto ? `<img src="${foto.url}" alt="Imagem da vitória em ${info.nome}">` : `<p>${msg || 'Preparando a imagem…'}</p>`}<p class="pq" role="status">${foto && msg || ''}</p><div class="acts"><button data-vf>Voltar</button>${foto ? `<button class="main" data-ve>${Filma.envia ? 'Enviar' : 'Guardar imagem'}</button>` : ''}</div>`; if (!CXV.open) CXV.showModal(); }
  CXV.addEventListener('close', larga);
  CXV.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('vf' in b.dataset) return CXV.close(); Filma.manda(foto, `Venci ${info.fase} em Serra dos Dragões! Será que você consegue? ${RITMO.playStore.aberta ? `Baixe grátis na Play Store: ${RITMO.playStore.link}&referrer=utm_source%3Dvitoria` : `Em breve na Play Store. Já dá para testar aqui: ${location.origin}${location.pathname}?de=vitoria`}`).then(t => { if (t && CXV.open) tela(t); }); };
  $('endbox').addEventListener('click', async e => { if (!e.target.closest('[data-vit]')) return; e.stopPropagation(); larga(); tela(); const m = await Filma.vitoria(info); if (!CXV.open) return; foto = m; tela(m ? '' : 'Não deu para criar a imagem neste navegador.'); });
  return { botao(nome, fase, estrelas) { const b = S.dragons.slice().sort((x, y) => y.spent - x.spent)[0]; info = { nome, fase, estrelas, ovos: 10 - S.lost, d: b, dragao: b ? `${DRAGONS[b.type].name}, ${STAGES[b.st.stage].toLowerCase()}` : '' }; return `<button class="cmp" data-vit>${IC.cam}Compartilhar minha vitória</button>`; } };
})();
