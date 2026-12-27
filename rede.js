// Modo on-line: conversa com o servidor (pasta servidor/). O jogo mostra cada ação na hora e manda para lá; a vila que vale é a que o servidor devolve.
// No computador usa servidor/local.js; no site público, o servidor da Cloudflare em ENDERECO. Se o servidor não responder, o botão On-line não aparece.
const Rede = (() => {
  const ENDERECO = 'https://serra-dos-dragoes.contatoendrew.workers.dev', local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), base = local ? location.origin : ENDERECO, CHAVE = 'serra-dos-dragoes-online', T = id => document.getElementById(id), espera = ms => new Promise(r => setTimeout(r, ms)), limpo = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  let token = '', apelido = '', codigo = '', pronto = false, convite = false, desvio = 0, fila = [], indo = null, ocupado = false, erro = '', aviso1 = '', semRede = false, dados = {}, buscando = {}, apaga = false; const modo0 = RITMO.modo;
  let quem = ''; try { const m = location.hash.match(/^#amigo=(.{3,60})$/); if (m) { quem = decodeURIComponent(m[1]).slice(0, 16); history.replaceState(null, '', location.pathname + location.search); } } catch (e) {} // endereço de convite: #amigo=Apelido
  try { token = localStorage.getItem(CHAVE) || ''; } catch (e) {} const guarda = t => { token = t; try { t ? localStorage.setItem(CHAVE, t) : localStorage.removeItem(CHAVE); } catch (e) {} };
  async function pede(rota, q = {}) {
    const c = new AbortController(), tm = setTimeout(() => c.abort(), 15000); let r, o; try { r = await fetch(`${base}/api/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(q), signal: c.signal, cache: 'no-store' }); o = await r.json(); } catch (e) { throw Object.assign(new Error('Sem conexão com o servidor'), { st: 0 }); } finally { clearTimeout(tm); }
    if (typeof o.agora === 'number') desvio = o.agora - Date.now(); if (!r.ok) { if (r.status === 401) guarda(''); throw Object.assign(new Error(o.erro || 'Não deu certo'), { st: r.status }); } return o;
  }
  // campanha: o servidor só guarda o que já foi liberado
  const camp = () => ({ fases: Object.keys(Camp.data.ph).length, rei: !!Camp.won(2), sp: TYPES.filter(Camp.has), reg: VR.CENA.map((_, k) => k).filter(k => PHASES.every(f => f.r !== k || Camp.won(f.i))) });

  // ---------- fila de ações ----------
  function manda(k0, q = {}) { fila.push({ ...q, k0 }); envia(); }
  function envia() {
    if (indo || !fila.length) return; indo = (async () => {
      await espera(250); const lista = fila.splice(0, 60), lote = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => (b % 36).toString(36)).join('');
      for (let k = 0; ; k++) try { const r = await pede('acoes', { lote, lista }); semRede = false; if (!fila.length) Vila.recebe(r.vila, r.recusadas); return; } catch (e) {
        if (e.st === 401) { fila = []; return Vila.caiu('Entre de novo na sua conta'); } if (e.st && e.st < 500 && e.st !== 429 && e.st !== 409) { fila = []; try { Vila.recebe((await pede('eu', { camp: camp() })).vila, 1); } catch (x) {} return; }
        if (!semRede) { semRede = true; Vila.aviso('Sem conexão. Vou tentar de novo sozinho'); } await espera(Math.min(15000, 1000 * 2 ** k)); }
    })().finally(() => { indo = null; envia(); });
  }
  async function vazia() { const t = Date.now(); while (indo || fila.length) { if (Date.now() - t > 9000) throw new Error('Sem conexão com o servidor'); await espera(60); } }

  // ---------- telas ----------
  const btn = (k, t, c = '', at = '') => `<button class="${c}" data-v="${k}" ${at}><span>${t}</span></button>`, campo = (id, t, x = '') => `<label class="cp">${t}<input id="${id}" autocomplete="off" autocapitalize="off" spellcheck="false" ${x}></label>`;
  function painel(on) {
    const e = erro ? `<p class="mot" role="alert">${limpo(erro)}</p>` : '', oc = ocupado ? 'disabled' : '';
    if (codigo) return `<p>Pronto, <b>${limpo(apelido)}</b>! Este é o seu código secreto. Ele é a única chave da sua conta: guarde num lugar seguro e não mostre a ninguém.</p><p class="cod" id="rdcod">${codigo}</p><div class="fi">${btn('rdcopia', 'Copiar o código')}${btn('rdguardei', 'Já guardei', 'main')}</div>`;
    if (!token) return `<p>No on-line, a sua vila enfrenta as vilas de outros jogadores. Ela começa do zero e é separada desta.</p>${campo('rdnome', 'Apelido', 'maxlength="16" placeholder="3 a 16 letras"')}${convite ? campo('rdconv', 'Palavra de entrada', 'maxlength="40" placeholder="peça a quem convidou você"') : ''}<p class="pq">Não use o seu nome completo. Todo mundo vê o apelido.</p>${campo('rdamigo', 'Quem convidou você? (opcional)', `maxlength="16" placeholder="apelido do amigo" value="${limpo(quem)}"`)}${e}<div class="fi">${btn('rdcria', 'Criar conta', 'main', oc)}</div><h3>Já tenho conta</h3>${campo('rdcodigo', 'Código secreto', 'maxlength="40" placeholder="XXXX-XXXX-XXXX-XXXX"')}<div class="fi">${btn('rdentra', 'Entrar', '', oc)}</div>`;
    return `<p>${on ? `Você está na vila on-line como <b>${limpo(apelido)}</b>.` : 'Sua conta on-line está ligada neste aparelho.'}</p>${e}<div class="fi">${on ? btn('rdsaiv', 'Voltar à vila de treino', 'main') : btn('rdabre', 'Abrir a vila on-line', 'main', oc)}</div>${on ? `<h3>Conta</h3><p class="pq">Perdeu o código secreto? Gere outro: o antigo deixa de valer, e os outros aparelhos saem da conta.</p><div class="fi">${btn('rdnovo', 'Gerar outro código', '', oc)}${btn('rdsai', 'Sair da conta', '', oc)}</div><p class="pq">Só saia se você tiver o código guardado.</p>${apaga ? `${campo('rdapaga', 'Escreva o seu apelido para apagar tudo', 'maxlength="16"')}<div class="fi">${btn('rdapaga2', 'Apagar para sempre', 'danger', oc)}${btn('rdapaga0', 'Cancelar')}</div>` : `<div class="fi">${btn('rdapaga1', 'Apagar a conta', '', oc)}</div>`}` : ''}`;
  }
  const val = id => (T(id) || {}).value || ''; async function tenta(f) { if (ocupado) return; ocupado = true; erro = ''; Vila.ui(); try { await f(); } catch (e) { erro = e.message; } ocupado = false; Vila.ui(); }
  async function entra() { const r = await pede('eu', { camp: camp() }); apelido = r.apelido; dados = {}; RITMO.modo = r.modo; Vila.abre(r.vila); const p = (r.premios || [])[0]; if (p) Vila.aviso(`${p.motivo}: +${r.premios.reduce((s, q) => s + q.ouro, 0).toLocaleString('pt-BR')} de ouro`); else if (r.pedidos) Vila.aviso(r.pedidos > 1 ? `Você tem ${r.pedidos} pedidos de amizade` : 'Você tem um pedido de amizade'); }
  const faz = {
    rdcria() { const a = val('rdnome'), c = val('rdconv'), m = val('rdamigo').trim(); tenta(async () => { const r = await pede('criar', { apelido: a, entrada: c, ...(m ? { amigo: m } : {}) }); quem = ''; guarda(r.token); apelido = r.apelido; codigo = r.codigo; }); }, rdentra() { const c = val('rdcodigo'); tenta(async () => { const r = await pede('entrar', { codigo: c }); guarda(r.token); apelido = r.apelido; await entra(); }); },
    rdcopia() { navigator.clipboard.writeText(codigo).then(() => Vila.aviso('Código copiado'), () => { const s = getSelection(); s.selectAllChildren(T('rdcod')); Vila.aviso('Selecionei o código. Copie por aqui'); }); }, rdguardei() { codigo = ''; if (!Vila.on) tenta(entra); }, rdabre() { tenta(entra); }, rdsaiv() { Vila.abre(); },
    rdnovo() { tenta(async () => { codigo = (await pede('codigo')).codigo; }); }, rdsai() { tenta(async () => { await vazia(); await pede('sair'); guarda(''); Vila.abre(); }); }, rdapaga1() { apaga = true; }, rdapaga0() { apaga = false; }, rdapaga2() { const a = val('rdapaga'); tenta(async () => { await pede('apagar', { apelido: a }); apaga = false; fila = []; guarda(''); Vila.abre(); Vila.aviso('Conta apagada'); }); },
  };
  // lista guardada por alguns segundos; quando chega, a tela se refaz
  function busca(rota, novo) { const d = dados[rota]; if (!buscando[rota] && (novo || !d || Date.now() - d.em > 30000)) { buscando[rota] = true; pede(rota).then(r => { dados[rota] = { ...r, em: Date.now() }; }, e => { dados[rota] = { lista: [], erro: e.message, em: Date.now() }; }).finally(() => { buscando[rota] = false; if (Vila.on) Vila.ui(); }); } return dados[rota]; }
  const liga = () => { if (base) pede('oi').then(r => { pronto = !!r.ok; convite = r.entrada; if (S.screen === 'vila') Vila.ui(); }, () => {}); }; liga();
  return { get pronto() { return pronto; }, get desvio() { return desvio; }, get apelido() { return apelido; }, get codigo() { return codigo; }, get convite() { return convite; }, get liga() { return base; }, modo0, pede, manda, vazia, painel, faz, busca, limpo, esquece: k => { delete dados[k]; } };
})();
