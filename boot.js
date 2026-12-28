// Último arquivo: abre o jogo quando tudo já foi carregado.
$('leiok').onclick = () => { store.lei = RITMO.online.termos; persist(); $('lei').close(); }; // aviso da primeira vez; volta quando os termos mudam
function boot(data) {
  UI.ctl(); const r = data && data.run; if (r) { store.run = r; resumeRun(); } if (S.screen !== 'game') go('home');
  if (store.lei !== RITMO.online.termos && S.screen !== 'game' && !$('lei').open) { $('lei').showModal(); $('leiok').focus(); }
  new ResizeObserver(resize).observe(canvas.parentElement); $('load').remove(); requestAnimationFrame(frame);
}
// Se a página for atualizada no meio do jogo, volta ao começo da onda atual.
const keepRun = () => S.screen !== 'game' || S.over ? {} : { run: S.running ? S.before : snapshot() };
window.claude?.hot?.snapshot(keepRun);
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
