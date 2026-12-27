// Capítulo 4, "A Última Manhã": fases 76 a 100, o fim da campanha. Só números e textos, no mesmo molde de capitulo3.js. Ataques, regras e chefes ficam em manha.js.
const CAP4 = (() => {
  // Trajetos: os dos capítulos 2 e 3 percorridos ao contrário (x vira -8 - x), o que dá estradas novas com as mesmas distâncias
  const volta = L => L.slice().reverse().map(([x, z], i) => [i ? -8 - x : -27, z]), T = CAP2.trajetos, R3 = k => volta(CAP3.mapas[k].pts);
  const M = (id, name, text, fav, special, pts, col, sky, l) => ({ id, name, text, fav, special, alt: 'skeleton', level: 'Final', hp: 1, dragon: {}, enemy: {}, pts, col, sky, ...l });
  const mapas = [
    M('espelhos', 'Lago dos Espelhos', 'O lago secou e deixou o reflexo para trás. Ele ainda não percebeu.', 'mirror', 'glass', R3(0),
      { path: 0xe8dcd8, low: 0xc8d0de, high: 0xa8b4cc, rock: 0x8490b0, top: 0xf4f6fc, pool: 0x7ac8e8 }, ['#5a7ac8', '#ffd8e4'], { fog: 0xd8d0e4, sun: 0xfff0e0, amb: 0xe0e4ff, gnd: 0x8088a8, prop: 'espelho', propCol: 0xa8c0dc }),
    M('nuvens', 'Ilhas do Alto', 'Aqui em cima chove para baixo, para os lados e, às segundas, para cima.', 'thunder', 'gale', R3(1),
      { path: 0xe8d4a8, low: 0x6aa85a, high: 0x4f8f5a, rock: 0x8a8494, top: 0xe8e0d0, pool: 0x7ac4f0 }, ['#2f7ad0', '#d8f0ff'], { fog: 0xcfe6f8, sun: 0xfff4d8, amb: 0xdcecff, gnd: 0x7a90a0, prop: 'nuvem', propCol: 0xffffff }),
    M('relogio', 'Vale da Hora Parada', 'É outono desde ontem. Ontem, no caso, durou uns cem anos.', 'sand', 'soldier', R3(2),
      { path: 0xd8b88a, low: 0xa87a3a, high: 0x8a5a30, rock: 0x7a6858, top: 0xe0c8a0, pool: 0x4a8a90 }, ['#8a6a9a', '#ffcf8a'], { fog: 0xe0b888, sun: 0xffdca0, amb: 0xf0d8c0, gnd: 0x6a4a34, prop: 'outono', propCol: 0xd86a2a }),
    M('meianoite', 'Cidade sem Aurora', 'As janelas estão acesas há meses. Ninguém quer ser o primeiro a apagar.', 'sun', 'dusk', R3(3),
      { path: 0xb8b0bc, low: 0x56687c, high: 0x46566e, rock: 0x6a7090, top: 0xb0b6d0, pool: 0x5a86c8 }, ['#0c1230', '#465a96'], { fog: 0x36446e, sun: 0xd0d8ff, amb: 0xb4c0ec, gnd: 0x4a4e70, prop: 'vila', propCol: 0x4a4a6a }),
    M('alvorada', 'Onde o Sol Nasce', 'O último lugar do mapa e o primeiro do dia.', 'aurora', 'wraith', R3(4),
      { path: 0xf4dcae, low: 0xb88a5a, high: 0x9a6a5a, rock: 0x8a5a5e, top: 0xffe4b8, pool: 0xffb45a }, ['#2a1a4a', '#ff9a5a'], { fog: 0xc87a6a, sun: 0xffc890, amb: 0xf0b8b0, gnd: 0x6a3a44, prop: 'girassol', propCol: 0xffc040 }),
  ];
  const regra = { // quem executa é EXTRA, em manha.js
    espelhos: { id: 'reflexo', nome: 'Reflexos soltos', text: 'De tempos em tempos quem vai na frente ganha um reflexo de vidro. Ele não rouba ovos, só atrai os golpes, e é imune à espécie em que você mais investiu. Ferro, Eco e Cristal o quebram de uma vez.' },
    nuvens: { id: 'raios', nome: 'Nuvem carregada', text: 'Um raio procura o dragão em que você mais investiu. Com Trovão, Ferro ou Cristal numa pedra ao lado, ele desvia e cai na tropa.' },
    relogio: { id: 'volta', nome: 'A hora volta', text: 'O relógio de sol gira ao contrário: a tropa volta alguns passos na estrada, mas recupera a vida perdida nos últimos segundos. Guarde os poderes para logo depois da volta.' },
    meianoite: { id: 'lanterna', nome: 'Lanternas negras', text: 'Alguns invasores levam uma lanterna que espalha sombra: quem anda perto dela sofre só metade do dano. Derrube o portador, ou use Sol, Fogo, Trovão e Aurora, que atravessam a sombra.' },
    alvorada: { id: 'ovos', nome: 'Luz dos ovos', text: 'Aqui os ovos acendem o céu. Cada ovo no ninho deixa todos os seus dragões 3% mais fortes. Proteja os primeiros: são os que mais fazem falta.' },
  };
  const regioes = [
    { map: 'espelhos', name: 'Lago dos Espelhos', gift: 'mirror' }, { map: 'nuvens', name: 'Ilhas do Alto', gift: 'sun' }, { map: 'relogio', name: 'Vale da Hora Parada', gift: null }, { map: 'meianoite', name: 'Cidade sem Aurora', gift: null }, { map: 'alvorada', name: 'Onde o Sol Nasce', gift: null },
  ].map(r => ({ ...r, cap: 3, regra: regra[r.map] }));
  const inimigos = {
    glass: { name: 'Homem de Vidro', hp: 120, speed: 1.75, armor: 4, gold: 9, imm: ['mirror'], res: ['sun', 'ice'], weak: ['steel', 'echo'], text: 'A luz passa direto por ele. Uma boa pancada, não.' },
    gale: { name: 'Harpia da Tempestade', hp: 95, speed: 2.1, armor: 0, gold: 9, imm: ['thunder'], res: ['wind'], weak: ['ice', 'sun'], fly: 1.45, text: 'Faz ninho dentro do trovão. Raio, para ela, é cobertor.' },
    dusk: { name: 'Noturno', hp: 78, speed: 2.35, armor: 1, gold: 8, imm: ['night'], res: ['poison'], weak: ['sun', 'aurora', 'fire'], text: 'Goblin que esqueceu como é o dia. Enxerga bem demais no escuro e não suporta luz.' },
    vidra: { name: 'Dama do Vidro', hp: 3000, speed: .95, armor: 5, gold: 260, imm: ['mirror'], res: ['sun'], weak: ['steel', 'echo'], boss: true, steal: 3, text: 'Chefe do Lago. Copia o seu dragão mais forte: fica imune à espécie em que você mais investiu.', hint: 'Imune ao Espelho e à espécie em que você mais investiu. Prende três dragões de uma vez: leve elementos variados.' },
    nimbo: { name: 'Gigante das Nuvens', hp: 3200, speed: .85, armor: 4, gold: 270, imm: ['thunder'], res: ['wind'], weak: ['ice', 'root'], boss: true, steal: 3, text: 'Chefe das Ilhas. Joga raios nos seus dois dragões mais fortes.', hint: 'Imune ao Trovão. Mira nos dois dragões mais fortes, mas Trovão, Ferro ou Cristal por perto devolvem o raio nele.' },
    hora: { name: 'O Relojoeiro', hp: 3300, speed: .8, armor: 6, gold: 280, imm: ['sand'], res: ['thunder'], weak: ['steel', 'tide'], boss: true, steal: 3, text: 'Chefe do Vale. Volta o próprio relógio para se curar e para o tempo dos seus dragões.', hint: 'Imune à Areia. Ele desfaz parte do dano recente: bata forte logo depois de ele girar os ponteiros.' },
    breu: { name: 'Guarda da Meia-Noite', hp: 3500, speed: .8, armor: 5, gold: 290, imm: ['night'], res: ['poison'], weak: ['sun', 'fire'], boss: true, steal: 3, text: 'Chefe da Cidade. Cobre a tropa inteira de sombra e apaga quem brilha.', hint: 'Imune à Sombra. Quando ele cobre a tropa, só Sol, Fogo, Trovão e Aurora ferem de verdade.' },
    eclipse: { name: 'O Eclipse', hp: 4600, speed: .8, armor: 5, gold: 400, imm: ['night'], res: [], weak: ['sun', 'aurora'], boss: true, steal: 4, text: 'O último dragão do mundo a ficar acordado. Engoliu a manhã para que a noite não acabasse.', hint: 'Imune à Sombra. Apaga os dois dragões mais fortes. Ferido, ele abre uma fresta no céu, e alguém vem por ela.' },
  };
  const base = { vidra: 'soldier', nimbo: 'yeti', hora: 'golem', breu: 'ogre' }, V4 = k => volta(T[k]);
  const F = (r, name, n, hp, mob, hv, mis, pts, text, l) => ({ r, name, n, hp, grow: 1.19, mob, hv, sh: 2, mis, ...(pts ? { pts: V4(pts) } : {}), text, ...l });
  const fases = [
    F(18, 'Margem de Sal', 12, .95, ['goblin', 'glass', 'soldier'], 'ogre', [['maxd', 7], ['power', 7]], 'a', 'O sol nasceu às dez. Ontem foi às nove. Alguém está fazendo as contas, e não gostou.', { grow: 1.175 }),
    F(18, 'Seu Outro Lado', 12, .95, ['glass', 'skeleton', 'harpy'], 'golem', [['no', 'fire'], ['kinds', 6]], 'b', 'O reflexo acena um pouco antes de você.'),
    F(18, 'Molduras Vazias', 12, 1, ['glass', 'gargoyle', 'goblin'], 'golem', [['touch'], ['gold', 450]], 'c', 'Dez molduras sem espelho, e em uma delas há alguém olhando.'),
    F(18, 'Chão que Imita o Céu', 13, 1, ['soldier', 'glass', 'wraith'], 'golem', [['maxd', 7], ['stage', 4]], 'd', 'Cuidado onde pisa: pode ser uma nuvem.'),
    F(18, 'O Salão da Dama', 13, .95, ['glass', 'salaman', 'gale'], 'golem', [['kinds', 7], ['power', 8]], null, 'Ela guarda a imagem de todo mundo que passou por aqui. Falta a sua.', { boss: 'vidra' }),
    F(19, 'Escada de Chuva', 12, .95, ['goblin', 'gale', 'soldier'], 'ogre', [['no', 'steel'], ['power', 7]], 'e', 'O sol nasceu ao meio-dia, bem embaixo de vocês, e foi embora logo.'),
    F(19, 'Rebanho de Nuvens', 12, .95, ['gale', 'nomad', 'yeti'], 'golem', [['maxd', 7], ['kinds', 6]], 'f', 'Têm pastor, têm sino e não gostam de estranhos.'),
    F(19, 'Ponte do Trovão', 12, 1, ['gale', 'soldier', 'gargoyle'], 'golem', [['touch'], ['power', 8]], 'g', 'A placa diz: “Não use capacete”.'),
    F(19, 'Olho do Furacão', 13, 1, ['gale', 'wraith', 'harpy'], 'golem', [['no', 'ice'], ['gold', 450]], 'h', 'No meio da tempestade faz silêncio, e o silêncio está olhando para você.'),
    F(19, 'O Trono de Chuva', 13, .95, ['gale', 'yeti', 'soldier'], 'golem', [['kinds', 7], ['stage', 4]], null, 'O Gigante segura uma coisa morna na mão fechada. Entre os dedos sai luz.', { boss: 'nimbo' }),
    F(20, 'Folha que Não Cai', 12, .95, ['goblin', 'soldier', 'bark'], 'ogre', [['maxd', 7], ['power', 7]], 'i', 'Ela está no ar há cem anos, a um palmo do chão, muito calma.'),
    F(20, 'Relógio de Sol', 12, .95, ['skeleton', 'soldier', 'glass'], 'golem', [['no', 'thunder'], ['kinds', 6]], 'j', 'Sem sol, ele chuta. Hoje errou por três dias.'),
    F(20, 'Ontem de Novo', 13, 1, ['nomad', 'bark', 'wraith'], 'golem', [['touch'], ['gold', 500]], 'k', 'Você já leu esta frase.'),
    F(20, 'A Engrenagem', 13, 1, ['soldier', 'ashen', 'gargoyle'], 'golem', [['maxd', 7], ['power', 9]], 'l', 'Do tamanho de um moinho, e gira por dentro da montanha. Para trás.'),
    F(20, 'A Oficina das Horas', 13, .95, ['soldier', 'nomad', 'glass'], 'golem', [['kinds', 7], ['stage', 4]], null, 'O Relojoeiro atrasou o mundo a pedido de um cliente. Pagaram bem, e no escuro.', { boss: 'hora' }),
    F(21, 'Portão da Vigília', 12, .95, ['dusk', 'soldier', 'skeleton'], 'golem', [['no', 'night'], ['power', 8]], 'm', 'Hoje o sol não nasceu.'),
    F(21, 'Rua das Janelas', 13, .95, ['dusk', 'glass', 'drowned'], 'golem', [['maxd', 7], ['kinds', 6]], 'n', 'Atrás de cada cortina alguém conta carneiros. Os carneiros estão cansados.'),
    F(21, 'Praça do Galo', 13, 1, ['dusk', 'wraith', 'gale'], 'golem', [['touch'], ['power', 9]], 'o', 'Ele canta de hora em hora, por via das dúvidas.'),
    F(21, 'Última Vela', 13, 1, ['dusk', 'dusk', 'shroom'], 'golem', [['no', 'aurora'], ['gold', 500]], 'a', 'A cidade inteira se revezou para que ela não apagasse. Agora é a sua vez.'),
    F(21, 'A Torre da Meia-Noite', 14, .95, ['dusk', 'soldier', 'wraith'], 'golem', [['kinds', 7], ['power', 9]], null, 'O Guarda tranca a noite por dentro e só abre para quem ele chama de amigo.', { boss: 'breu' }),
    F(22, 'Estrada sem Sombra', 13, .95, ['dusk', 'soldier', 'gale'], 'golem', [['maxd', 7], ['power', 8]], 'h', 'Sem luz não há sombra. A sua, por sorte, veio assim mesmo.'),
    F(22, 'Campo de Girassóis', 13, .95, ['glass', 'dusk', 'shroom'], 'golem', [['no', 'poison'], ['kinds', 7]], 'f', 'Todos virados para o mesmo lado, esperando, há onze dias.'),
    F(22, 'O Ninho da Manhã', 13, 1, ['angler', 'wraith', 'gale'], 'golem', [['touch'], ['stage', 4]], 'k', 'É aqui que o dia dorme. A cama está feita, e ninguém dormiu nela.'),
    F(22, 'Véspera', 14, 1, ['dusk', 'wraith', 'glass'], 'golem', [['maxd', 7], ['power', 10]], 'g', 'Os filhotes vieram escondidos nos alforjes. Todos. Ninguém teve coragem de brigar.'),
    F(22, 'O Eclipse', 15, .9, ['dusk', 'wraith', 'soldier'], 'golem', [['kinds', 7], ['power', 11]], null, 'Uma coroa de fogo em volta de um buraco no céu. Ele abre os olhos, e tem medo.', { boss: 'eclipse', queen: 'eclipse', grow: 1.17, last: 1.8 }),
  ];
  const historia = {
    r18: [
      ['A manhã atrasada', 'O galo cantou, e nada. Cantou de novo, já sem jeito. O sol apareceu perto das nove, pálido, e foi embora antes do jantar. No dia seguinte, foi pior.'],
      ['Contando as horas', '“O dia está encolhendo”, diz a Rainha, com um filhote dormindo em cada pata. “Se encolher mais um pouco, não sobra.” O Primeiro ergue a cabeça. “Eu sei de onde ele vem”, diz. “Fica longe.”'],
    ],
    r19: [
      ['Mil pedaços', 'A Dama do Vidro se desfez em mil pedaços, e em cada um havia uma manhã guardada: o sol na janela, o cheiro de pão. “Só queria que durasse”, disse o último deles.'],
      ['Vidar', '“Ele imita quem está perto”, explica um rapaz de cabelo muito claro, com um escudo em que dá para pentear o bigode. “Hoje acordou achando que era eu.” Vidar aponta para o alto. “A luz que falta subiu.”'],
    ],
    r20: [
      ['A mão se abriu', 'O Gigante caiu devagar, como caem as nuvens, e abriu a mão. Lá dentro havia um ovo, quente demais para segurar e bonito demais para largar.'],
      ['Solveig', '“Esse é o meu!”, grita alguém subindo a escada de chuva de três em três degraus. Solveig é a pessoa que acorda primeiro no mundo inteiro. “Quer dizer: era. Faz uma semana que não tenho o que ver.”'],
    ],
    r21: [['O cliente', 'O Relojoeiro soltou os ponteiros, e a folha terminou de cair. “Ele não queria o tempo parado”, explicou. “Só queria que a noite demorasse. Disse que era o único horário em que podia sair.”']],
    r22: [
      ['A chave da noite', 'O Guarda deixou cair a lanterna, e a cidade inteira prendeu a respiração. “Vocês não entendem”, disse. “Todo mundo dorme quando ele chega. Todo mundo. Sempre.”'],
      ['Quem anda de noite', '“Quando eu nasci, éramos dois”, conta O Primeiro. “Eu esperei no fundo. Ele voou para o alto. Passava toda noite por cima das casas, e nunca, nenhuma vez, alguém acordou para dizer oi.”'],
    ],
    end4: [
      ['A coroa no chão', 'O Eclipse cai, e o anel de fogo em volta dele vai perdendo a força. Ele não ruge. Fecha as asas em volta do último pedaço de manhã, como quem segura um cobertor, e espera a bronca.'],
      ['Acordados', 'Um filhote boceja. Depois anda até ele, senta, e diz oi. Vem outro. Vem o do Eco, que diz oi duas vezes. Quando a Rainha olha, estão todos lá, de olhos arregalados, brigando com o sono para fazer companhia.'],
      ['A primeira manhã', 'Ele abre as asas. O sol sai devagar, um pouco amassado, e nasce onde sempre nasceu. Todo mundo dorme até tarde. E, uma vez por mês, a serra inteira fica acordada até mais tarde, olha para cima e acena. Alguém sempre acena de volta.'],
    ],
  };
  const pistas = {
    vidra: ['Todas as poças mostram a mesma mulher, e ela não está na margem.'], nimbo: ['A nuvem maior se levantou. Era ele, sentado.'], hora: ['Tique. Taque. Tique. Agora só tique.'], breu: ['As janelas da cidade se apagaram em fila, uma a uma, na sua direção.'], eclipse: ['As estrelas chegaram para o lado, para dar passagem. Nem a Sombra da Noite quer ser a primeira.'],
    glass: ['Um tilintar de taças vem da estrada, mas ninguém está brindando. Leve algo que bata com força.', 'A luz atravessa quem vem lá e faz arco-íris no chão.'], gale: ['O trovão, desta vez, tem asas. E bico.', 'Penas azuis caem do céu, estalando. Raio não vai assustar ninguém.'], dusk: ['Olhos amarelos no escuro, muitos, à altura do joelho.', 'Apagaram as tochas da trilha. Quem fez isso não gosta de claridade: leve luz.'],
  };
  return { mapas, regioes, inimigos, base, fases, historia, pistas, dureza: { base: [1.1, 1.1, 1.1, 1.1, 1.1], mate: { 75: 2.25, 76: 2.30, 77: 1.45, 78: 6.89, 79: 3.16, 80: 2.01, 81: 2.16, 82: 1.66, 83: 2.05, 84: 2.01, 85: 2.36, 86: 2.93, 87: 2.34, 88: 1.67, 89: 2.90, 90: 4.33, 91: 3.37, 92: 3.33, 93: 3.00, 94: 4.21, 95: 5.04, 96: 3.37, 97: 2.86, 98: 4.89, 99: 4.78 } } };
})();
