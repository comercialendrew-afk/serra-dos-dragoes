// Divulgação sem servidor: câmera sem botões, imagem do resultado e vídeo curto do replay, com o nome do jogo. Nada sai do aparelho sem a pessoa mandar.
const Filma = (() => {
  const TIPO = window.MediaRecorder && canvas.captureStream ? ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) : '', H = document.documentElement;
  let tela = null, g = null, rec = null, info = null, acabou = null, pede = null;
  function prepara() { tela = document.createElement('canvas'); const em = canvas.clientWidth / canvas.clientHeight < .95; tela.width = em ? 720 : 1280; tela.height = em ? 1280 : 720; g = tela.getContext('2d'); }
  const letra = (n, f = 'Skranji') => `700 ${n}px ${f}, sans-serif`;
  function texto(t, x, y, n, c, al = 'center') { g.font = letra(n); g.textAlign = al; g.lineJoin = 'round'; g.lineWidth = n * .24; g.strokeStyle = '#3b1a12'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
  function estrela(x, y, r, on) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * .46 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * .3; g.strokeStyle = '#3b1a12'; g.stroke(); g.fillStyle = on ? '#ffd15a' : '#55665d'; g.fill(); }
  function pinta(p, fim) { // cena recortada para caber, título em cima e nome do jogo embaixo
    const W = tela.width, A = tela.height, w = canvas.width, h = canvas.height, k = Math.max(W / w, A / h); g.drawImage(canvas, (W - w * k) / 2, (A - h * k) / 2, w * k, h * k); const u = Math.min(W, A) / 720;
    for (const [y0, y1, a] of [[0, 150 * u, .62], [A - 170 * u, A, .72]]) { const d = g.createLinearGradient(0, y0, 0, y1), c = `rgba(15,34,27,${a})`; d.addColorStop(y0 ? 1 : 0, c); d.addColorStop(y0 ? 0 : 1, 'rgba(15,34,27,0)'); g.fillStyle = d; g.fillRect(0, y0, W, y1 - y0); }
    let n = 44 * u; g.font = letra(n); n = Math.min(n, n * (W - 60) / g.measureText(info.nome).width); texto(info.nome, W / 2, 66 * u, n, '#fff3d6'); texto('Serra dos Dragões', W / 2, A - 34 * u, 58 * u, '#ffd15a');
    if (fim && !info.def) for (let i = 0; i < 3; i++) estrela(W / 2 + (i - 1) * 120 * u, A * .42 - (i === 1 ? 14 * u : 0), (i === 1 ? 62 : 52) * u, i < p.estrelas); const t = `${p.pct}% destruído`; texto(fim ? (info.def ? (p.estrelas ? 'O rival passou' : 'Minha vila resistiu!') : t) : t, W / 2, fim ? A * .42 + 140 * u : 112 * u, (fim ? 54 : 32) * u, '#fff3d6');
  }
  function para(guarda) { const q = rec, f = acabou; rec = acabou = null; if (!q) return; if (!guarda) { q.ondataavailable = q.onstop = null; try { q.stop(); } catch (e) {} q.stream.getTracks().forEach(t => t.stop()); H.classList.remove('grava'); tela = null; return; } q.onstop = () => { q.stream.getTracks().forEach(t => t.stop()); const b = new Blob(q.partes, { type: q.mimeType.split(';')[0] }); f(b.size > 1000 ? { blob: b, tipo: b.type, url: URL.createObjectURL(b) } : null); tela = null; }; q.stop(); }
  function limpa(on) { H.classList.toggle('limpo', on); if (!on) return; const d = document.createElement('p'); d.id = 'limpod'; d.textContent = 'Toque duas vezes na tela para os botões voltarem'; document.getElementById('limpod')?.remove(); document.body.append(d); setTimeout(() => d.remove(), 2600); }
  let ult = 0, ux = 0, uy = 0; addEventListener('pointerup', e => { if (!H.classList.contains('limpo')) return; const t = performance.now(); if (t - ult < 380 && Math.hypot(e.clientX - ux, e.clientY - uy) < 40) { limpa(false); ult = 0; } else ult = t; ux = e.clientX; uy = e.clientY; }, true); addEventListener('keydown', e => { if (e.key === 'Escape' && H.classList.contains('limpo')) { e.preventDefault(); e.stopImmediatePropagation(); limpa(false); } }, true);
  return {
    pode: !!TIPO, envia: !!navigator.canShare, limpa, para,
    get on() { return !!(rec || pede); },
    quadro() { if (pede) { const f = pede; pede = null; prepara(); pinta(f.p, true); tela.toBlob(b => { f.ok(b ? { blob: b, tipo: 'image/jpeg', url: URL.createObjectURL(b) } : null); }, 'image/jpeg', .9); return; } if (rec) pinta(info.placar(), info.fim); },
    foto: (nome, p, def) => new Promise(ok => { info = { nome, def }; pede = { p, ok }; }),
    grava(nome, def, placar, fim) { info = { nome, def, placar, fim: false }; prepara(); try { rec = new MediaRecorder(tela.captureStream(30), { mimeType: TIPO, videoBitsPerSecond: 5e6 }); } catch (e) { rec = null; return fim(null); } rec.partes = []; const q = rec; rec.ondataavailable = e => { if (e.data.size) q.partes.push(e.data); }; acabou = fim; rec.start(1000); },
    fim() { if (!rec) return; info.fim = true; const q = rec; setTimeout(() => { if (rec === q) para(true); }, 2200); },
    async manda(m) { const f = new File([m.blob], 'serra-dos-dragoes.' + (/mp4/.test(m.tipo) ? 'mp4' : /webm/.test(m.tipo) ? 'webm' : 'jpg'), { type: m.tipo }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Serra dos Dragões', text: 'Olha a minha batalha em Serra dos Dragões!' }); } catch (e) { if (e.name !== 'AbortError') return 'Não deu para enviar'; } return ''; } const a = document.createElement('a'); a.href = m.url; a.download = f.name; a.click(); return 'Arquivo guardado nos downloads'; },
  };
})();
