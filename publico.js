// Conta o público do jogo, para o dono saber onde divulgar: uma vez por dia, cada aparelho manda só respostas de listas fechadas (tipo de aparelho, de onde veio, até onde jogou).
// Não manda nome, conta, número do aparelho nem endereço. O servidor só soma. Só depois de a pessoa ver o aviso de privacidade; dá para desligar em Opções.
// Link para divulgação: https://…/serra-dos-dragoes/?de=instagram (lista em RITMO.publico.de)
const Publico = (() => {
  const CH = 'serra-dos-dragoes-publico'; let d = {}; try { d = JSON.parse(localStorage.getItem(CH)) || {}; } catch (e) {}
  const grava = () => { try { localStorage.setItem(CH, JSON.stringify(d)); return true; } catch (e) { return false; } }, u = navigator.userAgent;
  const veio = () => {
    const P = RITMO.publico.de, q = (new URLSearchParams(location.search).get('de') || '').toLowerCase(); if (P.includes(q)) return q; if (/^#(convite|amigo)=/.test(location.hash) || Rede.convidado) return 'convite';
    const r = document.referrer; if (!r) return 'direto'; if (r.startsWith('android-app://')) return 'loja'; let h = ''; try { h = new URL(r).hostname; } catch (e) {} if (h === location.hostname) return 'direto';
    for (const [k, x] of [['instagram', /instagram/], ['tiktok', /tiktok/], ['youtube', /youtu/], ['facebook', /facebook|fb\./], ['whatsapp', /whatsapp|wa\.me/], ['loja', /play\.google/], ['google', /google\./]]) if (x.test(h)) return k; return 'outro';
  };
  const aparelho = () => /iPhone|iPod/.test(u) ? 'iphone' : /iPad/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? 'tablet' : /Android/.test(u) ? /Mobile/.test(u) ? 'android' : 'tablet' : 'computador';
  const fase = () => { const n = Object.keys(Camp.data.ph).length; return n === 0 ? '0' : n < 4 ? '1a3' : n < 11 ? '4a10' : n < 26 ? '11a25' : '26mais'; };
  function conta() {
    if (d.nao || navigator.globalPrivacyControl || store.lei !== RITMO.online.termos) return; const hoje = Math.floor((Date.now() - 3 * 36e5) / 864e5); if (d.dia === hoje) return;
    const novo = !d.de; if (novo) d.de = origem; d.dia = hoje; if (!grava()) return; // sem lugar para lembrar, contaria de novo a cada abertura
    Rede.publico({ ap: aparelho(), de: d.de, novo, app: matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || !!navigator.standalone, fase: fase(), lingua: /^pt/i.test(navigator.language) ? 'pt' : /^es/i.test(navigator.language) ? 'es' : /^en/i.test(navigator.language) ? 'en' : 'outra' });
  }
  // fim de fase da campanha: só o número da fase e se venceu, sem mais nada junto. No máximo uma vitória e uma derrota de cada fase por dia
  function resultado(i, venceu, noFim) { if (d.nao || navigator.globalPrivacyControl || store.lei !== RITMO.online.termos) return; const hoje = Math.floor((Date.now() - 3 * 36e5) / 864e5); if (d.fd !== hoje) { d.fd = hoje; d.fl = []; } const k = (venceu ? 'v' : 'p') + i; if (d.fl.includes(k)) return; d.fl.push(k); if (grava()) Rede.publico({ fim: i, venceu, chefe: !venceu && noFim }); }
  const origem = veio(); return { conta, fase: resultado, get ligado() { return !d.nao; }, troca() { if (d.nao) delete d.nao; else d.nao = 1; grava(); } };
})();
