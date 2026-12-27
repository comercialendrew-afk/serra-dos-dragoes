// Capítulo 2, "Além da Serra": fases 26 a 50. Só números e textos; campaign.js junta tudo. Os ataques novos e as regras das regiões ficam em alem.js.
const CAP2 = (() => {
  const M = (id, name, text, fav, special, pts, col, sky, l) => ({ id, name, text, fav, special, alt: 'skeleton', level: 'Final', hp: 1, dragon: {}, enemy: {}, pts, col, sky, ...l });
  const mapas = [
    M('floresta', 'Floresta Velha', 'Árvores mais velhas que a serra. À noite, elas chegam mais perto.', 'root', 'bark', [[-27, 4], [-18, 4], [-11, -1], [-13, -8], [-4, -9], [0, -2], [-4, 5], [4, 9], [11, 4], [9, -4], [18, -6]],
      { path: 0xa88a62, low: 0x47682f, high: 0x35532c, rock: 0x5f665a, top: 0x8aa06a, pool: 0x2f7a6a }, ['#23483e', '#b8c47a'], { fog: 0x7f9a74, sun: 0xffe9b8, amb: 0xc2e4c4, gnd: 0x3f4f30, prop: 'pine', propCol: 0x2c5638 }),
    M('costa', 'Costa dos Naufrágios', 'O mar devolveu os navios, mas não devolveu quem estava neles.', 'tide', 'drowned', [[-27, -5], [-18, -5], [-12, 2], [-15, 9], [-5, 9], [-1, 2], [-5, -6], [4, -9], [10, -3], [7, 5], [18, 6]],
      { path: 0xd8c49a, low: 0x8fa06a, high: 0x6f8c72, rock: 0x6a7480, top: 0xe8e4d4, pool: 0x2f8fa8 }, ['#3f6f8c', '#e8d8b8'], { fog: 0xb4c4c4, sun: 0xfff0d0, amb: 0xc8e2ee, gnd: 0x7a7258, prop: 'navio', propCol: 0x6a4a34 }),
    M('dunas', 'Mar de Areia', 'Ondas que não molham. O vento muda de ideia o tempo todo.', 'sand', 'nomad', [[-27, 0], [-19, -1], [-13, -8], [-5, -9], [-2, -1], [-9, 4], [-3, 10], [6, 8], [6, 0], [12, -6], [19, -4]],
      { path: 0xf0d49a, low: 0xdcb878, high: 0xc89a60, rock: 0xb0764c, top: 0xf0d8a8, pool: 0x3fb0a8 }, ['#d08a4c', '#fbe6b4'], { fog: 0xe8c890, sun: 0xffe8c0, amb: 0xffe6c4, gnd: 0xa8804c, prop: 'duna', propCol: 0xb87848 }),
    M('ruinas', 'Ruínas do Céu', 'Uma cidade que alguém construiu para ficar perto da lua.', 'thunder', 'gargoyle', [[-27, 7], [-18, 7], [-12, 1], [-15, -7], [-6, -9], [-1, -3], [-3, 6], [5, 9], [10, 3], [6, -4], [12, -9], [19, -6]],
      { path: 0xe4d8c4, low: 0x7fa07c, high: 0x688c86, rock: 0xa49c94, top: 0xfaf2e2, pool: 0x6ac0e8 }, ['#4a7ac8', '#ffe4c8'], { fog: 0xd8d8e4, sun: 0xfff2d6, amb: 0xdce6ff, gnd: 0x7c8478, prop: 'coluna', propCol: 0xe4dac8 }),
    M('salao', 'Salão do Rei Sem Sono', 'Mil anos de vigília. Nem as velas se apagam aqui.', 'aurora', 'wraith', [[-27, -3], [-19, -3], [-14, 4], [-7, 9], [0, 5], [-4, -2], [-9, -8], [1, -10], [7, -4], [5, 4], [12, 8], [19, 3]],
      { path: 0xb8c0d4, low: 0x51628a, high: 0x424f7c, rock: 0x5c6584, top: 0xd8e4ff, pool: 0x7aa8ff }, ['#0c1236', '#5a6cb0'], { fog: 0x4c5a90, sun: 0xd4e0ff, amb: 0xb8c8fa, gnd: 0x3a4470, prop: 'trono', propCol: 0x7a86ac }),
  ];
  const regra = { // uma regra nova por região; quem executa é Regra, em alem.js
    floresta: { id: 'noite', nome: 'Noite fechada', text: 'Nas ondas pares anoitece, e os dragões enxergam bem menos. Fogo, Trovão, Duas Cabeças e Aurora iluminam a si e aos vizinhos.' },
    costa: { id: 'mare', nome: 'Maré alta', text: 'De tempos em tempos o mar cobre a estrada: a tropa anda mais depressa, encharcada, e o fogo se apaga. Raio em quem está molhado fere muito mais.' },
    dunas: { id: 'areia', nome: 'Vento que muda', text: 'A cada onda a tempestade cobre parte das pedras. Quem está ali ataca devagar e enxerga menos. Olhe antes da onda e mude os dragões de lugar. O da Areia gosta.' },
    ruinas: { id: 'portal', nome: 'Portais antigos', text: 'Dois portais acendem de tempos em tempos. Invasor que entra no primeiro aceso sai pelo segundo, bem mais perto do ninho.' },
    salao: { id: 'sonho', nome: 'Filhote sonâmbulo', text: 'No meio da onda, um filhote sai do ninho dormindo e anda pela estrada. Se um invasor chegar nele, leva como se fosse um ovo. Se ele acordar a salvo, traz ouro.' },
  };
  const regioes = [
    { map: 'floresta', name: 'Floresta Velha', gift: 'root' }, { map: 'costa', name: 'Costa dos Naufrágios', gift: null }, { map: 'dunas', name: 'Mar de Areia', gift: 'sand' }, { map: 'ruinas', name: 'Ruínas do Céu', gift: null }, { map: 'salao', name: 'Salão do Rei Sem Sono', gift: null },
  ].map(r => ({ ...r, cap: 1, regra: regra[r.map] }));
  const inimigos = {
    bark: { name: 'Tronqueiro', hp: 150, speed: 1.4, armor: 1, gold: 10, imm: ['root'], res: ['tide'], weak: ['fire'], text: 'Um tronco que aprendeu a andar. Raiz não agarra raiz, mas ele queima bem.' },
    drowned: { name: 'Afogado', hp: 95, speed: 1.8, armor: 0, gold: 8, imm: ['tide'], res: ['poison'], weak: ['thunder'], text: 'Voltou do fundo do mar. Água não faz nada, e raio faz muito.' },
    nomad: { name: 'Saqueador das Dunas', hp: 100, speed: 2, armor: 2, gold: 9, imm: ['sand'], weak: ['tide', 'ice'], text: 'Vive na tempestade e anda depressa. Não suporta água nem frio.' },
    oak: { name: 'Carvalho Oco', hp: 2500, speed: .75, armor: 5, gold: 190, imm: ['root'], res: ['tide'], weak: ['fire'], boss: true, steal: 3, text: 'Chefe da Floresta. Enrola um dragão em raízes e chama Tronqueiros.', hint: 'Imune às raízes, e queima bem. Ele enrola o dragão mais próximo: não dependa de um só.' },
    captain: { name: 'Capitão Afogado', hp: 2600, speed: .85, armor: 3, gold: 200, imm: ['tide'], res: ['poison'], weak: ['thunder'], boss: true, steal: 3, text: 'Chefe da Costa. Chama a maré quando quer, e os Afogados vêm com ela.', hint: 'Imune à água. Quando ele chama a maré, todos ficam molhados: é a hora do raio.' },
    worm: { name: 'Verme das Dunas', hp: 2700, speed: .9, armor: 4, gold: 210, imm: ['sand'], res: ['fire'], weak: ['ice'], boss: true, steal: 3, text: 'Chefe do Mar de Areia. Mergulha no chão e, lá embaixo, nada o alcança.', hint: 'Imune à areia. Debaixo da terra ninguém o acerta: guarde os poderes para quando ele subir.' },
    sphinx: { name: 'Vigia Alada', hp: 2500, speed: .9, armor: 6, gold: 220, imm: ['thunder'], res: ['fire'], weak: ['night'], fly: 1.5, boss: true, steal: 3, text: 'Chefe das Ruínas. Voa, transforma um dragão em pedra e pousa para descansar.', hint: 'Imune ao raio. Depois de petrificar um dragão ela pousa por um instante: ataque com tudo.' },
    sleepless: { name: 'Rei Sem Sono', hp: 3500, speed: .8, armor: 4, gold: 280, imm: ['night'], res: ['ice'], weak: ['aurora'], boss: true, steal: 4, text: 'Chefe do Salão. Põe para dormir os seus dois dragões mais fortes, onde estiverem, e chama Espectros.', hint: 'Imune à Sombra, e o gelo faz só metade. Ele mira os dragões mais fortes: espalhe o investimento. A Aurora acorda os vizinhos.' },
  };
  const base = { oak: 'golem', captain: 'ogre', sphinx: 'gargoyle', sleepless: 'hunter' }, esp = p => p.map(([x, z]) => [x, -z]);
  // t: trajetos; os que faltam usam o do mapa da região
  const T = {
    a: [[-27, -2], [-18, -3], [-11, 4], [-3, 6], [4, 0], [10, -6], [18, -5]], b: [[-27, 8], [-17, 8], [-11, 0], [-16, -7], [-6, -9], [1, -2], [8, 5], [17, 6]], c: [[-27, 4], [-18, 5], [-12, -3], [-4, -7], [3, -1], [9, 6], [18, 3]],
    d: [[-27, -9], [-18, -8], [-10, -8], [-7, 0], [-12, 7], [-2, 9], [5, 3], [7, -6], [17, -7]], e: [[-27, 0], [-19, -1], [-14, -8], [-5, -8], [-4, 1], [-9, 8], [2, 9], [9, 3], [10, -6], [19, -7]], f: [[-27, -5], [-18, -6], [-13, 2], [-17, 9], [-6, 10], [0, 3], [-3, -6], [6, -9], [13, -3], [12, 6], [19, 8]],
    g: [[-27, 2], [-18, 1], [-11, -4], [-14, -10], [-4, -10], [0, -3], [-5, 4], [2, 9], [10, 7], [9, -1], [18, -5]], h: [[-27, -4], [-18, -4], [-11, 1], [-3, 5], [-2, -3], [-9, -9], [1, -10], [7, -4], [4, 4], [10, 9], [18, 5]], i: [[-27, -6], [-18, -6], [-10, -1], [-5, 6], [4, 8], [8, 0], [4, -8], [12, -9], [18, -2]],
    j: [[-27, 1], [-18, 0], [-14, -7], [-6, -9], [-6, -1], [-1, 7], [7, 9], [11, 2], [5, -4], [10, -10], [19, -8]], k: [[-27, 6], [-18, 6], [-12, 0], [-14, -7], [-4, -9], [0, -2], [-3, 6], [6, 9], [11, 2], [18, -2]], l: [[-27, -8], [-18, -8], [-10, -4], [-13, 4], [-5, 9], [2, 4], [0, -5], [8, -9], [13, -2], [10, 7], [19, 6]],
    m: [[-27, 7], [-18, 7], [-13, 0], [-7, -7], [2, -9], [3, -1], [-3, 5], [5, 9], [12, 5], [10, -3], [18, -7]], n: [[-27, -5], [-19, -5], [-12, 1], [-6, 8], [2, 8], [1, 0], [-6, -6], [3, -10], [11, -6], [10, 3], [18, 6]], o: [[-27, 0], [-19, 0], [-15, -7], [-6, -9], [-3, -2], [-9, 4], [-2, 10], [7, 8], [6, -1], [12, -8], [19, -4]],
  };
  const F = (r, name, n, hp, mob, hv, mis, pts, text, l) => ({ r, name, n, hp, grow: 1.19, mob, hv, sh: 2, mis, ...(pts ? { pts: T[pts] || pts } : {}), text, ...l });
  const fases = [
    F(8, 'Beira da Mata', 11, .9, ['goblin', 'bark', 'skeleton'], 'ogre', [['maxd', 6], ['power', 4]], 'a', 'Do outro lado da serra, os filhotes dormem e não acordam. A trilha começa aqui.', { grow: 1.17 }),
    F(8, 'Trilha dos Vaga-lumes', 11, .95, ['goblin', 'bark', 'bark'], 'ogre', [['no', 'fire'], ['kinds', 5]], 'b', 'De noite só eles enxergam o caminho.'),
    F(8, 'Clareira das Pedras', 12, .95, ['soldier', 'bark', 'yeti'], 'golem', [['touch'], ['stage', 4]], 'c', 'Alguém arrumou as pedras em círculo. Depois foi embora com pressa.'),
    F(8, 'Raízes Suspensas', 12, 1, ['goblin', 'bark', 'wraith'], 'golem', [['maxd', 6], ['gold', 300]], 'd', 'As árvores aqui andam. Devagar, mas andam.'),
    F(8, 'O Carvalho Oco', 13, .95, ['goblin', 'bark', 'skeleton'], 'golem', [['kinds', 6], ['power', 6]], null, 'A árvore mais velha da mata guarda um ovo no tronco vazio, e não quer visita.', { boss: 'oak' }),
    F(9, 'Praia Cinzenta', 11, .95, ['goblin', 'drowned', 'drowned'], 'ogre', [['no', 'thunder'], ['power', 5]], 'e', 'A trilha acaba no mar. O exército do outro lado, não.'),
    F(9, 'Cemitério de Navios', 12, .95, ['drowned', 'soldier', 'drowned'], 'golem', [['maxd', 6], ['kinds', 6]], 'f', 'Trinta mastros fincados na areia, e nenhum marinheiro. Ainda.'),
    F(9, 'Farol Apagado', 12, 1, ['skeleton', 'drowned', 'salaman'], 'golem', [['touch'], ['power', 6]], 'g', 'Alguém apagou o farol por dentro.'),
    F(9, 'Boca da Maré', 12, 1, ['goblin', 'drowned', 'wraith'], 'golem', [['no', 'ice'], ['gold', 350]], 'h', 'Na maré baixa dá para passar. Eles preferem a alta.'),
    F(9, 'O Drakkar Negro', 13, .95, ['skeleton', 'drowned', 'soldier'], 'golem', [['kinds', 7], ['stage', 4]], null, 'O navio afundou há cem anos. O capitão não aceitou.', { boss: 'captain' }),
    F(10, 'Primeira Duna', 11, .95, ['goblin', 'nomad', 'soldier'], 'ogre', [['maxd', 6], ['power', 5]], 'i', 'Areia até onde a vista alcança, e a vista não alcança muito.'),
    F(10, 'Caravana Perdida', 12, .95, ['nomad', 'soldier', 'nomad'], 'golem', [['no', 'steel'], ['kinds', 6]], 'j', 'As carroças ficaram. Os donos viraram saqueadores.'),
    F(10, 'Oásis de Vidro', 12, 1, ['nomad', 'salaman', 'skeleton'], 'golem', [['touch'], ['gold', 350]], 'k', 'Um raio caiu aqui e a areia virou espelho.'),
    F(10, 'Costelas do Gigante', 12, 1, ['nomad', 'nomad', 'wraith'], 'golem', [['maxd', 7], ['power', 7]], 'l', 'O que morreu aqui era grande. O que o comeu era maior.'),
    F(10, 'Ninho do Verme', 13, .95, ['goblin', 'nomad', 'soldier'], 'golem', [['kinds', 7], ['stage', 4]], null, 'O chão se mexe. Embaixo dele há um ovo quente como o meio-dia.', { boss: 'worm' }),
    F(11, 'Escadaria Quebrada', 12, .95, ['soldier', 'gargoyle', 'skeleton'], 'golem', [['no', 'night'], ['power', 6]], 'm', 'Os degraus sobem até as nuvens. Faltam alguns.', { grow: 1.175 }),
    F(11, 'Jardim Flutuante', 12, .95, ['goblin', 'nomad', 'yeti'], 'golem', [['maxd', 7], ['kinds', 6]], 'n', 'As flores crescem para baixo, e ninguém rega.'),
    F(11, 'Ponte dos Dois Portais', 12, 1, ['drowned', 'bark', 'nomad'], 'golem', [['touch'], ['stage', 4]], 'o', 'Entra-se por um arco e sai-se por outro. A tropa já descobriu.'),
    F(11, 'Biblioteca do Vento', 13, 1, ['skeleton', 'wraith', 'soldier'], 'golem', [['no', 'aurora'], ['power', 7]], 'a', 'Todos os livros estão abertos na mesma página: a história de um rei que não dormia.'),
    F(11, 'A Vigia Alada', 13, .95, ['soldier', 'nomad', 'yeti'], 'golem', [['kinds', 7], ['gold', 400]], null, 'Ela guarda o caminho para o Salão, e só pisca de mil em mil anos.', { boss: 'sphinx' }),
    F(12, 'Portão das Velas', 12, .95, ['goblin', 'wraith', 'bark'], 'golem', [['maxd', 7], ['power', 6]], 'h', 'Dez mil velas acesas. Nenhuma derreteu.'),
    F(12, 'Corredor dos Sonhos', 13, .95, ['drowned', 'wraith', 'nomad'], 'golem', [['no', 'poison'], ['kinds', 6]], 'f', 'Os sonhos roubados dos filhotes ficam aqui, em jarros.'),
    F(12, 'Berço Vazio', 13, 1, ['skeleton', 'yeti', 'wraith'], 'golem', [['touch'], ['power', 8]], 'k', 'O rei também teve um filhote. Faz muito tempo.'),
    F(12, 'Guarda Insone', 13, 1, ['soldier', 'nomad', 'wraith'], 'golem', [['maxd', 7], ['stage', 4]], 'g', 'Eles não dormem porque ele não deixa.'),
    F(12, 'O Rei Sem Sono', 15, .9, ['drowned', 'wraith', 'soldier'], 'golem', [['kinds', 7], ['power', 9]], null, 'Mil anos acordado. Faça o rei descansar e devolva os sonhos aos filhotes.', { boss: 'sleepless', grow: 1.17, last: 1.6 }),
  ];
  const historia = {
    r8: [
      ['O sono que não passa', 'A serra teve um verão inteiro de paz. Então os filhotes começaram a dormir de dia, e uma manhã nenhum deles acordou. Respiram, sorriem, e não abrem os olhos.'],
      ['Além da serra', '“Alguém está bebendo os sonhos deles”, diz a Rainha. “Vem de longe, do outro lado das montanhas, onde eu nunca voei.” A trilha entra numa mata que não está em mapa nenhum.'],
    ],
    r9: [
      ['A voz no tronco', 'O Carvalho tombou e, de dentro dele, saiu um suspiro comprido. Não era dele. Alguém falava pela árvore.'],
      ['Embla', 'Uma moça de cabelo cor de folha sai de trás das pedras com um ovo no colo. “Ele sonhava alto”, conta. “Foi assim que eu o achei. Sonhos vão para o mar. Eu mostro o caminho.”'],
    ],
    r10: [['O diário do Capitão', 'O navio negro afundou de vez. No diário, a última página diz: “O rei paga em ouro por cada sonho. Entreguei os da tripulação. Desde então ninguém aqui consegue morrer.”']],
    r11: [
      ['Debaixo da areia', 'O Verme parou, e a tempestade parou com ele. No ninho havia jarros de barro vazios, centenas deles, com a marca de uma coroa sem olhos fechados.'],
      ['Hakon', 'Um homem coberto de areia dobra um mapa cheio de riscos. “Dei onze voltas neste deserto e perdi a conta”, diz Hakon. “Mas eu vi para onde levam os jarros. Para cima.”'],
    ],
    r12: [
      ['O último degrau', 'A Vigia fechou os olhos pela primeira vez, e pareceu aliviada. Atrás dela, uma porta de gelo se abre para um salão aceso.'],
      ['A história do rei', '“O filhote dele morreu dormindo”, lê a Rainha, na página que o vento deixou aberta. “O rei jurou que nunca mais fecharia os olhos. Para aguentar, passou a beber os sonhos dos outros.”'],
    ],
    end2: [
      ['O rei descansa', 'O Rei Sem Sono dobra os joelhos devagar. Uma por uma, as dez mil velas se apagam. Ele olha para o filhote sonâmbulo, sorri, e fecha os olhos.'],
      ['Os sonhos voltam', 'Os jarros se quebram, e milhares de luzinhas sobem pelo teto quebrado, atravessam o deserto, o mar e a mata. Cada uma sabe para qual ninho voltar.'],
      ['Bom dia', 'Na serra, o primeiro filhote espirra. O segundo pisa na cauda da Rainha. Em pouco tempo ninguém consegue dormir com a bagunça, e ninguém reclama.'],
    ],
  };
  const pistas = {
    oak: ['A mata inteira se calou. Uma árvore saiu do lugar.'], captain: ['Um navio que não existe tocou o sino três vezes. A maré responde a alguém.'], worm: ['A areia afunda numa linha reta, vindo para cá. Seja o que for, passa por baixo.'], sphinx: ['Uma sombra com asas cobriu a escadaria, e o passarinho que cantava virou pedra.'], sleepless: ['As velas se curvaram todas para o mesmo lado. O rei se levantou do trono.'],
    bark: ['Há mais árvores na trilha do que ontem. Lenha seca pega fogo fácil.', 'Galhos estalam, e nenhum vento sopra.'], drowned: ['Pegadas molhadas sobem da praia. O que é feito de mar não teme água, mas teme o raio.', 'Alguém canta uma canção de remo lá embaixo, e a letra está ao contrário.'], nomad: ['Panos escuros correm entre as dunas. Quem vive no calor não gosta de frio nem de água.', 'Assobios na tempestade. Eles andam nela como se estivessem em casa.'],
  };
  return { trajetos: T, mapas, regioes, inimigos, base, fases, historia, pistas, dureza: { base: [1.1, 1.1, 1.1, 1.1, 1.1], mate: { 25: 1.42, 26: 1.2, 27: 1.57, 28: .87, 29: 1.01, 30: 1.57, 31: 1.72, 32: 1.49, 33: 1.75, 34: 1.65, 35: 1.22, 36: 1.32, 37: 1.05, 38: 1.14, 39: .96, 40: 1.57, 41: 1.65, 42: 1.49, 43: .82, 44: 1.65, 45: 1.89, 46: 2.32, 47: 2.06, 48: 2.4, 49: 2.2 } } };
})();
