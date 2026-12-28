// Regras da vila: construir, melhorar, render, chocar e treinar. Sem 3D, sem página e sem Math.random; a hora vem sempre de fora (t, em milissegundos).
// Um servidor poderá usar este arquivo como está. Números em vila-ritmo.js. No teste: node ferramentas/testes/vila.js
if (typeof module !== 'undefined') Object.assign(globalThis, require('./vila-ritmo.js'));
const VR = (() => {
  // r: espaço que ocupa. pronto: fica pronto na hora, sem obra
  const B = {
    ninho: { nome: 'Ninho', r: 2.3, txt: 'O coração da vila. O nível dele libera todo o resto.' },
    tesouro: { nome: 'Tesouro', r: 1.5, txt: 'Rende e guarda ouro para as obras.' },
    mina: { nome: 'Mina de escamas', r: 1.45, txt: 'Rende escamas para treinar e chocar dragões.' },
    incub: { nome: 'Incubadora', r: 1.5, txt: 'Choca dragões novos para a vila.' },
    acamp: { nome: 'Acampamento', r: 1.5, txt: 'Casa dos aliados que lutam com os seus dragões.' },
    torre: { nome: 'Torre', r: .95, alcance: 6.2, txt: 'Atira em quem voa e em quem vem a pé.' },
    guarda: { nome: 'Rochedo de guarda', r: 1.25, alcance: 18, txt: 'Um dragão fica aqui e sai voando para enfrentar quem entrar no círculo.' },
    totem: { nome: 'Runa do escudo', r: 1, txt: 'Enquanto estiver de pé, o ninho recebe só 30% do dano.' },
    balista: { nome: 'Balista', r: .95, alcance: 9.5, txt: 'Alcança longe e fere muito, mas só acerta quem voa.' },
    espinho: { nome: 'Espinhos', r: .7, pronto: true, txt: 'Armadilha que fere quem passa a pé.' },
    muro: { nome: 'Muralha', r: .7, pronto: true, passo: 1.5, txt: 'Segura quem vem a pé. Cada nível deixa o pedaço mais resistente.' },
    enfeite: { nome: 'Enfeite', r: .7, pronto: true, txt: 'Só para deixar a vila do seu jeito.' },
  };
  // região que precisa estar vencida (0 a 7); -1 = livre. fase: basta vencer aquela fase
  const DECO = { bandeira: ['Estandarte', -1], lanterna: ['Lanterna', -1], drakkar: ['Drakkar', -1], fogueira: ['Fogueira', -1], banquete: ['Mesa do banquete', -1], barris: ['Barris de hidromel', -1], armas: ['Lanças e escudos', -1], bigorna: ['Bigorna do ferreiro', -1], poco: ['Poço', -1], flores: ['Canteiro de flores', -1], arvore: ['Árvore sagrada', -1], trofeu: ['Troféu do Rei Goblin', 0], gelo: ['Cristal de gelo', 1], cogumelo: ['Cogumelo gigante', 2], braseiro: ['Braseiro de lava', 3], rainha: ['Estátua da Rainha', 4], runa: ['Pedra rúnica', 5], geodo: ['Geodo', 6], costela: ['Ossada antiga', 7] };
  const CENA = ['serra', 'pico', 'pantano', 'cratera', 'fortaleza', 'cume', 'gruta', 'covil', 'floresta', 'costa', 'dunas', 'ruinas', 'salao', 'canion', 'vulcao', 'banquisa', 'fundo', 'origem', 'espelhos', 'nuvens', 'relogio', 'meianoite', 'alvorada']; // a região k libera o cenário k; a serra é a do começo
  const LADO = { // o mesmo dragão age diferente no ataque e na defesa
    fire: ['Queima o alvo e o que estiver colado nele.', 'Chamas em quem chega perto.'], poison: ['Corrói escudos.', 'Fere vários de uma vez.'], ice: ['Congela as defesas por instantes.', 'Deixa os atacantes lentos.'],
    thunder: ['O raio salta entre construções.', 'Dano maior contra quem voa.'], twin: ['Ataca dois alvos ao mesmo tempo.', 'Cobre dois lados da vila.'], night: ['Invisível nos primeiros segundos.', 'Emboscada: o primeiro golpe vale por dois.'],
    wind: ['A rajada atrasa os tiros das torres.', 'Empurra os atacantes para longe.'], tide: ['A onda atinge tudo o que estiver em linha.', 'Encharca e atrasa quem vem a pé.'], steel: ['Arrebenta muralhas e torres de perto.', 'Aguenta muito mais dano.'],
    crystal: ['Prende uma defesa em cristais.', 'Prende um atacante por instantes.'], aurora: ['Fortalece e cura os dragões ao lado.', 'Protege as construções em volta.'],
    root: ['Raízes seguram uma defesa por instantes.', 'Agarra quem vem a pé.'], sand: ['Cega a defesa, que atira mais devagar.', 'Fere vários de uma vez.'],
    echo: ['O grito fere tudo em volta do alvo.', 'O eco atrasa quem ataca.'], magma: ['Corrói escudos e pega o que estiver colado.', 'Fere vários de uma vez.'], mirror: ['A luz salta de um alvo para outro.', 'O reflexo passa de um atacante ao outro.'], sun: ['Raio forte, ótimo contra o ninho.', 'Muito dano em um alvo só.'],
  };
  const raio = v => RITMO.terreno.comeco + (ninho(v).lv - 1) * RITMO.terreno.cresce, teste = () => RITMO.modo === 'teste', hora = () => (teste() ? RITMO.teste.hora : 3600) * 1000; // uma hora da vila, em ms
  const ninho = v => v.b.find(b => b.t === 'ninho'), conta = (v, t) => v.b.filter(b => b.t === t).length, limite = (v, t) => RITMO.limite[t][ninho(v).lv - 1], obras = v => v.b.filter(b => b.fim).length;
  const cinco = n => Math.max(5, Math.round(n * (teste() ? RITMO.teste.preco : 1) / 5) * 5), nivelK = v => Math.min(8, ninho(v).lv - 1);
  // Muralha: cada pedaço tem o seu nível (b.n), pago só com ouro e na hora. Sem b.n (vilas de robôs e batalhas antigas), vale o nível do ninho
  const DESFAZ = 15e4; // por quanto tempo dá para desfazer o que fica pronto na hora (b.h: quando foi posto), em ms
  const acertaMuros = v => { for (const b of v.b) if (b.t === 'muro' && !b.n) b.n = ninho(v).lv; };
  const nivelMuro = (v, b) => b.n || ninho(v).lv, muroPreco = lv => ritmoPreco('obra', Math.min(8, lv - 1), RITMO.peso.muro);
  const preco = (v, t) => t === 'muro' ? muroPreco(1) : ritmoPreco(t === 'ninho' ? 'ninho' : 'obra', nivelK(v), t === 'ninho' ? 1 : RITMO.peso[t]);
  const tempo = (v, t) => ritmoSeg(t === 'ninho' ? 'ninho' : 'obra', nivelK(v), t === 'ninho' ? 1 : RITMO.peso[t]);
  const rende = b => b.t === 'tesouro' ? RITMO.hora[b.lv - 1] / RITMO.limite.tesouro[b.lv - 1] : b.t === 'mina' ? RITMO.escHora[b.lv - 1] / RITMO.limite.mina[b.lv - 1] : 0; // por hora; 0 em obra nova
  const cabeMax = b => Math.round((rende(b) || 0) * RITMO.deposito), pedidas = n => RITMO.obras.slice(0, n).reduce((a, b) => a + b, 0); // obras já feitas, ao todo, para sair do ninho n
  const ovoPreco = v => cinco(RITMO.ovo.preco(v.dr.length)), ovoTempo = () => teste() ? RITMO.teste.ovo : RITMO.ovo.horas * 3600, treinoPreco = d => cinco(RITMO.treino.preco(d.lv)), treinoTempo = d => teste() ? RITMO.teste.treino(d.lv) : RITMO.treino.horas[d.lv - 1] * 3600;
  const guarda = (v, id) => v.b.find(b => b.d === id), forma = lv => Math.min(4, Math.floor((lv - 1) / 3));
  const dist = (a, b) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.z - b.z) * (a.z - b.z)), passo = t => B[t].passo || .75, prende = (t, n) => Math.round(n / passo(t)) * passo(t);
  const cabe = (v, q, fora) => { const r = B[q.t].r; return Math.sqrt(q.x * q.x + q.z * q.z) + r <= raio(v) && v.b.every(o => o.id === fora || dist(o, q) >= r + B[o.t].r - .12); };

  function nova(t) {
    const v = { v: 1, ouro: RITMO.inicio.ouro, esc: RITMO.inicio.escamas, cena: 'serra', tudo: false, t, prox: 100, feitas: 0, viu: {}, dr: [{ id: 1, sp: 'fire', lv: 2 }, { id: 2, sp: 'ice', lv: 1 }, { id: 3, sp: 'poison', lv: 1 }], ovo: null, treino: null, b: [] };
    v.b = [{ id: 1, t: 'ninho', lv: 1, x: 0, z: 0 }, { id: 2, t: 'tesouro', lv: 1, x: 5.25, z: -2.25, s: 0 }, { id: 3, t: 'mina', lv: 1, x: .75, z: -6, s: 0 }, { id: 4, t: 'torre', lv: 1, x: -4.5, z: 6.75 }, { id: 5, t: 'guarda', lv: 1, x: -6.75, z: -.75, d: 2 }];
    let id = 20; for (const [x, z] of [[-6, -4], [-6, -3], [-6, -2], [-6, -1], [-6, 0], [-6, 1], [-6, 4], [-5, 5], [-4, 6], [-3, 6], [-2, 6], [-1, 6], [0, 6], [1, 6]]) v.b.push({ id: id++, t: 'muro', lv: 1, n: 1, x: x * 1.5, z: z * 1.5 }); // meia muralha, aberta na estrada
    return v;
  }
  // Faz o relógio andar: depósitos enchem, obras terminam. Devolve o que aconteceu, na ordem
  function avanca(v, t) {
    const ev = []; if (t < v.t) v.t = t; // relógio do aparelho voltou: não pune nem dá nada
    for (const b of v.b) if (b.h && t - b.h > DESFAZ) delete b.h;
    acertaMuros(v); // muro feito antes de existir melhoria: começa no nível do ninho, como já valia
    const enche = ate => { const h = (ate - v.t) / hora(); for (const b of v.b) if (rende(b)) b.s = Math.min(cabeMax(b), Math.max(b.s || 0, (b.s || 0) + rende(b) * h)); v.t = ate; };
    for (;;) {
      const L = v.b.filter(b => b.fim && b.fim <= t).map(b => ({ em: b.fim, b })); if (v.ovo && v.ovo.fim <= t) L.push({ em: v.ovo.fim, ovo: 1 }); if (v.treino && v.treino.fim <= t) L.push({ em: v.treino.fim, tr: 1 }); if (!L.length) break;
      L.sort((a, b) => a.em - b.em); const q = L[0]; if (q.em > v.t) enche(q.em);
      if (q.b) { delete q.b.fim; delete q.b.ini; q.b.lv++; if (q.b.t !== 'ninho') v.feitas++; ev.push({ k: 'obra', b: q.b }); }
      else if (q.ovo) { const d = { id: v.prox++, sp: v.ovo.sp, lv: 1 }; v.dr.push(d); v.ovo = null; ev.push({ k: 'ovo', d }); }
      else { const d = v.dr.find(d => d.id === v.treino.id), a = forma(d.lv); d.lv++; v.treino = null; ev.push({ k: 'treino', d, forma: forma(d.lv) !== a }); }
    }
    enche(t); return ev;
  }
  // Cada "por que não" devolve o motivo em texto, ou '' quando pode. C = o que a campanha liberou: { fases, tem(espécie), regiao(k) }
  const falta = (tem, quer, q) => tem < quer ? `Faltam ${(quer - Math.floor(tem)).toLocaleString('pt-BR')} de ${q}` : '';
  function naoConstroi(v, t, k, C) {
    if (t === 'enfeite' && DECO[k][1] >= 0 && !v.tudo && !C.regiao(DECO[k][1])) return k === 'trofeu' ? 'Vença o Rei Goblin na campanha' : 'Vença a região na campanha';
    const m = limite(v, t); if (conta(v, t) >= m) { const n = RITMO.limite[t].findIndex(x => x > m); return n < 0 ? 'Limite atingido' : `Mais no ninho nível ${n + 1}`; }
    if (!B[t].pronto && obras(v) >= RITMO.construtores) return 'As duas equipes estão em obra'; return falta(v.ouro, preco(v, t), 'ouro');
  }
  function naoMelhora(v, b, C) {
    if (B[b.t].pronto) return 'Não precisa de melhoria'; if (b.fim) return 'Em obra'; const n = ninho(v).lv;
    if (b.t === 'ninho') { if (n >= 10) return 'Nível máximo'; if (!v.tudo) { const f = pedidas(n) - v.feitas; if (f > 0) return `Conclua mais ${f} ${f > 1 ? 'obras' : 'obra'}`; if (C.fases < RITMO.fases[n]) return `Vença ${RITMO.fases[n]} ${RITMO.fases[n] > 1 ? 'fases' : 'fase'} da campanha`; } }
    else if (b.lv >= n) return b.lv >= 10 ? 'Nível máximo' : `Melhore o ninho para o nível ${n + 1}`;
    if (obras(v) >= RITMO.construtores) return 'As duas equipes estão em obra'; return falta(v.ouro, preco(v, b.t), 'ouro');
  }
  const naoChoca = (v, sp, C) => !v.b.some(b => b.t === 'incub' && b.lv) ? 'Construa a Incubadora' : v.ovo ? 'Já há um ovo chocando' : v.dr.length >= RITMO.dragVagas[ninho(v).lv - 1] ? 'Melhore o ninho para ter mais dragões' : !v.tudo && !C.tem(sp) ? 'Liberte na campanha' : falta(v.esc, ovoPreco(v), 'escamas');
  const naoTreina = (v, d) => v.treino ? v.treino.id === d.id ? 'Treinando' : 'Outro dragão está treinando' : d.lv >= 15 ? 'Nível máximo' : d.lv >= RITMO.dragNivel[ninho(v).lv - 1] ? 'Melhore o ninho' : falta(v.esc, treinoPreco(d), 'escamas');
  function constroi(v, q, t, C) { // q: { t, x, z, k }
    if (naoConstroi(v, q.t, q.k, C) || !cabe(v, q)) return null; v.ouro -= preco(v, q.t); const b = { id: v.prox++, t: q.t, lv: 1, x: q.x, z: q.z }; if (q.k) b.k = q.k; if (B[q.t].pronto) { b.p = preco(v, q.t); b.h = t; } if (q.t === 'muro') b.n = 1;
    if (!B[q.t].pronto) { b.lv = 0; b.ini = t; b.fim = t + tempo(v, q.t) * 1000; } v.b.push(b); return b;
  }
  function melhora(v, b, t, C) { if (naoMelhora(v, b, C)) return false; v.ouro -= preco(v, b.t); b.ini = t; b.fim = t + tempo(v, b.t) * 1000; return true; }
  function move(v, b, x, z) { if (!cabe(v, { ...b, x, z }, b.id)) return false; b.x = x; b.z = z; return true; }
  // Muda várias peças de uma vez, ou nenhuma. L: [[id, x, z]]
  function arruma(v, L) {
    const P = new Map(L.map(q => [q[0], q])); if (!L.length || P.size !== L.length || L.some(q => !v.b.some(b => b.id === q[0] && b.t !== 'ninho'))) return false;
    const w = { b: v.b.map(b => { const q = P.get(b.id); return q ? { ...b, x: q[1], z: q[2] } : b; }) }; if (w.b.some(b => P.has(b.id) && !cabe(w, b, b.id))) return false; for (const b of v.b) { const q = P.get(b.id); if (q) { b.x = q[1]; b.z = q[2]; } } return true;
  }
  // Desfaz o que acabou de ser posto e devolve o ouro inteiro
  function desfaz(v, ids, t) { const L = v.b.filter(b => ids.includes(b.id)); if (!L.length || L.length !== ids.length || L.some(b => !B[b.t].pronto || !b.h || t - b.h > DESFAZ)) return false; for (const b of L) v.ouro += b.p; v.b = v.b.filter(b => !L.includes(b)); return true; }
  // Arrumações guardadas: só os lugares. O que foi construído depois fica onde está ou vai para o lugar livre mais perto
  const ARR = 3, lugares = v => v.b.filter(b => b.t !== 'ninho').map(b => [b.id, b.x, b.z]);
  function guardaArr(v, i) { v.arr = v.arr || Array(ARR).fill(null); v.arr[i] = lugares(v); return true; }
  function usaArr(v, i) {
    const A = v.arr && v.arr[i]; if (!A) return false; const P = new Map(A.map(q => [q[0], q])), w = { b: [ninho(v)] }, o = [], R = raio(v);
    for (const b of v.b) { const q = P.get(b.id); if (q && b.t !== 'ninho') { const n = { ...b, x: q[1], z: q[2] }; if (!cabe(w, n)) return false; w.b.push(n); o.push([b.id, n.x, n.z]); } }
    for (const b of v.b) if (b.t !== 'ninho' && !P.has(b.id)) {
      let n = { ...b }; if (!cabe(w, n)) { const p = passo(b.t), m = Math.floor(R / p); let bd = 1e9, best = null; for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const q = { ...b, x: i * p, z: j * p }, d = dist(q, b); if (d < bd && cabe(w, q)) { bd = d; best = q; } } if (!best) return false; n = best; }
      w.b.push(n); o.push([b.id, n.x, n.z]);
    }
    return arruma(v, o);
  }
  // Anúncio premiado, sem limite: tira um pouco do tempo de q (construção em obra, v.ovo ou v.treino), ou dá ouro ('ouro') ou escamas ('esc')
  const anGanha = (v, q) => Math.max(1, Math.round((q === 'esc' ? RITMO.escHora : RITMO.hora)[ninho(v).lv - 1] * RITMO.anuncio.horas));
  function anuncia(v, q, t) { if (q === 'ouro' || q === 'esc') { v[q] += anGanha(v, q); return true; } if (!q || !q.fim || q.fim <= t) return false; q.fim = Math.max(t, q.fim - RITMO.anuncio.horas * hora()); return true; }
  function recolhe(v, b) { const n = Math.floor(b.s || 0); if (n < 1) return 0; b.s -= n; v[b.t === 'mina' ? 'esc' : 'ouro'] += n; return n; }
  // Pedaços em linha reta com b, sem falha, na direção em que a linha é mais comprida
  function linhaMuro(v, b) {
    const K = new Map(v.b.filter(q => q.t === 'muro').map(q => [Math.round(q.x / B.muro.passo) + ',' + Math.round(q.z / B.muro.passo), q])), i = Math.round(b.x / B.muro.passo), j = Math.round(b.z / B.muro.passo); let o = [b];
    for (const [dx, dz] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const L = [b]; for (const s of [1, -1]) for (let k = 1; ; k++) { const q = K.get(i + dx * k * s + ',' + (j + dz * k * s)); if (!q) break; L.push(q); } if (L.length > o.length) o = L; } return o;
  }
  // Quanto custa subir um nível em cada pedaço da lista e quais o ouro paga, do mais fraco ao mais forte
  function contaMuros(v, L) { acertaMuros(v); const n = ninho(v).lv, P = L.filter(b => b.t === 'muro' && b.n < n && b.n < 10).sort((a, b) => a.n - b.n || a.id - b.id), paga = []; let total = 0, custo = 0; for (const b of P) { const c = muroPreco(b.n); total += c; if (custo + c <= v.ouro) { custo += c; paga.push(b); } } return { pode: P.length, total, paga, custo }; }
  function melhoraMuros(v, L) { const { paga } = contaMuros(v, L); for (const b of paga) { const c = muroPreco(b.n); v.ouro -= c; b.p = (b.p || 0) + c; b.n++; } return paga.length; }
  function retira(v, b) { if (!B[b.t].pronto) return false; v.ouro += b.t === 'muro' ? Math.floor((b.p || 0) / 2) : Math.floor(Math.min(b.p == null ? Infinity : b.p, preco(v, b.t)) / 2); v.b = v.b.filter(q => q !== b); return true; }
  function poe(v, b, id) { if (b.t !== 'guarda' || !b.lv) return false; const a = guarda(v, id); if (a === b) { b.d = null; return true; } if (a) a.d = null; b.d = id; return true; } // tocar de novo tira
  function choca(v, sp, t, C) { if (naoChoca(v, sp, C)) return false; v.esc -= ovoPreco(v); v.ovo = { sp, ini: t, fim: t + ovoTempo() * 1000 }; return true; }
  function treina(v, d, t) { if (naoTreina(v, d)) return false; v.esc -= treinoPreco(d); v.treino = { id: d.id, ini: t, fim: t + treinoTempo(d) * 1000 }; return true; }
  // Terminar na hora com escamas. q: construção em obra, v.ovo ou v.treino. O fim passa a ser agora, e avanca() entrega o resultado
  const aceleraPreco = (v, q, t) => Math.max(1, Math.ceil(RITMO.acelera * RITMO.escHora[ninho(v).lv - 1] * Math.max(0, q.fim - t) / hora()));
  function acelera(v, q, t) { if (!q || !q.fim) return false; const p = aceleraPreco(v, q, t); if (v.esc < p) return false; v.esc -= p; q.fim = t; return true; }
  return { DESFAZ, ARR, lugares, arruma, desfaz, guardaArr, usaArr, anGanha, anuncia, nivelMuro, muroPreco, linhaMuro, contaMuros, melhoraMuros, aceleraPreco, acelera, B, DECO, CENA, LADO, raio, hora, ninho, conta, limite, obras, preco, tempo, rende, cabeMax, pedidas, ovoPreco, ovoTempo, treinoPreco, treinoTempo, guarda, forma, prende, cabe, nova, avanca, naoConstroi, naoMelhora, naoChoca, naoTreina, constroi, melhora, move, recolhe, retira, poe, choca, treina };
})();
if (typeof module !== 'undefined') module.exports = VR;
