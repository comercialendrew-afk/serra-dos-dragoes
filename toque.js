// Batalha no celular (depois de ui.js): botões em roda em volta da pedra ou do dragão, vibração, botão Voltar do Android e tela sempre acesa.
// Um toque já faz (pedido do dono, 28/12/2026). Segurar o dedo mostra a explicação sem comprar; só vender pergunta antes. Aparência em ui/toque.css. No computador, vale o painel de ui.js.
const cel = matchMedia('(max-width:640px),(max-height:480px)');
const vibra = p => { if (TOQUE && store.vibra !== false) try { navigator.vibrate?.(p); } catch (e) {} };
const Toque = (() => {
  const R = 88, B = 31, dock = $('dock'); // raio da roda e metade do botão, em pontos da tela
  const G = p => `<svg class="bi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const UPI = [G('<path d="M12 3c1 4 5 5.500 5 10.500a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 1.700 2.200C10.500 8.500 11 5.500 12 3z"/>'), G('<circle cx="12" cy="12" r="3"/><path d="M12 6V2M12 22v-4M6 12H2M22 12h-4"/>'), G('<circle cx="12" cy="7" r="3"/><circle cx="6" cy="16" r="3"/><circle cx="18" cy="16" r="3"/>')];
  let pick = null, age = 0, nudge = 0, aberta = false, lock = null, chk = 0, abriu = 0, lida = '', tl = 0, dedo = false, segura = 0, viu = false, vistos = 0; // lida: onda cuja pista já foi recolhida
  const cost = q => q.buy ? dragonCost(q.buy) : q.up ? upCost(S.sel.dragon, +q.up) : 0, key = q => q.buy ? 'b' + q.buy : q.up ? 'u' + q.up : null;
  // paga: ouro para a chave k
  const paga = k => S.gold >= (k[0] === 'b' ? dragonCost(k.slice(1)) : k[0] === 'u' ? upCost(S.sel.dragon, +k[1]) ?? 1e9 : 0);
  const bt = (ang, cls, attr, dentro, nome, k, r) => { const a = ang * Math.PI / 180; return `<button class="rb ${cls}${k && pick === k ? ' sim' : ''}" ${attr} aria-label="${nome}" style="--x:${(Math.cos(a) * R).toFixed(1)}px;--y:${(Math.sin(a) * R).toFixed(1)}px">${dentro}${r ? rot(r) : ''}</button>`; }, rot = t => `<span class="rn">${t}</span>`;
  const falta = c => S.gold < c ? `<em class="nao">Faltam ${c - S.gold} de ouro</em>` : null;
  const ad = c => Anuncio.serve(c) ? `<button class="vead" data-ad>${IC.play}<span>Ver anúncio: +${RITMO.anuncio.ouro} de ouro</span></button>` : '';

  function compra() {
    const L = Camp.slots().filter(Camp.has), n = L.length, t = pick && pick[0] === 'b' ? pick.slice(1) : null;
    const roda = L.map((t, i) => { const c = dragonCost(t), m = Math.round(mapBonus(t) * 100) / 100, no = dayStop(t); return bt(-90 + i * 360 / n, t + (m > 1 ? ' bom' : m < 1 ? ' ruim' : ''), no ? 'disabled' : `data-buy="${t}"`, `${icon(t)}<b>${no ? '–' : c}</b>${comboWith(t) ? '<i class="cbo">+</i>' : ''}`, `${ELEM[t].name}, ${c} de ouro`, 'b' + t, ELEM[t].name); }).join('');
    if (!t) return [roda, `<h2>Chamar dragão</h2><p>Toque num dragão para chamar. Para ver o que ele faz, segure o dedo nele.${L.some(t => mapBonus(t) > 1) ? ' A seta verde marca quem é mais forte aqui.' : ''}</p>${ad(Math.min(...L.map(dragonCost)))}`];
    const m = Math.round(mapBonus(t) * 100) / 100, D = DRAGONS[t], c = dragonCost(t);
    return [roda, `<h2>${icon(t)}${ELEM[t].name}</h2><p>${D.text}</p>${m !== 1 ? `<p class="${m > 1 ? 'up' : 'dn'}">${pct(m)} de força neste lugar</p>` : ''}${comboWith(t) ? '<p class="cb">Combina com um dragão seu: dano extra</p>' : ''}${falta(c) || `<em>Toque nele para chamar: ${c} de ouro</em>`}${ad(c)}`];
  }
  function cuida(d) {
    const D = DRAGONS[d.type], s = d.st, lv = d.up[0] + d.up[1] + d.up[2], next = s.stage < 4 ? 3 - lv % 3 : 0, pw = POWERS[d.type], nm = [d.type === 'aurora' ? 'Força' : 'Dano', 'Alcance', 'Alvos'];
    const roda = D.tracks.map((n, k) => { const c = upCost(d, k); return bt(-150 + k * 60, d.type, c === null ? 'disabled' : `data-up="${k}"`, `${UPI[k]}<b>${c === null ? 'Máx.' : c}</b><span class="pp">${[0, 1, 2, 3].map(i => `<i class="${i < d.up[k] ? 'on' : ''}"></i>`).join('')}</span>${rot(nm[k])}`, `${nm[k]}${c === null ? ', no máximo' : `, ${c} de ouro`}`, 'u' + k); }).join('')
      + bt(150, 'neu', `data-move ${d.fly || S.running ? 'disabled' : ''}`, `${G('<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>')}<b>Mover</b>`, S.running ? 'Mover só entre as ondas' : 'Mover') + bt(90, 'neu', 'data-mode', `${IC.aim}<b>Alvo</b>${rot(MODES[d.mode])}`, `Alvo: ${MODES[d.mode]}`) + bt(30, 'neu', 'data-vende', `${IC.coin}<b>Vender</b>`, `Vender por ${sellValue(d)}`);
    if (pick === 'v') return [roda, `<h2>Vender?</h2><p>${D.name} vai embora e você recebe ${sellValue(d)} de ouro.</p><div class="sn"><button data-sell>Vender</button><button data-fica>Não</button></div>`];
    const k = pick && pick[0] === 'u' ? +pick[1] : -1, c = k < 0 ? null : upCost(d, k);
    const val = (k, q, u) => [() => d.type === 'aurora' ? Math.round((DRAGONS.aurora.boost + u[0] * .05 + q.stage * .02) * 100) + '%' : fmt(q.dmg), () => q.range.toFixed(1).replace('.', ','), () => q.targets][k](), com = k => { const u = d.up.slice(); u[k]++; const b = stats(d.type, u); b.dmg *= 1 + (d.boost || 0); return val(k, b, u); };
    if (c === null) return [roda, `<h2>${icon(d.type)}${D.name}</h2><ul class="tk">${nm.map((n, k) => `<li><span>${n}</span><b>${val(k, s, d.up)}${upCost(d, k) === null ? '' : ` <i>→</i> <u>${com(k)}</u>`}</b></li>`).join('')}</ul><p>${STAGES[s.stage]}. ${next ? `Mais ${next} ${next > 1 ? 'melhorias' : 'melhoria'} e vira ${STAGES[s.stage + 1]}.` : 'Forma final.'}</p>${d.boost ? `<p>Aurora: +${Math.round(d.boost * 100)}% de força</p>` : ''}${Regra.nota(d) ? `<p>${Regra.nota(d).replace(/^\. /, '')}</p>` : ''}${s.stage >= POWER_STAGE ? '' : `<p>Poder no Ancião: ${pw.name.toLowerCase()}</p>`}${ad([0, 1, 2].map(k => upCost(d, k)).filter(c => c !== null).sort((a, b) => a - b)[0])}`];
    const unit = [d.type === 'poison' ? 'dano por segundo' : d.type === 'aurora' ? 'força aos vizinhos' : 'dano', 'alcance', 'alvos'][k];
    return [roda, `<h2>${UPI[k]}${nm[k]}</h2><p class="de">${val(k, s, d.up)} <span>→</span> <b>${com(k)}</b> ${unit}</p>${next === 1 ? `<p class="up">Com esta, vira ${STAGES[s.stage + 1]}</p>` : ''}${falta(c) || `<em>Toque no botão para melhorar: ${c} de ouro</em>`}${ad(c)}`];
  }
  // o ouro mudou: refaz só a explicação, para não trocar os botões debaixo do dedo
  function explica() { const e = dock.querySelector('.inf'), p = S.sel; if (!e || !p || dedo) return; const h = (p.dragon ? cuida(p.dragon) : compra())[1]; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }
  function desenha() {
    const p = S.sel; aberta = false; dock.classList.remove('fecha');
    if (S.moving) { dock.dataset.m = 'voo'; dock.innerHTML = `<p>${icon(S.moving.type)}<b>Para onde ele voa?</b> Toque numa pedra livre. É de graça.</p><button data-stay>Cancelar</button>`; }
    else if (!p) {
      if (S.running) { dock.dataset.m = 'tropa'; if (vistos !== S.spotted.length) { vistos = S.spotted.length; tl = 0; } dock.classList.toggle('fecha', tl > 5); /* invasor novo abre a lista; cinco segundos depois ela vira o botão do olho */ dock.innerHTML = `<button class="vig" data-vig aria-label="Invasores desta onda">${G('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')}</button><ul class="foes">${S.spotted.map(t => `<li>${ENEMIES[t].name}${t === 'hunter' || t === 'rune' ? '<small>imune ao seu mais forte</small>' : ENEMIES[t].imm.length ? `<small>imune ${ENEMIES[t].imm.map(icon).join('')}</small>` : ''}${ENEMIES[t].fly ? '<small>voa</small>' : ''}</li>`).join('')}</ul>`; }
      else {
        dock.dataset.m = 'dica'; const w = S.wave + 1, T = S.track, ms = S.phase && S.daily ? `<p class="mini">${MODS[S.daily.mod](S.daily)}</p>` : S.phase ? `<ul class="ms mini" aria-label="Missões">${S.phase.mis.map(m => { const bad = ['touch', 'maxd', 'no'].includes(m[0]) && !misOk(m, T), ok = !['touch', 'maxd', 'no', 'gold'].includes(m[0]) && misOk(m, T); return `<li class="${bad ? 'bad' : ''}">${TICK(ok)}${misText(m)}${bad ? '<small>perdida</small>' : ''}</li>`; }).join('')}</ul>` : '';
        dock.classList.toggle('fecha', lida === S.map.id + w); dock.innerHTML = `<button class="vig" data-vig aria-label="O que os vigias contam">${G('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')}</button>${hintFor(w).map(h => `<p class="hint">${h}</p>`).join('')}${S.ground.length ? `<p class="how">${S.rescued ? 'O resgate desta vez já foi usado.' : 'Toque em <b>Resgatar</b> para buscar um ovo caído.'}</p>` : S.wave && S.dragons.length ? '' : '<p class="how">Toque numa pedra marcada para chamar um dragão.</p>'}${S.wave || S.dragons.length > 1 ? '' : ms}`;
      }
    } else { dock.dataset.m = 'roda'; const [r, i] = p.dragon ? cuida(p.dragon) : compra(); const L = dock.querySelector('.roda'), velha = L && L.dataset.p === String(world.perches.indexOf(p)); dock.innerHTML = `<div class="roda${velha ? '' : ' abre'}" data-p="${world.perches.indexOf(p)}">${r}</div><div class="inf" role="status">${i}</div>`; aberta = true; }
    UI.afford(); segue(0);
  }
  // A roda acompanha a pedra. Se ela abriria fora da tela, a câmera desliza até caber
  function segue(dt) {
    const p = S.sel, el = dock.querySelector('.roda'); if (!aberta || !p || !el) return; const W = canvas.clientWidth, H = canvas.clientHeight, m = R + B + 6, topo = 58 + m, deitado = W > H, base = H - m - (deitado ? 2 : 196);
    lookGame(); camera.updateMatrixWorld(); const q = project(p.x, p.y + (p.dragon ? .8 : 0), p.z), lim = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)), x = lim(q.x, m, W - m), y = lim(q.y, topo, base);
    if (nudge > 0 && dt && !ptr.size) { nudge -= dt; const k = Math.min(1, dt * 9); pan((x - q.x) * k, (y - q.y) * k); }
    el.style.transform = `translate(${x}px,${y}px)`; dock.dataset.l = deitado ? x > W / 2 ? 'e' : 'd' : 'b';
  }
  // Deitado: a menor distância em que toca, pedras e ninho cabem entre a barra de cima e a borda de baixo
  const v3 = V(0, 0, 0);
  function cabe() {
    const L = world.perches.map(p => [p.x, p.y + 1, p.z]); for (let d = CAVE; d < world.len; d += 3) { const p = world.at(d); L.push([p.x, .3, p.z]); } L.push([world.nest.x + 1.6, 0, world.nest.z + 1, .3]); /* o ninho fica acima do botão da onda */ cam.x = cam.z = 0;
    for (cam.dist = 22; cam.dist < 60; cam.dist += .5) { let ok = false; for (let i = 0; i < 5; i++) { lookGame(); camera.updateMatrixWorld(); let a = 9, b = -9, c = 9, e = -9; for (const q of L) { v3.set(q[0], q[1], q[2]).project(camera); a = Math.min(a, v3.y - (q[3] || 0)); b = Math.max(b, v3.y); c = Math.min(c, v3.x); e = Math.max(e, v3.x); } ok = b < .76 && a > -.94 && c > -.96 && e < .95; const my = (a + b) / 2 + .09, mx = (c + e) / 2; cam.z -= my * cam.dist * .4; cam.x += mx * cam.dist * .36 * camera.aspect; if (ok) break; } if (ok) break; }
    cam.home = { x: cam.x, z: cam.z }; cam.base = cam.dist;
  }
  const pc = { dock: UI.dock, uncover: UI.uncover, afford: UI.afford, select: UI.select, frame: UI.frame, lost: UI.lostEgg, wend: UI.waveEnd, wstart: UI.waveStart };
  Object.assign(UI, {
    dock() { if (cel.matches) return desenha(); delete dock.dataset.m; pc.dock.call(this); },
    uncover() { if (cel.matches) { if (S.screen === 'game') this.lay(); } else pc.uncover.call(this); },
    afford() { pc.afford.call(this); for (const b of dock.querySelectorAll('.rb')) { const c = S.sel && cost(b.dataset); b.classList.toggle('caro', c > S.gold); } },
    select(p) { pick = null; age = tl = 0; nudge = .9; abriu = performance.now(); pc.select.call(this, p); if (cel.matches) { this.lay(); if (p) vibra(8); } },
    frame(dt) { const g = S.gold; pc.frame.call(this, dt); if (cel.matches && S.screen === 'game') { this.lay(); if (aberta) { segue(dt); goal.wait = Math.max(goal.wait, .3); if (S.running && !S.paused && (age += dt) > 6) this.select(null); else if (S.gold !== ouro && !dedo) { ouro = S.gold; explica(); } } } if (dock.dataset.m === 'dica' && !S.paused && !(S.phase && S.phase.i < 2) && (tl += dt) > 8 && !dock.classList.contains('fecha')) { lida = S.map.id + (S.wave + 1); dock.classList.add('fecha'); } if (dock.dataset.m === 'tropa' && !S.paused && (tl += dt) > 5) dock.classList.add('fecha'); acesa(dt); },
    lostEgg() { vibra([60, 40, 60]); pc.lost.call(this); }, waveEnd() { vibra(35); pc.wend.call(this); },
    waveStart() { if (cel.matches && S.sel) this.select(null); pc.wstart.call(this); },
  });
  let ouro = 0;
  const larga = () => { dedo = false; clearTimeout(segura); }, chave = b => b && key(b.dataset);
  dock.addEventListener('pointerdown', e => { viu = false; if (!cel.matches) return; dedo = true; clearTimeout(segura); const k = chave(e.target.closest('.rb')); if (k) segura = setTimeout(() => { if (!dedo || !S.sel) return; viu = true; age = 0; pick = k; if (k[0] === 'b') UI.hoverRange = DRAGONS[k.slice(1)].range; vibra(12); const D = dedo; dedo = false; explica(); dedo = D; for (const b of dock.querySelectorAll('.rb')) b.classList.toggle('sim', chave(b) === k); }, 420); });
  addEventListener('pointerup', larga); addEventListener('pointercancel', larga); dock.addEventListener('contextmenu', e => { if (cel.matches) e.preventDefault(); });
  dock.addEventListener('click', e => { // antes do dono do painel (ui.js)
    if (!cel.matches) return; const b = e.target.closest('button'); if (!b) return; if ('vig' in b.dataset) { tl = 0; const f = dock.classList.toggle('fecha'); if (dock.dataset.m === 'dica') lida = f ? S.map.id + (S.wave + 1) : ''; return; } if (!S.sel) return;
    if (viu || performance.now() - abriu < 280) { viu = false; return e.stopPropagation(); } /* segurou para ler, ou é o mesmo toque que abriu a roda */ age = 0; const q = b.dataset, k = key(q);
    if ('ad' in q) return; if ('vende' in q || 'fica' in q) { e.stopPropagation(); pick = 'vende' in q ? 'v' : null; vibra(8); return desenha(); } if (!k) { pick = null; return vibra(8); }
    if (cost(q) > S.gold) { e.stopPropagation(); pick = k; vibra([20, 40, 20]); desenha(); const n = [...dock.querySelectorAll('.rb')].find(x => chave(x) === k); if (n) n.classList.add('treme'); return; } // falta ouro: mostra quanto
    pick = null; vibra(22); abriu = performance.now(); if (q.buy) { const p = S.sel; setTimeout(() => { if (S.sel === p && p.dragon) UI.select(null); }, 60); } // chamou: a roda fecha e o dragão aparece
  }, true);
  cel.addEventListener('change', () => { document.documentElement.classList.toggle('cel', cel.matches); UI.lk = null; if (S.screen === 'game') UI.dock(); resize(); });
  document.documentElement.classList.toggle('cel', cel.matches);

  // Botão Voltar do Android: fecha o que estiver aberto em vez de sair do jogo
  function volta() {
    const d = [...document.querySelectorAll('dialog[open]')].pop(); if (d) { if (d.id === 'end') return true; if (d.id === 'lei' && store.lei !== RITMO.online.termos || d.id === 'entrada' && Conta.presa) return false; d.close(); return true; }
    if (S.screen === 'vila') { Vila.volta(); return true; }
    if (S.screen === 'game') { if (S.cine) endScene(); else if (S.moving) UI.select(S.sel); else if (S.sel) UI.select(null); else openOptions(); return true; }
    const v = document.body.dataset.v; if (v === 'thanks') { $('thanksgo').click(); return true; } if (v === 'story') { [...$('story').querySelectorAll('button')].pop()?.click(); return true; } if (v !== 'home' || S.show) { go('home'); return true; } return false;
  }
  if (TOQUE) { const guarda = () => { if (!history.state?.jogo) history.pushState({ jogo: 1 }, ''); }; addEventListener('pointerup', guarda, { passive: true }); addEventListener('popstate', () => { if (!history.state?.jogo && volta()) guarda(); }); }
  // A tela não apaga no meio da batalha
  function acesa(dt) { if ((chk -= dt) > 0 || !TOQUE || !navigator.wakeLock) return; chk = 2; const quer = S.screen === 'game' && !S.paused && !document.hidden; if (quer && !lock) { lock = 1; navigator.wakeLock.request('screen').then(l => { lock = l; l.addEventListener('release', () => { lock = null; }); }).catch(() => { lock = null; chk = 30; }); } else if (!quer && lock?.release) lock.release().catch(() => {}); }
  return { volta, cabe, refaz() { if (cel.matches) desenha(); else UI.afford(); },  get roda() { if (!aberta) return null; const r = dock.querySelector('.roda').getBoundingClientRect(); return { x: r.left, y: r.top, lado: dock.dataset.l, m: R + B }; }, get pick() { return pick; } };
})();
