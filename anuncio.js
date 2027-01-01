// Anúncio premiado (depois de ui.js): só aparece quando o jogador toca no botão, diz antes qual é o prêmio e pode ser fechado sem prêmio.
// Números em RITMO.anuncio (vila-ritmo.js), desligado. Com ?anuncio=teste no endereço, mostra um anúncio de mentira, que não vem de lugar nenhum e só vale na campanha e na vila de treino.
// De verdade: Google H5 Games Ads (Ad Placement API). O código do Google só é carregado com ligado: true e cliente: 'ca-pub-...'.
const Anuncio = (() => {
  const A = RITMO.anuncio, teste = /[?&]anuncio=teste\b/.test(location.search), ligado = teste || A.ligado && !!A.cliente;
  let abre = null, pedido = false, tenta = 0, vendo = false, ok = null, ganhou = false, antes = false, carga = null;
  const carrega = () => carga ||= new Promise((sim, nao) => {
    window.adsbygoogle = window.adsbygoogle || []; const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous'; s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + A.cliente;
    if (A.geral) { s.dataset.tagForChildDirectedTreatment = '1'; s.dataset.tagForUnderAgeOfConsent = '1'; } // o jogo tem menores de 18: anúncio sem perfil da pessoa
    s.onload = () => { window.adsbygoogle.push({ preloadAdBreaks: 'on', sound: 'on' }); sim(); }; s.onerror = () => { carga = null; nao(); }; document.head.append(s);
  });
  // Pede ao Google um anúncio para ficar guardado; sem anúncio disponível, o botão não aparece
  function prepara() {
    if (teste || pedido || Date.now() < tenta) return; pedido = true; const falhou = () => { pedido = false; abre = null; tenta = Date.now() + 45e3; };
    carrega().then(() => window.adsbygoogle.push({ type: 'reward', name: 'premio', beforeAd() {}, afterAd() {}, beforeReward(f) { abre = f; if (S.screen === 'game') UI.afford(); else if (S.screen === 'vila') Vila.ui(); }, adDismissed() {}, adViewed() { ganhou = true; }, adBreakDone() { if (vendo) fim(); falhou(); tenta = Date.now() + 2e3; } })).catch(falhou);
  }
  function pode() { if (!ligado || vendo) return false; if (teste) return true; if (!navigator.onLine) return false; if (!abre) prepara(); return !!abre; }
  function fim() { if (!vendo) return; vendo = false; Snd.apply(); if (S.screen === 'game') pause(antes); const f = ok, g = ganhou; ok = null; if (g && f) f(); }
  function ve(premio) { if (!pode()) return; vendo = true; ganhou = false; ok = premio; antes = S.paused; if (S.screen === 'game') pause(true); if (teste) return finge(); const f = abre; abre = null; f(); }
  function finge() {
    const d = document.createElement('dialog'); d.id = 'anun'; d.innerHTML = `<h2>Anúncio de teste</h2><p>Aqui vai passar o anúncio de verdade.</p><b class="ct0">5</b><div class="fi"><button data-n>Fechar sem prêmio</button></div>`; document.body.append(d); d.showModal(); let n = 5; const b = d.querySelector('button');
    const t = setInterval(() => { d.querySelector('.ct0').textContent = --n || '✓'; if (n) return; clearInterval(t); ganhou = true; b.className = 'main'; b.textContent = 'Receber o prêmio'; }, 1000); b.onclick = () => d.close(); d.onclose = () => { clearInterval(t); d.remove(); fim(); };
  }
  // ---------- campanha: sem limite de quantos; cada um vale pouco, então o que é caro pede vários ----------
  const vale = () => S.phase && !S.daily && !S.endless && !S.over;
  const serve = c => ligado && vale() && c != null && S.gold < c && pode();
  function ouro() { const p = S.sel; if (vale()) ve(() => { if (S.screen !== 'game' || !vale()) return; S.gold += A.ouro; Snd.play('coin', null, { vol: 1.6 }); if (p) UI.float(p.x, p.y + 2.5, p.z, '+' + A.ouro, '#ffd15a'); Toque.refaz(); }); }
  function escamas() { ve(() => { Camp.data.esc += A.escamas; persist(); Snd.play('coin', null, { vol: 1.6 }); if (S.view === 'sanct' || document.body.dataset.v === 'sanct') sanct(); }); }
  // ---------- velocidade 2× e 3×: um anúncio libera todas as partidas, até fechar o jogo (fica só na memória) ou voltar noutro dia ----------
  let solto = '', toque = 0, livre = null; const dia = () => new Date().toDateString();
  addEventListener('pointerdown', () => { const t = Date.now(); if (solto && solto !== dia()) solto = t - toque < 18e5 ? dia() : ''; toque = t; }, true); // virou o dia jogando sem parar: continua liberado
  const preso = () => ligado && A.velocidade && !solto && livre !== S.dragons; // S.dragons é uma lista nova a cada partida
  function veloz() { // devolve true quando a velocidade pode mudar na hora
    if (!preso()) return true; if (!pode()) { livre = S.dragons; return true; } // sem anúncio para mostrar, a partida fica liberada
    const era = S.paused, d = document.createElement('dialog'); let quer = false; d.id = 'anun'; d.innerHTML = `<h2>Jogar mais rápido?</h2><p>Veja um anúncio e use a velocidade <b>2× e 3×</b> em todas as partidas, até fechar o jogo.</p><div class="fi"><button class="main" data-s>${IC.play}Ver anúncio</button><button data-n>Agora não</button></div>`;
    document.body.append(d); pause(true); d.showModal(); d.onclick = e => { const b = e.target.closest('button'); if (b) { quer = 's' in b.dataset; d.close(); } };
    d.onclose = () => { d.remove(); pause(era); if (quer) ve(() => { solto = dia(); toque = Date.now(); if (S.screen !== 'game') return; S.speed = 2; UI.ctl(); UI.toast('<b>Velocidade liberada</b>2× e 3× em todas as partidas, até fechar o jogo.', 3200); }); }; return false;
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-anesc]')) escamas(); });
  return { ligado, teste, pode, ve, vale, serve, ouro, escamas, preso, veloz, get vendo() { return vendo; } };
})();
